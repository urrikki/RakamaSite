import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./alu-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Paques ». Version 12 du 2026-12-16 : l'oeuf qu'on deballe.
// Pourquoi les versions 1 a 11 sont restees sous les 25 acceptees : elles
// etaient faites d'objets dessines en quelques formes (herbe en lames, oeufs
// plats, lapin, cloches) : du clip-art a cote d'une image d'anime. Les
// acceptees reposent sur une matiere ou un graphisme travailles (givre qui
// pousse, stores, magazine, interface de jeu).
// Planche de tendance : l'oeuf en chocolat emballe de papier d'alu dore,
// froisse, qu'on dechire pour trouver la surprise ; l'epaisseur de la
// coquille de chocolat au bord de la dechirure ; le dos argente du papier qui
// rebique ; le macaron dore du chocolatier ; le prenom en chocolat.
// Idee : le perso est la surprise. La carte est l'oeuf deballe : il reste du
// papier dore froisse dans les coins, la dechirure laisse voir la coquille de
// chocolat, l'image est dedans, presque entiere.
// Construction :
//   - l'image plein cadre ;
//   - la coquille : un bord de chocolat d'epaisseur variable autour de la
//     grande ouverture, avec son reflet ;
//   - le papier d'alu : rendu par lumiere sur une texture froissee (filtre
//     calcule une fois), dechire en dents fines, plus large dans les coins ;
//   - en haut a droite, un pan de papier rebique et montre son dos argente ;
//   - en bas a droite, le macaron dore du chocolatier (le rang au centre) ;
//   - en bas a gauche, le prenom en chocolat moule.
// Animations :
//   - entree : l'ouverture se dechire depuis le centre ;
//   - boucle : un reflet de lumiere glisse sur le papier, des eclats brillent,
//     le pan de papier bouge un peu ;
//   - survol : le pan se souleve, le reflet suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const f2 = (n: number) => n.toFixed(2);
const CX = 110;
const CY = 152;
const N = 140;

/** Rayon de l'ouverture : un super-ovale large, plus echancre en haut a gauche et en bas a droite */
function baseR(t: number): [number, number] {
  const c = Math.cos(t);
  const s = Math.sin(t);
  const p = 2.05;
  const k = Math.pow(Math.pow(Math.abs(c) / 113, p) + Math.pow(Math.abs(s) / 160, p), -1 / p);
  // coins plus couverts en haut a droite et en bas a droite
  const corner = 1 - 0.1 * Math.max(0, Math.cos(t + Math.PI / 3.2)) ** 4 - 0.13 * Math.max(0, Math.cos(t - Math.PI / 3.6)) ** 4;
  return [c * k * corner, s * k * corner];
}
const { CHOC_HOLE, FOIL_HOLE, FOIL_HOLE_0, CHOC_HOLE_0 } = (() => {
  const r = rng(404);
  const choc: string[] = [];
  const foil: string[] = [];
  const choc0: string[] = [];
  const foil0: string[] = [];
  for (let i = 0; i < N; i++) {
    const t = (i / N) * Math.PI * 2;
    const [bx, by] = baseR(t);
    const wob = 1 + 0.025 * Math.sin(t * 5 + 1) + 0.012 * Math.sin(t * 13);
    const cx = bx * wob;
    const cy = by * wob;
    // le papier dechire plus loin que le chocolat : dents fines et irregulieres
    const tear = 1.018 + 0.022 * r() + (i % 2 ? 0.02 : 0) + 0.012 * Math.sin(t * 7);
    choc.push(`${f2(CX + cx)} ${f2(CY + cy)}`);
    foil.push(`${f2(CX + cx * tear)} ${f2(CY + cy * tear)}`);
    choc0.push(`${f2(CX + cx * 0.04)} ${f2(CY + cy * 0.04)}`);
    foil0.push(`${f2(CX + cx * tear * 0.04)} ${f2(CY + cy * tear * 0.04)}`);
  }
  const close = (a: string[]) => `M${a.join(" L")} Z`;
  return { CHOC_HOLE: close(choc), FOIL_HOLE: close(foil), CHOC_HOLE_0: close(choc0), FOIL_HOLE_0: close(foil0) };
})();
const FULL = "M-10 -10 H230 V317 H-10 Z";

