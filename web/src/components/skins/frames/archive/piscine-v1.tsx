import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import "./piscine-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Piscine » (id kintsugi), version 1 du 2026-12-17.
// Remplace Sceaux (1/2). Une apres-midi d'ete au fond de l'eau : le reseau
// de lumiere que le soleil dessine a travers les vagues danse sur le perso.
// But (lecon du 17/12) : une sensation, la lumiere agit sur l'image.
// Planche de tendance : les caustiques (reseau de lignes claires qui
// ondule), le bleu turquoise, les rayons obliques qui descendent sous
// l'eau, les bulles, la surface qui scintille, le fond plus profond.
// Construction :
//   - l'image plein cadre, rafraichie de turquoise ;
//   - deux nappes de caustiques calculees (bruit puis filtrage en lignes)
//     qui glissent en sens contraires : leur croisement fait onduler la
//     lumiere ;
//   - des rayons obliques depuis la surface, des bulles qui montent ;
//   - en bas, le bleu profond, le nom et la ligne d'eau (le rang).
// Animations :
//   - les caustiques ondulent sans fin, les rayons se balancent, les bulles
//     montent ;
//   - survol : une vague passe, la lumiere s'affole.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function PiscineDefs() {
  return (
    <filter
      id="wv-caustic"
      x="0"
      y="0"
      width="440"
      height="614"
      filterUnits="userSpaceOnUse"
    >
      <feTurbulence
        type="turbulence"
        baseFrequency="0.06 0.075"
        numOctaves="1"
        seed="7"
      />
      <feComponentTransfer>
        <feFuncR
          type="table"
          tableValues="1 0.25 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0"
        />
      </feComponentTransfer>
      <feColorMatrix
        type="matrix"
        values="0 0 0 0 0.85  0 0 0 0 1  0 0 0 0 1  1.6 0 0 0 0"
      />
    </filter>
  );
}

const R = rng(41);
const BUBBLES = Array.from({ length: 16 }, () => ({
  x: (R() < 0.5 ? 3 + R() * 22 : 75 + R() * 22).toFixed(1),
  s: (0.25 + R() * 0.55).toFixed(2),
  d: (R() * 7).toFixed(1),
  t: (5 + R() * 4).toFixed(1),
}));

export function Piscine({ card, day }: P) {
  return (
    <div className="sk sk-wv">
      <Win x={0} y={0} w={220} h={307} className="wv-img">
        <img
          src={card.image}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </Win>
      <i className="wv-teal" />
      <div className="wv-cawrap">
        <Layer className="wv-ca wv-ca1">
          <rect width="440" height="614" filter="url(#wv-caustic)" />
        </Layer>
        <Layer className="wv-ca wv-ca2">
          <rect width="440" height="614" filter="url(#wv-caustic)" />
        </Layer>
      </div>
      <i className="wv-rays" />
      <i className="wv-surface" />
      <div className="wv-bubbles">
        {BUBBLES.map((b, i) => (
          <i
            key={i}
            style={{
              left: `${b.x}%`,
              width: `${b.s}em`,
              height: `${b.s}em`,
              animationDelay: `-${b.d}s`,
              animationDuration: `${b.t}s`,
            }}
          />
        ))}
      </div>
      <i className="wv-deep" />
      <div className="wv-lane">
        <small>LIGNE</small>
        <b>{day}</b>
      </div>
      <div className="wv-txt">
        <div
          className="wv-name fr-line"
          style={{ fontSize: fit(card.name, 1.9, 11, 1.05) }}
        >
          {card.name}
        </div>
        <div className="wv-sub fr-line">
          {card.anime || "—"} · {rankTxt(card.rank)} · bassin de 50 m
        </div>
      </div>
    </div>
  );
}
