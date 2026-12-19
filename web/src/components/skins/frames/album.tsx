import type { Card as CardT } from "../../../types";
import { Win, fit, rng } from "./kit";
import "./album.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Album à vignettes » (id metro, mi-septembre : la rentree),
// version 1 du 2026-12-19. Remplace Carte de joueur (1/2).
// Un format que tout le monde reconnait : l'album qu'on remplit dans la cour
// de recre, et la brillante qui manquait.
// Construction : une page d'album en perspective CSS, posee sur la table. Les
// cases voisines portent les rangs voisins, vides. La notre recoit la
// vignette : bord holographique, perso en grand, plaque imprimee dessous.
// Animations, boucle de 16 s : la page penchee avec sa case vide, la vignette
// arrive en planant et se colle, la camera s'approche, un reflet passe, on
// reste, puis on recule et la vignette repart.
// Survol : l'holo et les paillettes suivent la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const R = rng(99);
const GLITTER = (() => {
  let s = "";
  for (let i = 0; i < 150; i++) {
    const x = R() * 100;
    const y = R() * 100;
    const r = 0.4 + R() * 1.1;
    s += `<path d='M${x.toFixed(1)} ${(y - r).toFixed(1)} L${(x + r * 0.28).toFixed(1)} ${(y - r * 0.28).toFixed(1)} L${(x + r).toFixed(1)} ${y.toFixed(1)} L${(x + r * 0.28).toFixed(1)} ${(y + r * 0.28).toFixed(1)} L${x.toFixed(1)} ${(y + r).toFixed(1)} L${(x - r * 0.28).toFixed(1)} ${(y + r * 0.28).toFixed(1)} L${(x - r).toFixed(1)} ${y.toFixed(1)} L${(x - r * 0.28).toFixed(1)} ${(y - r * 0.28).toFixed(1)} Z' fill='#fff'/>`;
  }
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>${s}</svg>`)}")`;
})();

/** cases autour de la notre : colonne, ligne, ecart de rang */
const SLOTS = [
  [-1, -1, -4],
  [0, -1, -3],
  [1, -1, -2],
  [-1, 0, -1],
  [1, 0, 1],
  [-1, 1, 2],
  [0, 1, 3],
  [1, 1, 4],
];

export function Album({ card, day }: P) {
  const n = card.rank ?? 5000;
  return (
    <div className="sk sk-wa">
      <div className="wa-cam">
        <div className="wa-page">
          {SLOTS.map(([c, l, d]) => (
            <div key={d} className="wa-slot" style={{ left: `${30 + c * 22}em`, top: `${33 + l * 31.5}em` }}>
              <i>{Math.max(1, n + d)}</i>
            </div>
          ))}
          <div className="wa-slot wa-mine" style={{ left: "30em", top: "33em" }}>
            <i>{n}</i>
          </div>
          <div className="wa-tag">
            <b>{card.rank ?? "5000+"}</b>
            <div>
              <div className="wa-name fr-line" style={{ fontSize: fit(card.name, 1.75, 13, 1) }}>
                {card.name}
              </div>
              <div className="wa-team fr-line">
                Page {day}/7 · {card.anime || "—"}
              </div>
            </div>
          </div>
        </div>
        <div className="wa-shadow" />
        <div className="wa-sticker">
          <i className="wa-foil" />
          <Win x={0} y={0} w={220} h={307} className="wa-img">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <i className="wa-glit" style={{ backgroundImage: GLITTER }} />
          <i className="wa-shine" />
          <div className="wa-badge">BRILLANTE</div>
        </div>
      </div>
    </div>
  );
}
