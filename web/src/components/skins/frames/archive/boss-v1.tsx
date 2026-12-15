import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./boss-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Boss final » (id rpg), version 2 du 2026-12-14. La version 1
// (bande, titre et barre sur l'image intacte) a eu 2/2 : « l'idee est bonne
// mais ca fait vraiment vide ». La version 2 met le boss DANS son aura : les
// flammes rouges montent des bords, les braises volent, le sol se fend de
// lave ; un coup de pinceau rouge porte le nom.
// Remplace Matsuri (Kingyo, 1/1 trois fois de suite) : theme abandonne.
// La phrase : le perso est le boss final, au moment ou le combat commence.
// Construction A, modele copie : l'entree du boss dans un jeu d'action.
// Ses codes : la bande rouge « WARNING » qui clignote et defile en haut ;
// le titre du boss (son surnom en petites capitales dorees au-dessus, son nom
// en tres grand) ; la longue barre de vie en bas, qui se remplit au debut du
// combat, avec sa partie claire qui fond en retard quand il prend un coup.
// Image intacte : un degrade sombre en bas porte le titre et la barre ; la
// lueur rouge des bords s'ajoute a l'image, jamais sur le visage.
// Le nom est le nom du boss ; le rang, son niveau ; le jour, la phase.
// Animation : a l'apparition, la bande WARNING clignote trois fois, le nom
// se resserre, puis la barre de vie se remplit. En boucle, la bande defile et
// les bords battent en rouge. A la souris, le boss prend un coup : la carte
// tremble, un nombre de degats saute, la barre baisse.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const EPITHETS = [
  "Celui qui attend au sommet",
  "L’ombre au bout du donjon",
  "Le dernier obstacle",
  "Le roi sans rival",
  "Celui que nul n’a vaincu",
  "La fin du voyage",
  "Le maître des lieux",
];

/** Une langue de flamme, posee sur y = base, de largeur w et de hauteur h */
const tongue = (x: number, base: number, w: number, h: number, lean: number) =>
  `M${f2(x)} ${f2(base)} Q${f2(x + w * 0.05)} ${f2(base - h * 0.55)} ${f2(x + w / 2 + lean)} ${f2(base - h)} Q${f2(x + w * 0.95)} ${f2(base - h * 0.55)} ${f2(x + w)} ${f2(base)} Z`;

/**
 * Trois plans de flammes : hautes sur les bords, basses au centre (le visage reste libre).
 * Chaque plan est un seul chemin ; le CSS les fait vaciller a des rythmes differents.
 */
const FLAMES = [0, 1, 2].map((layer) => {
  const r = rng(40 + layer);
  let d = "";
  for (let x = -10; x < 225; x += 9 + r() * 6) {
    const edge = Math.pow(Math.abs(x - 110) / 110, 2.2);
    const h = (10 + edge * (120 - layer * 30)) * (0.7 + r() * 0.5) * (1 - layer * 0.18);
    d += tongue(x, 312, 14 + r() * 10, h, (r() - 0.5) * 10);
  }
  return d;
});

/** Braises qui montent, surtout sur les bords */
const EMBERS = (() => {
  const r = rng(812);
  return Array.from({ length: 26 }, () => {
    const side = r() < 0.5;
    return { x: side ? r() * 24 : 76 + r() * 24, s: 0.18 + r() * 0.28, w: r() * 5, d: 2.6 + r() * 2.4, dx: (r() - 0.5) * 3 };
  });
})();

/** Le sol fendu : des fissures de lave en bas */
const CRACKS = "M0 296 L18 292 L30 298 L52 290 L60 295 M60 295 L74 289 L96 297 L120 291 L134 299 L158 290 L176 296 L198 289 L220 294 M30 298 L36 307 M96 297 L92 307 M158 290 L164 307 M120 291 L117 284 L124 279 M198 289 L204 281";

