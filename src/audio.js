/**
 * Muted-by-default tactile sound & haptic feedback using pure Web Audio API.
 * Zero audio files downloaded; synthesizes gentle glass chimes on demand.
 */
const NOTES = {
  tick: [659.25],
  open: [523.25, 659.25],
  close: [587.33, 440],
  dawn: [523.25, 659.25, 783.99],
  day: [587.33, 739.99, 880],
  dusk: [493.88, 622.25, 739.99],
  night: [392.0, 493.88, 587.33],
  ok: [523.25, 659.25, 1046.5],
};

export function createSound() {
  let on = false;
  let ctx = null;

  const ensureCtx = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx?.state === 'suspended') ctx.resume();
    return ctx;
  };

  const buzz = (ms = 8) => {
    if (on && typeof navigator.vibrate === 'function') navigator.vibrate(ms);
  };

  const play = (kind = 'tick', force = false) => {
    if (!on && !force) return;
    buzz(kind === 'ok' ? 14 : 7);
    const ac = ensureCtx();
    if (!ac) return;
    const freqs = NOTES[kind] || NOTES.tick;
    const now = ac.currentTime;
    freqs.forEach((freq, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.055);
      gain.gain.setValueAtTime(0.0001, now + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.032, now + i * 0.055 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.24);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.26);
    });
  };

  return {
    isOn: () => on,
    toggle() {
      on = !on;
      if (on) play('open', true);
      return on;
    },
    play,
  };
}
