import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./avent-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de Noel, version du 2026-12-13 : le calendrier de l'Avent.
// La phrase : le perso est l'illustration d'un calendrier de l'Avent, et la
// porte du jour s'ouvre.
// Construction A, un objet reel. Ses codes : portes predecoupees et numerotees
// dans le desordre, grande porte double du 24, titre en dorure, paillettes
// dorees du vernis, mention d'edition imprimee en bas.
// Le nom est le titre dore du calendrier ; le rang et l'anime sont la mention
// d'edition.
// Animation : la porte du jour (21 au 24, selon le jour de la semaine) s'ouvre,
// une lumiere doree en sort et eclaire l'image, des etincelles montent. A la
// souris, la porte s'ouvre en grand.
// Squelette : des portes fines sur les bords et en bas, rien sur le visage ;
// pas de cadre, pas de plaque.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Portes : x, y, largeur, hauteur, numero, porte en arc */
type Door = [number, number, number, number, number, 0 | 1];
const DOORS: Door[] = [
  [8, 64, 30, 26, 7, 0],
  [22, 104, 26, 30, 15, 1],
  [6, 150, 34, 24, 3, 0],
  [16, 190, 28, 26, 22, 0],
  [178, 60, 30, 32, 12, 1],
  [170, 110, 38, 24, 18, 0],
  [184, 146, 28, 28, 8, 0],
  [174, 186, 34, 26, 23, 0],
  [10, 236, 34, 30, 17, 0],
  [52, 250, 28, 30, 2, 1],
  [86, 234, 48, 54, 24, 0],
  [142, 252, 30, 28, 21, 0],
  [180, 232, 32, 34, 10, 1],
];

/** Contour predecoupe d'une porte */
function outline([x, y, w, h, , arch]: Door) {
  if (!arch) return `M${x + 2} ${y}H${x + w - 2}Q${x + w} ${y} ${x + w} ${y + 2}V${y + h - 2}Q${x + w} ${y + h} ${x + w - 2} ${y + h}H${x + 2}Q${x} ${y + h} ${x} ${y + h - 2}V${y + 2}Q${x} ${y} ${x + 2} ${y}Z`;
  const r = w / 2;
  return `M${x} ${y + h}V${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h}Z`;
}

/** Etoile a quatre branches */
const SPARK = "M0 -5 C0.6 -1.2 1.2 -0.6 5 0 C1.2 0.6 0.6 1.2 0 5 C-0.6 1.2 -1.2 0.6 -5 0 C-1.2 -0.6 -0.6 -1.2 0 -5Z";

/** Paillettes du vernis : sur les bords, jamais sur le visage */
const GLITTER = (() => {
  const r = rng(2412);
  const out: [number, number, number, number][] = [];
  while (out.length < 34) {
    const x = r() * 220;
    const y = 54 + r() * 240;
    if (x > 50 && x < 170 && y < 200) continue;
    out.push([x, y, 0.35 + r() * 0.5, r() * 5]);
  }
  return out;
})();

/** Etincelles qui sortent de la porte ouverte : decalage, retard, taille */
const RISE: [number, number, number][] = [
  [-0.6, 0, 1],
  [0.7, 0.45, 0.7],
  [0.1, 0.9, 0.85],
  [-0.9, 1.35, 0.6],
  [0.9, 1.8, 0.9],
  [-0.2, 2.25, 0.65],
  [0.4, 2.7, 0.75],
];

export function AventDefs(): ReactElement {
  return (
    <>
      <linearGradient id="av-gold" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fff4c9"], [0.32, "#f4cd68"], [0.55, "#b98a2c"], [0.78, "#ffe39a"], [1, "#a8741f"]]} />
      </linearGradient>
      <linearGradient id="av-wrap" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff1b8"], [0.4, "#e2a93c"], [0.7, "#8f5f16"], [1, "#f7d57a"]]} />
      </linearGradient>
      <symbol id="av-spark" viewBox="-5 -5 10 10">
        <path d={SPARK} />
      </symbol>
    </>
  );
}

