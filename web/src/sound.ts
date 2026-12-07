// Effets sonores synthetises (WebAudio) : aucun fichier a telecharger.
// Le contexte audio n'est cree qu'au premier geste du joueur (regle des navigateurs).
// Ambiance « machine a sous » : cloches, pieces, arpeges majeurs, montees de tension.

const KEY = "rakama.sound";
type Listener = (on: boolean) => void;
const listeners = new Set<Listener>();

let ctx: AudioContext | null = null;
let master: GainNode | null = null;

export function soundOn(): boolean {
  return localStorage.getItem(KEY) !== "off";
}

export function setSoundOn(on: boolean) {
  localStorage.setItem(KEY, on ? "on" : "off");
  listeners.forEach((l) => l(on));
}

export function onSoundChange(l: Listener): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

function audio(): { ac: AudioContext; out: GainNode } | null {
  if (!soundOn()) return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.6;
    // Le compresseur colle les sons entre eux et evite la saturation quand tout sonne en meme temps.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.003;
    comp.release.value = 0.2;
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return { ac: ctx, out: master! };
}

function noiseBuffer(ac: AudioContext, seconds: number) {
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * seconds), ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.3, slideTo?: number) {
  const a = audio();
  if (!a) return;
  const { ac, out } = a;
  const t = ac.currentTime + start;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(start: number, dur: number, from: number, to: number, vol = 0.35, q = 1.2) {
  const a = audio();
  if (!a) return;
  const { ac, out } = a;
  const t = ac.currentTime + start;
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(ac, dur + 0.05);
  const bp = ac.createBiquadFilter();
  bp.type = "bandpass";
  bp.Q.value = q;
  bp.frequency.setValueAtTime(from, t);
  bp.frequency.exponentialRampToValueAtTime(to, t + dur);
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp).connect(g).connect(out);
  src.start(t);
  src.stop(t + dur + 0.05);
}

/** Cloche metallique : partiels inharmoniques qui s'eteignent vite (les aigus d'abord). */
function bell(freq: number, start: number, dur = 1.2, vol = 0.12) {
  [1, 2.76, 5.4, 8.93].forEach((m, i) => tone(freq * m, start, dur / (1 + i * 0.8), "sine", vol / (1 + i * 1.4)));
}

/** Tintement d'une piece qui tombe. */
function clink(start: number, vol = 0.07) {
  const f = 2400 + Math.random() * 1800;
  tone(f, start, 0.09, "triangle", vol);
  tone(f * 1.48, start + 0.012, 0.07, "sine", vol * 0.6);
  noise(start, 0.03, 6000, 9000, vol * 0.8, 4);
}

/** Pluie de pieces : n tintements repartis sur « spread » secondes, de plus en plus espaces. */
function coinShower(start: number, n: number, spread: number, vol = 0.06) {
  for (let i = 0; i < n; i++) clink(start + spread * Math.pow(i / n, 1.6) + Math.random() * 0.02, vol * (1 - (i / n) * 0.5));
}

/** Intervalles d'un accord majeur et sa suite (do, mi, sol, do, mi, sol, do). */
const MAJOR = [0, 4, 7, 12, 16, 19, 24];
/** Frequence a « semi » demi-tons de base. */
const st = (base: number, semi: number) => base * Math.pow(2, semi / 12);

