import type { Card as CardT } from "../../../types";
import { Layer, Win } from "./kit";
import "./election.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Élections » (id kintsugi, fin avril 2027), version 1 du
// 2026-12-19. Remplace Piscine (1/1 : une lumiere posee sur l'image).
// Lecon du 19/12 : un format que tout le monde reconnait en une seconde, et
// qui transforme l'image. Ici l'affiche de campagne serigraphiee : le
// portrait reduit a quatre encres a plat.
// Planche de tendance : bleu nuit, rouge, bleu clair et creme ; hachures
// d'impression entre deux encres ; regard au loin ; slogan ; le nom de
// famille enorme ; numero de candidat ; soiree electorale, estimation de
// 20 h, barre de resultat ; tampon de victoire.
// Construction :
//   - dessous, l'image d'origine ; dessus, l'affiche (filtre a quatre
//     encres, plus une couche hachuree aux seuils decales) ;
//   - en bas, un pied coupe en biais : slogan sur le rouge, nom sur le bleu ;
//   - en haut, le numero du candidat (le rang).
// Animations :
//   - entree : la racle descend et imprime l'affiche sur l'image ;
//   - boucle de 12 s : l'estimation monte, puis « GAGNE ! » tamponne ;
//   - survol : autour de la souris, les vraies couleurs reviennent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** encres, de la plus sombre a la plus claire */
const INKS = [
  [0.05, 0.16, 0.27],
  [0.85, 0.15, 0.17],
  [0.45, 0.66, 0.72],
  [0.99, 0.92, 0.77],
];
/** seize marches de luminosite, seuils donnes en marches */
const inks = (c: number, a: number, b: number, d: number) =>
  Array.from({ length: 16 }, (_, i) => INKS[i < a ? 0 : i < b ? 1 : i < d ? 2 : 3][c]).join(" ");

function Press({ id, cuts }: { id: string; cuts: [number, number, number] }) {
  return (
    <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
      <feGaussianBlur stdDeviation="0.7" />
      <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" />
      <feComponentTransfer>
        <feFuncR type="discrete" tableValues={inks(0, ...cuts)} />
        <feFuncG type="discrete" tableValues={inks(1, ...cuts)} />
        <feFuncB type="discrete" tableValues={inks(2, ...cuts)} />
      </feComponentTransfer>
    </filter>
  );
}

export function ElectionDefs() {
  return (
    <>
      <Press id="vo-a" cuts={[4, 8, 11]} />
      <Press id="vo-b" cuts={[6, 10, 13]} />
    </>
  );
}

const SLOGANS = [
  "PLUS DE SSR, MOINS DE DOUBLONS",
  "UN PACK POUR TOUS",
  "LA CHANCE, C'EST MAINTENANT",
  "POUR UNE PITY PLUS JUSTE",
  "ENSEMBLE, TIRONS PLUS FORT",
  "LE COURAGE DE RECYCLER",
  "L'AVENIR EST DANS LE PACK",
];

export function Election({ card, day }: P) {
  const words = card.name.toUpperCase().split(" ");
  const last = words.length > 1 ? words.slice(-1)[0] : words[0];
  const first = words.slice(0, -1).join(" ");
  const w = Math.min(202, last.length * 33);
  const fs = Math.min(43, (w / last.length) * 1.55);
  const pct = Math.max(51.3, 91.6 - Math.log10(card.rank ?? 6000) * 10.4).toFixed(1).replace(".", ",");
  return (
    <div className="sk sk-vo">
      <Win x={0} y={0} w={220} h={307} className="vo-true">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="vo-print">
        <Win x={0} y={0} w={220} h={307} className="vo-a">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Win x={0} y={0} w={220} h={307} className="vo-b">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
      </div>
      <i className="vo-racle" />
      <Layer className="vo-foot">
        <path d="M0 238 L220 222 V307 H0 Z" fill="#fdebc4" />
        <path d="M0 241 L220 225 V307 H0 Z" fill="#d9262b" />
        <path d="M0 257 L220 241 V307 H0 Z" fill="#0d2945" />
        <text x="9" y="252.5" className="vo-slogan" transform="rotate(-4.16 9 252.5)" textLength={Math.min(200, SLOGANS[(day - 1) % 7].length * 8.4)} lengthAdjust="spacingAndGlyphs">
          {SLOGANS[(day - 1) % 7]}
        </text>
        {first && (
          <text x="10" y="266" className="vo-first">
            {first}
          </text>
        )}
        <text x="9" y="0" className="vo-last" fontSize={fs} textLength={w} lengthAdjust="spacingAndGlyphs" transform={`translate(0 ${first ? 293 : 291}) scale(1 ${fs < 24 ? 1.25 : 0.88})`}>
          {last}
        </text>
        <text x="10" y="302.5" className="vo-party">
          LISTE {(card.anime || "—").toUpperCase().slice(0, 30)} · JOUR {day}
        </text>
      </Layer>
      <div className="vo-num">
        <small>CANDIDATURE</small>
        <b>N°{card.rank ?? "5000+"}</b>
      </div>
      <div className="vo-poll">
        <small>ESTIMATION 20 H</small>
        <b>{pct} %</b>
      </div>
      <div className="vo-won">
        <b>GAGNÉ&nbsp;!</b>
        <small>dès le 1er tour</small>
      </div>
    </div>
  );
}
