/**
 * Tactile studio-notebook sound & haptic feedback via pure Web Audio API.
 * Zero audio files downloaded; synthesizes crisp clicks, paper flips, and soft chimes on demand.
 */
const STORAGE_KEY = 'vikashintech-sound';

const NOTES = {
  tick: [880],
  open: [523.25, 783.99],
  close: [659.25, 440],
  ok: [523.25, 659.25, 1046.5],
};

const MIN_GAP_MS = {
  tap: 45,
  tick: 45,
  paper: 190,
  open: 80,
  close: 80,
  ok: 120,
};

function readPref() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function writePref(on) {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    // Ignore storage quota / private-mode restrictions
  }
}

export function createSound() {
  let on = readPref();
  let ctx = null;
  let noiseBuf = null;
  const lastPlayed = Object.create(null);

  const ensureCtx = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx?.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  };

  const getNoiseBuffer = (ac) => {
    if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
    const len = Math.floor(ac.sampleRate * 0.08);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    noiseBuf = buf;
    return buf;
  };

  const unlock = () => {
    if (!on) return;
    ensureCtx();
  };

  // Unlock Web Audio cleanly on first user gesture so hover/scroll paper flips work immediately
  const onFirstGesture = () => {
    unlock();
    window.removeEventListener('pointerdown', onFirstGesture, true);
    window.removeEventListener('keydown', onFirstGesture, true);
  };
  window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
  window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });

  const buzz = (ms = 7) => {
    if (on && typeof navigator.vibrate === 'function') navigator.vibrate(ms);
  };

  const playTap = (ac, now) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.035);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.048);
  };

  const playPaper = (ac, now) => {
    // Filtered noise burst + soft low paper thump for folder stacking transitions
    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1650, now);
    filter.Q.setValueAtTime(1.1, now);
    const nGain = ac.createGain();
    nGain.gain.setValueAtTime(0.0001, now);
    nGain.gain.exponentialRampToValueAtTime(0.09, now + 0.008);
    nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.068);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(ac.destination);
    src.start(now);

    const thump = ac.createOscillator();
    const tGain = ac.createGain();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(260, now);
    thump.frequency.exponentialRampToValueAtTime(135, now + 0.055);
    tGain.gain.setValueAtTime(0.0001, now);
    tGain.gain.exponentialRampToValueAtTime(0.065, now + 0.006);
    tGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.062);
    thump.connect(tGain);
    tGain.connect(ac.destination);
    thump.start(now);
    thump.stop(now + 0.068);
  };

  const play = (kind = 'tap', force = false) => {
    if (!on && !force) return;
    const nowMs = performance.now();
    const gap = MIN_GAP_MS[kind] ?? 45;
    if (!force && nowMs - (lastPlayed[kind] || 0) < gap) return;
    lastPlayed[kind] = nowMs;

    const ac = ensureCtx();
    if (!ac) return;
    // Skip non-forced playback (e.g. scroll) while browser still holds AudioContext suspended before first gesture
    if (!force && ac.state === 'suspended') return;

    buzz(kind === 'ok' ? 12 : 6);
    const now = ac.currentTime;

    if (kind === 'tap') {
      playTap(ac, now);
      return;
    }
    if (kind === 'paper') {
      playPaper(ac, now);
      return;
    }

    const freqs = NOTES[kind] || NOTES.tick;
    const peak = kind === 'tick' ? 0.095 : 0.105;
    const dur = kind === 'tick' ? 0.075 : 0.22;

    freqs.forEach((freq, i) => {
      const start = now + i * 0.052;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  };

  return {
    isOn: () => on,
    unlock,
    toggle() {
      on = !on;
      writePref(on);
      play(on ? 'open' : 'close', true);
      return on;
    },
    play,
  };
}
