// Sound only: every effect is a small WebAudio oscillator phrase, no audio files.
// The context is created lazily on the first user gesture, so a silent page load
// never asks the browser for audio, and M toggles it off entirely.
export function createAudio() {
  let context = null;
  let enabled = true;

  function ensure() {
    if (context !== null) return context;
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (AudioContext === undefined) return null;
    try {
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  /** Resume (or create) the context from a user gesture. */
  function unlock() {
    const ctx = ensure();
    if (ctx !== null && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function tone(freq, at, dur, type, gain) {
    const ctx = ensure();
    if (ctx === null || !enabled) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + at);
    amp.gain.setValueAtTime(0.0001, ctx.currentTime + at);
    amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + at + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(ctx.currentTime + at);
    osc.stop(ctx.currentTime + at + dur + 0.05);
  }

  /** A short slide, used for the cat's meow. */
  function slide(from, to, dur, type, gain) {
    const ctx = ensure();
    if (ctx === null || !enabled) return;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(to, ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.05);
  }

  return {
    unlock,
    get enabled() {
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      return enabled;
    },
    /** A soft click for footsteps' landing and button taps. */
    click() {
      tone(660, 0, 0.07, 'triangle', 0.08);
    },
    /** Two rising notes when an item enters the inventory. */
    pickup() {
      tone(523, 0, 0.12, 'sine', 0.12);
      tone(784, 0.1, 0.16, 'sine', 0.12);
    },
    /** A little arpeggio when a puzzle step lands. */
    success() {
      tone(523, 0, 0.14, 'triangle', 0.12);
      tone(659, 0.12, 0.14, 'triangle', 0.12);
      tone(784, 0.24, 0.22, 'triangle', 0.12);
    },
    /** The cat, in one sliding note. */
    meow() {
      slide(620, 920, 0.22, 'sine', 0.12);
      slide(880, 520, 0.18, 'sine', 0.08);
    },
    /** Radio static: three short bursts of a detuned sawtooth. */
    radio() {
      tone(180, 0, 0.08, 'sawtooth', 0.03);
      tone(240, 0.1, 0.08, 'sawtooth', 0.03);
      tone(392, 0.22, 0.3, 'sine', 0.08);
    },
    /** The ending: a slow warm chord, one note at a time. */
    ending() {
      tone(392, 0, 0.4, 'sine', 0.1);
      tone(494, 0.3, 0.4, 'sine', 0.1);
      tone(587, 0.6, 0.7, 'sine', 0.1);
    },
  };
}
