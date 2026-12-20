import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./ascenseur-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Ascenseur » (id hublot, mi-mai), version 1 du 2026-12-20.
// Remplace Brasier (1/2 : un effet pose sur l'image).
// Lecon du 20/12 : les quatre scenes en vraie 3D ont eu 4/4. Ici le suspense
// de l'ascenseur : l'aiguille monte les etages, ding, les portes s'ouvrent.
// Planche de tendance : palace art deco, marbre vert, laiton, portes gravees
// d'un soleil levant, cadran en demi-lune, tapis rouge.
// Construction, en perspective CSS : le perso est au fond de la cabine, a
// z = 0 et taille reelle ; le mur et ses portes sont a z = 8em. De pres, on
// est entre dans la cabine et l'image couvre toute la carte.
// Le cadran va de 1 a 7 : l'aiguille s'arrete sur le jour.
// Boucle de 16 s : l'aiguille monte, les portes s'ouvrent, on entre, on
// reste, on recule, les portes se referment.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const polar = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return [100 + r * Math.cos(a), 100 + r * Math.sin(a)] as const;
};
/** angle de l'etage i (1 a 7) sur le cadran */
const floorAt = (i: number) => -168 + ((i - 1) / 6) * 156;

/** soleil levant grave sur une porte (100 x 287), rayons depuis le bas du joint */
const RAYS = Array.from({ length: 13 }, (_, i) => {
  const a = Math.PI + (i / 12) * (Math.PI / 2);
  const p = (d: number) => `${(100 + 420 * Math.cos(a + d)).toFixed(1)} ${(196 + 420 * Math.sin(a + d)).toFixed(1)}`;
  return `M100 196 L${p(-0.028)} L${p(0.028)} Z`;
}).join(" ");

export function AscenseurDefs() {
  return (
    <>
      <linearGradient id="as-brass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#8a5f1e" />
        <stop offset="0.22" stopColor="#e9c571" />
        <stop offset="0.4" stopColor="#fff2c2" />
        <stop offset="0.56" stopColor="#c9983e" />
        <stop offset="0.8" stopColor="#7a5015" />
        <stop offset="1" stopColor="#d9b05a" />
      </linearGradient>
      <linearGradient id="as-leaf" x1="0" y1="0" x2="1" y2="0.6">
        <stop offset="0" stopColor="#6b4a17" />
        <stop offset="0.35" stopColor="#c79a45" />
        <stop offset="0.55" stopColor="#f0d48b" />
        <stop offset="0.75" stopColor="#b5852f" />
        <stop offset="1" stopColor="#84591a" />
      </linearGradient>
      <clipPath id="as-clip">
        <rect x="6" y="6" width="94" height="275" />
      </clipPath>
      <symbol id="as-door" viewBox="0 0 100 287" preserveAspectRatio="none">
        <rect width="100" height="287" fill="url(#as-leaf)" />
        <rect x="6" y="6" width="94" height="275" fill="#14352c" stroke="#3a2406" strokeWidth="1.4" />
        <g clipPath="url(#as-clip)">
          <path d={RAYS} fill="url(#as-leaf)" />
          {[54, 40, 26].map((r) => (
            <circle key={r} cx="100" cy="196" r={r} fill="#14352c" stroke="url(#as-leaf)" strokeWidth="3.4" />
          ))}
          <circle cx="100" cy="196" r="17" fill="url(#as-brass)" />
          <rect x="6" y="216" width="94" height="66" fill="#14352c" />
          {[216, 227, 238, 249, 260, 271].map((y) => (
            <rect key={y} x="6" y={y} width="94" height="4" fill="#c79a45" />
          ))}
        </g>
        <rect x="98.4" width="1.6" height="287" fill="#2a1804" />
      </symbol>
    </>
  );
}

export function Ascenseur({ card, day }: P) {
  return (
    <div className="sk sk-as" style={{ "--to": `${floorAt(day) + 90}deg` } as CSSProperties}>
      <div className="as-cam">
        <div className="as-cab">
          <Win x={0} y={0} w={220} h={307} className="as-img">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <i className="as-shade" />
          <div className="as-txt">
            <span className="as-btn">{day}</span>
            <div>
              <div className="as-name fr-line" style={{ fontSize: fit(card.name, 2.1, 11, 1.15) }}>
                {card.name}
              </div>
              <div className="as-info fr-line">
                Étage {rankTxt(card.rank)} · {card.anime || "—"}
              </div>
            </div>
          </div>
        </div>
        <i className="as-side as-sl" />
        <i className="as-side as-sr" />
        <div className="as-floor">
          <i />
        </div>
        <svg className="as-door as-dl" aria-hidden>
          <use href="#as-door" width="100%" height="100%" />
        </svg>
        <svg className="as-door as-dr" aria-hidden>
          <use href="#as-door" width="100%" height="100%" />
        </svg>
        <i className="as-wall as-wt" />
        <i className="as-wall as-wl" />
        <i className="as-wall as-wr" />
        <svg className="as-jamb" viewBox="0 0 250 310" aria-hidden>
          <path d="M0 310 V14 L14 0 H236 L250 14 V310 H226 V24 H24 V310 Z" fill="url(#as-brass)" />
          <path d="M6 310 V17 L17 6 H233 L244 17 V310 M18 310 V18 H232 V310" fill="none" stroke="#4a2c08" strokeWidth="1.6" />
        </svg>
        <svg className="as-dial" viewBox="0 0 200 112" aria-hidden>
          <path d="M2 110 V100 A98 98 0 0 1 198 100 V110 Z" fill="url(#as-brass)" />
          <path d="M11 102 V100 A89 89 0 0 1 189 100 V102 Z" fill="#fdf4d8" stroke="#4a2c08" strokeWidth="1.6" />
          {Array.from({ length: 7 }, (_, i) => {
            const [x, y] = polar(71, floorAt(i + 1));
            const [a, b] = polar(87, floorAt(i + 1));
            return (
              <g key={i}>
                <circle cx={a} cy={b} r="1.8" fill="#4a2c08" />
                <text x={x} y={y + 8} textAnchor="middle" className={i + 1 === day ? "as-on" : ""}>
                  {i + 1}
                </text>
              </g>
            );
          })}
          <g className="as-needle">
            <path d="M97 100 L99.2 44 L100 38 L100.8 44 L103 100 Z" fill="#b3121d" />
          </g>
          <circle cx="100" cy="100" r="9" fill="url(#as-brass)" stroke="#4a2c08" strokeWidth="1.2" />
        </svg>
        <i className="as-lamp as-ll" />
        <i className="as-lamp as-lr" />
      </div>
    </div>
  );
}