/** Eclats de lumiere sur le papier, dans les coins */
const GLINTS: [number, number, number][] = [
  [14, 18, 1], [200, 12, 0.8], [208, 290, 1.1], [10, 296, 0.9], [196, 40, 0.7], [24, 268, 0.8],
];
const star = "M0 -4 L0.7 -0.7 L4 0 L0.7 0.7 L0 4 L-0.7 0.7 L-4 0 L-0.7 -0.7 Z";

/** Le pan de papier qui rebique, en haut a droite */
const FLAP_BACK = "M162 -2 C172 12 186 22 200 24 C206 26 212 32 216 40 C206 34 192 32 180 26 C170 20 164 10 162 -2 Z";

export function AluDefs(): ReactElement {
  return (
    <>
      {/* papier d'alu dore froisse : texture de froissage eclairee, rendue une fois */}
      <filter id="uf-foil" x="0" y="0" width="220" height="307" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feTurbulence type="turbulence" baseFrequency="0.07 0.09" numOctaves="3" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="h" />
        <feDiffuseLighting in="h" surfaceScale="3.2" diffuseConstant="1" lightingColor="#ffffff" result="d">
          <feDistantLight azimuth="225" elevation="55" />
        </feDiffuseLighting>
        <feSpecularLighting in="h" surfaceScale="3.2" specularConstant="1.1" specularExponent="18" lightingColor="#fffbe8" result="s">
          <fePointLight x="40" y="20" z="90">
            <animate attributeName="x" values="-40;260;-40" dur="9s" repeatCount="indefinite" />
            <animate attributeName="y" values="10;120;10" dur="9s" repeatCount="indefinite" />
          </fePointLight>
        </feSpecularLighting>
        <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
        <feComposite in="d" in2="SourceAlpha" operator="in" result="d2" />
        <feComposite in="d2" in2="SourceGraphic" operator="arithmetic" k1="0.85" k2="0" k3="0.4" k4="0" result="m" />
        <feComposite in="s2" in2="m" operator="arithmetic" k1="0" k2="0.8" k3="1" k4="0" />
      </filter>
      {/* l'impression du papier : petits oeufs roses et bleus, lapins blancs, comme sur un vrai emballage */}
      <pattern id="uf-print" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
        <rect width="30" height="30" fill="#f0bc3a" />
        <g transform="translate(7.5 8)">
          <path d="M0 -4.6 C2.6 -4.6 3.6 -1.4 3.6 0.8 C3.6 3.2 2 4.6 0 4.6 C-2 4.6 -3.6 3.2 -3.6 0.8 C-3.6 -1.4 -2.6 -4.6 0 -4.6 Z" fill="#f2709e" />
          <path d="M-3.4 0 L-2 -1 L-0.7 0 L0.7 -1 L2 0 L3.4 -1" fill="none" stroke="#fff" strokeWidth="0.7" />
        </g>
        <g transform="translate(22.5 23) rotate(20)">
          <path d="M0 -4.6 C2.6 -4.6 3.6 -1.4 3.6 0.8 C3.6 3.2 2 4.6 0 4.6 C-2 4.6 -3.6 3.2 -3.6 0.8 C-3.6 -1.4 -2.6 -4.6 0 -4.6 Z" fill="#4aa8ec" />
          <circle cx="-1.2" cy="-0.5" r="0.7" fill="#fff" />
          <circle cx="1.3" cy="1.4" r="0.7" fill="#fff" />
          <circle cx="0.6" cy="-2.6" r="0.6" fill="#fff" />
        </g>
        <g transform="translate(22 8)" fill="#ffffff">
          <ellipse cx="-1.3" cy="-3.4" rx="0.9" ry="2.6" transform="rotate(-12 -1.3 -3.4)" />
          <ellipse cx="1.3" cy="-3.4" rx="0.9" ry="2.6" transform="rotate(12 1.3 -3.4)" />
          <circle r="2.4" />
        </g>
        <g transform="translate(8 23)" fill="#ffffff">
          <ellipse cx="-1.3" cy="-3.4" rx="0.9" ry="2.6" transform="rotate(-12 -1.3 -3.4)" />
          <ellipse cx="1.3" cy="-3.4" rx="0.9" ry="2.6" transform="rotate(12 1.3 -3.4)" />
          <circle r="2.4" />
        </g>
      </pattern>
      <linearGradient id="uf-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff0b0"], [0.2, "#e8b83a"], [0.45, "#fff2c0"], [0.65, "#c98a14"], [0.85, "#f6d06a"], [1, "#8a5a06"]]} />
      </linearGradient>
      <linearGradient id="uf-choc" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="307">
        <Stops s={[[0, "#5a2a0c"], [0.3, "#7a3e16"], [0.5, "#4a2008"], [0.75, "#7a3e16"], [1, "#3a1804"]]} />
      </linearGradient>
      <linearGradient id="uf-back" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fafaf6"], [0.35, "#c8ccd2"], [0.55, "#f4f6f8"], [0.8, "#9aa0a8"], [1, "#dfe2e6"]]} />
      </linearGradient>
      <radialGradient id="uf-seal" cx="0.38" cy="0.32" r="0.75">
        <Stops s={[[0, "#fff6c8"], [0.35, "#f2c33a"], [0.7, "#c88a10"], [1, "#7a4e04"]]} />
      </radialGradient>
      <path id="uf-seal-arc" d="M-15 0 A15 15 0 1 1 15 0 A15 15 0 1 1 -15 0" />
    </>
  );
}

