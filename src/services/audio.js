let sharedAudioContext = null;

export function getAudioContext() {
  if (!sharedAudioContext) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    sharedAudioContext = new AC();
  }
  return sharedAudioContext;
}

export async function ensureAudioReady() {
  const ctx = getAudioContext();
  if (!ctx) return null;
  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      // Resume may fail if browser blocks autoplay without user gesture.
    }
  }
  return ctx;
}

export function playTone({ frequency = 440, duration = 0.4, volume = 0.2, type = 'sine' } = {}) {
  ensureAudioReady().then((ctx) => {
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Silent fail by design: audio should never break app interaction.
    }
  });
}
