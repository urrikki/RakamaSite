import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Win, rankTxt } from "./kit";
import { f2 } from "./trace";
import "./tome.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tome de manga » (id ticket), version du 2026-12-13. Remplace la
// Planche de manga, qu'aucune version n'a fait aimer a Sigeir : les cases
// coupaient l'image.
// La phrase : le perso est en couverture d'un tome de manga, et sa jaquette
// glisse pour montrer la couverture cachee dessous.
// Construction A, un objet reel. Ses codes : logo vertical sur le bord droit,
// mention de la serie, numero du tome en bas a gauche, embleme de l'editeur,
// jaquette brillante, couverture cachee imprimee a une seule encre.
// Le nom est le logo du tome ; le rang est le numero du tome ; l'anime est la
// serie, ecrite le long du logo.
// Animation : de temps en temps, la jaquette glisse vers la droite et montre
// la couverture cachee, puis revient. A la souris, on tire la jaquette.
// Squelette : le nom court a la verticale le long du bord droit, le numero est
// en bas a gauche ; rien en haut au milieu, aucune plaque.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function TomeDefs(): ReactElement {
  return <></>;
}

export function Tome({ card }: P) {
  const name = card.name.toUpperCase();
  const size = Math.min(44, 266 / (name.length * 0.6));
  const rank = rankTxt(card.rank).replace("#", "");
  const anime = card.anime || "—";
  return (
    <div className="sk sk-tm">
      {/* Couverture cachee : le meme dessin, a une seule encre */}
      <div className="tm-under">
        <Win x={0} y={0} w={220} h={307} className="tm-ink">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="tm-red" />
        <div className="tm-stamp">
          <b>R</b>
          <span>RAKAMA</span>
        </div>
      </div>

      {/* La jaquette */}
      <div className="tm-jacket">
        <Win x={0} y={0} w={220} h={307}>
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="tm-shade" />
        <Layer className="tm-logo">
          <g transform={`translate(${f2(211 - size * 0.06)} 298) rotate(-90)`}>
            <text x="2" y="2.2" fontSize={f2(size)} className="tm-logo-shadow">
              {name}
            </text>
            <text x="0" y="0" fontSize={f2(size)} className="tm-logo-main">
              {name}
            </text>
          </g>
          <g transform={`translate(${f2(207 - size * 0.86)} 298) rotate(-90)`}>
            <text x="0" y="0" className="tm-series">
              {anime.length > 40 ? anime.slice(0, 38).trimEnd() + "…" : anime}
            </text>
          </g>
        </Layer>
        <div className="tm-pub">
          <b>R</b>
          <span>
            RAKAMA
            <small>MANGA</small>
          </span>
        </div>
        <div className="tm-vol">
          <small>TOME</small>
          <b className={rank.length > 3 ? "is-long" : ""}>
            <i>#</i>
            {rank}
          </b>
        </div>
        <i className="fr-sheen tm-gloss" />
      </div>
    </div>
  );
}
