import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rrect } from "./kit";
import "./grimoire.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Grimoire » (id polaroid) : la couverture d'un livre de sorts.
// Cuir repousse a froid, coins et fermoirs de laiton, medaillon a cercle
// runique, cadre de laiton grave de runes qui s'allument, plaque du titre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WX = 24;
const WY = 46;
const WW = 172;
const WH = 180;
const WIN = rrect(WX, WY, WW, WH, 4);

/** Runes faites de traits (6 glyphes inventes, dessines dans une case de 6 x 9) */
const RUNES = [
  "M0 0 V9 M0 2 L5 0 M0 5 L5 3",
  "M0 0 V9 M5 0 V9 M0 0 L5 9",
  "M2.5 0 V9 M0 3 L2.5 0 L5 3",
  "M0 9 L2.5 0 L5 9 M1 5 H4",
  "M0 0 L5 4.5 L0 9 M5 0 V9",
  "M2.5 0 V9 M0 9 L2.5 6 L5 9 M0 0 L2.5 3 L5 0",
];

/** Runes posees sur le cadre de laiton, tout autour de la fenetre */
const RUNE_SPOTS = (() => {
  const out: { x: number; y: number; g: number }[] = [];
  let g = 0;
  for (let x = WX + 14; x < WX + WW - 10; x += 16) out.push({ x, y: WY - 10.5, g: g++ % 6 });
  for (let y = WY + 12; y < WY + WH - 12; y += 16) {
    out.push({ x: WX - 9.5, y, g: g++ % 6 });
    out.push({ x: WX + WW + 3.5, y, g: g++ % 6 });
  }
  return out;
})();

function Corner({ x, y, sx, sy }: { x: number; y: number; sx: number; sy: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
      <path d="M0 0 H30 C22 4 10 10 4 30 L0 30 Z" fill="url(#gr-brass)" stroke="#2a1806" strokeWidth="0.8" />
      <path d="M2.4 2.4 H24 C17 6 8 12 4 24" fill="none" stroke="#fff3c4" strokeWidth="0.5" opacity="0.6" />
      {[
        [7, 7],
        [17, 4.6],
        [4.6, 17],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="1.8" fill="url(#gr-brass)" stroke="#2a1806" strokeWidth="0.5" />
          <circle cx={cx - 0.5} cy={cy - 0.5} r="0.6" fill="#fff6d0" />
        </g>
      ))}
    </g>
  );
}

function Clasp({ y }: { y: number }) {
  return (
    <g>
      <rect x="196" y={y - 6} width="24" height="12" fill="url(#gr-strap)" stroke="#1a0c04" strokeWidth="0.6" />
      <path d={`M197 ${y - 4.6} H219`} stroke="#c9a06a" strokeWidth="0.4" strokeDasharray="1.2 1.2" opacity="0.7" />
      <path d={`M197 ${y + 4.6} H219`} stroke="#c9a06a" strokeWidth="0.4" strokeDasharray="1.2 1.2" opacity="0.7" />
      <rect x="192" y={y - 8} width="10" height="16" rx="2" fill="url(#gr-brass)" stroke="#2a1806" strokeWidth="0.7" />
      <rect x="194.6" y={y - 5} width="4.8" height="10" rx="1" fill="#2a1806" />
      <circle cx="197" cy={y} r="1.3" fill="url(#gr-brass)" />
    </g>
  );
}

