import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./lanternes-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Lanternes celestes » (id riso), version du 2026-12-13.
// Remplace les Lucioles (clairiere), notees trop bas.
// La phrase : une nuit d'ete, des centaines de lanternes de papier montent
// dans le ciel derriere lui ; la plus proche, qu'on vient de lacher, porte
// son nom ecrit au pinceau, comme un voeu.
// Construction B : une lumiere (le ciel de nuit en haut, la lueur chaude de
// la lanterne sur l'image) et un motif fin d'une seule famille qui part des
// bords : les lanternes, toutes petites au loin, en nuee dans le ciel et le
// long des cotes. Le visage reste libre.
// Le nom est ecrit sur le papier de la lanterne, l'anime, la nuit et le rang
// en dessous, a l'encre.
// Animation : les lanternes du fond montent sans fin ; la lanterne du voeu
// se balance et sa flamme vacille. A la souris, on la lache : elle s'eleve
// et sa lueur grandit.
// Squelette : nuee en haut et sur les cotes, voeu en bas a gauche.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Lanternes du fond : nuee dans le haut, filets le long des cotes */
const FAR = (() => {
  const r = rng(71);
  const out: { x: number; y: number; s: number; t: number; d: number }[] = [];
  for (let i = 0; i < 170; i++) {
    const top = r() < 0.62;
    const x = top ? r() * 220 : r() < 0.5 ? 4 + r() * 38 : 178 + r() * 38;
    const y = top ? 4 + r() ** 1.4 * 78 : 70 + r() * 120;
    if (!top && y > 150 && x < 90) continue;
    const s = 0.08 + r() ** 2.6 * (top ? 0.34 : 0.5);
    out.push({ x, y, s, t: 14 + r() * 16, d: -r() * 30 });
  }
  return out.sort((a, b) => a.s - b.s);
})();
/** Cotes de la lanterne du voeu (repere 0 0 80 116) */
const RIBS = Array.from({ length: 7 }, (_, i) => {
  const k = (i + 1) / 8;
  return `M${f2(4 + k * 72)} ${f2(14 - Math.sin(k * Math.PI) * 9)} L${f2(12 + k * 56)} ${f2(100 + Math.sin(k * Math.PI) * 3)}`;
}).join(" ");

/** Plis du papier : petits traits courbes, plus serres vers le haut */
const CREASES = (() => {
  const r = rng(23);
  let d = "";
  for (let i = 0; i < 46; i++) {
    const y = 8 + r() ** 0.8 * 90;
    const k = (y - 14) / 86;
    const [l, w] = [4 + k * 8 + 3, 72 - k * 16 - 6];
    const x = l + r() * (w - 10);
    const len = 4 + r() * 9;
    d += `M${f2(x)} ${f2(y)} q${f2(len / 2)} ${f2((r() - 0.5) * 2.4)} ${f2(len)} ${f2((r() - 0.5) * 1.6)} `;
  }
  return d;
})();

export function LanternesDefs(): ReactElement {
  return (
    <>
      <linearGradient id="ln-paper-s" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#b8431b" />
        <stop offset="0.45" stopColor="#f2872e" />
        <stop offset="0.8" stopColor="#ffc66e" />
        <stop offset="1" stopColor="#fff1b8" />
      </linearGradient>
      <radialGradient id="ln-halo">
        <stop offset="0" stopColor="#ffb45c" stopOpacity="0.55" />
        <stop offset="1" stopColor="#ffb45c" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="ln-paper" cx="40" cy="96" r="96" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#fff8d4" />
        <stop offset="0.3" stopColor="#ffd486" />
        <stop offset="0.62" stopColor="#f59a3e" />
        <stop offset="0.9" stopColor="#c9521f" />
        <stop offset="1" stopColor="#a63c15" />
      </radialGradient>
      <linearGradient id="ln-shade" x1="4" y1="0" x2="76" y2="0" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#5a1405" stopOpacity="0.6" />
        <stop offset="0.22" stopColor="#5a1405" stopOpacity="0.12" />
        <stop offset="0.5" stopColor="#5a1405" stopOpacity="0" />
        <stop offset="0.78" stopColor="#5a1405" stopOpacity="0.12" />
        <stop offset="1" stopColor="#5a1405" stopOpacity="0.6" />
      </linearGradient>
      <symbol id="ln-lan" viewBox="-14 -16 28 34" overflow="visible">
        <circle cx="0" cy="4" r="14" fill="url(#ln-halo)" />
        <path d="M-7 -9 Q0 -13 7 -9 L5.4 9 Q0 10.2 -5.4 9 Z" fill="url(#ln-paper-s)" />
        <ellipse cx="0" cy="9.4" rx="3.4" ry="1.1" fill="#fff6c8" />
      </symbol>
    </>
  );
}

export function Lanternes({ card, day }: P) {
  return (
    <div className="sk sk-ln">
      <Win x={0} y={0} w={220} h={307} className="ln-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ln-night" />
      <i className="ln-glow" />

      {/* La nuee : les lanternes du fond montent sans fin */}
      <Layer className="ln-far">
        {FAR.map((l, i) => (
          <g key={i} style={{ "--t": `${f2(l.t)}s`, animationDelay: `${f2(l.d)}s` } as CSSProperties}>
            <use href="#ln-lan" x={f2(l.x - 14 * l.s)} y={f2(l.y - 16 * l.s)} width={f2(28 * l.s)} height={f2(34 * l.s)} />
          </g>
        ))}
      </Layer>

      {/* La lanterne du voeu */}
      <div className="ln-near">
        <svg className="ln-body" viewBox="0 0 80 116" preserveAspectRatio="none" aria-hidden>
          <ellipse cx="40" cy="70" rx="60" ry="62" fill="url(#ln-halo)" />
          <path d="M4 14 Q40 -4 76 14 L68 100 Q40 106 12 100 Z" fill="url(#ln-paper)" />
          <path d={CREASES} className="ln-creases" />
          <path d={RIBS} className="ln-ribs" />
          <path d="M4 14 Q40 -4 76 14 L68 100 Q40 106 12 100 Z" fill="url(#ln-shade)" />
          <path d="M4 14 Q40 -4 76 14" className="ln-rim" />
          <path d="M12 100 Q40 106 68 100" className="ln-ring" />
          <path d="M14 101 L40 110 L66 101 M40 104 L40 110" className="ln-wire" />
          <ellipse cx="40" cy="110" rx="4.5" ry="2.6" className="ln-flame" />
          <path d="M4 14 Q40 -4 76 14 L68 100 Q40 106 12 100 Z" className="ln-flick" />
        </svg>
        <div className="ln-wish">
          <div className="ln-name" style={{ fontSize: fit(card.name, 2.1, 8, 1.15) }}>
            {card.name}
          </div>
          <div className="ln-sub fr-line">{card.anime || "—"}</div>
          <div className="ln-sub">
            nuit {day} · {rankTxt(card.rank)}
          </div>
        </div>
      </div>
    </div>
  );
}
