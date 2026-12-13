import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Win, rankTxt, rng } from "./kit";
import { f2 } from "./trace";
import "./tome.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Tome de manga » (id ticket), version du 2026-12-14. La couleur
// revient : en noir et blanc (3/2) la carte ressemblait a Film noir et Sigeir
// est passe de 4 a 2. La jaquette qui glissait (« animation moche ») reste
// retiree ; le trait manga passe par l'animation : onomatopees, lignes de
// vitesse.
// La phrase : le perso est en couverture d'un tome de manga.
// Construction A, un objet reel. Ses codes : logo vertical sur le bord droit,
// mention de la serie, numero du tome en bas a gauche, embleme de l'editeur ;
// et les codes de la page : onomatopees en katakana, lignes de vitesse.
// Le nom est le logo du tome ; le rang est le numero du tome ; l'anime est la
// serie, ecrite le long du logo.
// Animation : de temps en temps, l'onomatopee « ゴゴゴ » monte en tremblant
// le long du bord gauche. A la souris, c'est la case choc : les lignes de
// vitesse se resserrent autour du perso et « ドン » tombe.
// Squelette : le nom court a la verticale le long du bord droit, le numero est
// en bas a gauche ; rien en haut au milieu, aucune plaque.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Lignes de vitesse : des pointes noires qui partent du bord vers le perso, le centre reste libre */
const SPEED = (() => {
  const r = rng(4242);
  let d = "";
  for (let i = 0; i < 96; i++) {
    const a = (i / 96) * Math.PI * 2 + r() * 0.05;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const k = 1 + r() * 0.28;
    const [ix, iy] = [110 + c * 84 * k, 140 + s * 118 * k];
    const [ox, oy] = [110 + c * 260, 140 + s * 260];
    const w = 1.2 + r() * 3.2;
    d += `M${f2(ox - s * w)} ${f2(oy + c * w)} L${f2(ix)} ${f2(iy)} L${f2(ox + s * w)} ${f2(oy - c * w)} Z `;
  }
  return d;
})();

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
      <div className="tm-cover">
        <Win x={0} y={0} w={220} h={307}>
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="tm-shade" />
        <svg className="tm-speed" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
          <path d={SPEED} />
        </svg>
        <div className="tm-sfx" aria-hidden>
          <span>ゴ</span>
          <span>ゴ</span>
          <span>ゴ</span>
          <span>ゴ</span>
        </div>
        <div className="tm-don" aria-hidden>
          ドン
        </div>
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
