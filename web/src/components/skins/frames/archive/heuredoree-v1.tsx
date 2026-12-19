import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import "./heuredoree-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Heure dorée » (id synthwave), version 1 du 2026-12-17.
// Remplace Camescope (1/2). La semaine du solstice : le jour le plus long,
// le soleil bas qui inonde le perso de lumiere doree.
// But (lecon du 17/12) : une sensation, la lumiere agit sur l'image.
// Planche de tendance : le soleil rasant, la chaleur orange et rose, les
// rayons qui traversent l'air, les reflets d'objectif (fantomes hexagonaux
// alignes sur le soleil, longue trainee horizontale), la poussiere qui
// danse dans la lumiere, le contre-jour, la fin d'une journee d'ete.
// Construction :
//   - l'image plein cadre, rechauffee ;
//   - le soleil dans le coin haut droit, a demi hors champ, ses rayons et
//     sa trainee ;
//   - les reflets d'objectif sur la diagonale soleil-centre, calcules ;
//   - des grains de poussiere lumineux ;
//   - en bas a gauche, le nom en grande italique, la date et le rang.
// Animations :
//   - le soleil descend lentement et les reflets glissent avec lui ;
//   - les rayons tournent a peine, la poussiere flotte ;
//   - survol : le soleil est la souris, les reflets suivent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const R = rng(21);
const GHOSTS = [
  { k: 0.5, s: 2.6, c: "rgba(255, 200, 120, 0.4)" },
  { k: 0.8, s: 1.3, c: "rgba(255, 150, 90, 0.55)" },
  { k: 1.05, s: 4, c: "rgba(140, 200, 255, 0.26)" },
  { k: 1.4, s: 1.8, c: "rgba(255, 120, 160, 0.42)" },
  { k: 1.7, s: 5.6, c: "rgba(255, 210, 140, 0.22)" },
  { k: 1.95, s: 1.4, c: "rgba(160, 255, 200, 0.4)" },
];
const MOTES = Array.from({ length: 48 }, () => ({
  x: R() * 100,
  y: R() * 90,
  s: 0.14 + R() * 0.3,
  d: R() * 6,
  t: 5 + R() * 6,
}));

export function HeureDoree({ card, day }: P) {
  const min = String(40 + ((day * 3) % 19)).padStart(2, "0");
  return (
    <div className="sk sk-hd">
      <Win x={0} y={0} w={220} h={307} className="hd-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Win x={0} y={0} w={220} h={307} className="hd-bloom">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="hd-warm" />
      <i className="hd-rays" />
      <i className="hd-sun" />
      <i className="hd-streak" />
      {GHOSTS.map((g, i) => (
        <i key={i} className="hd-ghost" style={{ "--k": g.k, "--s": `${g.s}em`, "--c": g.c } as CSSProperties} />
      ))}
      <div className="hd-motes">
        {MOTES.map((m, i) => (
          <i
            key={i}
            style={{
              left: `${m.x.toFixed(1)}%`,
              top: `${m.y.toFixed(1)}%`,
              width: `${m.s.toFixed(2)}em`,
              height: `${m.s.toFixed(2)}em`,
              animationDelay: `-${m.d.toFixed(1)}s`,
              animationDuration: `${m.t.toFixed(1)}s`,
            }}
          />
        ))}
      </div>
      <i className="hd-foot" />
      <div className="hd-txt">
        <div className="hd-date">21 juin · le jour le plus long</div>
        <div className="hd-name fr-line" style={{ fontSize: fit(card.name, 2, 11, 1.1) }}>
          {card.name}
        </div>
        <div className="hd-sub fr-line">
          {card.anime || "—"} · {rankTxt(card.rank)} · coucher 21:{min}
        </div>
      </div>
    </div>
  );
}