export function Avent({ card, day }: P) {
  const today = Math.min(24, 20 + day);
  const open = DOORS.find((d) => d[4] === today) ?? DOORS[DOORS.length - 1];
  const [ox, oy, ow, oh, , oarch] = open;
  const size = Math.min(30, 194 / (card.name.length * 0.56));
  const pos = (x: number, y: number, w: number, h: number): CSSProperties => ({
    left: `${f2(x / 2.2)}%`,
    top: `${f2(y / 3.07)}%`,
    width: `${f2(w / 2.2)}%`,
    height: `${f2(h / 3.07)}%`,
  });
  return (
    <div className="sk sk-av">
      <Win x={0} y={0} w={220} h={307} className="av-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="av-shade" />

      {/* La lumiere de la porte ouverte, sur l'image */}
      <i className="av-glow" style={{ left: `${f2((ox + ow / 2) / 2.2)}%`, top: `${f2((oy + oh / 2) / 3.07)}%` }} />

      {/* Portes predecoupees, paillettes */}
      <Layer className="av-doors">
        {DOORS.filter((d) => d !== open).map((d) => {
          const [x, y, w, h, n] = d;
          const fs = Math.min(w, h) * (n === 24 ? 0.46 : 0.4);
          return (
            <g key={n}>
              <path d={outline(d)} className="av-cut-shadow" />
              <path d={outline(d)} className="av-cut" />
              {n === 24 && <path d={`M${x + w / 2} ${y + 1}V${y + h - 1}M${x + w / 2 - 3} ${y + h / 2 + 8}v3M${x + w / 2 + 3} ${y + h / 2 + 8}v3`} className="av-cut av-leaf" />}
              <text x={x + w / 2} y={y + h / 2 + fs * 0.36 - (n === 24 ? 4 : 0)} fontSize={f2(fs)} className="av-num">
                {n}
              </text>
            </g>
          );
        })}
        {GLITTER.map(([x, y, s, w], i) => (
          <use key={i} href="#av-spark" x={f2(x - 5 * s)} y={f2(y - 5 * s)} width={f2(10 * s)} height={f2(10 * s)} className="av-glit" style={{ animationDelay: `${f2(w)}s` }} />
        ))}
      </Layer>

      {/* La porte du jour : le creux, la friandise, le battant */}
      <div className={`av-day ${oarch ? "is-arch" : ""}`} style={{ ...pos(ox, oy, ow, oh), "--r": `${f2(ow / 20)}em`, "--fs": `${f2((Math.min(ow, oh) * (today === 24 ? 0.5 : 0.46)) / 10)}em` } as CSSProperties}>
        <div className="av-hole">
          <svg viewBox="-10 -10 20 20" className="av-treat" aria-hidden>
            <path d="M0 -8.5 L2.4 -3 L8.3 -2.6 L3.8 1.3 L5.2 7.2 L0 4.1 L-5.2 7.2 L-3.8 1.3 L-8.3 -2.6 L-2.4 -3Z" fill="url(#av-wrap)" />
            <path d="M0 -8.5 L0 4.1 M2.4 -3 L-3.8 1.3 M-2.4 -3 L3.8 1.3" stroke="#fff6cf" strokeWidth="0.35" opacity="0.7" />
          </svg>
          <div className="av-rise">
            {RISE.map(([x, w, s], i) => (
              <svg key={i} viewBox="-5 -5 10 10" style={{ "--x": `${x}em`, animationDelay: `${w}s`, width: `${s}em` } as CSSProperties}>
                <use href="#av-spark" x="-5" y="-5" width="10" height="10" />
              </svg>
            ))}
          </div>
        </div>
        <div className="av-flap">
          <div className="av-front">
            <div className="av-copy" style={{ left: `${f2((-ox / ow) * 100)}%`, top: `${f2((-oy / oh) * 100)}%`, width: `${f2((220 / ow) * 100)}%`, height: `${f2((307 / oh) * 100)}%` }}>
              <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
            </div>
            <b className="av-front-num">{today}</b>
          </div>
          <div className="av-back" />
        </div>
      </div>

      {/* Titre en dorure */}
      <Layer className="av-title">
        <text x="110" y="21" className="av-kicker">
          CALENDRIER DE L'AVENT
        </text>
        <text x="110" y={f2(27 + size * 0.82)} fontSize={f2(size)} className="av-name av-name-under">
          {card.name}
        </text>
        <text x="110" y={f2(27 + size * 0.82)} fontSize={f2(size)} className="av-name">
          {card.name}
        </text>
      </Layer>

      {/* Mention d'edition */}
      <div className="av-print">
        <span className="fr-line">{card.anime || "—"}</span>
        <b>{rankTxt(card.rank)}</b>
      </div>
    </div>
  );
}
