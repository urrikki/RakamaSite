import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt, rng } from "./kit";
import { f2 } from "./trace";
import "./voeu.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Cinq etoiles » (id photomaton), ex-Etoiles filantes, version du
// 2026-12-13 dans la nuit. Les Perseides (perseides.tsx) n'ont jamais eu plus
// de 2 chez Urrikki : theme abandonne. L'ecran de tirage (2/4) plaisait a
// Sigeir, mais Urrikki ne voyait pas le rapport avec les etoiles filantes :
// la semaine prend le nom du visuel, et le ciel des Perseides disparait.
// La phrase : le perso est le cinq etoiles qu'on vient de tirer.
// Construction A, modele copie : l'ecran de resultat d'un tirage de jeu gacha.
// Ses codes : nom de la banniere en haut a gauche, bouton « passer » en haut
// a droite ; en bas a gauche, le badge « NEW », le titre du perso en petites
// capitales dorees, le nom en tres grand, la rangee de cinq etoiles d'or ; la
// lumiere doree qui rayonne d'un coin, la poussiere d'or qui scintille ; en
// bas a droite, les boutons ronds « partager » et « details ».
// Image intacte : seul un degrade bleu nuit en bas a gauche porte le texte ;
// la lumiere ajoute (rayons et etincelles en ecran), jamais sur le visage.
// Le nom est le nom du perso tire ; le rang, a cote des etoiles ; le jour,
// dans le nom de la banniere.
// Animation : a l'apparition, l'eclat dore du tirage traverse la carte,
// eclair blanc, puis le nom glisse et les etoiles s'allument une a une. En
// boucle, d'autres etoiles filantes passent dans le coin du haut et la
// poussiere scintille. A la souris, c'est une pluie d'etoiles filantes.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const STAR = "M12 1.8 L14.9 8.6 L22.2 9.2 L16.7 14 L18.4 21.2 L12 17.4 L5.6 21.2 L7.3 14 L1.8 9.2 L9.1 8.6 Z";
const SPARK = "M12 0 C12.8 8 16 11.2 24 12 C16 12.8 12.8 16 12 24 C11.2 16 8 12.8 0 12 C8 11.2 11.2 8 12 0 Z";

/** Poussiere d'or : sur les bords et en haut, jamais au centre */
const DUST = (() => {
  const r = rng(909);
  const out: { x: number; y: number; s: number; w: number; d: number }[] = [];
  while (out.length < 48) {
    const x = r() * 100;
    const y = r() * 72;
    const inFace = x > 18 && x < 82 && y > 14 && y < 66;
    if (inFace) continue;
    out.push({ x, y, s: 0.25 + r() * 0.75, w: r() * 4, d: 2.2 + r() * 2.6 });
  }
  return out;
})();

/** Etoiles filantes en boucle : elles partent du bord du haut et sortent par la droite */
const METEORS = [
  { x: 40, w: 1.2, d: 9 },
  { x: 62, w: 4.6, d: 11 },
  { x: 78, w: 7.4, d: 10 },
  { x: 52, w: 0.4, d: 2.2, hover: true },
  { x: 70, w: 1.1, d: 2.6, hover: true },
  { x: 86, w: 1.8, d: 2.4, hover: true },
];

export function VoeuDefs(): ReactElement {
  return <></>;
}

export function Voeu({ card, day }: P) {
  return (
    <div className="sk sk-vu">
      <Win x={0} y={0} w={220} h={307} className="vu-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="vu-shade" />
      <i className="vu-rays" />

      <div className="vu-dust" aria-hidden>
        {DUST.map((p, i) => (
          <svg key={i} viewBox="0 0 24 24" style={{ left: `${f2(p.x)}%`, top: `${f2(p.y)}%`, width: `${f2(p.s)}em`, height: `${f2(p.s)}em`, animationDelay: `${f2(p.w)}s`, animationDuration: `${f2(p.d)}s` } as CSSProperties}>
            <path d={SPARK} />
          </svg>
        ))}
      </div>
      <div className="vu-meteors" aria-hidden>
        {METEORS.map((m, i) => (
          <i key={i} className={m.hover ? "is-hover" : ""} style={{ left: `${m.x}%`, animationDelay: `${m.w}s`, animationDuration: `${m.d}s` } as CSSProperties} />
        ))}
        <i className="vu-big" />
      </div>
      <i className="vu-flash" />

      <div className="vu-top">
        <div className="vu-banner">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d={SPARK} />
          </svg>
          <span>
            <b>Vœu légendaire</b>
            <small>Bannière événement · jour {day}/7</small>
          </span>
        </div>
        <div className="vu-skip" aria-hidden>
          Passer
          <svg viewBox="0 0 24 24">
            <path d="M5 5 L12 12 L5 19 M12 5 L19 12 L12 19" />
          </svg>
        </div>
      </div>

      <div className="vu-result">
        <div className="vu-new">NEW</div>
        <div className="vu-title fr-line">{card.anime || "—"}</div>
        <div className="vu-name" style={{ fontSize: fit(card.name, 2.6, 9, 1.25) }}>
          {card.name}
        </div>
        <div className="vu-stars">
          {[0, 1, 2, 3, 4].map((i) => (
            <svg key={i} viewBox="0 0 24 24" style={{ animationDelay: `${f2(1.25 + i * 0.14)}s` }} aria-hidden>
              <path d={STAR} />
            </svg>
          ))}
          <span className="vu-rank">{rankTxt(card.rank)}</span>
        </div>
      </div>
      <div className="vu-actions" aria-hidden>
        <span>
          <svg viewBox="0 0 24 24">
            <path d="M12 3.5 V15 M7.5 8 L12 3.5 L16.5 8 M5.5 12.5 V20 H18.5 V12.5" />
          </svg>
        </span>
        <span>
          <svg viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 11 V16.5 M12 7.6 V7.7" />
          </svg>
        </span>
      </div>
    </div>
  );
}
