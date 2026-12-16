import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./miroirdeau-v2.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Miroir d'eau » (id metro), version du 2026-12-13.
// Reprise de la version du 2026-12-11 (1/4 : Sigeir aimait voir le reflet,
// Urrikki trouvait le pourtour vide). Ajout : un saule pleureur dont les
// branches tombent du haut le long des cotes, se refletent dans l'eau, et
// d'ou tombent les gouttes. Lumiere du matin, brume sur la ligne d'eau.
// Construction B : la lumiere (brume doree du matin) et une seule famille
// de motif fin (les branches de saule) qui part du bord du haut.
// Le perso se reflete dans une nappe d'eau immobile : sous la ligne d'eau
// (70 % de la hauteur), l'image est retournee, assombrie et teintee de
// bleu, ondulee par un filtre SVG fixe, avec de fines rides de lumiere.
// Le nom est pose sur la ligne d'eau et se reflete lui aussi dessous.
// L'anime et le rang sont en bas, sur l'eau sombre.
// Difference avec le Mirage (desert, reflet etroit sous l'horizon) : ici
// le reflet occupe un tiers de la carte et c'est l'eau qui vit.
// Animation : a l'apparition l'eau se pose ; le reflet ondule doucement ;
// les branches se balancent ; toutes les 7 s deux gouttes tombent du bout
// des branches et ouvrent des ronds dans l'eau. Un reflet de lumiere suit
// la souris sur l'eau.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Les deux branches maitresses du saule, arquees dans les coins du haut */
const BRANCHES = [
  { p: [-2, 14, 18, -4, 86, -12], side: -1 },
  { p: [222, 12, 202, -4, 138, -12], side: 1 },
];
const onBranch = (p: number[], t: number) => {
  const u = 1 - t;
  return [u * u * p[0] + 2 * u * t * p[2] + t * t * p[4], u * u * p[1] + 2 * u * t * p[3] + t * t * p[5]];
};
/** Branches de saule : chaque tige pend d'une branche maitresse, longue au bord, courte vers le centre */
const FRONDS = (() => {
  const r = rng(42);
  const out: { x: number; y: number; stem: string; light: string; dark: string; tip: number[]; delay: number }[] = [];
  BRANCHES.forEach(({ p, side }) => {
    for (let k = 0; k < 14; k++) {
      const t = 0.02 + k * 0.066 + r() * 0.03;
      const [x, y] = onBranch(p, t);
      const L = (1 - t) ** 1.6 * (170 + r() * 60) + 18 + r() * 22;
      const bend = side * (3 + r() * 6);
      const at = (s: number) => [x + bend * Math.sin(s * Math.PI * 0.8) - side * s * s * 4, y + L * s];
      let stem = "";
      let light = "";
      let dark = "";
      const steps = Math.max(3, Math.round(L / 5));
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const [px, py] = at(s);
        stem += `${i ? "L" : "M"}${f2(px)} ${f2(py)} `;
        if (i < 1) continue;
        const shrink = 1 - s * 0.45;
        for (const sd of [-1, 1]) {
          if (r() < 0.1) continue;
          const ang = Math.PI / 2 + sd * (0.2 + r() * 0.32);
          const len = (8 + r() * 5) * shrink;
          const [dx, dy] = [Math.cos(ang), Math.sin(ang)];
          const w = (1 + r() * 0.6) * shrink;
          const leaf = `M${f2(px)} ${f2(py)} Q${f2(px + dx * len * 0.5 - dy * w)} ${f2(py + dy * len * 0.5 + dx * w)} ${f2(px + dx * len)} ${f2(py + dy * len)} Q${f2(px + dx * len * 0.5 + dy * w)} ${f2(py + dy * len * 0.5 - dx * w)} ${f2(px)} ${f2(py)} Z `;
          if (r() < 0.45) light += leaf;
          else dark += leaf;
        }
      }
      const [tx, ty] = at(1);
      out.push({ x, y, stem, light, dark, tip: [tx, ty + 7], delay: -out.length * 0.77 });
    }
  });
  return out;
})();
/** Ecorce des branches maitresses : forme effilee vers le bout */
const BARK = BRANCHES.map(({ p }) => {
  const n = 16;
  const pts = Array.from({ length: n + 1 }, (_, i) => onBranch(p, i / n));
  const side = (sgn: number) =>
    pts.map(([x, y], i) => {
      const [nx, ny] = pts[Math.min(i + 1, n)];
      const [ox, oy] = pts[Math.max(i - 1, 0)];
      const [dx, dy] = [nx - ox, ny - oy];
      const l = Math.hypot(dx, dy) || 1;
      const w = 3.4 * (1 - i / n) + 0.5;
      return [x - (dy / l) * w * sgn, y + (dx / l) * w * sgn];
    });
  const a = side(1);
  const b = side(-1).reverse();
  return [...a, ...b].map(([x, y], i) => `${i ? "L" : "M"}${f2(x)} ${f2(y)}`).join(" ") + " Z";
}).join(" ");
/** Gouttes : elles tombent du bout des deux plus longues branches, une de chaque cote */
const DROPS = (() => {
  const left = FRONDS.filter((f) => f.tip[0] > 6 && f.tip[0] < 60 && f.tip[1] < 205).sort((a, b) => b.tip[1] - a.tip[1])[0];
  const right = FRONDS.filter((f) => f.tip[0] > 160 && f.tip[0] < 214 && f.tip[1] < 205).sort((a, b) => b.tip[1] - a.tip[1])[0];
  return [left, right]
    .filter(Boolean)
    .map((f, i) => ({ x: (f.tip[0] / 2.2).toFixed(1), y: i ? 81 : 77.5, fall: ((i ? 249 : 238) - f.tip[1]) / 10, d: i * 3.2 }));
})();