export function GrimoireDefs(): ReactElement {
  return (
    <>
      <Mat id="gr-leather" s={[[0, "#2a1408"], [0.18, "#5a3018"], [0.3, "#7a4626"], [0.46, "#3e1f0e"], [0.62, "#63391e"], [0.8, "#2e170a"], [1, "#4a2814"]]} />
      <Mat id="gr-brass" s={[[0, "#5a3a10"], [0.18, "#c9963a"], [0.3, "#fbe3a0"], [0.45, "#a8762a"], [0.62, "#e6c070"], [0.8, "#7a5418"], [1, "#d8b060"]]} />
      <linearGradient id="gr-strap" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#6a3a1c"], [0.5, "#4a240e"], [1, "#2a1206"]]} />
      </linearGradient>
      <radialGradient id="gr-glow">
        <stop offset="0" stopColor="#c8a0ff" stopOpacity="0.9" />
        <stop offset="0.5" stopColor="#7a3cff" stopOpacity="0.35" />
        <stop offset="1" stopColor="#7a3cff" stopOpacity="0" />
      </radialGradient>
      {/* Repoussage a froid : losanges du cuir */}
      <pattern id="gr-tool" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="14" height="14" fill="none" stroke="#1a0c04" strokeWidth="0.6" opacity="0.35" />
      </pattern>
      <clipPath id="gr-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="gr-cover" viewBox="0 0 220 307">
        {/* Cuir perce de la fenetre, grain, losanges repousses */}
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gr-leather)" />
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.2" />
        <path d={`${FULL} ${rrect(WX - 15, WY - 17, WW + 30, WH + 34, 6)}`} fillRule="evenodd" fill="url(#gr-tool)" />
        {/* Filets repousses du bord (creux sombre + arete claire) */}
        <rect x="8" y="8" width="204" height="291" rx="5" fill="none" stroke="#1a0c04" strokeWidth="1.6" opacity="0.8" />
        <rect x="8.9" y="8.9" width="204" height="291" rx="5" fill="none" stroke="#a87048" strokeWidth="0.5" opacity="0.6" />
        <rect x="12.6" y="12.6" width="194.8" height="281.8" rx="4" fill="none" stroke="#1a0c04" strokeWidth="0.8" opacity="0.7" />
        {/* Cadre de laiton grave autour de la fenetre */}
        <path d={`${rrect(WX - 15, WY - 17, WW + 30, WH + 34, 6)} ${WIN}`} fillRule="evenodd" fill="url(#gr-brass)" />
        <path d={rrect(WX - 15, WY - 17, WW + 30, WH + 34, 6)} fill="none" stroke="#2a1806" strokeWidth="1" />
        <path d={rrect(WX - 12.8, WY - 14.8, WW + 25.6, WH + 29.6, 5)} fill="none" stroke="#fff3c4" strokeWidth="0.5" opacity="0.6" />
        <path d={rrect(WX - 3, WY - 3, WW + 6, WH + 6, 5)} fill="none" stroke="#2a1806" strokeWidth="1.2" />
        <InnerShadow d={WIN} clip="gr-clip" />
        {/* Runes gravees (eteintes) */}
        <g fill="none" stroke="#3a2208" strokeWidth="1.1" strokeLinecap="round" opacity="0.85">
          {RUNE_SPOTS.map((r, i) => (
            <path key={i} d={RUNES[r.g]} transform={`translate(${r.x} ${r.y})`} />
          ))}
        </g>
        {/* Coins de laiton et fermoirs */}
        <Corner x={4} y={4} sx={1} sy={1} />
        <Corner x={216} y={4} sx={-1} sy={1} />
        <Corner x={4} y={303} sx={1} sy={-1} />
        <Corner x={216} y={303} sx={-1} sy={-1} />
        <Clasp y={104} />
        <Clasp y={186} />
        {/* Medaillon au cercle runique */}
        <circle cx="110" cy="22" r="17" fill="url(#gr-brass)" stroke="#2a1806" strokeWidth="1" />
        <circle cx="110" cy="22" r="13.4" fill="#170a1e" stroke="#2a1806" strokeWidth="0.8" />
        <circle cx="110" cy="22" r="12" fill="none" stroke="#7a3cff" strokeWidth="0.5" opacity="0.7" />
        {/* Plaque du titre */}
        <path d={rrect(30, 240, 160, 26, 3)} fill="#1a0c04" opacity="0.5" transform="translate(0 1.4)" />
        <path d={rrect(30, 240, 160, 26, 3)} fill="url(#gr-brass)" stroke="#2a1806" strokeWidth="1" />
        <path d={rrect(33.4, 243.4, 153.2, 19.2, 2)} fill="none" stroke="#2a1806" strokeWidth="0.6" opacity="0.7" />
        <path d="M35 242 H185" stroke="#fff6d0" strokeWidth="0.6" opacity="0.7" />
      </symbol>
    </>
  );
}

/** Lumieres magiques qui montent le long des bords */
const MOTES = [12, 22, 200, 208, 30, 190];

export function Grimoire({ card, day }: P) {
  return (
    <div className="sk sk-grimoire" style={{ "--fr-mask": GR_MASK } as CSSProperties}>
      <Win x={WX} y={WY} w={WW} h={WH} r={4} className="gr-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="gr-frame">
        <use href="#gr-cover" />
      </Layer>
      {/* Runes qui s'allument l'une apres l'autre */}
      <Layer className="gr-runes">
        <circle className="gr-halo" cx="110" cy="22" r="22" fill="url(#gr-glow)" />
        <g fill="none" stroke="#e2c8ff" strokeWidth="1.1" strokeLinecap="round">
          {RUNE_SPOTS.map((r, i) => (
            <path key={i} className="gr-rune" style={{ "--i": i } as CSSProperties} d={RUNES[r.g]} transform={`translate(${r.x} ${r.y})`} />
          ))}
        </g>
      </Layer>
      {MOTES.map((x, i) => (
        <i key={i} className="gr-mote" style={{ left: `${(x / 220) * 100}%`, animationDelay: `${i * -1.3}s` } as CSSProperties} />
      ))}
      <div className="gr-rank fr-line">{rankTxt(card.rank)}</div>
      <div className="gr-name fr-line" style={{ fontSize: fit(card.name, 1.3, 16) }}>
        {card.name}
      </div>
      <div className="gr-meta fr-line">
        {card.anime} · chapitre {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const GR_MASK = frameMask(WIN);
