import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./oeufjoyau-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Pâques » (id paques, fete imposee), direction neuve du
// 2026-12-20. Remplace le Panier (2/1). Plus de jardin ni de fleurs : l'oeuf
// de joaillier, celui qu'on offrait aux tsars a Paques, et qui cachait
// toujours une surprise. La surprise, c'est le perso.
// Planche de tendance : email guilloche rose, treillis d'or, perles, ceinture
// de pierres bleues, socle d'or, ecrin de velours nuit, rayons de vitrine.
// Construction en perspective CSS : au fond l'interieur dore et le perso dans
// la forme de l'oeuf ; devant, les deux coques, qui s'ouvrent comme un
// triptyque sur leurs charnieres. En avancant, l'image s'agrandit a toute la
// carte.
// Boucle de 16 s : l'oeuf ferme brille, s'ouvre, on entre, on reste, on
// recule, il se referme.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** contour de l'oeuf dans 220 x 290 : plus etroit en haut ; t de 0 (haut) a PI (bas) */
const at = (t: number) => {
  const y = -Math.cos(t);
  const k = 1 + 0.13 * y;
  return [110 + 94 * Math.sin(t) * k, 145 + 143 * y] as const;
};
const half = (m: 1 | -1) => {
  let d = "M110 2";
  for (let i = 1; i <= 40; i++) {
    const [x, y] = at((i / 40) * Math.PI);
    d += ` L${(110 + m * (x - 110)).toFixed(2)} ${y.toFixed(2)}`;
  }
  return `${d} Z`;
};
const LEFT = half(-1);
const WHOLE = `${half(1)} ${LEFT}`;

/** un point du globe : u longitude (-1 a 1), v latitude (0 a 1) */
const globe = (u: number, v: number): [number, number] => {
  const [x, y] = at(v * Math.PI);
  return [110 + (x - 110) * Math.sin((u * Math.PI) / 2), y];
};
/** treillis : deux familles de spirales qui suivent la rondeur */
const TURN = 1.6;
const GAP = 0.32;
const LATTICE = (() => {
  let d = "";
  for (let s = -9; s <= 9; s++)
    for (const m of [1, -1]) {
      let on = false;
      for (let i = 0; i <= 60; i++) {
        const v = i / 60;
        const u = s * GAP + m * (v - 0.5) * TURN;
        if (Math.abs(u) > 1) {
          on = false;
          continue;
        }
        const [x, y] = globe(u, v);
        d += `${on ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)} `;
        on = true;
      }
    }
  return d;
})();
/** perles aux croisements des deux familles, hors de la ceinture */
const PEARLS = (() => {
  const out: [number, number][] = [];
  for (let a = -9; a <= 9; a++)
    for (let b = -9; b <= 9; b++) {
      const u = ((a + b) * GAP) / 2;
      const v = 0.5 + ((b - a) * GAP) / (2 * TURN);
      if (Math.abs(u) > 0.96 || v < 0.08 || v > 0.92 || Math.abs(v - 0.5) < 0.07) continue;
      const p = globe(u, v);
      if (p[0] < 111) out.push(p);
    }
  return out;
})();
/** guilloche : rayons fins qui partent du coeur de l'oeuf */
const RAYS = Array.from({ length: 90 }, (_, i) => {
  const a = (i / 90) * Math.PI * 2;
  return `M110 145 L${(110 + 260 * Math.cos(a)).toFixed(1)} ${(145 + 260 * Math.sin(a)).toFixed(1)}`;
}).join(" ");
/** pierres de la ceinture, qui s'amincissent vers le bord */
const GEMS = [-0.84, -0.6, -0.36, -0.12].map((u) => ({ x: globe(u, 0.5)[0], w: 10 * Math.cos((u * Math.PI) / 2.2) }));

const BEAMS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  const w = i % 2 ? 0.045 : 0.08;
  const p = (g: number) => `${(110 + 330 * Math.cos(g)).toFixed(1)} ${(140 + 330 * Math.sin(g)).toFixed(1)}`;
  return `M110 140 L${p(a - w)} L${p(a + w)} Z`;
}).join(" ");

