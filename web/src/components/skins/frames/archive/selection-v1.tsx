import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./selection-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Selection » (id azulejo), version 1 du 2026-12-16.
// Remplace Ticket a gratter (1/3 : Urrikki n'aime pas le theme). L'ecran de
// choix du combattant d'un jeu de combat, de la meme famille que l'Arene
// acceptee, mais le moment d'avant le combat.
// Planche de tendance : le grand portrait du combattant choisi, la grille de
// vignettes en bas avec le curseur « 1P » qui clignote, le titre « CHOISISSEZ
// VOTRE COMBATTANT », le chrono du choix, le nom en grandes capitales
// penchees, les bandes de couleur en biais, « PRET ! » quand on valide.
// Construction :
//   - l'image plein cadre ;
//   - en haut, le bandeau du titre et le chrono (99 moins le jour) ;
//   - deux bandes en biais derriere le nom, en bas a gauche ;
//   - la rangee de vignettes : silhouettes, et la vignette du perso entouree
//     du curseur 1P.
// Animations :
//   - entree : le curseur passe sur les vignettes et s'arrete sur le perso,
//     le nom glisse ;
//   - boucle : le curseur clignote, le chrono descend, les bandes brillent ;
//   - survol : « PRET ! » tombe.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SLOTS = 6;
const PICK = 3;

export function Selection({ card, day }: P) {
  return (
    <div className="sk sk-sl">
      <Win x={0} y={0} w={220} h={307} className="sl-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="sl-shade" />
      <div className="sl-top">
        <span>CHOISISSEZ VOTRE COMBATTANT</span>
        <b>{99 - day * 7}</b>
      </div>
      <i className="sl-stripe sl-s1" />
      <i className="sl-stripe sl-s2" />
      <div className="sl-who">
        <div className="sl-name fr-line" style={{ fontSize: fit(card.name, 1.9, 11, 1) }}>
          {card.name}
        </div>
        <div className="sl-sub fr-line">
          {card.anime || "—"} · puissance {rankTxt(card.rank)}
        </div>
      </div>
      <div className="sl-grid">
        {Array.from({ length: SLOTS }, (_, i) => (
          <span key={i} className={i === PICK ? "sl-slot sl-me" : "sl-slot"} style={{ "--i": i } as CSSProperties}>
            {i === PICK ? <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} /> : <i />}
          </span>
        ))}
        <span className="sl-cursor">
          <b>1P</b>
        </span>
      </div>
      <div className="sl-ready">PRÊT&nbsp;!</div>
    </div>
  );
}
