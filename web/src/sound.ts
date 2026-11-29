// Effets sonores synthetises (WebAudio) : aucun fichier a telecharger.
// Le contexte audio n'est cree qu'au premier geste du joueur (regle des navigateurs).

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
    master.gain.value = 0.55;
    master.connect(ctx.destination);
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

export const sfx = {
  /** Dechirure du sachet */
  tear() {
    noise(0, 0.32, 900, 5200, 0.45, 0.9);
    noise(0.05, 0.22, 2400, 7000, 0.25, 2);
  },
  /** Petit clic de carte retournee (la hauteur monte avec la rarete) */
  flip(level = 0) {
    tone(520 + level * 90, 0, 0.07, "triangle", 0.18, 380 + level * 60);
    noise(0, 0.05, 3000, 1500, 0.12, 3);
  },
  /** Montee de tension avant une carte rare */
  charge(seconds: number) {
    tone(140, 0, seconds, "sawtooth", 0.06, 520);
    tone(280, 0, seconds, "sine", 0.08, 1040);
  },
  /** Revelation d'une carte rare : plus fort pour UR / MYTH */
  reveal(level: number) {
    const base = level >= 5 ? 392 : level >= 4 ? 330 : 262;
    tone(70, 0, 0.5, "sine", 0.4, 40);
    noise(0, 0.25, 400, 120, 0.25, 0.8);
    [1, 1.25, 1.5, 2].forEach((m, i) => tone(base * m, 0.04 + i * 0.07, 0.9, "triangle", 0.12));
    if (level >= 5) [2.5, 3].forEach((m, i) => tone(base * m, 0.36 + i * 0.08, 1.2, "sine", 0.08));
  },
  /** Gain de points (quiz, broyage) */
  coin() {
    tone(988, 0, 0.09, "square", 0.08);
    tone(1319, 0.08, 0.28, "square", 0.08);
  },
  /** Mauvaise reponse */
  wrong() {
    tone(180, 0, 0.18, "square", 0.08, 120);
  },
  /** Petit « pop » (nouvelle carte, favori) */
  pop() {
    tone(660, 0, 0.08, "sine", 0.15, 990);
  },
};
