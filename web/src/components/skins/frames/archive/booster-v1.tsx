import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, starPts } from "../kit";
import { f2, star } from "../trace";
import "./booster-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Booster » (id radio), version du 2026-12-13. Remplace le Phenix,
// l'Appareil jetable (2/3) et l'Horlogerie.
// La phrase : le perso est imprime sur l'emballage d'un paquet de cartes, et
// on est en train de le dechirer.
// Construction A, un vrai booster. Ses codes : le film metallise qui brille
// quand on le penche, les soudures crantees en haut et en bas (dents et
// stries), l'encoche et la ligne « dechirer ici », le logo du jeu en grosses
// lettres jaunes cernees, l'etoile « 1 carte rare garantie », les petites
// mentions (nombre de cartes, serie, vague).
// Le nom est le logo du paquet ; le rang est le numero de la carte rare dans
// l'etoile ; l'anime est la serie ; le jour est la vague.
// Animation : de temps en temps, la languette du haut se dechire le long des
// pointilles et retombe ; le film brille et suit la souris.
// Squelette : soudure en haut et en bas, logo sous la soudure du haut, mentions
// au-dessus de celle du bas ; les cotes libres.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Une soudure : bande de stries verticales, bord en dents de scie cote exterieur */
const crimp = (y: number, h: number, up: boolean) => {
  const teeth: string[] = [];
  const edge = up ? y : y + h;
  const tip = up ? -2.6 : 2.6;
  for (let x = 0; x <= 220; x += 4) teeth.push(`${x} ${f2(edge)} ${x + 2} ${f2(edge + tip)}`);
  const body = up ? `M0 ${y + h} L0 ${y} L${teeth.join(" L")} L220 ${y} L220 ${y + h} Z` : `M0 ${y} L220 ${y} L220 ${y + h} L${teeth.reverse().join(" L")} L0 ${y + h} Z`;
  let ridges = "";
  for (let x = 1.5; x < 220; x += 2.2) ridges += `M${f2(x)} ${y + 1.5} V${y + h - 1.5} `;
  return { body, ridges };
};
const TOP = crimp(0, 17, true);
const BOT = crimp(290, 17, false);

export function BoosterDefs(): ReactElement {
  return (
    <linearGradient id="bo-foil" x1="0" y1="0" x2="1" y2="0">
      <Stops s={[[0, "#b9bcc6"], [0.18, "#f4f6fb"], [0.36, "#9a9eaa"], [0.55, "#e6e9f1"], [0.75, "#8e929e"], [1, "#d6d9e2"]]} />
    </linearGradient>
  );
}

export function Booster({ card, day }: P) {
  const rank = rankTxt(card.rank);
  return (
    <div className="sk sk-bo">
      <Win x={0} y={0} w={220} h={307} className="bo-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Le film metallise : il brille et suit la souris */}
      <i className="bo-foil" />

      {/* La soudure du bas */}
      <Layer className="bo-crimp">
        <path d={BOT.body} className="bo-seal" />
        <path d={BOT.ridges} className="bo-ridge" />
      </Layer>
      {/* La soudure du haut : elle se dechire le long des pointilles */}
      <div className="bo-tab">
        <Layer className="bo-crimp">
          <path d={TOP.body} className="bo-seal" />
          <path d={TOP.ridges} className="bo-ridge" />
          <path d="M0 21 H220" className="bo-cut" />
          <path d="M0 13 L6 17 L0 21 Z" className="bo-notch" />
        </Layer>
      </div>
      <div className="bo-tear">déchirer ici</div>

      {/* Le logo du jeu : son nom */}
      <div className="bo-logo">
        <div className="bo-brand">RAKAMA · JEU DE CARTES</div>
        <div className="bo-name" style={{ fontSize: fit(card.name, 2.5, 9, 1.3) }}>
          {card.name}
        </div>
      </div>

      {/* L'etoile « carte rare garantie » */}
      <div className="bo-star">
        <svg viewBox="-30 -30 60 60" aria-hidden>
          <path d={star(starPts(0, 0, 14, 29, 22))} className="bo-burst" />
        </svg>
        <span>
          rare
          <br />
          garantie
        </span>
        <b style={{ fontSize: fit(rank, 1.1, 4, 0.8) }}>{rank}</b>
      </div>

      {/* Les mentions */}
      <div className="bo-small">
        <span className="fr-line">Série {card.anime || "—"}</span>
        <span>10 cartes · vague {day}</span>
      </div>
    </div>
  );
}