export const sfx = {
  /** Clac de levier : choix du nombre de packs, mise en jeu */
  lever() {
    noise(0, 0.05, 1800, 600, 0.3, 2);
    tone(220, 0, 0.09, "square", 0.08, 110);
    tone(1760, 0.06, 0.06, "triangle", 0.06);
  },
  /** Dechirure du sachet, suivie d'un eclat brillant */
  tear() {
    noise(0, 0.32, 900, 5200, 0.45, 0.9);
    noise(0.05, 0.22, 2400, 7000, 0.25, 2);
    tone(1568, 0.2, 0.25, "triangle", 0.06, 2093);
    clink(0.24, 0.05);
  },
  /** Carte retournee : « tic » de roue, plus aigu et plus riche avec la rarete */
  flip(level = 0) {
    noise(0, 0.025, 4000, 2500, 0.2, 5);
    tone(st(523, MAJOR[Math.min(level, 6)]), 0, 0.12, "square", 0.05);
    if (level >= 3) tone(st(1046, MAJOR[Math.min(level, 6)]), 0.03, 0.2, "triangle", 0.05);
  },
  /** Montee de tension avant une carte rare : tics de plus en plus rapides et aigus */
  charge(seconds: number) {
    let t = 0;
    let gap = 0.16;
    while (t < seconds - 0.03) {
      const p = t / seconds;
      tone(st(440, p * 14), t, 0.05, "square", 0.04 + p * 0.04);
      noise(t, 0.02, 5000, 3000, 0.08, 6);
      t += gap;
      gap = Math.max(0.035, gap * 0.88);
    }
    noise(0, seconds, 300, 6000, 0.14, 0.7);
    tone(110, 0, seconds, "sawtooth", 0.05, 440);
    tone(220, 0, seconds, "sine", 0.06, 880);
  },
  /** Revelation d'une carte rare : impact, arpege majeur, cloche ; pieces pour UR / MYTH */
  reveal(level: number) {
    const base = level >= 6 ? 392 : level >= 5 ? 349 : level >= 4 ? 330 : 262;
    tone(80, 0, 0.6, "sine", 0.45, 38);
    noise(0, 0.3, 500, 100, 0.3, 0.8);
    MAJOR.slice(0, level >= 5 ? 7 : 5).forEach((s, i) => tone(st(base, s), 0.03 + i * 0.055, 0.35, "square", 0.05));
    const chordAt = 0.05 + (level >= 5 ? 7 : 5) * 0.055;
    [0, 4, 7, 12].forEach((s) => tone(st(base, s), chordAt, 1.4, "triangle", 0.08));
    bell(st(base, 24), chordAt, 1.6, 0.14);
    if (level >= 5) coinShower(chordAt + 0.05, level >= 6 ? 34 : 18, level >= 6 ? 1.6 : 1, 0.06);
    if (level >= 6) {
      bell(st(base, 31), chordAt + 0.3, 1.8, 0.1);
      [0, 7, 12].forEach((s) => tone(st(base / 2, s), chordAt, 2, "sawtooth", 0.03));
    }
  },
  /** Gros lot : cadeau d'anniversaire, Noel */
  jackpot() {
    const base = 392;
    for (let r = 0; r < 3; r++) MAJOR.forEach((s, i) => tone(st(base, s + r * 2), r * 0.32 + i * 0.04, 0.12, "square", 0.045));
    const at = 1;
    [0, 4, 7, 12, 16].forEach((s) => tone(st(base, s), at, 1.8, "triangle", 0.07));
    tone(st(base / 4, 0), at, 1.2, "sine", 0.35, st(base / 4, -12));
    bell(st(base, 24), at, 2, 0.15);
    bell(st(base, 28), at + 0.15, 1.8, 0.1);
    coinShower(at, 40, 2, 0.065);
  },
  /** Gain de points (quiz, broyage) : ding-ding et quelques pieces */
  coin() {
    bell(1319, 0, 0.5, 0.1);
    bell(1760, 0.08, 0.6, 0.1);
    coinShower(0.1, 5, 0.25, 0.05);
  },
  /** Mauvaise reponse : buzzer grave */
  wrong() {
    tone(150, 0, 0.32, "sawtooth", 0.07, 110);
    tone(155, 0, 0.32, "square", 0.05, 112);
  },
  /** Petit « pop » (nouvelle carte, favori) */
  pop() {
    tone(660, 0, 0.08, "sine", 0.15, 990);
    bell(1975, 0.04, 0.35, 0.05);
  },
};
