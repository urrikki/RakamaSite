import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./perseides-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Etoiles filantes » (id photomaton), version du 2026-12-13.
// Remplace la nuit de camping (1/2) ; la version d'avant (1/4) teintait toute
// l'image en bleu nuit, ce qu'Urrikki n'aimait pas.
// La phrase : la nuit du 12 aout, une photo en pose longue au-dessus de lui :
// les etoiles tracent des arcs autour de l'etoile Polaire, et les Perseides
// les traversent en traits vifs.
// Construction B : une lumiere (la nuit qui ne prend que le haut, et l'eclair
// blanc du bolide) et un motif fin d'une seule famille qui part du bord du
// haut : les filets d'etoiles en arcs, coupes net par les filantes. L'image
// garde ses couleurs ; les filets s'effacent avant le visage.
// Le nom est un voeu : en italique fin, en bas, souligne par la trainee d'une
// filante. Le rang et le jour sont dans la legende de la photo.
// Animation : le ciel tourne doucement autour de la Polaire ; les filantes
// filent a des moments decales ; toutes les 9 s, un bolide eclaire tout.
// A la souris, c'est le pic de la pluie : elles filent sans arret.
// Squelette : ciel en haut, voeu en bas, les cotes libres.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** L'etoile Polaire, dans le coin en haut a gauche */
const [PX, PY] = [34, 22];
/** Filets d'etoiles : arcs de cercle autour de la Polaire */
const TRAILS = (() => {
  const r = rng(36);
  const out: { d: string; o: number; w: number }[] = [];
  for (let i = 0; i < 340; i++) {
    const R = 4 + r() ** 0.8 * 240;
    const a0 = r() * Math.PI * 2;
    const da = 0.32 + r() * 0.3;
    const p = (a: number) => [PX + Math.cos(a) * R, PY + Math.sin(a) * R];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a0 + da);
    if (y0 > 140 && y1 > 140) continue;
    out.push({ d: `M${f2(x0)} ${f2(y0)} A${f2(R)} ${f2(R)} 0 0 1 ${f2(x1)} ${f2(y1)}`, o: 0.5 + r() * 0.5, w: 0.4 + r() ** 3 * 0.9 });
  }
  return out;
})();
/** Les filantes : elles partent toutes du radiant (en haut a droite) */
const [RX, RY] = [236, -24];
const METEORS = (() => {
  const r = rng(58);
  return Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI * (0.58 + r() * 0.3);
    const d0 = 30 + r() * 60;
    const len = 34 + r() * 50;
    const [x0, y0] = [RX + Math.cos(a) * d0, RY + Math.sin(a) * d0];
    const [x1, y1] = [RX + Math.cos(a) * (d0 + len), RY + Math.sin(a) * (d0 + len)];
    return { d: `M${f2(x0)} ${f2(y0)} L${f2(x1)} ${f2(y1)}`, dl: -(i * 1.37 + r() * 0.6), t: 3.6 + r() * 3 };
  });
})();

export function PerseidesDefs(): ReactElement {
  return (
    <linearGradient id="ps2-meteor" x1="1" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
      <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
    </linearGradient>
  );
}

export function Perseides({ card, day }: P) {
  return (
    <div className="sk sk-ps2">
      <Win x={0} y={0} w={220} h={307} className="ps2-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* La nuit ne prend que le haut ; le bas s'assombrit pour le voeu */}
      <i className="ps2-night" />
      <i className="ps2-bolide" />

      {/* Les filets d'etoiles : le ciel tourne autour de la Polaire */}
      <Layer className="ps2-sky">
        <g className="ps2-turn" style={{ transformOrigin: `${PX}px ${PY}px` } as CSSProperties}>
          {TRAILS.map((t, i) => (
            <path key={i} d={t.d} style={{ opacity: f2(t.o), strokeWidth: f2(t.w) }} />
          ))}
        </g>
      </Layer>
      {/* Les filantes */}
      <Layer className="ps2-meteors">
        {METEORS.map((m, i) => (
          <path key={i} d={m.d} pathLength={1} style={{ animationDelay: `${f2(m.dl)}s`, "--t": `${f2(m.t)}s` } as CSSProperties} />
        ))}
      </Layer>

      {/* Le voeu */}
      <div className="ps2-wish">
        <div className="ps2-name" style={{ fontSize: fit(card.name, 2, 12, 1.1) }}>
          {card.name}
        </div>
        <svg className="ps2-swoosh" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden>
          <path d="M2 8 Q100 6 198 1" />
        </svg>
        <div className="ps2-sub fr-line">{card.anime || "—"}</div>
        <div className="ps2-sub">
          Perséides · nuit du 12 août · jour {day} · {rankTxt(card.rank)}
        </div>
      </div>
    </div>
  );
}
