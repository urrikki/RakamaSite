import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rng, starPts } from "../skins/frames/kit";
import { R_TIERS, tierInfo, type RTier } from "./kit";
import "./celeste.css";

// ─────────────────────────────────────────────────────────────
// Style « Céleste » (UR / MYTH au choix) : une fenetre en plein cintre
// ouverte sur un ciel de nuit. Anneau zodiacal gradue autour de l'arc,
// soleil d'or pour le rang, etoile a huit branches pour la rarete,
// banderole pour le nom et phases de lune (5 ou 6) jusqu'a la pleine lune.
// UR : nuit bleue et or. MYTH : nebuleuse pourpre et or rose.
// Animation : les etoiles scintillent, l'anneau tourne, une etoile filante.
// Ameliore le 2026-12-11 (semaine atlas) : voie lactee et seconde nebuleuse
// dans le ciel, la nuit qui descend dans le haut de la fenetre avec trois
// etoiles, etoiles aux bouts de la banderole, textes a 0.8em minimum ; a
// l'apparition, la fenetre s'ouvre de bas en haut et l'anneau s'allume.
// ─────────────────────────────────────────────────────────────

const WIN = "M28 230 V112 A82 82 0 0 1 192 112 V230 Z";
const RING = "M14 112 A96 96 0 0 1 206 112";

const PAL: Record<RTier, { top: string; bot: string; neb: string; neb2: string; metal: [number, string][]; ink: string; plate: string }> = {
  UR: {
    top: "#13235e",
    bot: "#040822",
    neb: "#4f6cff",
    neb2: "#8a5cff",
    metal: [[0, "#7a5410"], [0.3, "#fff1b0"], [0.55, "#d9a93a"], [0.8, "#fff6d0"], [1, "#8a6014"]],
    ink: "#ffe9a6",
    plate: "#0a1238",
  },
  MYTH: {
    top: "#45103f",
    bot: "#120310",
    neb: "#ff3f7f",
    neb2: "#ff9a5c",
    metal: [[0, "#7a2a2a"], [0.3, "#ffd8c8"], [0.55, "#e8938a"], [0.8, "#fff0e8"], [1, "#8a3434"]],
    ink: "#ffdccf",
    plate: "#2a0624",
  },
};

/** Ciel etoile, hors de la fenetre et de la banderole */
const STARS = (() => {
  const r = rng(11);
  const out: { x: number; y: number; s: number }[] = [];
  while (out.length < 60) {
    const x = 4 + r() * 212;
    const y = 4 + r() * 299;
    const inArch = x > 22 && x < 198 && y < 236 && (y > 112 || Math.hypot(x - 110, y - 112) < 106);
    const inPlate = y > 236 && y < 284;
    if (!inArch && !inPlate) out.push({ x, y, s: 0.4 + r() * 0.9 });
  }
  return out;
})();
const TWINKLE = [
  ...STARS.filter((_, i) => i % 6 === 0),
  /* Trois etoiles dans la nuit du haut de la fenetre, au-dessus de la tete */
  { x: 84, y: 42, s: 1 },
  { x: 139, y: 40, s: 1 },
  { x: 111, y: 34, s: 1 },
];

/** Voie lactee : poussiere d'etoiles le long de l'anti-diagonale, hors fenetre et banderole */
const MILKY = (() => {
  const r = rng(29);
  const out: { x: number; y: number; s: number }[] = [];
  while (out.length < 90) {
    const k = r();
    const off = (r() + r() + r() - 1.5) * 34;
    const x = k * 220 + off * 0.81;
    const y = 307 - k * 307 + off * 0.58;
    const inArch = x > 22 && x < 198 && y < 236 && (y > 112 || Math.hypot(x - 110, y - 112) < 106);
    const inPlate = y > 236 && y < 284;
    if (x > 2 && x < 218 && y > 2 && y < 305 && !inArch && !inPlate) out.push({ x, y, s: 0.25 + r() * 0.45 });
  }
  return out;
})();

