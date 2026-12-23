import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./pickup-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Pick up » (id carte-a-jouer), version 1 du 2026-12-16.
// Remplace Carte postale (2/1). La banniere d'invocation limitee d'un jeu
// gacha, le moment ou l'on decouvre le perso mis en avant. Meme univers que
// Cinq etoiles (acceptee), mais l'affiche d'avant le tirage.
// Planche de tendance : « PICK UP ! » en grosses lettres penchees, le ruban
// « TAUX AUGMENTE », les etoiles de rarete, le compte a rebours de la
// banniere, le bouton « Invoquer x10 » avec ses gemmes, les eclats et
// confettis, les degrades roses et or.
// Construction :
//   - l'image plein cadre, lumineuse ;
//   - en haut a gauche, PICK UP ! et les cinq etoiles ;
//   - un ruban en biais « TAUX AUGMENTE » en haut a droite ;
//   - en bas, le nom, l'anime et la fin de la banniere (le jour) ;
//   - en bas a droite, le bouton Invoquer x10 et le cout en gemmes (le rang).
// Animations :
//   - entree : PICK UP rebondit, le ruban glisse ;
//   - boucle : reflet sur le bouton, eclats qui scintillent ;
//   - survol : le bouton s'enfonce, gerbe d'eclats.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const STAR = "M50 4 L61 38 L97 38 L68 59 L79 94 L50 72 L21 94 L32 59 L3 38 L39 38 Z";
const GLINT = "M50 0 C53 40 60 47 100 50 C60 53 53 60 50 100 C47 60 40 53 0 50 C40 47 47 40 50 0 Z";
const SHARDS = (() => {
  const r = rng(404);
  return Array.from({ length: 12 }, (_, i) => ({ x: r() * 100, y: 4 + r() * 60, s: 0.5 + r() * 0.9, d: -r() * 3, i }));
})();

export function Pickup({ card, day }: P) {
  return (
    <div className="sk sk-pu">
      <Win x={0} y={0} w={220} h={307} className="pu-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="pu-shade" />
      {SHARDS.map((s) => (
        <svg key={s.i} className="pu-glint" viewBox="0 0 100 100" style={{ left: `${s.x.toFixed(1)}%`, top: `${s.y.toFixed(1)}%`, width: `${s.s.toFixed(2)}em`, animationDelay: `${s.d.toFixed(1)}s` } as CSSProperties} aria-hidden>
          <path d={GLINT} />
        </svg>
      ))}
      <div className="pu-head">
        <div className="pu-pick">
          PICK UP<em>!</em>
        </div>
        <div className="pu-stars">
          {[0, 1, 2, 3, 4].map((i) => (
            <svg key={i} viewBox="0 0 100 100" aria-hidden>
              <path d={STAR} />
            </svg>
          ))}
        </div>
      </div>
      <div className="pu-ribbon">
        <span>TAUX AUGMENTÉ</span>
      </div>
      <div className="pu-txt">
        <div className="pu-tag">BANNIÈRE LIMITÉE · fin au jour {day}</div>
        <div className="pu-name fr-line" style={{ fontSize: fit(card.name, 1.9, 11, 1) }}>
          {card.name}
        </div>
        <div className="pu-anime fr-line">{card.anime || "—"}</div>
      </div>
      <div className="pu-btn">
        <small>
          <svg viewBox="0 0 20 20" aria-hidden>
            <path d="M10 1 L18 7 L10 19 L2 7 Z" fill="#7ae0ff" stroke="#1a5a8a" strokeWidth="1" />
          </svg>
          {rankTxt(card.rank)}
        </small>
        <b>Invoquer ×10</b>
      </div>
    </div>
  );
}
