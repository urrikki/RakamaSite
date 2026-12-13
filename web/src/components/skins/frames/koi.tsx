import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops, Win, fit, rankTxt, rng } from "./kit";
import "./koi.css";

// ─────────────────────────────────────────────────────────────
// Fete « Saint-Valentin », version du 2026-12-13.
// La phrase : le perso est propose sur une appli de rencontre, et la souris
// decide.
// Construction A, un ecran qui existe. Ses codes : les segments de photos en
// haut (le jour en cours), le logo de l'appli, le prenom en gras suivi d'un
// nombre (ici le rang, a la place de l'age), le compte verifie, la ligne de
// presentation, les trois boutons ronds, le tampon quand on glisse la photo,
// l'ecran « C'est un match ! ».
// Le nom : le titre du profil. Le rang : la ou l'appli ecrit l'age.
// Animation : la photo hesite a gauche, part a droite, et c'est un match. A la
// souris, la photo suit la main, et passer sur le coeur declenche le match.
// Squelette : rien sur les cotes, tout le texte a gauche au-dessus des boutons.
// Ancienne version : frames/archive/valentin-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const HEART = "M12 21 C5 15.5 1 11.6 1 7 A5.8 5.8 0 0 1 12 4.4 A5.8 5.8 0 0 1 23 7 C23 11.6 19 15.5 12 21 Z";

/** Presentations, ecrites pour aller a n'importe quel perso */
const BIO = [
  "Si tu me spoiles, c'est non.",
  "Je réponds entre deux épisodes.",
  "Pas de filler dans ma vie.",
  "Mon passé est compliqué. Vraiment.",
  "Mon opening est meilleur que le tien.",
  "On finit la saison ensemble ?",
  "Ma place : au fond, près de la fenêtre.",
  "Je connais un très bon ramen.",
  "Mon arc préféré commence avec toi.",
  "Cherche quelqu'un qui lit les génériques.",
];

/** Coeurs qui montent pendant le match : x, taille, depart */
const RISE = (() => {
  const r = rng(214);
  return Array.from({ length: 11 }, (_, i) => [4 + i * 8.6 + r() * 4, 1 + r() * 1.7, r() * 1.6]);
})();

export function KoiDefs(): ReactElement {
  return (
    <>
      <linearGradient id="koi-pink" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#ff2a6d"], [1, "#ff7a52"]]} />
      </linearGradient>
      <symbol id="koi-heart" viewBox="0 0 24 22">
        <path d={HEART} />
      </symbol>
    </>
  );
}

function Icon({ d, cls = "" }: { d: string; cls?: string }) {
  return (
    <svg className={cls} viewBox="0 0 24 24" aria-hidden>
      <path d={d} />
    </svg>
  );
}

export function Koi({ card, day, seed }: P) {
  const [first, ...rest] = card.name.split(" ");
  // Le rang suit le nom sur la meme ligne ; un nom long passe sur deux lignes plutot que de rapetisser
  const room = (s: string) => 18.6 / (s.length * 0.62 + rankTxt(card.rank).length * 0.42 + 1);
  const split = rest.length > 0 && room(card.name) < 1.6;
  const size = Math.max(0.95, Math.min(split ? 2 : 2.3, room(split ? rest.join(" ") : card.name))).toFixed(2);
  return (
    <div className="sk sk-koi">
      {/* Derriere la photo : l'ecran du match */}
      <div className="koi-match" aria-hidden>
        <svg className="koi-rings" viewBox="-60 -60 120 120">
          {[0, 1, 2, 3].map((i) => (
            <use key={i} href="#koi-heart" x="-66" y="-60" width="132" height="121" style={{ animationDelay: `${-i * 0.9}s` }} />
          ))}
        </svg>
        {RISE.map(([x, s, d], i) => (
          <svg key={i} className="koi-rise" viewBox="0 0 24 22" style={{ left: `${x}%`, width: `${s}em`, animationDelay: `${-d * 2}s` }}>
            <use href="#koi-heart" />
          </svg>
        ))}
        <div className="koi-us">
          <svg viewBox="0 0 24 22">
            <use href="#koi-heart" />
          </svg>
          <div className="koi-face">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </div>
        </div>
        <div className="koi-its">C'est un match !</div>
        <div className="koi-too" style={{ fontSize: fit(first, 1.15, 14) }}>
          {first} t'a mis un cœur aussi.
        </div>
      </div>

      {/* La photo, qu'on glisse a gauche ou a droite */}
      <div className="koi-photo">
        <Win x={0} y={0} w={220} h={307}>
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="koi-shade" />
        <div className="koi-steps">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <b key={i} className={i === day ? "is-on" : ""} />
          ))}
        </div>
        <div className="koi-logo" aria-hidden>
          k
          <svg viewBox="0 0 24 22">
            <use href="#koi-heart" />
          </svg>
          i
        </div>
        <span className="koi-stamp is-yes" aria-hidden>
          J'aime
        </span>
        <span className="koi-stamp is-no" aria-hidden>
          Non
        </span>
        <div className="koi-id">
          <div className="koi-who" style={{ fontSize: `${size}em` }}>
            {split ? (
              <>
                {first}
                <br />
                {rest.join(" ")}
              </>
            ) : (
              card.name
            )}
            <Icon cls="koi-ok" d="M12 1.6 L14.9 3.9 L18.6 3.6 L19.6 7.2 L22.7 9.2 L21.4 12.6 L22.7 16 L19.6 18 L18.6 21.6 L14.9 21.3 L12 23.6 L9.1 21.3 L5.4 21.6 L4.4 18 L1.3 16 L2.6 12.6 L1.3 9.2 L4.4 7.2 L5.4 3.6 L9.1 3.9 Z M7.2 12.7 L10.7 16.2 L17 9.4" />
            <span className="koi-rank">{rankTxt(card.rank)}</span>
          </div>
          <div className="koi-job">
            <Icon d="M3 7 H21 V19 H3 Z M8 2.5 L12 7 L16 2.5" />
            <span className="fr-line">{card.anime || "—"}</span>
          </div>
          <div className="koi-bio">{BIO[seed % BIO.length]}</div>
        </div>
      </div>

      {/* Les boutons restent en place quand la photo part */}
      <div className="koi-bar">
        <span className="koi-btn koi-no">
          <Icon d="M5.5 5.5 L18.5 18.5 M18.5 5.5 L5.5 18.5" />
        </span>
        <span className="koi-btn koi-star">
          <Icon d="M12 2.6 L14.9 8.9 L21.8 9.7 L16.7 14.4 L18.1 21.2 L12 17.8 L5.9 21.2 L7.3 14.4 L2.2 9.7 L9.1 8.9 Z" />
        </span>
        <span className="koi-btn koi-yes">
          <svg viewBox="0 0 24 22" aria-hidden>
            <use href="#koi-heart" />
          </svg>
        </span>
      </div>
    </div>
  );
}
