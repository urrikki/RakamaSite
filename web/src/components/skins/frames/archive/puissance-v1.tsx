import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import "./puissance-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Puissance max » (id fete-de-la-musique), version 1 du
// 2026-12-17. Remplace Ligne d'arrivee (1/1). Le moment ou le perso libere
// toute sa puissance : l'air vibre, l'aura doree monte, le sol se souleve.
// But (lecon du 17/12) : une sensation, et l'effet agit sur l'image.
// Planche de tendance : l'aura doree en flammeches verticales, les eclairs
// qui crepitent, les cailloux qui s'envolent, l'image qui tremble et
// s'illumine, l'onde de choc, le niveau de puissance qui grimpe.
// Construction :
//   - l'image plein cadre, rechauffee et eclaircie, qui tremble ;
//   - des centaines de flammeches de lumiere qui montent le long des bords
//     (calculees), denses en bas, plus rares en haut, jamais au centre ;
//   - des eclairs en zigzag qui claquent au hasard sur les cotes ;
//   - des cailloux qui montent depuis le bas ;
//   - en haut, le niveau de puissance (tire du rang) ; en bas, le nom.
// Animations (boucle de 8 s) :
//   - la charge : l'aura grossit, la secousse augmente ;
//   - l'explosion : eclair blanc, onde de choc, puis l'aura se calme ;
//   - survol : charge permanente.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const R = rng(31);
/** flammeches : traits verticaux le long des bords */
const WISPS = Array.from({ length: 56 }, (_, i) => {
  const side = i % 2 ? 1 : -1;
  const edge = R() ** 1.6;
  const x = side > 0 ? 220 - edge * 40 : edge * 40;
  const len = 14 + R() * 26;
  const y = 150 + R() * 170;
  return { x, y, len, w: 2.5 + R() * 4, d: R() * 1.6, t: 0.9 + R() * 0.9 };
});
const ROCKS = Array.from({ length: 9 }, (_, i) => ({
  x: 10 + ((i * 47) % 200),
  s: 2 + R() * 4,
  d: R() * 4,
  pts: Array.from({ length: 5 }, (_, k) => {
    const a = (k / 5) * Math.PI * 2;
    const r = 0.7 + R() * 0.5;
    return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
  }).join(" "),
}));
function bolt(x: number, y: number, dir: number) {
  let d = `M${x} ${y}`;
  let cx = x;
  let cy = y;
  for (let k = 0; k < 6; k++) {
    cx += (R() * 10 - 3) * dir;
    cy += 9 + R() * 8;
    d += ` L${cx.toFixed(1)} ${cy.toFixed(1)}`;
  }
  return d;
}
const BOLTS = [bolt(12, 120, 1), bolt(208, 150, -1), bolt(20, 190, 1), bolt(200, 90, -1)];

function power(rank: number | null | undefined) {
  const r = rank ?? 6000;
  return Math.round(9000 + 990000 / Math.sqrt(r)).toLocaleString("fr-FR");
}

export function Puissance({ card, day }: P) {
  return (
    <div className="sk sk-pw">
      <div className="pw-shake">
        <Win x={0} y={0} w={220} h={307} className="pw-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
      </div>
      <i className="pw-glow" />
      <i className="pw-edge" />
      <Layer className="pw-aura">
        {WISPS.map((w, i) => (
          <path
            key={i}
            d={`M${(w.x - w.w / 2).toFixed(1)} ${w.y.toFixed(1)} Q${(w.x - w.w).toFixed(1)} ${(w.y - w.len * 0.5).toFixed(1)} ${(w.x + w.w * 0.3).toFixed(1)} ${(w.y - w.len).toFixed(1)} Q${(w.x + w.w * 0.2).toFixed(1)} ${(w.y - w.len * 0.45).toFixed(1)} ${(w.x + w.w / 2).toFixed(1)} ${w.y.toFixed(1)} Z`}
            style={{ animationDelay: `${w.d}s`, animationDuration: `${w.t}s` } as CSSProperties}
          />
        ))}
      </Layer>
      <Layer className="pw-bolts">
        {BOLTS.map((d, i) => (
          <path key={i} d={d} style={{ animationDelay: `${i * 0.7}s` }} />
        ))}
      </Layer>
      <Layer className="pw-rocks">
        {ROCKS.map((k, i) => (
          <polygon key={i} points={k.pts} transform={`translate(${k.x} 300) scale(${k.s.toFixed(1)})`} style={{ animationDelay: `${k.d.toFixed(2)}s` }} />
        ))}
      </Layer>
      <i className="pw-wave" />
      <div className="pw-lvl">
        <small>NIVEAU DE PUISSANCE</small>
        <b>{power(card.rank)}</b>
      </div>
      <div className="pw-txt">
        <div className="pw-name fr-line" style={{ fontSize: fit(card.name, 1.7, 11, 1) }}>
          {card.name}
        </div>
        <div className="pw-anime fr-line">
          {card.anime || "—"} · {rankTxt(card.rank)} · éveil {day}/7
        </div>
      </div>
    </div>
  );
}
