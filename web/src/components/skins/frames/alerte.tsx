import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./alerte.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Boss final » (id rpg), version 4 du 2026-12-15.
// Urrikki sur la v3 (ecran de combat) : « je prefere que tu fasses un truc
// autour du WARNING : le warning au milieu, qui cache un peu les yeux, et des
// choses autour ».
// Planche de tendance (l'alerte avant le boss, dans les jeux d'arcade et les
// shoot'em up) : bandeau WARNING qui clignote, sirene, gyrophares, rouge qui
// pulse, bandes jaunes et noires, texte qui defile (« un boss approche »),
// cible identifiee, niveau de menace, lignes de balayage, ecran qui saute.
// Construction :
//   - l'image plein cadre, baignee de rouge sur les bords, lignes de balayage ;
//   - au milieu, sur les yeux : le bandeau WARNING, deux triangles d'alerte,
//     et au-dessus et au-dessous deux lignes de texte qui defilent ;
//   - en haut et en bas : bandes jaunes et noires qui defilent ; en haut,
//     l'alerte et la phase (le jour), deux gyrophares dans les coins ;
//   - en bas : la fiche de la cible (le nom en grand, l'anime) et le niveau de
//     menace (le rang, jauge de 5 crans).
// Animations :
//   - entree : noir, puis le bandeau claque avec un flash rouge ;
//   - boucle : le rouge pulse, les gyrophares tournent, les textes et les
//     bandes defilent, WARNING clignote, l'ecran saute toutes les 6 s ;
//   - survol : l'alarme s'emballe.
// Version 5 (Urrikki : « j'aimais l'ancien WARNING, de travers, avec les
// traits qui partaient en sens inverse ; construis autour de celui-la ») :
// le bandeau reprend celui de la v3 (penche, rouge, bandes jaunes et noires
// dessus et dessous), mais il reste en place ; ses deux bandes defilent en
// sens inverse. Les textes qui defilaient sont retires.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SIGN = "M6 0.6 L11.6 10.4 H0.4 Z";

function threat(rank: number | null): number {
  if (!rank) return 1;
  if (rank <= 100) return 5;
  if (rank <= 500) return 4;
  if (rank <= 1500) return 3;
  if (rank <= 5000) return 2;
  return 1;
}

function Sign({ cls }: { cls: string }) {
  return (
    <svg className={`al-sign ${cls}`} viewBox="0 0 12 11" aria-hidden>
      <path d={SIGN} fill="#ffcc00" stroke="#1a0000" strokeWidth="0.7" strokeLinejoin="round" />
      <path d="M6 3.6 V7" stroke="#1a0000" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="6" cy="8.7" r="0.75" fill="#1a0000" />
    </svg>
  );
}

export function Alerte({ card, day }: P) {
  const lvl = threat(card.rank);
  return (
    <div className="sk sk-al">
      <div className="al-jolt">
        <Win x={0} y={0} w={220} h={307} className="al-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="al-red" />
        <i className="al-scan" />
        {/* gyrophares dans les coins du haut */}
        <i className="al-beacon al-beacon-l" />
        <i className="al-beacon al-beacon-r" />

        {/* bandes jaunes et noires, en haut et en bas */}
        <i className="al-hazard al-hazard-t" />
        <i className="al-hazard al-hazard-b" />
        <div className="al-head">
          <span>ALERTE</span>
          <b>PHASE {day}</b>
        </div>

        {/* le bandeau WARNING, sur les yeux */}
        <div className="al-band">
          <i className="al-stripe al-stripe-t" />
          <div className="al-warn">
            <Sign cls="l" />
            <b>WARNING</b>
            <Sign cls="r" />
          </div>
          <i className="al-stripe al-stripe-b" />
        </div>

        {/* la fiche de la cible */}
        <div className="al-target">
          <small>CIBLE IDENTIFIÉE</small>
          <div className="al-name fr-line" style={{ fontSize: fit(card.name, 1.8, 12, 1) }}>
            {card.name}
          </div>
          <div className="al-anime fr-line">{card.anime || "—"}</div>
          <div className="al-threat">
            <span>MENACE</span>
            <span className="al-meter">
              {[1, 2, 3, 4, 5].map((i) => (
                <i key={i} className={i <= lvl ? "on" : ""} style={{ "--i": i } as CSSProperties} />
              ))}
            </span>
            <b>{rankTxt(card.rank)}</b>
          </div>
        </div>
      </div>
      <i className="al-flash" />
    </div>
  );
}
