/**
 * Interactive "JUST FOR FUN" Engineering Lab widgets:
 * 1) BatteryPulse 296KB Win32 Taskbar Pill Simulator (separate/combined mode, live BLE charging pulse, low-battery alert)
 * 2) Ambry Zero-Server Cipher Toy (live client-side Web Crypto AES-256-GCM / SHA-256)
 * 3) Tactile Taped Build Cards (subtle pointer tilt / spring feel)
 */

const toHex = (buf) =>
  Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

function fallbackHexHash(str, bytes = 32) {
  let h1 = 0xdeadbeef ^ str.length;
  let h2 = 0x41c6ce57 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  let out = '';
  for (let i = 0; i < bytes; i++) {
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    out += ((h1 ^ h2) & 0xff).toString(16).padStart(2, '0');
  }
  return out;
}

function initBatteryPulseLab(root, { sound, showToast }) {
  const sim = root.querySelector('[data-bp-lab]');
  if (!sim) return;

  const primaryPill = sim.querySelector('[data-bp-primary]');
  const extraPill = sim.querySelector('[data-bp-extra]');
  const modeBtn = sim.querySelector('[data-bp-mode-btn]');
  const chargeBtn = sim.querySelector('[data-bp-charge-btn]');
  const lowBtn = sim.querySelector('[data-bp-low-btn]');
  const mouseLabel = sim.querySelector('[data-bp-label="mouse"]');
  const mouseVal = sim.querySelector('[data-bp-val="mouse"]');
  const budsVal = sim.querySelector('[data-bp-val="buds"]');
  const mouseFill = sim.querySelector('[data-bp-fill="mouse"]');
  const budsFill = sim.querySelector('[data-bp-fill="buds"]');
  const modeTelemetry = sim.querySelector('[data-bp-mode-status]');
  const busTelemetry = sim.querySelector('[data-bp-bus-status]');

  let combined = false;
  let charging = false;
  let lowMode = false;
  let mousePct = 82;
  let budsPct = 91;
  let chargeTimer = null;

  const sync = () => {
    if (extraPill) extraPill.hidden = combined;
    primaryPill?.setAttribute('aria-pressed', String(!combined));
    primaryPill?.classList.toggle('is-charging', charging);
    primaryPill?.classList.toggle('is-low', lowMode && !charging);

    if (modeBtn) {
      modeBtn.textContent = combined ? 'Mode: Combined' : 'Mode: Separate';
      modeBtn.classList.toggle('is-active', combined);
      modeBtn.setAttribute('aria-pressed', String(combined));
    }
    if (chargeBtn) {
      chargeBtn.textContent = charging ? '⚡ Charging BLE…' : '⚡ BLE Charge Pulse';
      chargeBtn.classList.toggle('is-active', charging);
      chargeBtn.setAttribute('aria-pressed', String(charging));
    }
    if (lowBtn) {
      lowBtn.textContent = lowMode ? 'Restore 82%' : 'Test 12% Low';
      lowBtn.classList.toggle('is-active', lowMode);
      lowBtn.setAttribute('aria-pressed', String(lowMode));
    }

    const displayPct = combined ? Math.min(mousePct, budsPct) : mousePct;
    if (mouseLabel) mouseLabel.textContent = combined ? 'All (2)' : 'Mouse';
    if (mouseVal) mouseVal.textContent = `${charging ? '⚡' : ''}${displayPct}%`;
    if (budsVal) budsVal.textContent = `${budsPct}%`;
    if (mouseFill) mouseFill.style.width = `${displayPct}%`;
    if (budsFill) budsFill.style.width = `${budsPct}%`;

    if (modeTelemetry) modeTelemetry.textContent = combined ? 'Single Pill Mode' : 'Separate Pills';
    if (busTelemetry) {
      busTelemetry.textContent = charging
        ? 'BLE GATT 0x2A19 · Charging'
        : lowMode
          ? 'HID Alert · Low Battery (<15%)'
          : 'Idle 0.35 MB RAM · 296 KB';
    }
  };

  const stopChargeTimer = () => {
    if (chargeTimer) {
      clearInterval(chargeTimer);
      chargeTimer = null;
    }
  };

  const toggleMode = () => {
    combined = !combined;
    sound?.play('tick');
    sync();
  };

  primaryPill?.addEventListener('click', toggleMode);
  extraPill?.addEventListener('click', toggleMode);
  modeBtn?.addEventListener('click', toggleMode);

  chargeBtn?.addEventListener('click', () => {
    charging = !charging;
    if (charging) {
      lowMode = false;
      mousePct = Math.min(100, mousePct + 4);
      stopChargeTimer();
      chargeTimer = setInterval(() => {
        mousePct = mousePct >= 100 ? 78 : Math.min(100, mousePct + 2);
        sync();
      }, 900);
      sound?.play('ok');
    } else {
      stopChargeTimer();
      mousePct = 82;
      sound?.play('tick');
    }
    sync();
  });

  lowBtn?.addEventListener('click', () => {
    lowMode = !lowMode;
    charging = false;
    stopChargeTimer();
    mousePct = lowMode ? 12 : 82;
    sound?.play(lowMode ? 'close' : 'tick');
    if (lowMode) showToast?.('BatteryPulse: Low-battery Win32 alert simulated (12%)');
    sync();
  });

  sync();
}

