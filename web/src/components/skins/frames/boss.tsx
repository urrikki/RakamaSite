import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./boss.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Boss final » (id rpg), version du 2026-12-14. Remplace Matsuri
// (Kingyo, 1/1 trois fois de suite) : theme abandonne.
// La phrase : le perso est le boss final, au moment ou le combat commence.
// Construction A, modele copie : l'entree du boss dans un jeu d'action.
// Ses codes : la bande rouge « WARNING » qui clignote et defile en haut ;
// le titre du boss (son surnom en petites capitales dorees au-dessus, son nom
// en tres grand) ; la longue barre de vie en bas, qui se remplit au debut du
// combat, avec sa partie claire qui fond en retard quand il prend un coup.
// Image intacte : un degrade sombre en bas porte le titre et la barre ; la
// lueur rouge des bords s'ajoute a l'image, jamais sur le visage.
// Le nom est le nom du boss ; le rang, son niveau ; le jour, la phase.
// Animation : a l'apparition, la bande WARNING clignote trois fois, le nom
// se resserre, puis la barre de vie se remplit. En boucle, la bande defile et
// les bords battent en rouge. A la souris, le boss prend un coup : la carte
// tremble, un nombre de degats saute, la barre baisse.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const EPITHETS = [
  "Celui qui attend au sommet",
  "L’ombre au bout du donjon",
  "Le dernier obstacle",
  "Le roi sans rival",
  "Celui que nul n’a vaincu",
  "La fin du voyage",
  "Le maître des lieux",
];

/** Le texte de la bande : deux fois la meme moitie, pour un defilement sans couture */
const WARN = Array.from({ length: 8 }, () => "WARNING").join("  ·  ");

export function BossDefs(): ReactElement {
  return <></>;
}

export function Boss({ card, day, seed }: P) {
  return (
    <div className="sk sk-bf">
      <Win x={0} y={0} w={220} h={307} className="bf-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="bf-shade" />
      <i className="bf-edge" />

      <div className="bf-warn" aria-hidden>
        <div className="bf-warn-run">
          <span>{WARN}</span>
          <span>{WARN}</span>
        </div>
      </div>
      <div className="bf-phase">
        Phase <b>{day}</b>
      </div>

      <div className="bf-title">
        <div className="bf-epithet fr-line">{EPITHETS[(seed + day) % EPITHETS.length]}</div>
        <div className="bf-name" style={{ fontSize: fit(card.name, 2.5, 10, 1.2) }}>
          {card.name}
        </div>
      </div>

      <div className="bf-hud">
        <div className="bf-row">
          <span className="bf-anime fr-line">{card.anime || "—"}</span>
          <span className="bf-lvl">Niv. {rankTxt(card.rank).slice(1)}</span>
        </div>
        <div className="bf-bar">
          <i className="bf-lag" />
          <i className="bf-hp" />
        </div>
      </div>
      <div className="bf-dmg" aria-hidden>
        9999
      </div>
    </div>
  );
}
