// Tiny WebAudio chimes, no assets: a found slip rings, a misclick thuds.
let ctx = null;
function ensure() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type, gain) {
  const ac = ensure(), osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at); osc.stop(ac.currentTime + at + dur + 0.02);
}
export const sfx = {
  found(streak) { tone(660 + Math.min(streak, 8) * 55, 0, 0.22, 'sine', 0.16); tone(990 + Math.min(streak, 8) * 55, 0.07, 0.3, 'sine', 0.12); },
  miss() { tone(150, 0, 0.18, 'triangle', 0.14); },
  hint() { tone(880, 0, 0.16, 'sine', 0.10); tone(1174, 0.1, 0.22, 'sine', 0.10); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.4, 'sine', 0.14)); },
  tick() { tone(1200, 0, 0.05, 'square', 0.03); },
};