export function OeufJoyauDefs() {
  return (
    <>
      <linearGradient id="oz-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fff6cc" />
        <stop offset="0.25" stopColor="#f0ca6c" />
        <stop offset="0.5" stopColor="#b97f22" />
        <stop offset="0.7" stopColor="#ffe9a4" />
        <stop offset="1" stopColor="#8a5a12" />
      </linearGradient>
      <linearGradient id="oz-belt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fff3c0" />
        <stop offset="0.4" stopColor="#e2b04a" />
        <stop offset="1" stopColor="#8a5a12" />
      </linearGradient>
      <radialGradient id="oz-enamel" gradientUnits="userSpaceOnUse" cx="78" cy="88" r="190">
        <stop offset="0" stopColor="#ffe3ee" />
        <stop offset="0.3" stopColor="#f78fb8" />
        <stop offset="0.68" stopColor="#d24a86" />
        <stop offset="1" stopColor="#6a1447" />
      </radialGradient>
      <radialGradient id="oz-inner" gradientUnits="userSpaceOnUse" cx="110" cy="130" r="170">
        <stop offset="0" stopColor="#fff6cf" />
        <stop offset="0.6" stopColor="#e9b84e" />
        <stop offset="1" stopColor="#7a4a0e" />
      </radialGradient>
      <radialGradient id="oz-pearl" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#fff" />
        <stop offset="0.6" stopColor="#f3e6dc" />
        <stop offset="1" stopColor="#a58a86" />
      </radialGradient>
      <linearGradient id="oz-gem" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#e6fbff" />
        <stop offset="0.4" stopColor="#4fc9ea" />
        <stop offset="1" stopColor="#0a4f86" />
      </linearGradient>
      <clipPath id="oz-left">
        <path d={LEFT} />
      </clipPath>
      {/* une coque : moitie gauche, retournee pour la droite */}
      <symbol id="oz-shell" viewBox="0 0 110 290" preserveAspectRatio="none">
        <g clipPath="url(#oz-left)">
          <rect width="110" height="290" fill="url(#oz-enamel)" />
          <path d={RAYS} stroke="#fff" strokeOpacity="0.2" strokeWidth="0.8" />
          <path d={LATTICE} fill="none" stroke="#7a3c10" strokeWidth="2.8" opacity="0.55" transform="translate(0.6 0.9)" />
          <path d={LATTICE} fill="none" stroke="url(#oz-gold)" strokeWidth="2" />
          {PEARLS.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="3" fill="url(#oz-pearl)" stroke="#8a5a12" strokeWidth="0.5" />
          ))}
          <rect y="130" width="110" height="30" fill="url(#oz-belt)" />
          <path d="M0 134 H110 M0 156 H110" stroke="#6b430f" strokeWidth="1" />
          {GEMS.map((g, i) => (
            <g key={i}>
              <ellipse cx={g.x} cy="145" rx={g.w + 1.2} ry="9" fill="#6b430f" />
              <ellipse cx={g.x} cy="145" rx={g.w} ry="7.8" fill="url(#oz-gem)" />
              <path d={`M${g.x - g.w * 0.5} 141 L${g.x} 139.4 L${g.x + g.w * 0.4} 141.5`} stroke="#fff" strokeWidth="1.1" fill="none" opacity="0.9" />
            </g>
          ))}
          <ellipse cx="66" cy="64" rx="14" ry="32" fill="#fff" opacity="0.32" transform="rotate(24 66 64)" />
        </g>
        <path d={LEFT} fill="none" stroke="url(#oz-gold)" strokeWidth="4" />
      </symbol>
    </>
  );
}

export function OeufJoyau({ card, day }: P) {
  return (
    <div className="sk sk-oz">
      <div className="oz-cam">
        <svg className="oz-beams" viewBox="0 0 220 280" aria-hidden>
          <path d={BEAMS} fill="#7cc4f5" />
        </svg>
        <svg className="oz-foot" viewBox="0 0 220 120" aria-hidden>
          <path d="M52 2 Q60 34 92 44 L96 62 Q60 70 44 92 H176 Q160 70 124 62 L128 44 Q160 34 168 2 Q110 34 52 2 Z" fill="url(#oz-gold)" stroke="#6b430f" strokeWidth="1.6" />
          <rect x="30" y="92" width="160" height="12" rx="4" fill="url(#oz-gold)" stroke="#6b430f" strokeWidth="1.2" />
          <rect x="18" y="104" width="184" height="14" rx="4" fill="url(#oz-gold)" stroke="#6b430f" strokeWidth="1.2" />
          <ellipse cx="110" cy="53" rx="10" ry="7" fill="url(#oz-gem)" stroke="#6b430f" strokeWidth="1.4" />
        </svg>
        <svg className="oz-in" viewBox="0 0 220 290" preserveAspectRatio="none" aria-hidden>
          <path d={WHOLE} fill="url(#oz-inner)" stroke="#6b430f" strokeWidth="8" />
          <path d={WHOLE} fill="none" stroke="url(#oz-gold)" strokeWidth="6.6" />
          <path d={WHOLE} fill="none" stroke="#8a5a3a" strokeWidth="4.6" strokeLinecap="round" strokeDasharray="0 7.4" />
          <path d={WHOLE} fill="none" stroke="#fffaf2" strokeWidth="3.8" strokeLinecap="round" strokeDasharray="0 7.4" />
        </svg>
        <div className="oz-art">
          <Win x={0} y={0} w={220} h={307} className="oz-img">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <i className="oz-shade" />
          <div className="oz-txt">
            <div className="oz-name fr-line" style={{ fontSize: fit(card.name, 2.1, 9.5, 1.15) }}>
              {card.name}
            </div>
            <div className="oz-info fr-line">{card.anime || "—"}</div>
            <div className="oz-num">
              Œuf {rankTxt(card.rank)} · surprise {day}/7
            </div>
          </div>
        </div>
        <div className="oz-shell oz-sl">
          <svg aria-hidden>
            <use href="#oz-shell" width="100%" height="100%" />
          </svg>
        </div>
        <div className="oz-shell oz-sr">
          <svg aria-hidden>
            <use href="#oz-shell" width="100%" height="100%" />
          </svg>
        </div>
        <svg className="oz-crown" viewBox="0 0 60 44" aria-hidden>
          <path d="M8 40 L4 14 L17 25 L30 6 L43 25 L56 14 L52 40 Z" fill="url(#oz-gold)" stroke="#6b430f" strokeWidth="1.6" strokeLinejoin="round" />
          {[4, 30, 56].map((x, i) => (
            <circle key={x} cx={x} cy={i === 1 ? 5 : 13} r="4" fill="url(#oz-pearl)" stroke="#8a5a12" strokeWidth="0.8" />
          ))}
          <ellipse cx="30" cy="31" rx="5" ry="4" fill="url(#oz-gem)" stroke="#6b430f" strokeWidth="1" />
        </svg>
      </div>
      <i className="oz-flare" />
    </div>
  );
}
