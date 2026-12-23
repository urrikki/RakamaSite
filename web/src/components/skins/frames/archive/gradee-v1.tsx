import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import "./gradee-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Carte gradee » (id encre), version 1 du 2026-12-16.
// Remplace Encre et aquarelle (1/1). Le reve du collectionneur : la carte du
// perso, notee 10 et scellee dans son boitier de gradation.
// Planche de tendance : le boitier d'acrylique epais aux coins arrondis, ses
// biseaux qui accrochent la lumiere, l'etiquette du haut (annee, serie,
// numero, nom, note), la grosse note « 10 GEM MINT », le sceau holographique
// anti-contrefacon, le code-barres, le reflet du plastique qui suit la main.
// Construction :
//   - derriere, la meme image floue et sombre, eclairee par un spot de
//     vitrine, quelques eclats ; le boitier, plus petit et un peu penche,
//     pose devant ;
//   - l'etiquette en haut : a gauche annee, anime, nom, rang ; a droite la
//     note ; un petit sceau holographique ;
//   - dessous, la carte elle-meme (l'image), avec son liseré blanc ;
//   - biseaux et reflets du plastique par-dessus.
// Animations :
//   - entree : le boitier se pose, le reflet passe ;
//   - boucle : le sceau holo change de couleur, un reflet traverse le
//     boitier toutes les 7 s ;
//   - survol : le reflet suit la souris, le boitier s'incline un peu.
// Version 2 du 2026-12-19 (2/3, « aucune sensation » sur la serie) : on garde
// le boitier, on ajoute le moment que tout collectionneur attend, la note qui
// tombe. Etiquette noire et or des notes parfaites, quatre sous-notes qui
// s'affichent une a une, puis le 10 qui claque avec un eclat d'or et une
// pluie de paillettes. La carte dans le boitier devient une vraie carte
// rare : bord holographique, nom en grand, numero et etoiles. Le boitier
// pivote lentement, le reflet et l'holo tournent avec lui.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const R = rng(10);
/** rayons d'or derriere le boitier */
const BEAMS = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * Math.PI * 2;
  const w = i % 2 ? 0.05 : 0.085;
  const p = (ang: number) => `${(110 + 300 * Math.cos(ang)).toFixed(1)} ${(150 + 300 * Math.sin(ang)).toFixed(1)}`;
  return `M110 150 L${p(a - w)} L${p(a + w)} Z`;
}).join(" ");
const GLITTER = Array.from({ length: 34 }, () => ({
  x: R() * 100,
  w: 0.2 + R() * 0.35,
  h: 0.3 + R() * 0.55,
  d: R() * 10,
  t: 5 + R() * 5,
  c: ["#ffe27a", "#fff6d0", "#e8a82a", "#ffd04a"][Math.floor(R() * 4)],
}));
const SUBS = ["CENTRAGE", "COINS", "BORDS", "SURFACE"];

export function Gradee({ card, day }: P) {
  return (
    <div className="sk sk-gd">
      <Win x={0} y={0} w={220} h={307} className="gd-bg">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="gd-beams">
        <path d={BEAMS} fill="#ffcf5a" />
      </Layer>
      <div className="gd-glitter" aria-hidden>
        {GLITTER.map((g, i) => (
          <i
            key={i}
            style={{
              left: `${g.x.toFixed(1)}%`,
              width: `${g.w.toFixed(2)}em`,
              height: `${g.h.toFixed(2)}em`,
              background: g.c,
              animationDuration: `${g.t.toFixed(1)}s`,
              animationDelay: `-${g.d.toFixed(1)}s`,
            }}
          />
        ))}
      </div>
      <div className="gd-slab">
        <i className="gd-case" />
        <div className="gd-label">
          <div className="gd-l">
            <div className="gd-brand">RAKAMA GRADING</div>
            <div className="gd-subs">
              {SUBS.map((s, i) => (
                <span key={s} style={{ "--i": i } as CSSProperties}>
                  {s} <b>10</b>
                </span>
              ))}
            </div>
          </div>
          <div className="gd-grade">
            <b>10</b>
            <small>PARFAIT</small>
          </div>
        </div>
        <div className="gd-card">
          <i className="gd-foil" />
          <div className="gd-art">
            <div className="fr-win gd-img">
              <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
            </div>
            <i className="gd-glint" />
            <div className="gd-txt">
              <div className="gd-name fr-line" style={{ fontSize: fit(card.name, 1.85, 10, 1) }}>
                {card.name}
              </div>
              <div className="gd-row">
                <span className="fr-line">{card.anime || "—"}</span>
                <em>
                  {rankTxt(card.rank)} · {day}/7 ★★★
                </em>
              </div>
            </div>
          </div>
        </div>
        <i className="gd-glare" />
        <i className="gd-burst" />
      </div>
    </div>
  );
}
