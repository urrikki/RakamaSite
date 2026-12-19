import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./connexion-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Bonus de connexion » (id passeport), version 1 du 2026-12-16.
// Remplace Passeport (3/1). Le calendrier des recompenses de connexion des
// jeux gacha : chaque jour un cadeau, et cette semaine le cadeau, c'est le
// perso. Le jour de la carte (1 a 7) devient enfin le sujet.
// Planche de tendance : le ruban dore « BONUS DE CONNEXION », la grille des
// 7 jours avec leurs icones (gemmes, pieces, ticket, potion, coffre), les
// tampons rouges « RECU » sur les jours passes, la case du jour qui brille,
// le gros lot du 7e jour, le bouton « Recuperer ».
// Construction :
//   - l'image plein cadre ;
//   - en haut, le ruban dore et le jour ;
//   - en bas, le panneau : le nom, puis la rangee des 7 cases ; les jours
//     passes sont tamponnes, le jour de la carte brille, le 7e est le gros lot
//     (il porte le rang).
// Animations :
//   - entree : le ruban se deroule, le tampon du jour tombe ;
//   - boucle : la case du jour pulse, les icones scintillent ;
//   - survol : la recompense du jour saute hors de sa case.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const ICONS: ((k: number) => ReactElement)[] = [
  (k) => <path key={k} d="M10 2 L17 8 L10 18 L3 8 Z" fill="#7ae0ff" stroke="#1a5a8a" strokeWidth="1" />,
  (k) => (
    <g key={k}>
      <circle cx="10" cy="10" r="7" fill="#f2c33a" stroke="#8a5a06" strokeWidth="1" />
      <circle cx="10" cy="10" r="4" fill="none" stroke="#fff0a0" strokeWidth="0.8" />
    </g>
  ),
  (k) => (
    <g key={k}>
      <rect x="3" y="6" width="14" height="8" rx="1.5" fill="#ff7aa8" stroke="#8a1a4a" strokeWidth="1" />
      <circle cx="10" cy="10" r="1.6" fill="#fff" />
    </g>
  ),
  (k) => (
    <g key={k}>
      <path d="M8 3 H12 V6 L15 13 A4 4 0 0 1 11 17 H9 A4 4 0 0 1 5 13 L8 6 Z" fill="#7aff9a" stroke="#1a6a3a" strokeWidth="1" />
      <rect x="7.5" y="2" width="5" height="2" fill="#c8a06a" />
    </g>
  ),
  (k) => <path key={k} d="M10 2 L17 8 L10 18 L3 8 Z" fill="#c88aff" stroke="#4a1a8a" strokeWidth="1" />,
  (k) => (
    <g key={k}>
      <circle cx="10" cy="10" r="7" fill="#f2c33a" stroke="#8a5a06" strokeWidth="1" />
      <text x="10" y="13" textAnchor="middle" fontSize="8" fontWeight="800" fill="#8a5a06">
        ×5
      </text>
    </g>
  ),
  (k) => (
    <g key={k}>
      <rect x="2.5" y="8" width="15" height="9" rx="1" fill="#c8641a" stroke="#5a2a06" strokeWidth="1" />
      <path d="M2.5 8 Q10 1 17.5 8 Z" fill="#e8842a" stroke="#5a2a06" strokeWidth="1" />
      <rect x="8.5" y="7" width="3" height="5" fill="#ffd23a" stroke="#5a2a06" strokeWidth="0.6" />
    </g>
  ),
];

export function Connexion({ card, day }: P) {
  return (
    <div className="sk sk-bc">
      <Win x={0} y={0} w={220} h={307} className="bc-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="bc-shade" />
      <div className="bc-ribbon">
        <span>BONUS DE CONNEXION</span>
      </div>
      <div className="bc-panel">
        <div className="bc-head">
          <div className="bc-name fr-line" style={{ fontSize: fit(card.name, 1.45, 13, 0.95) }}>
            {card.name}
          </div>
          <div className="bc-anime fr-line">{card.anime || "—"}</div>
        </div>
        <div className="bc-days">
          {ICONS.map((icon, i) => {
            const d = i + 1;
            const cls = d < day ? "bc-day bc-past" : d === day ? "bc-day bc-today" : "bc-day";
            return (
              <span key={d} className={d === 7 ? `${cls} bc-big` : cls} style={{ "--i": i } as CSSProperties}>
                <small>J{d}</small>
                <svg viewBox="0 0 20 20" aria-hidden>
                  {icon(d)}
                </svg>
                {d === 7 ? <em>{rankTxt(card.rank)}</em> : null}
                {d <= day ? <b className="bc-stamp">REÇU</b> : null}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
