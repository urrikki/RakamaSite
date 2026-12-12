import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./alchimie-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Alchimie » (id fiche), version du 2026-12-08.
// Le laboratoire : l'image est dans un grand ballon de verre (col en haut,
// panse ronde) ou bouillonne une liqueur verte. Derriere, un cercle de
// transmutation tourne lentement avec ses signes. Le nom est sur
// l'etiquette de parchemin. Le jour : les sept metaux des planetes (Soleil,
// Lune, Mercure, Venus, Mars, Jupiter, Saturne), un de plus brille par jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const BULB = { cx: 110, cy: 156, r: 80 };
const NECK = { x0: 92, x1: 128, top: 14 };
const BOX = { x: BULB.cx - BULB.r, y: NECK.top, w: BULB.r * 2, h: BULB.cy + BULB.r - NECK.top };
/** Ballon : col droit puis panse circulaire, sens horaire depuis le haut gauche du col */
const FLASK_PTS: [number, number][] = (() => {
  const pts: [number, number][] = [[NECK.x0, NECK.top], [NECK.x1, NECK.top]];
  const a0 = Math.asin((NECK.x1 - BULB.cx) / BULB.r);
  const start = -Math.PI / 2 + a0;
  const end = -Math.PI / 2 - a0 + Math.PI * 2;
  for (let i = 0; i <= 40; i++) {
    const a = start + ((end - start) * i) / 40;
    pts.push([BULB.cx + BULB.r * Math.cos(a), BULB.cy + BULB.r * Math.sin(a)]);
  }
  return pts;
})();
const FLASK_D = `M${FLASK_PTS.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")} Z`;
const FLASK_CLIP = `polygon(${FLASK_PTS.map(([x, y]) => `${(((x - BOX.x) / BOX.w) * 100).toFixed(1)}% ${(((y - BOX.y) / BOX.h) * 100).toFixed(1)}%`).join(", ")})`;
const METALS = ["☉", "☽", "☿", "♀", "♂", "♃", "♄"];
const RING_SIGNS = ["△", "▽", "☿", "☉", "☽", "♄", "△", "▽", "♃", "♂", "♀", "☿"];
const BUBBLES = Array.from({ length: 8 }, (_, i) => ({ x: 70 + ((i * 29) % 80), dl: (i * 0.45) % 3.2, r: 1.2 + (i % 3) * 0.7 }));
const LIQUID = "M0 196 Q20 190 40 196 T80 196 T120 196 T160 196 T200 196 T240 196 T280 196 T320 196 T360 196 T400 196 V240 H0 Z";

export function AlchimieDefs(): ReactElement {
  return (
    <>
      <radialGradient id="jp-room" cx="50%" cy="50%" r="75%">
        <Stops s={[[0, "#1e1a34"], [1, "#08060f"]]} />
      </radialGradient>
      <linearGradient id="jp-brew" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "rgba(120,255,160,0.55)"], [1, "rgba(20,120,70,0.8)"]]} />
      </linearGradient>
      <linearGradient id="jp-parch" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f4e4bc"], [1, "#d8bf88"]]} />
      </linearGradient>
      <clipPath id="jp-flask">
        <path d={FLASK_D} />
      </clipPath>
      <symbol id="jp-lab" viewBox="0 0 220 307">
        <path d={`${FULL} ${FLASK_D}`} fillRule="evenodd" fill="url(#jp-room)" />
        {/* Verre : bord et reflets */}
        <path d={FLASK_D} fill="none" stroke="#c8e8ff" strokeWidth="2" opacity="0.8" />
        <path d={FLASK_D} fill="none" stroke="#ffffff" strokeWidth="0.5" opacity="0.6" transform="translate(-1.5 0)" />
        <path d="M56 120 C48 140 48 170 58 194" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.25" />
        <path d="M98 22 V70" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity="0.3" />
        <rect x="88" y="10" width="44" height="7" rx="2" fill="#c8a060" stroke="#5a3a10" strokeWidth="0.6" />
        {/* Etiquette */}
        <path d="M24 248 L196 248 L192 286 L28 286 Z" fill="url(#jp-parch)" stroke="#5a3a10" strokeWidth="0.8" />
        <path d="M30 254 H190 M32 280 H188" stroke="#8a6a30" strokeWidth="0.4" />
      </symbol>
    </>
  );
}

export function Alchimie({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jp">
      <Win x={BOX.x} y={BOX.y} w={BOX.w} h={BOX.h} style={{ clipPath: FLASK_CLIP }}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#jp-lab" />
      </Layer>
      <Layer className="jp-live">
        {/* Cercle de transmutation, autour du ballon */}
        <g className="jp-circle" fill="none" stroke="#e0b860" strokeWidth="0.8">
          <circle cx={BULB.cx} cy={BULB.cy} r="100" />
          <circle cx={BULB.cx} cy={BULB.cy} r="92" strokeDasharray="1 3" />
          {RING_SIGNS.map((s, i) => {
            const a = (i / RING_SIGNS.length) * Math.PI * 2;
            return (
              <text key={i} x={BULB.cx + 96 * Math.cos(a)} y={BULB.cy + 96 * Math.sin(a) + 2.5} fontSize="7" textAnchor="middle" fill="#e0b860" stroke="none">
                {s}
              </text>
            );
          })}
        </g>
      </Layer>
      <Layer className="jp-live">
        <g clipPath="url(#jp-flask)">
          <g className="jp-liquid">
            <path d={LIQUID} fill="url(#jp-brew)" />
          </g>
          {BUBBLES.map((b, i) => (
            <circle key={i} className="jp-bubble" style={{ "--dl": `${b.dl}s` } as CSSProperties} cx={b.x} cy="232" r={b.r} fill="none" stroke="#c8ffd8" strokeWidth="0.6" />
          ))}
        </g>
      </Layer>
      <div className="jp-name fr-line" style={{ fontSize: fit(card.name, 1.25, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="jp-anime fr-line">
        {card.anime || "—"} · {rankTxt(card.rank)}
      </div>
      <div className="jp-metals" title={`Jour ${d} sur 7`}>
        {METALS.map((m, i) => (
          <span key={i} className={i < d ? "on" : undefined}>
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}
