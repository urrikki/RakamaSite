import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import "./plage-v2.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Plage » (id riso, mi-aout), 2026-12-14, demarche d'Urrikki.
// Remplace « Lanternes celestes » (1/1).
//
// Planche de tendance : sable chaud, sable mouille plus sombre ; vagues, ecume,
// reflets du soleil sur l'eau ; coquillages, etoile de mer ; palmier et ombre
// des palmes ; parasol raye ; serviette ; lunettes de soleil ; glace qui fond ;
// ballon de plage ; chateau de sable et son petit drapeau ; mouettes ; soleil de
// plomb, eclat, halo ; turquoise et jaune ; ecrire son nom dans le sable.
//
// Construction : le perso est a la plage, en plein soleil d'aout.
//   - Pas de bordure : l'image en plein cadre, chauffee par le soleil (eclat en
//     haut a droite) ; deux palmes au premier plan, le long du bord haut et du
//     bord gauche, loin du visage.
//   - En bas, une bande de plage : sable sec, sable mouille, ecume. Le nom est
//     ecrit au doigt dans le sable ; le rang est sur le drapeau d'un chateau de
//     sable ; l'anime et le jour sont traces plus petit. Etoile de mer et
//     coquillages.
//   - Typo : Caveat Brush (ecrit au doigt) ; Sora pour le reste.
// Animations :
//   - boucle : la vague monte, couvre le bas du nom, se retire en laissant le
//     sable mouille ; les palmes se balancent ; une mouette passe ;
//     l'eau scintille ;
//   - survol : une grosse vague monte, l'eclat du soleil s'intensifie.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Une palme : nervure centrale et folioles calculees le long */
const frond = (x0: number, y0: number, len: number, ang: number, bend: number) => {
  const a = (ang * Math.PI) / 180;
  const pt = (t: number) => {
    const s = t * len;
    const b = bend * t * t;
    return [x0 + Math.cos(a) * s - Math.sin(a) * b, y0 + Math.sin(a) * s + Math.cos(a) * b] as const;
  };
  let leaves = "";
  for (let i = 2; i < 16; i++) {
    const t = i / 16;
    const [x, y] = pt(t);
    const [x2, y2] = pt(t + 0.02);
    const dx = x2 - x;
    const dy = y2 - y;
    const l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l;
    const ny = dx / l;
    const w = 26 * Math.sin(Math.PI * t) + 5;
    for (const side of [1, -1]) {
      const tx = x + nx * w * side + dx * 3;
      const ty = y + ny * w * side + dy * 3 + 9;
      leaves += `M${x.toFixed(1)} ${y.toFixed(1)} Q${(x + nx * w * 0.5 * side - dy).toFixed(1)} ${(y + ny * w * 0.5 * side + dx).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)} Q${(x + nx * w * 0.4 * side + dx * 2).toFixed(1)} ${(y + ny * w * 0.4 * side + dy * 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} Z `;
    }
  }
  const [ex, ey] = pt(1);
  const [mx, my] = pt(0.5);
  return { leaves, rib: `M${x0} ${y0} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}` };
};
const FRONDS = [frond(-10, -8, 128, 6, 22), frond(-8, -10, 132, 76, -22)];

/** Crete d'ecume, une vague le long du bas */
const foam = (seed: number, amp: number, step: number) => {
  const r = rng(seed);
  let d = "M-20 0";
  for (let x = -20; x < 260; x += step) {
    const a = (r() - 0.3) * amp;
    d += ` Q${(x + step / 2).toFixed(1)} ${(-amp - a).toFixed(1)} ${(x + step).toFixed(1)} ${((r() - 0.5) * amp).toFixed(1)}`;
  }
  return d;
};
const FOAM = foam(5, 4, 13);
const FOAM2 = foam(8, 3, 9);

/** Grains et petites pierres du sable */
const GRAINS = (() => {
  const r = rng(61);
  return Array.from({ length: 70 }, () => [r() * 220, 252 + r() * 55, 0.35 + r() * 0.6, r() < 0.5 ? "#c49a5a" : "#fff4d8"] as const);
})();

/** Scintillements sur l'eau */
const GLINTS = (() => {
  const r = rng(12);
  return Array.from({ length: 7 }, () => ({ x: 20 + r() * 180, y: 256 + r() * 10, d: -r() * 3 }));
})();

export function PlageDefs(): ReactElement {
  return (
    <>
      <linearGradient id="bh-sand" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f6dfab" />
        <stop offset="0.5" stopColor="#efcf8e" />
        <stop offset="1" stopColor="#e2b874" />
      </linearGradient>
      <linearGradient id="bh-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2fc6d6" stopOpacity="0.7" />
        <stop offset="0.25" stopColor="#5fd8e0" stopOpacity="0.6" />
        <stop offset="1" stopColor="#1fa6c0" stopOpacity="0.85" />
      </linearGradient>
      <linearGradient id="bh-leaf" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3f8f2a" />
        <stop offset="0.5" stopColor="#2c6e1e" />
        <stop offset="1" stopColor="#1d4f14" />
      </linearGradient>
    </>
  );
}

