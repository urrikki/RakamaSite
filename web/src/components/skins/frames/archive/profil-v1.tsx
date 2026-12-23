import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./profil-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Profil » (id tarot), version 1 du 2026-12-16.
// Remplace Art nouveau (2/1). La page de profil d'un artbook ou d'un guide
// officiel d'anime, celle que les fans connaissent.
// Planche de tendance : le grand titre « PROFIL » et le numero du perso, le
// diagramme en hexagone des parametres (force, vitesse, intellect...), les
// lignes d'informations (anime, rang, premiere apparition), les traits et
// angles graphiques en couleur vive, le nom en tres grand.
// Construction :
//   - l'image plein cadre ;
//   - en haut a gauche, l'etiquette « PROFIL » et le numero (le rang) ;
//   - en bas a droite, l'hexagone des parametres sur verre sombre, valeurs
//     tirees du perso (toujours les memes pour lui) ;
//   - en bas a gauche, le nom, l'anime, la premiere apparition (le jour).
// Animations :
//   - entree : l'hexagone se deplie depuis le centre, le nom glisse ;
//   - boucle : la forme des parametres respire, un point parcourt les axes ;
//   - survol : les parametres montent au maximum.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const AXES = ["FOR", "VIT", "INT", "CHA", "CHN", "END"];
const R = 40;
const pt = (i: number, v: number) => {
  const a = -Math.PI / 2 + (i / 6) * Math.PI * 2;
  return `${(50 + Math.cos(a) * R * v).toFixed(1)},${(50 + Math.sin(a) * R * v).toFixed(1)}`;
};
const poly = (vals: number[]) => vals.map((v, i) => pt(i, v)).join(" ");

export function Profil({ card, day, seed }: P) {
  const r = rng(seed * 7 + 3);
  const vals = AXES.map(() => 0.45 + r() * 0.5);
  const no = card.rank ? String(card.rank).padStart(3, "0") : "???";
  return (
    <div className="sk sk-pr">
      <Win x={0} y={0} w={220} h={307} className="pr-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="pr-shade" />
      <div className="pr-tag">
        <b>PROFIL</b>
        <span>No.{no}</span>
      </div>
      <i className="pr-slash" />
      <div className="pr-chart">
        <svg viewBox="0 0 100 100" aria-hidden>
          <g className="pr-grid">
            {[1, 0.66, 0.33].map((k) => (
              <polygon key={k} points={poly([k, k, k, k, k, k])} />
            ))}
            {AXES.map((_, i) => (
              <line key={i} x1="50" y1="50" x2={pt(i, 1).split(",")[0]} y2={pt(i, 1).split(",")[1]} />
            ))}
          </g>
          <polygon className="pr-val" points={poly(vals)} />
          <polygon className="pr-max" points={poly([1, 1, 1, 1, 1, 1])} />
          {AXES.map((a, i) => {
            const [x, y] = pt(i, 1.2).split(",");
            return (
              <text key={a} x={x} y={Number(y) + 2.4} textAnchor="middle">
                {a}
              </text>
            );
          })}
        </svg>
      </div>
      <div className="pr-txt">
        <div className="pr-name fr-line" style={{ fontSize: fit(card.name, 1.75, 9, 0.8) }}>
          {card.name}
        </div>
        <dl>
          <dt>ŒUVRE</dt>
          <dd className="fr-line">{card.anime || "—"}</dd>
          <dt>RANG</dt>
          <dd>
            {rankTxt(card.rank)} · apparition jour {day}
          </dd>
        </dl>
      </div>
    </div>
  );
}
