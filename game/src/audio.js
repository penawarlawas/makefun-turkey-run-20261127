// Tiny original WebAudio score and effects. Audio begins only after a user gesture.
export function createAudio() {
  let context = null;
  let muted = false;
  function ready() {
    if (!context) context = new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') context.resume();
    return context;
  }
  function tone(frequency, duration, type = 'sine', volume = 0.08, slide = 1) {
    if (muted) return;
    const ctx = ready();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, frequency * slide), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now); osc.stop(now + duration + 0.03);
  }
  return {
    unlock: ready,
    toggleMute() { muted = !muted; return muted; },
    cue(name) {
      if (name === 'jump') tone(220, 0.13, 'triangle', 0.07, 1.75);
      if (name === 'flap') tone(150, 0.1, 'sawtooth', 0.045, 0.7);
      if (name === 'corn') { tone(520, 0.09, 'square', 0.045, 1.25); setTimeout(() => tone(760, 0.11, 'triangle', 0.04, 1.08), 45); }
      if (name === 'spotted') { tone(210, 0.22, 'sawtooth', 0.09, 1.9); setTimeout(() => tone(420, 0.2, 'square', 0.06, 0.86), 120); }
      if (name === 'hit') tone(120, 0.3, 'square', 0.1, 0.42);
      if (name === 'stage') { tone(330, 0.18, 'triangle', 0.06, 1.5); setTimeout(() => tone(495, 0.24, 'triangle', 0.07, 1.5), 120); }
      if (name === 'escape') { [392, 494, 587, 784].forEach((n, i) => setTimeout(() => tone(n, 0.28, 'triangle', 0.06, 1.02), i * 115)); }
      if (name === 'caught') { tone(180, 0.45, 'sawtooth', 0.07, 0.35); }
    },
  };
}