/** Phase de lune eclairee a la fraction f (0 a 1) */
function moon(cx: number, cy: number, r: number, f: number): string {
  const rx = (r * Math.abs(1 - 2 * f)).toFixed(2);
  return `M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx} ${cy + r} A${rx} ${r} 0 0 ${f > 0.5 ? 1 : 0} ${cx} ${cy - r} Z`;
}

export function CelesteDefs(): ReactElement {
  return (
    <>
      <clipPath id="cl-clip">
        <path d={WIN} />
      </clipPath>
      {R_TIERS.map((t) => {
        const p = PAL[t];
        const n = t === "MYTH" ? 6 : 5;
        const metal = `url(#cl-metal-${t})`;
        return (
          <g key={t}>
            <linearGradient id={`cl-sky-${t}`} x1="0" y1="0" x2="0.25" y2="1">
              <Stops s={[[0, p.top], [1, p.bot]]} />
            </linearGradient>
            <radialGradient id={`cl-neb-${t}`} cx="22%" cy="78%" r="60%">
              <Stops s={[[0, p.neb], [1, "transparent"]]} />
            </radialGradient>
            <radialGradient id={`cl-neb2-${t}`} cx="84%" cy="20%" r="48%">
              <Stops s={[[0, p.neb2], [1, "transparent"]]} />
            </radialGradient>
            <linearGradient id={`cl-milky-${t}`} x1="0" y1="0" x2="1" y2="1">
              <Stops s={[[0.36, "rgba(190, 210, 255, 0)"], [0.47, "rgba(190, 210, 255, 0.16)"], [0.5, "rgba(230, 236, 255, 0.26)"], [0.53, "rgba(190, 210, 255, 0.16)"], [0.64, "rgba(190, 210, 255, 0)"]]} />
            </linearGradient>
            <linearGradient id={`cl-dusk-${t}`} gradientUnits="userSpaceOnUse" x1="0" y1="30" x2="0" y2="74">
              <Stops s={[[0, p.top], [1, "transparent"]]} />
            </linearGradient>
            <Mat id={`cl-metal-${t}`} s={p.metal} />
            <symbol id={`cl-${t}`} viewBox="0 0 220 307">
              <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill={`url(#cl-sky-${t})`} />
              <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill={`url(#cl-neb-${t})`} opacity="0.35" />
              <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill={`url(#cl-neb2-${t})`} opacity="0.3" />
              <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill={`url(#cl-milky-${t})`} />
              <g fill="#e8eeff">
                {MILKY.map((s, i) => (
                  <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.s.toFixed(2)} opacity={0.35 + (i % 5) * 0.12} />
                ))}
              </g>
              {/* La nuit descend dans le haut de la fenetre */}
              <path d={WIN} fill={`url(#cl-dusk-${t})`} opacity="0.6" />
              <g fill="#fff">
                {STARS.map((s, i) => (
                  <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.s.toFixed(2)} opacity={0.4 + (i % 4) * 0.15} />
                ))}
              </g>
              {/* Constellations sur les montants */}
              <g fill="none" stroke={p.ink} strokeWidth="0.5" opacity="0.6">
                <path d="M12 136 L20 156 L9 176 L18 200 L11 220" />
                <path d="M208 132 L200 150 L211 170 L203 192 L209 214" />
              </g>
              <g fill={p.ink}>
                {[[12, 136], [20, 156], [9, 176], [18, 200], [11, 220], [208, 132], [200, 150], [211, 170], [203, 192], [209, 214]].map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="1.3" />
                ))}
              </g>
              {/* Anneau zodiacal */}
              <path d={RING} fill="none" stroke="#000" strokeWidth="12" opacity="0.4" />
              <path d="M20 112 A90 90 0 0 1 200 112" fill="none" stroke={metal} strokeWidth="1" />
              <path d="M8 112 A102 102 0 0 1 212 112" fill="none" stroke={metal} strokeWidth="1" />
              {/* Cadre de la fenetre et montants */}
              <path d="M22 236 V112 A88 88 0 0 1 198 112 V236" fill="none" stroke={metal} strokeWidth="1.2" />
              <InnerShadow d={WIN} clip="cl-clip" />
              <path d={WIN} fill="none" stroke={metal} strokeWidth="2.6" />
              {/* Banderole du nom */}
              <path d="M18 240 H202 L193 261 L202 282 H18 L27 261 Z" fill={p.plate} stroke={metal} strokeWidth="1.2" />
              <path d="M32 244 H188 M32 278 H188" stroke={metal} strokeWidth="0.5" opacity="0.7" />
              {/* Etoiles aux bouts de la banderole */}
              <polygon points={starPts(38, 261, 4, 4.6, 1.2)} fill={metal} />
              <polygon points={starPts(182, 261, 4, 4.6, 1.2)} fill={metal} />
              {/* Phases de lune jusqu'a la pleine lune */}
              {Array.from({ length: n }, (_, i) => {
                const x = 110 + (i - (n - 1) / 2) * 18;
                return (
                  <g key={i}>
                    <circle cx={x} cy="294" r="5.5" fill="#000" opacity="0.5" stroke={metal} strokeWidth="0.6" />
                    <path d={moon(x, 294, 5.5, (i + 1) / n)} fill={metal} />
                  </g>
                );
              })}
              {/* Soleil du rang, etoile de la rarete */}
              <polygon points={starPts(25, 26, 12, 20, 13)} fill={metal} />
              <circle cx="25" cy="26" r="13.5" fill={p.plate} stroke={metal} strokeWidth="1.4" />
              <polygon points={starPts(195, 26, 8, 20, 11, -Math.PI / 2 + Math.PI / 8)} fill={metal} />
              <circle cx="195" cy="26" r="13.5" fill={p.plate} stroke={metal} strokeWidth="1.4" />
            </symbol>
          </g>
        );
      })}
    </>
  );
}