/** Le texte de la bande : deux fois la meme moitie, pour un defilement sans couture */
const WARN = Array.from({ length: 8 }, () => "WARNING").join("  ·  ");

export function BossDefs(): ReactElement {
  return (
    <>
        <linearGradient id="bf-f0" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#5a0410" />
          <stop offset="0.5" stopColor="#c0122b" />
          <stop offset="1" stopColor="#ff3b2f" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="bf-f1" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#e5243b" />
          <stop offset="0.55" stopColor="#ff5a2a" />
          <stop offset="1" stopColor="#ff9a3c" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="bf-f2" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#ffb347" />
          <stop offset="0.6" stopColor="#ffd98a" />
          <stop offset="1" stopColor="#fff1c4" stopOpacity="0" />
        </linearGradient>
    </>
  );
}

export function Boss({ card, day, seed }: P) {
  return (
    <div className="sk sk-bf">
      <Win x={0} y={0} w={220} h={307} className="bf-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="bf-shade" />
      <i className="bf-edge" />

      <svg className="bf-fire" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        {FLAMES.map((d, i) => (
          <path key={i} className={`bf-flame bf-flame${i}`} d={d} fill={`url(#bf-f${i})`} />
        ))}
        <path className="bf-cracks" d={CRACKS} />
      </svg>

      <div className="bf-embers" aria-hidden>
        {EMBERS.map((e, i) => (
          <i key={i} style={{ left: `${f2(e.x)}%`, width: `${f2(e.s)}em`, height: `${f2(e.s)}em`, animationDelay: `${f2(e.w)}s`, animationDuration: `${f2(e.d)}s`, "--dx": `${f2(e.dx)}em` } as CSSProperties} />
        ))}
      </div>

      <div className="bf-warn" aria-hidden>
        <div className="bf-warn-run">
          <span>{WARN}</span>
          <span>{WARN}</span>
        </div>
      </div>
      <div className="bf-phase">
        Phase <b>{day}</b>
      </div>

      <div className="bf-title">
        <svg className="bf-slash" viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden>
          <path d="M4 22 C30 12 70 9 120 8 C150 7 178 5 197 2 C186 12 172 18 160 21 C176 22 188 24 196 27 C160 33 110 35 64 35 C40 35 18 33 2 31 C10 28 14 25 4 22 Z" />
        </svg>
        <div className="bf-epithet fr-line">{EPITHETS[(seed + day) % EPITHETS.length]}</div>
        <div className="bf-name" style={{ fontSize: fit(card.name, 2.5, 10, 1.2) }}>
          {card.name}
        </div>
      </div>

      <div className="bf-hud">
        <div className="bf-row">
          <span className="bf-anime fr-line">{card.anime || "—"}</span>
          <span className="bf-lvl">Niv. {rankTxt(card.rank).slice(1)}</span>
        </div>
        <div className="bf-barrow">
          <svg className="bf-skull" viewBox="0 0 24 24" aria-hidden>
            <path d="M12 2.5 C6.6 2.5 3.5 6.3 3.5 10.6 C3.5 13.4 4.9 15.4 6.8 16.6 V20 H9.2 V18.3 H10.8 V20 H13.2 V18.3 H14.8 V20 H17.2 V16.6 C19.1 15.4 20.5 13.4 20.5 10.6 C20.5 6.3 17.4 2.5 12 2.5 Z M8.6 9.4 A2.1 2.1 0 1 1 8.6 13.6 A2.1 2.1 0 1 1 8.6 9.4 Z M15.4 9.4 A2.1 2.1 0 1 1 15.4 13.6 A2.1 2.1 0 1 1 15.4 9.4 Z" />
          </svg>
          <div className="bf-bar">
            <i className="bf-under" />
            <i className="bf-lag" />
            <i className="bf-hp" />
          </div>
          <b className="bf-x">×3</b>
        </div>
      </div>
      <div className="bf-dmg" aria-hidden>
        9999
      </div>
    </div>
  );
}
