import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, rankTxt, rng, starPts } from "../kit";
import { f2 } from "../trace";
import "./karaoke-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Fete de la musique », version du 2026-12-13.
// La phrase : le perso est dans le clip du karaoke, et son nom est la ligne
// qu'on chante.
// Construction A, un ecran qui existe : un karaoke japonais. Ses codes : les
// barres de justesse en haut, qui se remplissent quand la note est tenue ; la
// ligne de chant qui avance ; le numero de la chanson ; les paroles sur deux
// lignes decalees, blanches puis colorees a mesure qu'on chante ; les trois
// points du depart ; la note sur 100 a la fin.
// Le nom : les paroles. Le rang : le numero de la chanson.
// Animation : une seule valeur, --k, fait avancer le chant, les barres et les
// paroles ensemble ; a la fin, la note tombe. Au survol, on chante a la souris.
// Squelette : partition en haut, paroles en escalier en bas, rien au milieu.
// Ancienne version : frames/archive/scene-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Portee : 12 a 208 en largeur, 5 hauteurs */
const X0 = 12;
const X1 = 208;
const TOP = 26;
const STEP = 6.2;
/** Melodie : une suite de notes, longueur et hauteur, propre a chaque carte */
function melody(seed: number): [number, number, number][] {
  const r = rng(seed % 9973 || 5);
  const out: [number, number, number][] = [];
  let x = X0 + 2;
  let h = 2;
  while (x < X1 - 10) {
    const w = Math.min(9 + r() * 21, X1 - 3 - x);
    out.push([x, TOP + h * STEP, w]);
    x += w + (r() < 0.25 ? 6 : 2.2);
    const jump = (1 + Math.floor(r() * 2.2)) * (r() < 0.5 ? -1 : 1);
    h = h + jump < 0 || h + jump > 5 ? h - jump : h + jump;
    h = Math.max(0, Math.min(5, h));
  }
  return out;
}

export function KaraokeDefs(): ReactElement {
  return (
    <>
      <linearGradient id="kok-gold" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff6c4"], [0.45, "#ffd23c"], [1, "#ff9d1c"]]} />
      </linearGradient>
    </>
  );
}

export function Karaoke({ card, seed }: P) {
  const notes = melody(seed);
  const bars = notes.map(([x, y, w], i) => <rect key={i} x={f2(x)} y={f2(y)} width={f2(w)} height="4.2" rx="2.1" />);
  const stars = notes.map(([x, y, w], i) => <polygon key={i} points={starPts(x + w - 1, y, 4, i % 2 ? 5.4 : 4, 0.9)} />);
  const words = card.name.split(" ");
  const long = card.name.length > 13 && words.length > 1;
  const lines = long ? [words[0], words.slice(1).join(" ")] : [card.name];
  const size = Math.min(3.5, 31 / Math.max(...lines.map((l) => l.length + 0.8)));
  const mark = rng(seed + 11)();
  const score = (93 + mark * 6.9).toFixed(3);
  const sung = (cls: string) => (
    <div className={`kok-name ${cls}`} style={{ fontSize: `${f2(size)}em` }} aria-hidden={cls === "is-sung" || undefined}>
      {lines.map((l, i) => (
        // Une ligne apres l'autre : chaque ligne occupe sa part du chant
        <span key={i} style={{ marginLeft: i ? "0.9em" : 0, "--in": `calc((var(--k) - ${(i * 100) / lines.length}%) * ${lines.length})` } as CSSProperties}>
          {l}
          <svg aria-hidden>
            <text className="is-edge" x="0.14em" y="0.94em">
              {l}
            </text>
            <text x="0.14em" y="0.94em">
              {l}
            </text>
          </svg>
        </span>
      ))}
    </div>
  );
  return (
    <div className="sk sk-kok">
      <Win x={0} y={0} w={220} h={307} className="kok-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="kok-room" />
      <i className="kok-shade" />
      <div className="kok-play">
        {/* La partition */}
        <div className="kok-score">
          <Layer>
            <path className="kok-staff" d={[0, 1, 2, 3, 4, 5].map((i) => `M0 ${f2(TOP + 2.1 + i * STEP)} H220`).join(" ")} />
            <g className="kok-off">{bars}</g>
          </Layer>
          <Layer className="kok-on">
            <g>{bars}</g>
            <g className="kok-stars">{stars}</g>
          </Layer>
          <i className="kok-head" />
          {/* La voix : le bout de note qu'on est en train de tenir */}
          <Layer className="kok-voice">{bars}</Layer>
        </div>
        <div className="kok-num">
          <small>曲番号</small>
          {rankTxt(card.rank)}
        </div>

        {/* Les paroles */}
        <div className="kok-lyrics">
          <div className="kok-dots" aria-hidden>
            <b />
            <b />
            <b />
          </div>
          <div className="kok-line">
            {sung("is-rest")}
            {sung("is-sung")}
          </div>
          <div className="kok-anime fr-line">{card.anime || "—"}</div>
        </div>
      </div>

      {/* La note de la fin */}
      <div className="kok-end" aria-hidden>
        <svg viewBox="-100 -60 200 120" className="kok-rays">
          {Array.from({ length: 20 }, (_, i) => (
            <path key={i} d="M0 0 L-4 -120 H4 Z" transform={`rotate(${i * 18})`} fill="url(#kok-gold)" opacity={i % 2 ? 0.35 : 0.16} />
          ))}
        </svg>
        <svg viewBox="0 0 200 60" className="kok-mark">
          {["is-out", "is-in"].map((c) => (
            <text key={c} className={c} x="100" y="46" textAnchor="middle">
              {score}
              <tspan className="kok-pt" dx="3">
                点
              </tspan>
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}