export function Plage({ card, day }: P) {
  return (
    <div className="sk sk-bh">
      <Win x={0} y={0} w={220} h={307} className="bh-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Soleil d'aout : chaleur, eclat en haut a droite */}
      <i className="bh-heat" />
      <i className="bh-sun" />
      {/* La plage : sable sec, sable mouille, vague et ecume */}
      <Layer className="bh-beach">
        <path d="M0 240 C30 236 70 246 110 250 C150 254 190 252 220 258 V307 H0 Z" fill="#fff2cf" opacity="0.7" transform="translate(0 -2)" />
        <path d="M0 240 C30 236 70 246 110 250 C150 254 190 252 220 258 V307 H0 Z" fill="url(#bh-sand)" />
        {[262, 276, 300].map((y, i) => (
          <path key={y} d={`M${i * 10} ${y} C50 ${y - 4} 110 ${y + 5} 220 ${y - 2}`} fill="none" stroke="#c49a5a" strokeWidth="0.7" opacity="0.45" />
        ))}
        {[
          [96, 302, -20],
          [108, 296, -20],
          [118, 288, -24],
          [132, 284, -24],
        ].map(([x, y, a], i) => (
          <ellipse key={i} cx={x} cy={y} rx="2.6" ry="4.6" fill="#c49a5a" opacity="0.4" transform={`rotate(${a + (i % 2 ? 8 : 0)} ${x} ${y})`} />
        ))}
        {GRAINS.map(([x, y, r, c], i) => (
          <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={r.toFixed(2)} fill={c} opacity="0.7" />
        ))}
        <g className="bh-wet">
          <path d="M0 286 C60 280 140 290 220 282 V307 H0 Z" fill="#b98a4e" opacity="0.35" />
        </g>
        {/* chateau de sable et son drapeau (le rang) */}
        <g transform="translate(178 268)">
          <path d="M-18 22 V4 H-14 V0 H-10 V4 H-6 V-4 H-2 V-10 H2 V-4 H6 V4 H10 V0 H14 V4 H18 V22 Z" fill="#e6c07e" />
          <path d="M-18 22 V4 H-14 V0 H-10 V4 H-6 V-4 H-2 V-10 H2 V-4 H6 V4 H10 V0 H14 V4 H18 V22" fill="none" stroke="#b98a4e" strokeWidth="0.8" />
          <path d="M-3 22 V14 Q0 10 3 14 V22 Z" fill="#a67a3e" />
          <path d="M0 -10 V-30" stroke="#6a4a22" strokeWidth="0.9" />
          <path className="bh-flag" d="M0 -30 H30 L26 -25 L30 -20 H0 Z" fill="#ff5a4e" />
        </g>
        <g className="bh-starfish" transform="translate(205 297) rotate(-18)">
          <path d="M0 -9 L2.6 -3 L9 -3 L4 1.4 L6 8 L0 4.2 L-6 8 L-4 1.4 L-9 -3 L-2.6 -3 Z" fill="#ff8a5c" stroke="#d9583a" strokeWidth="0.8" strokeLinejoin="round" />
          {[[-1, -4], [2, 0], [-2, 2], [3, 4], [-4, 4]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="0.7" fill="#ffd3b8" />
          ))}
        </g>
        <g transform="translate(14 302) rotate(12)">
          <path d="M0 0 C-6 -1 -7 -8 0 -9 C7 -8 6 -1 0 0 Z" fill="#fff1e2" stroke="#d8b48c" strokeWidth="0.6" />
          <path d="M0 -1 L-3 -8 M0 -1 L0 -9 M0 -1 L3 -8" stroke="#d8b48c" strokeWidth="0.5" />
        </g>
        <g transform="translate(158 302) rotate(-24)">
          <path d="M0 0 C-4 -2 -3 -7 1 -7 C5 -7 6 -2 0 0 Z" fill="#ffd6e0" stroke="#d9a0b0" strokeWidth="0.5" />
        </g>
      </Layer>
      {/* Le nom, ecrit au doigt dans le sable */}
      <div className="bh-name fr-line" style={{ fontSize: fit(card.name, 2.3, 12, 1.2) }}>
        {card.name}
      </div>
      <div className="bh-meta fr-line">
        {card.anime || "—"} · jour {day}
      </div>
      <div className="bh-rank">{rankTxt(card.rank)}</div>
      {/* La vague qui monte et se retire */}
      <Layer className="bh-sea">
        <g className="bh-wave">
          <path d={`M-20 230 V0 ${FOAM.slice(FOAM.indexOf("Q"))} V230 Z`} transform="translate(0 246)" fill="url(#bh-sea)" />
          <path d={FOAM} transform="translate(0 246)" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.95" />
          <path d={FOAM2} transform="translate(0 251)" fill="none" stroke="#fff" strokeWidth="1.2" opacity="0.7" />
          <path d={FOAM2} transform="translate(6 258)" fill="none" stroke="#fff" strokeWidth="0.8" opacity="0.45" strokeDasharray="6 4" />
          {GLINTS.map((g, i) => (
            <path
              key={i}
              className="bh-glint"
              style={{ "--d": `${g.d.toFixed(1)}s` } as CSSProperties}
              d={`M${g.x.toFixed(1)} ${g.y.toFixed(1)} l2 -2 l2 2 l-2 2 Z`}
              fill="#fff"
            />
          ))}
        </g>
      </Layer>
      {/* Palmes au premier plan, en haut a gauche ; une mouette passe */}
      <Layer className="bh-front">
        <g className="bh-sway">
          {FRONDS.map((f, i) => (
            <g key={i}>
              <path d={f.leaves} fill="url(#bh-leaf)" />
              <path d={f.rib} stroke="#5a7a2a" strokeWidth="1.6" fill="none" />
            </g>
          ))}
        </g>
        <g className="bh-gull">
          <path className="bh-wings" d="M-9 0 Q-4 -5 0 0 Q4 -5 9 0" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        </g>
      </Layer>
    </div>
  );
}
