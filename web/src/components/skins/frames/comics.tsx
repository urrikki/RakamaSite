import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./comics.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Comics » (id comics), version 1 du 2026-12-16.
// Remplace Affiche de cirque (Urrikki 1 : « j'aime pas le theme »). Meme
// famille que l'acceptee Une de magazine : une vraie couverture imprimee.
// Planche de tendance (couverture de comics americain des annees 80-90) :
// le titre en lettres enormes, extrudees, cerclees de noir ; la case du coin
// (numero, prix, logo de l'editeur) ; la trame de points Ben-Day dans les
// ombres ; l'encre noire epaisse ; le cartouche jaune de l'histoire ; l'etoile
// « NUMERO COLLECTOR ! » ; le cachet de l'approbation.
// Construction :
//   - l'image plein cadre, couleurs poussees, trame de points dans les ombres ;
//   - en haut : le titre (le nom) en lettres de comics jaunes extrudees ;
//   - coin haut gauche : la case editeur avec le numero (le rang) et le prix ;
//   - bas : le cartouche jaune (l'anime et l'episode = le jour), l'etoile
//     collector en bas a droite.
// Animations :
//   - entree : le titre arrive en zoom, l'etoile tourne et se pose ;
//   - boucle : l'etoile pulse, un reflet de papier glace passe ;
//   - survol : une bulle « POW ! » eclate.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Lignes d'action qui partent du bord, comme dans une case de comics */
const SPEED = Array.from({ length: 46 }, (_, i) => {
  const a = (i / 46) * Math.PI * 2 + (i % 3) * 0.02;
  const r0 = 100 + (i % 4) * 10;
  const w = 0.012 + (i % 5) * 0.004;
  const p = (ang: number, r: number) => `${(110 + r * Math.cos(ang)).toFixed(1)},${(150 + r * 1.35 * Math.sin(ang)).toFixed(1)}`;
  return `M${p(a - w, 260)} L${p(a, r0)} L${p(a + w, 260)} Z`;
}).join(" ");

const BURST = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2;
  const r = i % 2 ? 34 : 50;
  return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");

export function Comics({ card, day }: P) {
  return (
    <div className="sk sk-cm">
      <Win x={0} y={0} w={220} h={307} className="cm-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <svg className="cm-speed" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        <path d={SPEED} fill="#111" />
      </svg>
      <i className="cm-dots" />
      <i className="cm-gloss" />
      <div className="cm-title" style={{ fontSize: fit(card.name.split(" ").sort((a, b) => b.length - a.length)[0] ?? card.name, 3.4, 6, 1.5) }}>
        {card.name}
      </div>
      <div className="cm-box">
        <small>RAKAMA</small>
        <b>{rankTxt(card.rank)}</b>
        <span>1,50 €</span>
        <i className="cm-bar" />
      </div>
      <div className="cm-blurb">
        LE GRAND
        <br />
        RETOUR&nbsp;!
      </div>
      <div className="cm-caption fr-line">
        {card.anime || "—"} · épisode {day}
      </div>
      <div className="cm-burst">
        <svg viewBox="0 0 100 100" aria-hidden>
          <polygon points={BURST} fill="#e8202a" stroke="#111" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <span>
          N°1
          <br />
          COLLECTOR
        </span>
      </div>
      <div className="cm-pow">
        <svg viewBox="0 0 100 100" aria-hidden>
          <polygon points={BURST} fill="#ffe22a" stroke="#111" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <span>POW&nbsp;!</span>
      </div>
    </div>
  );
}
