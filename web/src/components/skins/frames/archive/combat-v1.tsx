import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./combat-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Boss final » (id rpg), version 3 du 2026-12-15.
// v1 (2/2 « l'idee est bonne mais vide ») et v2 (1/1, scene de lave) posaient
// des flammes autour d'une image. Ici, comme le Visual novel accepte : un
// vrai ecran de jeu, construit pour l'idee.
// Planche de tendance (combat de boss de JRPG) : bandes « WARNING » a
// l'arrivee, ecran qui tremble, cadrage cinema en bandes noires, longue
// barre de vie du boss en plusieurs jauges (x3), titre du boss, fenetre de
// commandes (Attaque, Magie, Objet, Fuir) avec la main-curseur, message de
// combat, chiffres de degats, coup critique, aura rouge et braises.
// Construction :
//   - l'image plein cadre, etalonnee en rouge sombre sur les bords (l'aura) ;
//   - bande du haut : etiquette BOSS, le nom en titre, le rang, et la barre
//     de vie a trois jauges ;
//   - bande du bas : la fenetre de commandes a gauche, le message a droite ;
//   - des braises rouges montent sur les cotes.
// Animations :
//   - entree : la bande WARNING traverse la carte, flash rouge, les fenetres
//     glissent en place ;
//   - boucle : la main passe d'une commande a l'autre ; toutes les 8 s, une
//     attaque : flash blanc, la carte tremble, un chiffre de degats saute,
//     la barre baisse puis remonte (le boss se soigne) ;
//   - survol : coup critique, « CRITIQUE ! 9999 ».
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CMDS = ["Attaque", "Magie", "Objet", "Fuir"];
/** Braises qui montent sur les cotes : x, retard, duree, taille */
const EMBERS = (() => {
  const r = rng(5150);
  return Array.from({ length: 14 }, (_, i) => {
    const x = i % 2 ? 4 + r() * 34 : 182 + r() * 34;
    return { x, d: -r() * 6, t: 3.5 + r() * 3, s: 0.7 + r() * 1.1 };
  });
})();

export function CombatDefs(): ReactElement {
  return (
    <>
      <linearGradient id="cb-hp" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ff8a7a"], [0.35, "#ff2a3a"], [0.65, "#c0101e"], [1, "#6e0610"]]} />
      </linearGradient>
      <linearGradient id="cb-hp2" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#ffb070"], [0.4, "#f06a1a"], [1, "#7a2c06"]]} />
      </linearGradient>
      <linearGradient id="cb-win" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(28,34,78,0.94)"], [1, "rgba(8,10,30,0.96)"]]} />
      </linearGradient>
      <radialGradient id="cb-ember" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "#fff2c0"], [0.35, "#ffae3a"], [0.7, "rgba(255,60,20,0.6)"], [1, "rgba(255,40,10,0)"]]} />
      </radialGradient>
    </>
  );
}

export function Combat({ card, day, seed }: P) {
  const rank = rankTxt(card.rank);
  const dmg = 1200 + (Math.abs(seed) % 7) * 431;
  return (
    <div className="sk sk-cb">
      <div className="cb-shake">
        <Win x={0} y={0} w={220} h={307} className="cb-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="cb-aura" />
        <Layer className="cb-embers">
          {EMBERS.map((e, i) => (
            <circle
              key={i}
              className="cb-ember"
              cx={e.x.toFixed(1)}
              cy="250"
              r={(2.2 * e.s).toFixed(2)}
              fill="url(#cb-ember)"
              style={{ "--d": `${e.d.toFixed(1)}s`, "--t": `${e.t.toFixed(1)}s` } as CSSProperties}
            />
          ))}
        </Layer>
        {/* Chiffre de degats de la boucle, et le critique du survol */}
        <div className="cb-dmg">-{dmg.toLocaleString("fr-FR")}</div>
        <div className="cb-crit">
          <small>CRITIQUE !</small>
          <b>9 999</b>
        </div>
        <i className="cb-hit" />
      </div>

      {/* Bande du haut : le boss et sa barre de vie */}
      <div className="cb-top">
        <div className="cb-title">
          <span className="cb-tag">BOSS</span>
          <span className="cb-name fr-line" style={{ fontSize: fit(card.name, 1.45, 14, 0.95) }}>
            {card.name}
          </span>
          <span className="cb-rank">{rank}</span>
        </div>
        <div className="cb-bar">
          <i className="cb-under" />
          <i className="cb-fill" />
          <i className="cb-ticks" />
          <span className="cb-stack">×3</span>
        </div>
      </div>

      {/* Bande du bas : commandes et message */}
      <div className="cb-bottom">
        <div className="cb-menu">
          {CMDS.map((c, i) => (
            <span key={c} className={`cb-cmd cb-cmd-${i}`}>
              {c}
            </span>
          ))}
          <svg className="cb-hand" viewBox="0 0 12 10" aria-hidden>
            <path d="M0 3.4 H6 L6 1 L11.5 5 L6 9 L6 6.6 H0 Z" fill="#fff" stroke="#1a1f4a" strokeWidth="0.8" strokeLinejoin="round" />
          </svg>
        </div>
        <div className="cb-msg">
          <span className="fr-line">{card.anime || "—"}</span>
          <b>Phase {day}</b>
          <em>Que faire ?</em>
        </div>
      </div>

      {/* Arrivee du boss : bande WARNING et flash rouge */}
      <div className="cb-warn">
        <span>WARNING</span>
      </div>
    </div>
  );
}
