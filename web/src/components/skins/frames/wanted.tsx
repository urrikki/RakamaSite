import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rng } from "./kit";
import "./wanted.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Avis de recherche » (id wanted), 2026-12-14, demarche d'Urrikki.
//
// Planche de tendance : affiche WANTED ; papier jauni, taches, bords dechires et
// brules ; clous et punaises ; mur de planches de bois ; DEAD OR ALIVE ; la prime,
// en gros chiffres ; tampon a l'encre rouge ; lettres western a empattements
// epais ; impacts de balles ; poussiere, vent chaud du desert, virevoltant ; soleil
// couchant ; etoile de sherif ; les avis de recherche des pirates en anime.
//
// Construction : la carte EST l'avis de recherche cloue sur un mur de saloon.
//   - Bordure : le mur de planches deborde autour du papier dechire.
//   - Le perso est la photo de l'affiche, grande (184 x 178), juste vieillie.
//   - WANTED en tete, DEAD OR ALIVE sous la photo, le nom en titre, la prime
//     calculee depuis le rang (plus le perso est haut, plus il vaut cher), l'anime
//     et le numero de l'avis (le jour) en pied ; tampon rouge en coin de photo.
//   - Typo : Abril Fatface (affiche western), IM Fell English SC, Special Elite.
// Animations :
//   - entree : l'affiche est plaquee sur le mur, puis les clous s'enfoncent ;
//   - boucle : le vent souleve le coin corne, de la poussiere passe,
//     un virevoltant roule au pied du mur ;
//   - survol : un coup de feu, un impact de plus dans le bois, l'affiche tressaute.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };
type Pt = [number, number];

const f1 = (p: Pt) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;

/** Photo de l'affiche */
const PH = { x: 18, y: 48, w: 184, h: 178 };

/** Contour dechire du papier (le haut droit est corne) */
const PAPER = (() => {
  const r = rng(71);
  const pts: Pt[] = [];
  const edge = (a: Pt, b: Pt, n: number, amp: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const nx = -(b[1] - a[1]);
      const ny = b[0] - a[0];
      const l = Math.hypot(nx, ny);
      const k = (r() - 0.5) * amp;
      pts.push([a[0] + (b[0] - a[0]) * t + (nx / l) * k, a[1] + (b[1] - a[1]) * t + (ny / l) * k]);
    }
  };
  edge([9, 7], [196, 6], 28, 2.4);
  edge([212, 22], [211, 300], 40, 2.4);
  edge([211, 300], [9, 301], 30, 3.2);
  edge([9, 301], [9, 7], 40, 2.4);
  return `M${pts.map(f1).join(" L")} L196 6 L212 22 Z`;
})();
const HOLE = `M${PH.x} ${PH.y} H${PH.x + PH.w} V${PH.y + PH.h} H${PH.x} Z`;

/** Taches et rousseurs du vieux papier */
const STAINS = (() => {
  const r = rng(9);
  return Array.from({ length: 9 }, () => ({ x: 14 + r() * 192, y: 10 + r() * 288, rx: 6 + r() * 16, ry: 4 + r() * 10, o: 0.06 + r() * 0.08 }));
})();

/** Prime : plus le rang est petit, plus elle est grosse */
const bounty = (rank: number | null | undefined) => {
  const v = rank ? Math.max(1, Math.round(3_000_000_000 / Math.pow(rank, 0.9) / 1_000_000)) * 1_000_000 : 5_000_000;
  return v.toLocaleString("fr-FR").replace(/ | /g, " ");
};

/** Poussiere portee par le vent */
const DUST = (() => {
  const r = rng(33);
  return Array.from({ length: 12 }, () => ({ y: 40 + r() * 250, s: 0.6 + r() * 1.2, t: 5 + r() * 5, d: -r() * 10 }));
})();

export function WantedDefs(): ReactElement {
  return (
    <>
      <linearGradient id="wp-paper" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f3e2b8" />
        <stop offset="0.35" stopColor="#ead3a0" />
        <stop offset="0.7" stopColor="#dfc18a" />
        <stop offset="1" stopColor="#c9a46a" />
      </linearGradient>
      <radialGradient id="wp-burn" cx="0.5" cy="0.5" r="0.75">
        <stop offset="0.72" stopColor="#7a4a1a" stopOpacity="0" />
        <stop offset="0.92" stopColor="#7a4a1a" stopOpacity="0.35" />
        <stop offset="1" stopColor="#3a1e08" stopOpacity="0.7" />
      </radialGradient>
      <linearGradient id="wp-wood" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5a3418" />
        <stop offset="0.5" stopColor="#7a4a24" />
        <stop offset="1" stopColor="#4a2a12" />
      </linearGradient>
      <radialGradient id="wp-nail" cx="0.35" cy="0.3" r="0.8">
        <stop offset="0" stopColor="#e6e2da" />
        <stop offset="0.45" stopColor="#8d8a84" />
        <stop offset="1" stopColor="#3a3834" />
      </radialGradient>
      {/* Mur de planches, dessine une fois */}
      <symbol id="wp-wall" viewBox="0 0 220 307">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x={i * 44} y="0" width="44" height="307" fill="url(#wp-wood)" />
            <path d={`M${i * 44 + 10} 0 C${i * 44 + 14} 80 ${i * 44 + 6} 160 ${i * 44 + 12} 307 M${i * 44 + 26} 0 C${i * 44 + 22} 100 ${i * 44 + 32} 200 ${i * 44 + 27} 307`} stroke="#3a1e0a" strokeWidth="0.8" fill="none" opacity="0.5" />
            <rect x={i * 44} y="0" width="1.6" height="307" fill="#24120a" />
            <rect x={i * 44 + 1.6} y="0" width="1" height="307" fill="#a06a3a" opacity="0.5" />
          </g>
        ))}
      </symbol>
    </>
  );
}

