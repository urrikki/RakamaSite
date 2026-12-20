import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./brasier-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Brasier » (id hublot), version 1 du 2026-12-16.
// Remplace Invocation (1/1), qui remplacait Concert et Finale (1/1).
// Le pendant du Palais de glace : la ou le givre pousse des bords, ici le feu
// monte des bords et transforme l'image (lumiere orangee, chaleur).
// Planche de tendance (le perso dans le feu, scene de combat d'anime) :
// langues de feu qui montent du bas et des coins, braises et etincelles qui
// s'envolent, cendres, lumiere orange par en dessous, contre-jour rouge, air
// qui ondule, metal chauffe au rouge.
// Construction :
//   - l'image plein cadre, eclairee d'orange par le bas, assombrie en bas ;
//   - le feu : trois epaisseurs de flammes (rouge, orange, jaune), hautes dans
//     les coins du bas, basses au milieu, deformees par un bruit calcule ;
//   - braises qui montent, cendres qui tombent ;
//   - en haut a droite, le rang sur un sceau de fer rougi ;
//   - le nom en lettres de metal en fusion, au-dessus des flammes du milieu.
// Animations :
//   - entree : le feu prend du bas, la lumiere monte ;
//   - boucle : les flammes dansent, les braises montent, la lumiere vacille ;
//   - survol : le feu s'embrase, plus haut et plus vite.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const f2 = (n: number) => n.toFixed(2);

/** Langues de feu le long du bas : hautes dans les coins, basses au milieu */
type Tongue = { d: string; t: number; dl: number; x: number };
function tongues(seed: number, step: number, hMid: number, hSide: number, w: number): Tongue[] {
  const r = rng(seed);
  const out: Tongue[] = [];
  for (let x = -12; x <= 232; x += step * (0.7 + r() * 0.6)) {
    const e = Math.abs(x - 110) / 110;
    const h = hMid + (hSide - hMid) * e ** 2.2 + r() * hMid * 0.6;
    const sway = (r() - 0.5) * w * 1.6 + (x < 110 ? 1 : -1) * e * 6;
    const ww = w * (0.7 + r() * 0.6);
    const y0 = 312;
    const tip: [number, number] = [x + sway, y0 - h];
    out.push({
      d: `M${f2(x - ww)} ${y0} C${f2(x - ww)} ${f2(y0 - h * 0.45)} ${f2(tip[0] - ww * 0.4)} ${f2(y0 - h * 0.7)} ${f2(tip[0])} ${f2(tip[1])} C${f2(tip[0] + ww * 0.5)} ${f2(y0 - h * 0.6)} ${f2(x + ww)} ${f2(y0 - h * 0.4)} ${f2(x + ww)} ${y0} Z`,
      t: 0.7 + r() * 0.9,
      dl: -r() * 2,
      x,
    });
  }
  return out;
}
const RED = tongues(31, 13, 30, 175, 13);
const ORANGE = tongues(47, 11, 20, 120, 10);
const YELLOW = tongues(59, 10, 11, 70, 7);

/** Braises qui montent */
const EMBERS = (() => {
  const r = rng(77);
  return Array.from({ length: 22 }, (_, i) => {
    const x = r() < 0.5 ? r() * 40 : 180 + r() * 40;
    return { x: (x / 220) * 100, s: 0.12 + r() * 0.22, d: 3 + r() * 4, w: -r() * 7, dx: (r() - 0.5) * 4, i };
  });
})();

