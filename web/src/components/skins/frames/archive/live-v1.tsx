import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./live-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Fete de la musique » (id fete-de-la-musique), version du
// 2026-12-13. Remplace le karaoke : Urrikki aimait l'idee (le Japon, la
// chanson) mais pas la carte.
// La phrase : le perso est sur scene, en concert ; la foule agite ses batons
// lumineux et brandit des eventails a son nom.
// Construction B : une lumiere (les faisceaux des projecteurs, roses et
// cyan, dans la brume de scene) et un motif fin d'une seule famille qui part
// du bord du bas : la foule en ombres, bras leves, batons lumineux.
// Le nom est ecrit sur l'eventail (uchiwa) qu'un fan brandit, en grosses
// lettres blanches cernees de rose, comme aux concerts d'idoles. Le second
// eventail porte le rang ; le jour est la date du concert sur le premier.
// Animation : les batons battent la mesure, les faisceaux balaient, les
// eventails sautent sur le temps. A la souris, c'est le refrain : les
// faisceaux se braquent sur lui et la foule s'emballe.
// Squelette : faisceaux en haut, foule en bas, les cotes libres.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Faisceaux : position, angle de repos, angle du refrain (vers lui), couleur, retard */
const BEAMS: [number, number, number, "p" | "c", number][] = [
  [6, 12, -26, "p", 0],
  [30, 6, -10, "c", -1.6],
  [70, -6, 10, "c", -0.8],
  [94, -12, 26, "p", -2.4],
];
/** La foule : tetes et bras leves, avec batons lumineux */
const CROWD = (() => {
  const r = rng(29);
  const heads: { x: number; y: number; s: number }[] = [];
  const arms: { x: number; y: number; a: number; c: "p" | "c"; d: number }[] = [];
  for (let i = 0; i < 15; i++) {
    const x = -8 + i * 16.4 + (r() - 0.5) * 6;
    const y = 282 + r() * 12;
    heads.push({ x, y, s: 1 + r() * 0.35 });
    if (r() < 0.9) arms.push({ x: x + (r() < 0.5 ? -7 : 7), y: y - 4, a: (r() - 0.5) * 30, c: r() < 0.5 ? "p" : "c", d: -r() * 1 });
  }
  return { heads, arms };
})();

export function LiveDefs(): ReactElement {
  return (
    <>
      {/* Un bras leve qui tient un baton : origine a l'epaule */}
      <symbol id="lv-arm" viewBox="-6 -40 12 44" overflow="visible">
        <path d="M-2.6 2 C-2.8 -8 -2.4 -16 -1.6 -22 L1.8 -22 C2.4 -16 2.8 -8 2.6 2 Z" fill="#0b0614" />
        <ellipse cx="0" cy="-23.4" rx="2.6" ry="3" fill="#0b0614" />
      </symbol>
    </>
  );
}

export function Live({ card, day }: P) {
  const rank = rankTxt(card.rank);
  return (
    <div className="sk sk-lv">
      <Win x={0} y={0} w={220} h={307} className="lv-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Brume et lumiere de scene */}
      <i className="lv-haze" />
      {BEAMS.map(([x, a, h, c, d], i) => (
        <i key={i} className={`lv-beam lv-${c}`} style={{ left: `${x}%`, "--a": `${a}deg`, "--h": `${h}deg`, animationDelay: `${d}s` } as CSSProperties} />
      ))}
      <i className="lv-floor" />

      {/* La foule */}
      <Layer className="lv-crowd">
        {CROWD.arms.map((m, i) => (
          <g key={i} className="lv-wave" style={{ transformOrigin: `${f2(m.x)}px ${f2(m.y)}px`, animationDelay: `${f2(m.d)}s`, "--r": `${f2(m.a)}deg` } as CSSProperties}>
            <use href="#lv-arm" x={f2(m.x - 6)} y={f2(m.y - 40)} width="12" height="44" />
            <rect x={f2(m.x - 1.3)} y={f2(m.y - 52)} width="2.6" height="26" rx="1.3" className={`lv-stick lv-${m.c}`} />
          </g>
        ))}
        {CROWD.heads.map((h, i) => (
          <g key={i} fill="#0b0614">
            <ellipse cx={f2(h.x)} cy={f2(h.y)} rx={f2(9 * h.s)} ry={f2(10 * h.s)} />
            <path d={`M${f2(h.x - 20 * h.s)} 312 C${f2(h.x - 18 * h.s)} ${f2(h.y + 8)} ${f2(h.x + 18 * h.s)} ${f2(h.y + 8)} ${f2(h.x + 20 * h.s)} 312 Z`} />
          </g>
        ))}
      </Layer>

      {/* Les eventails : le nom, puis le rang */}
      <div className="lv-fan lv-fan-name">
        <div className="lv-face">
          <div className="lv-name" style={{ fontSize: fit(card.name, 1.9, 7, 0.95) }}>
            {card.name}
          </div>
          <div className="lv-date">LIVE · jour {day}</div>
        </div>
        <i className="lv-handle" />
      </div>
      <div className="lv-fan lv-fan-rank">
        <div className="lv-face">
          <div className="lv-rank" style={{ fontSize: fit(rank, 1.3, 4, 0.85) }}>
            {rank}
          </div>
          <div className="lv-anime fr-line">{card.anime || "—"}</div>
        </div>
        <i className="lv-handle" />
      </div>
    </div>
  );
}