function Hole({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 1.6} fill="#c9925a" opacity="0.5" />
      <circle r={r} fill="#120804" />
      <path d={`M${-r - 3} 0 L${-r} 0.4 M${r} -0.6 L${r + 3.4} -1.4 M0 ${r} L0.8 ${r + 3}`} stroke="#120804" strokeWidth="0.7" />
    </g>
  );
}

function Nail({ x, y }: { x: number; y: number }) {
  return (
    <g className="wp-nail" transform={`translate(${x} ${y})`}>
      <ellipse cx="1" cy="1.6" rx="4" ry="2.6" fill="#000" opacity="0.35" />
      <circle r="3.6" fill="url(#wp-nail)" />
      <circle r="3.6" fill="none" stroke="#2a2824" strokeWidth="0.5" />
    </g>
  );
}

export function Wanted({ card, day }: P) {
  return (
    <div className="sk sk-wp">
      <svg className="wp-wall" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        <use href="#wp-wall" />
        <Hole x={6} y={160} />
        <Hole x={214} y={250} r={2.2} />
        <g className="wp-shot">
          <Hole x={208} y={64} r={2.4} />
        </g>
      </svg>
      <div className="wp-poster">
        <Win x={PH.x} y={PH.y} w={PH.w} h={PH.h} className="wp-photo">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <svg className="wp-paper" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
          <path d={`${PAPER} ${HOLE}`} fillRule="evenodd" fill="url(#wp-paper)" />
          <g opacity="1">
            {STAINS.map((s, i) => (
              <ellipse key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} rx={s.rx.toFixed(1)} ry={s.ry.toFixed(1)} fill="#8a5a24" opacity={s.o.toFixed(2)} />
            ))}
          </g>
          <path d={`${PAPER} ${HOLE}`} fillRule="evenodd" fill="url(#wp-burn)" />
          {/* double filet d'encre autour de la photo */}
          <rect x={PH.x - 1.4} y={PH.y - 1.4} width={PH.w + 2.8} height={PH.h + 2.8} fill="none" stroke="#2a1a0c" strokeWidth="1.6" />
          <rect x={PH.x - 4.4} y={PH.y - 4.4} width={PH.w + 8.8} height={PH.h + 8.8} fill="none" stroke="#2a1a0c" strokeWidth="0.6" />
          {/* filets de part et d'autre de DEAD OR ALIVE */}
          <path d="M24 235 H56 M164 235 H196" stroke="#2a1a0c" strokeWidth="0.8" />
          <path d="M40 283 H180" stroke="#2a1a0c" strokeWidth="0.6" opacity="0.7" />
          {/* coin corne, que le vent souleve un peu */}
          <g className="wp-ear">
            <path d="M196 6 L212 22 L200 20 Z" fill="#c9a46a" />
            <path d="M196 6 L212 22 L200 20 Z" fill="none" stroke="#7a4a1a" strokeWidth="0.5" />
          </g>
          {/* tampon rouge, en coin de photo, hors du visage */}
          <g className="wp-stamp" transform="translate(182 208) rotate(-16)">
            <circle r="15" fill="none" stroke="#b3261e" strokeWidth="1.6" opacity="0.8" />
            <circle r="11.5" fill="none" stroke="#b3261e" strokeWidth="0.7" opacity="0.8" />
            <text y="1.6" textAnchor="middle" fontFamily="Special Elite" fontSize="5.4" fill="#b3261e" opacity="0.85">
              RAKAMA
            </text>
            <text y="7.4" textAnchor="middle" fontFamily="Special Elite" fontSize="3.4" fill="#b3261e" opacity="0.85">
              ★ {day} ★
            </text>
          </g>
          <Nail x={18} y={15} />
          <Nail x={202} y={30} />
          <Nail x={18} y={292} />
          <Nail x={202} y={292} />
        </svg>
        <div className="wp-title">WANTED</div>
        <div className="wp-doa">DEAD OR ALIVE</div>
        <div className="wp-name fr-line" style={{ fontSize: fit(card.name, 2.1, 11, 1.1) }}>
          {card.name}
        </div>
        <div className="wp-bounty fr-line">
          <small>PRIME</small> {bounty(card.rank)} <small>¥</small>
        </div>
        <div className="wp-foot fr-line">
          {card.anime || "—"} · avis n° {day}
        </div>
      </div>
      <svg className="wp-air" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        {DUST.map((d, i) => (
          <circle
            key={i}
            className="wp-dust"
            style={{ "--t": `${d.t.toFixed(1)}s`, "--d": `${d.d.toFixed(1)}s` } as CSSProperties}
            cx="-6"
            cy={d.y.toFixed(1)}
            r={d.s.toFixed(1)}
            fill="#f3dcae"
          />
        ))}
        <g className="wp-weed">
          <g className="wp-roll">
            <circle r="11" fill="none" stroke="#8a6a3a" strokeWidth="1" />
            <path d="M-10 -3 C-4 -12 6 -10 10 -2 M-9 5 C-2 -4 6 2 9 6 M-4 -10 C0 -2 -2 6 -6 9 M4 -10 C8 0 2 6 5 10 M-11 1 C-4 2 4 -4 11 0" stroke="#a07a44" strokeWidth="0.9" fill="none" />
            <path d="M-7 -8 C0 -4 2 4 -2 10 M8 -6 C2 -2 -2 4 2 10" stroke="#6a4a22" strokeWidth="0.7" fill="none" />
          </g>
        </g>
      </svg>
    </div>
  );
}