/** `day` : carte d'evenement (la pastille montre le jour au lieu de la rarete) */
export function Celeste({ card, day }: { card: CardT; day?: number }) {
  const { tier, label, icon } = tierInfo(card);
  const p = PAL[tier];
  const style = { "--fr-mask": CL_MASK, "--cl-ink": p.ink } as CSSProperties;
  return (
    <div className="sk sk-celeste" data-tier={tier} style={style}>
      <Win x={28} y={30} w={164} h={200} className="cl-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        {icon && <div className="ic-rays" />}
      </Win>
      <Layer>
        <use href={`#cl-${tier}`} />
      </Layer>
      <Layer className="cl-live">
        {/* Graduations de l'anneau, qui tournent */}
        <path className="cl-ticks" d={RING} fill="none" stroke={`url(#cl-metal-${tier})`} strokeWidth="6" strokeDasharray="0.9 8.1" />
        <path className="cl-ticks slow" d={RING} fill="none" stroke={p.ink} strokeWidth="2" strokeDasharray="2 40" opacity="0.8" />
        {TWINKLE.map((s, i) => (
          <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`}>
            <polygon className="cl-tw" style={{ "--i": i } as CSSProperties} points={starPts(0, 0, 4, 3.4, 0.8)} fill="#fff" />
          </g>
        ))}
        {/* Etoile filante (invisible au repos) */}
        <g className="cl-shoot">
          <path d="M0 0 L-34 9" stroke={p.ink} strokeWidth="1.2" strokeLinecap="round" opacity="0.8" />
          <circle r="1.6" fill="#fff" />
        </g>
      </Layer>
      <div className="cl-rank" title={icon ? "Top 100 AniList" : "Rang de favori AniList au moment du drop"}>
        {icon && <small>TOP</small>}
        {card.rank ? (card.rank < 1000 ? `#${card.rank}` : card.rank) : "5k+"}
      </div>
      <div className="cl-tier" title={day ? `Jour ${day} sur 7` : label}>
        {day ? `J${day}` : tier === "MYTH" ? "MY" : tier}
      </div>
      <div className="cl-name fr-line" style={{ fontSize: fit(card.name, 1.12, 14, 0.82) }}>
        {card.name}
      </div>
      <div className="cl-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen" />
    </div>
  );
}

const CL_MASK = frameMask(WIN);
