// Suara dibuat langsung dengan Web Audio, jadi tidak perlu file audio.
let ctx: AudioContext | null = null;
const notes = { tap: [520], pick: [440, 660], ok: [523, 659, 784], fail: [300, 220] };

export function play(name: keyof typeof notes, volume: number) {
  if (volume <= 0) return;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    notes[name].forEach((freq, i) => {
      const t = ctx!.currentTime + i * 0.08;
      const osc = ctx!.createOscillator();
      const gain = ctx!.createGain();
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume * 0.15, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain).connect(ctx!.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  } catch {
    // Website tetap jalan tanpa suara.
  }
}