export function Alu({ card, day }: P) {
  const rank = rankTxt(card.rank);
  return (
    <div className="sk sk-uf">
      <Win x={0} y={0} w={220} h={307} className="uf-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* la coquille de chocolat au bord de l'ouverture */}
      <Layer className="uf-shell">
        <path className="uf-choc" d={`${FULL} ${CHOC_HOLE}`} fillRule="evenodd" fill="url(#uf-choc)" style={{ "--d0": `path("${FULL} ${CHOC_HOLE_0}")` } as CSSProperties} />
        <path className="uf-choc-rim" d={CHOC_HOLE} fill="none" stroke="#c08a5a" strokeWidth="0.9" opacity="0.8" />
        <path className="uf-choc-in" d={CHOC_HOLE} fill="none" stroke="#1a0800" strokeWidth="3" opacity="0.35" />
      </Layer>
      {/* le papier d'alu dore, froisse, dechire */}
      <Layer className="uf-wrap">
        <path className="uf-foil" d={`${FULL} ${FOIL_HOLE}`} fillRule="evenodd" fill="url(#uf-print)" filter="url(#uf-foil)" style={{ "--d0": `path("${FULL} ${FOIL_HOLE_0}")` } as CSSProperties} />
        <path className="uf-edge" d={FOIL_HOLE} fill="none" stroke="#fff4c8" strokeWidth="0.6" opacity="0.8" />
        {GLINTS.map(([x, y, s], i) => (
          <path key={i} className="uf-glint" d={star} fill="#fff" transform={`translate(${x} ${y}) scale(${s})`} style={{ "--i": i } as CSSProperties} />
        ))}
        {/* le pan qui rebique : dos argente */}
        <g className="uf-flap">
          <path d={FLAP_BACK} fill="url(#uf-back)" stroke="#8a9098" strokeWidth="0.4" />
          <path d="M168 4 C176 14 188 20 198 22" fill="none" stroke="#ffffff" strokeWidth="0.8" opacity="0.8" />
        </g>
        {/* le macaron du chocolatier */}
        <g transform="translate(190 276)" className="uf-seal">
          <circle r="21" fill="#5a3204" opacity="0.35" transform="translate(1.2 1.8)" />
          {Array.from({ length: 24 }, (_, i) => (
            <circle key={i} r="2.4" cx={f2(19.6 * Math.cos((i / 24) * Math.PI * 2))} cy={f2(19.6 * Math.sin((i / 24) * Math.PI * 2))} fill="url(#uf-seal)" />
          ))}
          <circle r="19.6" fill="url(#uf-seal)" stroke="#8a5a06" strokeWidth="0.5" />
          <circle r="16.4" fill="none" stroke="#7a4e04" strokeWidth="0.4" />
          <text className="uf-seal-txt" fill="#5a3204">
            <textPath href="#uf-seal-arc" startOffset="0">
              JOYEUSES PÂQUES · ÉDITION 2027 ·
            </textPath>
          </text>
          <text className="uf-seal-rank" y="2.8" textAnchor="middle" fill="#4a2a02">
            {rank}
          </text>
        </g>
      </Layer>
      <div className="uf-txt">
        <div className="uf-name fr-line" style={{ fontSize: fit(card.name, 1.9, 12, 1) }}>
          {card.name}
        </div>
        <div className="uf-anime fr-line">
          {card.anime || "—"} · jour {day}
        </div>
      </div>
    </div>
  );
}
