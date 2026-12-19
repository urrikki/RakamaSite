import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import "./titre-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Ecran titre » (id radio), version 1 du 2026-12-16.
// Remplace Hologramme (3/3 : « on n'accroche pas au theme, juste un fond bleu
// sur l'image »). Meme famille que les acceptees Boss final, Cinq etoiles,
// Visual novel : un ecran de jeu que les joueurs connaissent par coeur.
// Planche de tendance (l'ecran titre d'un JRPG) : l'illustration cle en plein
// ecran, le logo du jeu en grandes capitales dorees avec un reflet qui passe,
// un sous-titre entre deux filets, « PRESS START » qui clignote, le copyright
// en bas, des particules de lumiere qui montent, l'apparition en fondu blanc.
// Construction :
//   - l'image plein cadre, eclaircie vers le haut, assombrie sous le logo ;
//   - le logo : le nom en capitales dorees cerclees de sombre, un filet orne
//     d'un losange, le sous-titre (l'anime et le rang) ;
//   - « PRESS START » au-dessous ; le copyright et le jour tout en bas ;
//   - des particules de lumiere qui montent.
// Animations :
//   - entree : fondu depuis le blanc, le logo grandit, le sous-titre arrive ;
//   - boucle : reflet sur le logo toutes les 6 s, PRESS START clignote, les
//     particules montent ;
//   - survol : on « appuie » : flash, PRESS START devient NOUVELLE PARTIE.
// Version 2 (Urrikki 2/5 : « on voit pas la carte et il n'y a pas grand-chose
// a se mettre sous la dent ») : l'image n'est plus assombrie, seulement le
// pied ; l'embleme descend derriere le logo, plus petit, hors du visage ; en
// haut, le logo du studio et la version ; un eclat d'objectif qui traverse ;
// le menu (Nouvelle partie, Continuer, Options) remplace PRESS START au survol.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const MOTES = (() => {
  const r = rng(616);
  return Array.from({ length: 16 }, (_, i) => ({ x: 4 + r() * 92, s: 0.2 + r() * 0.35, d: 6 + r() * 6, w: -r() * 12, dx: (r() - 0.5) * 3, i }));
})();

/** L'embleme du logo : anneaux dores gradues, etoile a huit branches, rayons */
const C = { x: 110, y: 222 };
const ring = (r: number, n: number, len: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const l = i % 4 === 0 ? len * 2 : len;
    return `M${(C.x + r * Math.cos(a)).toFixed(2)} ${(C.y + r * Math.sin(a)).toFixed(2)} L${(C.x + (r + l) * Math.cos(a)).toFixed(2)} ${(C.y + (r + l) * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
const STAR = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
  const r = i % 2 ? 15 : 44;
  return `${(C.x + r * Math.cos(a)).toFixed(2)},${(C.y + r * Math.sin(a)).toFixed(2)}`;
}).join(" ");
const RAYS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  const r0 = 46;
  const r1 = i % 2 ? 58 : 68;
  return `M${(C.x + r0 * Math.cos(a)).toFixed(2)} ${(C.y + r0 * Math.sin(a)).toFixed(2)} L${(C.x + r1 * Math.cos(a)).toFixed(2)} ${(C.y + r1 * Math.sin(a)).toFixed(2)}`;
}).join(" ");

export function Titre({ card, day }: P) {
  return (
    <div className="sk sk-tt">
      <Win x={0} y={0} w={220} h={307} className="tt-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="tt-grade" />
      <div className="tt-motes" aria-hidden>
        {MOTES.map((m) => (
          <i
            key={m.i}
            style={{ left: `${m.x.toFixed(1)}%`, width: `${m.s.toFixed(2)}em`, height: `${m.s.toFixed(2)}em`, animationDuration: `${m.d.toFixed(1)}s`, animationDelay: `${m.w.toFixed(1)}s`, "--dx": `${m.dx.toFixed(1)}em` } as CSSProperties}
          />
        ))}
      </div>

      <Layer className="tt-emblem">
        <g className="tt-spin">
          <path d={RAYS} stroke="#ffe08a" strokeWidth="0.6" opacity="0.55" />
          <circle cx={C.x} cy={C.y} r="40" fill="none" stroke="#ffe08a" strokeWidth="0.9" />
          <path d={ring(40, 48, 2)} stroke="#ffe08a" strokeWidth="0.6" />
        </g>
        <g className="tt-spin tt-rev">
          <circle cx={C.x} cy={C.y} r="31" fill="none" stroke="#fff0b0" strokeWidth="0.5" strokeDasharray="1.5 2.5" />
          <polygon points={STAR} fill="rgba(255,224,138,0.08)" stroke="#ffe08a" strokeWidth="0.7" />
        </g>
        <circle cx={C.x} cy={C.y} r="44" fill="none" stroke="#fff6d0" strokeWidth="0.35" />
      </Layer>
      <div className="tt-logo">
        <div className="tt-name fr-line" style={{ fontSize: fit(card.name, 2.3, 11, 1.1) }}>
          <span>{card.name}</span>
        </div>
        <div className="tt-rule" aria-hidden>
          <i />
          <b />
          <i />
        </div>
        <div className="tt-sub fr-line">
          {card.anime || "—"} · {rankTxt(card.rank)}
        </div>
      </div>
      <div className="tt-start">
        <span className="tt-press">PRESS START</span>
        <span className="tt-new">
          <em>▶ NOUVELLE PARTIE</em>
          <em>CONTINUER</em>
        </span>
      </div>
      <div className="tt-copy">© 2027 RAKAMA · JOUR {day}</div>
      <div className="tt-studio">
        <b />
        RAKAMA<small>GAMES</small>
      </div>
      <div className="tt-ver">VER. 1.0{day}</div>
      <i className="tt-flare" />
      <i className="tt-white" />
    </div>
  );
}
