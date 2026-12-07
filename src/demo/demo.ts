/**
 * Chanson de démonstration générée localement (aucun contenu protégé) :
 * une petite mélodie synthétisée + des paroles LRC originales.
 */
const BPM = 100;
const BEAT = 60 / BPM;

// Progression d'accords (fréquences fondamentales) : Do – La m – Fa – Sol
const CHORDS = [
  [261.63, 329.63, 392.0],
  [220.0, 261.63, 329.63],
  [174.61, 220.0, 261.63],
  [196.0, 246.94, 293.66],
];

export const DEMO_LRC = `[ti:Chanson de démonstration]
[ar:Karaoké personnel]
[00:00.00]♪ Introduction ♪
[00:04.80]Voici la première ligne qui s'allume
[00:09.60]Puis la deuxième arrive en douceur
[00:14.40]Le texte suit la musique en rythme
[00:19.20]Et chaque phrase prend sa couleur
[00:24.00]♪
[00:28.80]Refrain : on chante tous ensemble
[00:33.60]Les paroles défilent à l'écran
[00:38.40]Un karaoké rien que pour moi
[00:43.20]Sans abonnement, tout simplement
[00:48.00]♪ Fin ♪
`;

function encodeWav(buffer: AudioBuffer): Blob {
  const channels = buffer.numberOfChannels;
  const rate = buffer.sampleRate;
  const frames = buffer.length;
  const data = new DataView(new ArrayBuffer(44 + frames * channels * 2));
  const writeStr = (o: number, s: string) => [...s].forEach((c, i) => data.setUint8(o + i, c.charCodeAt(0)));
  writeStr(0, 'RIFF');
  data.setUint32(4, 36 + frames * channels * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, channels, true);
  data.setUint32(24, rate, true);
  data.setUint32(28, rate * channels * 2, true);
  data.setUint16(32, channels * 2, true);
  data.setUint16(34, 16, true);
  writeStr(36, 'data');
  data.setUint32(40, frames * channels * 2, true);
  const chans = Array.from({ length: channels }, (_, c) => buffer.getChannelData(c));
  let o = 44;
  for (let i = 0; i < frames; i++) {
    for (let c = 0; c < channels; c++) {
      const s = Math.max(-1, Math.min(1, chans[c][i]));
      data.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      o += 2;
    }
  }
  return new Blob([data], { type: 'audio/wav' });
}

function note(ctx: OfflineAudioContext, freq: number, start: number, len: number, gain: number, type: OscillatorType) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, start + len);
  osc.connect(g).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + len + 0.05);
}

export async function createDemoAudio(): Promise<Blob> {
  const seconds = 52;
  const rate = 22050;
  const ctx = new OfflineAudioContext(1, rate * seconds, rate);
  const bars = Math.floor(seconds / (BEAT * 4)) - 1;
  for (let bar = 0; bar < bars; bar++) {
    const chord = CHORDS[bar % CHORDS.length];
    const t0 = bar * BEAT * 4;
    // Basse
    note(ctx, chord[0] / 2, t0, BEAT * 1.8, 0.25, 'triangle');
    note(ctx, chord[0] / 2, t0 + BEAT * 2, BEAT * 1.8, 0.2, 'triangle');
    // Arpège
    for (let i = 0; i < 8; i++) {
      note(ctx, chord[i % 3] * (i >= 4 ? 2 : 1), t0 + i * (BEAT / 2), BEAT * 0.9, 0.08, 'sine');
    }
  }
  return encodeWav(await ctx.startRendering());
}