export function BrasierDefs(): ReactElement {
  return (
    <>
      <filter id="bz-fire" x="-10" y="80" width="240" height="240" filterUnits="userSpaceOnUse">
        <feTurbulence type="fractalNoise" baseFrequency="0.05 0.12" numOctaves="3" seed="3" result="n">
          <animate attributeName="baseFrequency" values="0.05 0.12;0.055 0.15;0.046 0.13;0.05 0.12" dur="2.6s" repeatCount="indefinite" />
        </feTurbulence>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="20" xChannelSelector="R" yChannelSelector="G" result="d" />
        <feGaussianBlur in="d" stdDeviation="1.3" />
      </filter>
      <linearGradient id="bz-red" gradientUnits="userSpaceOnUse" x1="0" y1="312" x2="0" y2="130">
        <Stops s={[[0, "#8a0e04"], [0.4, "#d8280a"], [0.8, "rgba(230,60,10,0.6)"], [1, "rgba(230,60,10,0)"]]} />
      </linearGradient>
      <linearGradient id="bz-orange" gradientUnits="userSpaceOnUse" x1="0" y1="312" x2="0" y2="190">
        <Stops s={[[0, "#ff5a0a"], [0.5, "#ff8a1a"], [0.85, "rgba(255,150,40,0.7)"], [1, "rgba(255,170,40,0)"]]} />
      </linearGradient>
      <linearGradient id="bz-yellow" gradientUnits="userSpaceOnUse" x1="0" y1="312" x2="0" y2="235">
        <Stops s={[[0, "#fffbe0"], [0.35, "#ffe36a"], [0.75, "#ffb52a"], [1, "rgba(255,190,60,0)"]]} />
      </linearGradient>
      <radialGradient id="bz-seal" cx="0.4" cy="0.35" r="0.75">
        <Stops s={[[0, "#ffe0a0"], [0.25, "#ff8a2a"], [0.6, "#b82808"], [1, "#3a0802"]]} />
      </radialGradient>
    </>
  );
}

const draw = (list: Tongue[], fill: string, cls: string) =>
  list.map((t, i) => (
    <path key={i} className={cls} d={t.d} fill={fill} style={{ "--t": `${t.t.toFixed(2)}s`, "--d": `${t.dl.toFixed(2)}s` } as CSSProperties} />
  ));

export function Brasier({ card, day }: P) {
  const rank = rankTxt(card.rank);
  return (
    <div className="sk sk-bz">
      <Win x={0} y={0} w={220} h={307} className="bz-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="bz-heat" />
      <Layer className="bz-fire">
        <g filter="url(#bz-fire)">
          <g className="bz-rise">{draw(RED, "url(#bz-red)", "bz-t")}</g>
          <g className="bz-rise">{draw(ORANGE, "url(#bz-orange)", "bz-t")}</g>
          <g className="bz-rise">{draw(YELLOW, "url(#bz-yellow)", "bz-t")}</g>
        </g>
      </Layer>
      <div className="bz-embers" aria-hidden>
        {EMBERS.map((e) => (
          <i
            key={e.i}
            style={{ left: `${e.x.toFixed(1)}%`, width: `${e.s.toFixed(2)}em`, height: `${e.s.toFixed(2)}em`, animationDuration: `${e.d.toFixed(1)}s`, animationDelay: `${e.w.toFixed(1)}s`, "--dx": `${e.dx.toFixed(1)}em` } as CSSProperties}
          />
        ))}
      </div>
      <Layer className="bz-ui">
        <g transform="translate(192 26)">
          <circle r="17" fill="#1a0402" opacity="0.5" transform="translate(1 1.5)" />
          <circle r="16" fill="url(#bz-seal)" stroke="#2a0602" strokeWidth="0.8" />
          <circle r="12.6" fill="none" stroke="#ffcf80" strokeWidth="0.5" opacity="0.7" />
          <text className="bz-rank" y="2.6" textAnchor="middle" fill="#fff2d0">
            {rank}
          </text>
        </g>
      </Layer>
      <div className="bz-txt">
        <div className="bz-name fr-line" style={{ fontSize: fit(card.name, 2, 12, 1) }}>
          {card.name}
        </div>
        <div className="bz-anime fr-line">
          {card.anime || "—"} · jour {day}
        </div>
      </div>
    </div>
  );
}
