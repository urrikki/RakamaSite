import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./fullcombo-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Full Combo » (id fete-de-la-musique), version du 2026-12-14.
// Remplace Grands departs (1/1 : un gros panneau de gare, un objet du
// quotidien sans lien avec leur monde). Les ecrans de jeu leur parlent
// (Arene 4/4, Cinq etoiles 4/4) ; le 21 juin reste une semaine de musique.
// La phrase : le perso vient de finir le morceau sans une seule erreur ; c'est
// son ecran de resultat de jeu de rythme.
// Construction A, modele copie : l'ecran de resultat d'un jeu de rythme. Ses
// codes : en haut, la difficulte en pastille et le titre du morceau ; la
// grande note « S » ; le bandeau « FULL COMBO » qui brille ; le score qui
// defile jusqu'a 1 000 000 ; la ligne des jugements (PERFECT, GREAT, GOOD,
// MISS). Trois couleurs : rose, cyan, or. Image intacte : un degrade en bas
// porte le texte, rien ne ferme les cotes.
// Le nom est le joueur ; le rang, a cote de son nom ; le jour, le niveau de
// difficulte.
// Animation : a l'apparition, le score defile, « FULL COMBO » tombe avec un
// eclair, puis la note « S » s'abat. En boucle, un reflet passe sur le bandeau
// et la note scintille. A la souris, la note retombe.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const NOTE = "M9 17.5 A3 3 0 1 1 9 17.4 M12 17.5 V4 L20 2.5 V15 M20 15 A3 3 0 1 1 20 14.9 M12 7.5 L20 6";

export function FullComboDefs(): ReactElement {
  return <></>;
}

export function FullCombo({ card, day }: P) {
  const level = 24 + day;
  return (
    <div className="sk sk-fc">
      <Win x={0} y={0} w={220} h={307} className="fc-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="fc-shade" />

      <div className="fc-top">
        <span className="fc-diff">
          MASTER <b>{level}</b>
        </span>
        <span className="fc-song fr-line">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d={NOTE} />
          </svg>
          {card.anime || "—"} · Opening
        </span>
      </div>

      <div className="fc-grade" aria-hidden>
        S
      </div>

      <div className="fc-result">
        <div className="fc-fc">FULL COMBO</div>
        <div className="fc-player">
          <span className="fc-name" style={{ fontSize: fit(card.name, 2.2, 11, 1.15) }}>
            {card.name}
          </span>
          <span className="fc-rank">{rankTxt(card.rank)}</span>
        </div>
        <div className="fc-score">
          <small>Score</small>
          <span className="fc-count" />
          <span className="fc-acc">
            <small>Précision</small> 100.00%
          </span>
        </div>
        <div className="fc-judge">
          <span className="is-perfect">
            PERFECT <b>1068</b>
          </span>
          <span className="is-great">
            GREAT <b>0</b>
          </span>
          <span className="is-good">
            GOOD <b>0</b>
          </span>
          <span className="is-miss">
            MISS <b>0</b>
          </span>
        </div>
      </div>
    </div>
  );
}
