import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops, Win, rankTxt, rng } from "./kit";
import { f2 } from "./trace";
import "./koi.css";

// ─────────────────────────────────────────────────────────────
// Fete « Saint-Valentin », version du 2026-12-13, retouchee le meme jour.
// La phrase : le perso est propose sur une appli de rencontre.
// Construction A, un ecran qui existe. Ses codes : les segments de photos en
// haut (le jour en cours), le logo de l'appli, le prenom en gras suivi d'un
// nombre (ici le rang, a la place de l'age), le compte verifie, la ligne de
// presentation, les trois boutons ronds.
// Le nom : le titre du profil. Le rang : la ou l'appli ecrit l'age.
// Animation, seulement sur les boutons (consigne d'Urrikki : la photo qui
// glisse et le perso coupe dans un coeur etaient insupportables) : les boutons
// arrivent, le coeur bat, des coeurs s'en echappent et flottent. Au survol du
// coeur, il en part une gerbe.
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

/** Coeurs qui flottent depuis le bouton : decalage (em), taille (em), duree, retard, blanc */
const FLOAT = (() => {
  const r = rng(214);
  return Array.from({ length: 9 }, (_, i) => [r() * 1.6, 0.8 + r() * 0.9, 4.2 + r() * 2.2, i * 0.78 + r() * 0.4, i % 3 === 1 ? 1 : 0]);
})();
/** La gerbe du survol */
const BURST = (() => {
  const r = rng(51);
  return Array.from({ length: 10 }, (_, i) => [(r() - 0.3) * 2.2, 0.9 + r() * 0.8, 1.3 + r() * 0.7, i * 0.12, i % 2]);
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
      {/* La photo du profil */}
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

      {/* Les boutons, et les coeurs qui s'echappent du bouton coeur */}
      <div className="koi-bar">
        <span className="koi-btn koi-no">
          <Icon d="M5.5 5.5 L18.5 18.5 M18.5 5.5 L5.5 18.5" />
        </span>
        <span className="koi-btn koi-star">
          <Icon d="M12 2.6 L14.9 8.9 L21.8 9.7 L16.7 14.4 L18.1 21.2 L12 17.8 L5.9 21.2 L7.3 14.4 L2.2 9.7 L9.1 8.9 Z" />
        </span>
        <span className="koi-btn koi-yes">
          <span className="koi-float" aria-hidden>
            {[...FLOAT, ...BURST].map(([x, s, d, w, white], i) => (
              <svg key={i} viewBox="0 0 24 22" className={`${i >= FLOAT.length ? "is-burst" : ""} ${white ? "is-white" : ""}`} style={{ "--x": `${f2(x)}em`, width: `${f2(s)}em`, animationDuration: `${f2(d)}s`, animationDelay: `${f2(w)}s` } as CSSProperties}>
                <use href="#koi-heart" />
              </svg>
            ))}
          </span>
          <svg viewBox="0 0 24 22" aria-hidden>
            <use href="#koi-heart" />
          </svg>
        </span>
      </div>
    </div>
  );
}