function Willow() {
  return (
    <>
      {FRONDS.map((f, i) => (
        <g key={i} className="me-frond" style={{ transformOrigin: `${f2(f.x)}px ${f2(f.y)}px`, animationDelay: `${f2(f.delay)}s` } as CSSProperties}>
          <path d={f.stem} className="me-stem" />
          <path d={f.dark} className="me-leaf-d" />
          <path d={f.light} className="me-leaf-l" />
        </g>
      ))}
      <path d={BARK} className="me-bark" />
    </>
  );
}

export function MiroirDeauDefs(): ReactElement {
  return (
    <filter id="me-wave" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.16" numOctaves="2" seed="8" result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

export function MiroirDeau({ card, day }: P) {
  const size = fit(card.name, 2, 12, 1.1);
  return (
    <div className="sk sk-me">
      <Win x={0} y={0} w={220} h={307} className="me-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Le reflet, sous la ligne d'eau */}
      <div className="me-mirror">
        <div className="me-flip">
          <Win x={0} y={0} w={220} h={307} className="me-refl">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <Layer className="me-willow">
            <Willow />
          </Layer>
        </div>
        <i className="me-tint" />
        <i className="me-spec" />
        {DROPS.map((d, i) => (
          <i key={i} className="me-ring" style={{ left: `${d.x}%`, top: `${d.y}%`, animationDelay: `${d.d}s` } as CSSProperties} />
        ))}
      </div>
      <i className="me-haze" />
      <Layer className="me-willow">
        <Willow />
      </Layer>
      {DROPS.map((d, i) => (
        <i key={i} className="me-drop" style={{ left: `${d.x}%`, top: `${d.y}%`, animationDelay: `${d.d}s`, "--fall": `${f2(d.fall)}em` } as CSSProperties} />
      ))}
      <i className="me-line" />
      <div className="me-name fr-line" style={{ fontSize: size }}>
        {card.name}
      </div>
      <div className="me-echo fr-line" style={{ fontSize: size }} aria-hidden>
        {card.name}
      </div>
      <div className="me-foot">
        <span className="me-anime fr-line">{card.anime || "—"}</span>
        <span className="me-rank">
          matin {day} · {rankTxt(card.rank)}
        </span>
      </div>
    </div>
  );
}