function initAmbryCipherLab(root, { sound, showToast }) {
  const lab = root.querySelector('[data-cipher-lab]');
  if (!lab) return;

  const input = lab.querySelector('[data-cipher-input]');
  const hexEl = lab.querySelector('[data-cipher-hex]');
  const algoEl = lab.querySelector('[data-cipher-algo]');
  const ivEl = lab.querySelector('[data-cipher-iv]');
  const bytesEl = lab.querySelector('[data-cipher-bytes]');
  const modeBtns = [...lab.querySelectorAll('[data-cipher-mode]')];
  const rekeyBtn = lab.querySelector('[data-cipher-rekey]');
  const copyBtn = lab.querySelector('[data-cipher-copy]');

  let mode = 'aes';
  let aesKey = null;
  let ivBytes = new Uint8Array(12);
  let lastHex = '';
  let seq = 0;

  const hasSubtle = typeof window !== 'undefined' && Boolean(window.crypto?.subtle);

  const randomBytes = (n) => {
    const arr = new Uint8Array(n);
    if (window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(arr);
    } else {
      for (let i = 0; i < n; i++) arr[i] = Math.floor(Math.random() * 256);
    }
    return arr;
  };

  const generateSessionKey = async () => {
    ivBytes = randomBytes(12);
    if (hasSubtle) {
      try {
        aesKey = await window.crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']);
      } catch {
        aesKey = null;
      }
    }
  };

  const encryptNow = async () => {
    const runId = ++seq;
    const text = input?.value || '';
    const enc = new TextEncoder().encode(text);

    let hex = '';
    if (mode === 'sha256') {
      if (hasSubtle) {
        const digest = await window.crypto.subtle.digest('SHA-256', enc);
        hex = toHex(digest);
      } else {
        hex = fallbackHexHash(text, 32);
      }
    } else {
      if (hasSubtle && aesKey) {
        const cipherBuf = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv: ivBytes }, aesKey, enc);
        hex = toHex(cipherBuf);
      } else {
        hex = fallbackHexHash(`${toHex(ivBytes)}:${text}`, Math.max(24, enc.length + 16));
      }
    }

    if (runId !== seq) return;
    lastHex = hex;
    if (algoEl) algoEl.textContent = mode === 'aes' ? 'AES-256-GCM:' : 'SHA-256:';
    if (hexEl) hexEl.textContent = hex.replace(/(.{8})/g, '$1 ').trim();
    if (ivEl) {
      ivEl.textContent =
        mode === 'aes' ? `IV ${toHex(ivBytes).slice(0, 12)}… · 128-bit auth tag` : '256-bit deterministic hash';
    }
    if (bytesEl) {
      bytesEl.textContent = `${enc.length} B in → ${hex.length / 2} B out · 0 B sent`;
    }
  };

  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.dataset.cipherMode;
      modeBtns.forEach((b) => {
        const active = b.dataset.cipherMode === mode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      sound?.play('tick');
      encryptNow();
    });
  });

  rekeyBtn?.addEventListener('click', async () => {
    await generateSessionKey();
    sound?.play('open');
    await encryptNow();
    showToast?.('Fresh 256-bit AES-GCM key & 96-bit IV generated locally');
  });

  copyBtn?.addEventListener('click', async () => {
    if (!lastHex) return;
    try {
      await navigator.clipboard.writeText(lastHex);
      showToast?.('Copied hex ciphertext to clipboard');
      sound?.play('ok');
    } catch {
      showToast?.('Copy failed — select hex manually');
    }
  });

  input?.addEventListener('input', () => {
    sound?.play('tick');
    encryptNow();
  });

  generateSessionKey().then(encryptNow);
}

function initBuildCardsTilt(root, { reduce, isFine }) {
  if (reduce || !isFine) return;
  const cards = [...root.querySelectorAll('.build-card')];
  cards.forEach((card) => {
    const baseTilt = parseFloat(card.dataset.tilt || '0');
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      const rx = (-ny * 5).toFixed(2);
      const ry = (nx * 6).toFixed(2);
      card.style.transform = `perspective(720px) rotateX(${rx}deg) rotateY(${ry}deg) rotate(${(baseTilt * 0.35).toFixed(2)}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

export function initPlayground({ sound, showToast, reduce = false, isFine = false } = {}) {
  const lab = document.querySelector('#lab');
  if (!lab) return;
  initBatteryPulseLab(lab, { sound, showToast });
  initAmbryCipherLab(lab, { sound, showToast });
  initBuildCardsTilt(lab, { reduce, isFine });
}
