import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./generique-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Generique » (id radio), version du 2026-12-14. Remplace Booster
// (1/1 trois fois : l'emballage en fausse matiere). Le theme du paquet de
// cartes est abandonne.
// La phrase : le perso est la vedette du generique d'ouverture de son propre
// anime, au moment ou le titre apparait.
// Construction A, modele copie : le generique de debut d'un anime a la tele.
// Ses codes : les credits de l'equipe en japonais, en blanc fin, qui
// apparaissent tour a tour dans les coins (role en petit, nom en grand) ; le
// logo du titre en grosses lettres arrondies, double contour ; l'etiquette
// rouge « TVアニメ » et la date de diffusion ; la trainee de lumiere
// horizontale derriere le logo ; le titre de l'episode « 第N話 ».
// Image intacte : un degrade en bas porte le logo, rien ne ferme les cotes.
// Le nom est le logo du titre ; le rang, le classement en tete des credits ;
// le jour, le numero de l'episode.
// Animation : a l'apparition, les credits arrivent l'un apres l'autre, puis le
// logo s'abat dans un eclair et la trainee de lumiere le traverse. En boucle,
// les credits se relaient et la trainee scintille. A la souris, le logo
// retombe.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const EPISODES = ["はじまりの夏", "約束の場所", "夜明けの誓い", "ふたりの距離", "最後の一撃", "伝説の始まり", "また会う日まで"];

export function GeneriqueDefs(): ReactElement {
  return <></>;
}

export function Generique({ card, day }: P) {
  return (
    <div className="sk sk-op">
      <Win x={0} y={0} w={220} h={307} className="op-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="op-shade" />

      <div className="op-credit op-c1">
        <small>原作</small>
        <b>RAKAMA</b>
      </div>
      <div className="op-credit op-c2">
        <small>監督</small>
        <b>URRIKKI · SIGEIR</b>
      </div>
      <div className="op-credit op-c3">
        <small>人気ランキング</small>
        <b>{rankTxt(card.rank)}</b>
      </div>

      <div className="op-title">
        <div className="op-tags">
          <span className="op-tv">TVアニメ</span>
          <span className="op-air">2027年7月 放送開始</span>
        </div>
        <i className="op-streak" />
        <div className="op-logo" style={{ fontSize: fit(card.name, 2.4, 10, 1.25) }}>
          {card.name}
        </div>
        <div className="op-ep fr-line">
          <b>第{day}話</b>「{EPISODES[(day - 1) % EPISODES.length]}」 · {card.anime || "—"}
        </div>
      </div>
    </div>
  );
}
