import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./jaquette.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Jaquette » (id vinyle), version 2 du 2026-12-19.
// La version 1 (Urrikki 1, Sigeir 4) posait une bande de console sur l'image.
// Ici la boite existe : un vrai boitier en 3D, avec son dos, sa tranche et
// son epaisseur, qui tourne dans la lumiere comme dans une bande-annonce.
// Construction : six faces en perspective CSS. Devant, la jaquette : bande de
// la console, perso en grand, logo de metal, age, autocollant collector.
// Dos : resume, trois captures, code-barres. Tranche : le titre.
// Animations, boucle de 15 s : la boite montre son dos, tourne, vient vers
// nous, se balance face a nous avec le reflet du plastique, puis repart.
// Survol : le reflet suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** trois captures : le regard, un detail a gauche, un detail a droite */
const SHOTS = ["50% 28%", "0% 75%", "100% 5%"];

export function Jaquette({ card, day }: P) {
  const anime = card.anime || "Rakama";
  return (
    <div className="sk sk-jv">
      <Win x={0} y={0} w={220} h={307} className="jv-bg">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="jv-rays" />
      <i className="jv-floor" />
      <div className="jv-box">
        <div className="jv-face jv-back">
          <div className="jv-band">RAKAMA STATION</div>
          <b>La légende de {card.name} commence ici.</b>
          <p>Sept jours, un seul héros. Plonge dans l'univers de {anime} et vise le sommet du classement.</p>
          <div className="jv-shots">
            {SHOTS.map((p) => (
              <i key={p} style={{ backgroundImage: `url("${card.image}")`, backgroundPosition: p }} />
            ))}
          </div>
          <i className="jv-code" />
        </div>
        <div className="jv-face jv-left">
          <span>{card.name}</span>
        </div>
        <div className="jv-face jv-right" />
        <div className="jv-face jv-top" />
        <div className="jv-face jv-bottom" />
        <div className="jv-face jv-front">
          <div className="jv-band">
            <i />
            RAKAMA STATION
          </div>
          <div className="fr-win jv-img">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </div>
          <i className="jv-shade" />
          <div className="jv-sticker">
            <small>COLLECTOR</small>
            <b style={{ fontSize: fit(rankTxt(card.rank), 1.25, 4, 0.8) }}>{rankTxt(card.rank)}</b>
          </div>
          <div className="jv-title">
            <div className="jv-name fr-line" style={{ fontSize: fit(card.name, 2.5, 8.6, 1.1) }}>
              {card.name}
            </div>
            <div className="jv-sub fr-line">{anime}</div>
          </div>
          <div className="jv-foot">
            <span className="jv-age">
              <b>{day}</b>/7
            </span>
            <span className="jv-pub">RAKAMA GAMES</span>
          </div>
          <i className="jv-gloss" />
        </div>
      </div>
    </div>
  );
}
