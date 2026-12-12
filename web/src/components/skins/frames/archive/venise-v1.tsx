import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./venise-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Venise » (id billet), version du 2026-12-08.
// Le carnaval : l'image sous une fenetre en arc en accolade (l'arc
// venitien), cadre d'or sur damas bordeaux. Un masque de Colombine a plumes
// pend d'un ruban dans le coin, les confettis tombent. Le nom est sur la
// banderole. Le jour : une rangee de losanges d'Arlequin, un de plus
// s'allume chaque jour.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const BOX = { x: 36, y: 26, w: 148, h: 206 };
const bez = (p0: number[], p1: number[], p2: number[], p3: number[], t: number): [number, number] => {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
};
/** Arc en accolade : jambage gauche, deux courbes jusqu'a la pointe, puis le cote droit en miroir */
const ARCH_PTS: [number, number][] = (() => {
  const left: [number, number][] = [[36, 232], [36, 112]];
  for (let i = 1; i <= 10; i++) left.push(bez([36, 112], [36, 72], [80, 76], [98, 54], i / 10));
  for (let i = 1; i <= 6; i++) left.push(bez([98, 54], [106, 44], [110, 36], [110, 26], i / 6));
  const right = left
    .slice(0, -1)
    .reverse()
    .map(([x, y]) => [220 - x, y] as [number, number]);
  return [...left, ...right];
})();
const ARCH_D = `M${ARCH_PTS.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L")} Z`;
const ARCH_CLIP = `polygon(${ARCH_PTS.map(([x, y]) => `${(((x - BOX.x) / BOX.w) * 100).toFixed(1)}% ${(((y - BOX.y) / BOX.h) * 100).toFixed(1)}%`).join(", ")})`;
const CONFETTI = Array.from({ length: 16 }, (_, i) => ({
  x: (i * 41) % 220,
  dl: (i * 0.55) % 6,
  c: ["#e83a5a", "#f4c030", "#3ac0a0", "#8a5af0", "#ffffff"][i % 5],
}));
const HARLEQUIN = ["#c8102e", "#1a8a5a", "#e0b040"];

export function VeniseDefs(): ReactElement {
  return (
    <>
      <pattern id="jr-damask" width="24" height="32" patternUnits="userSpaceOnUse">
        <rect width="24" height="32" fill="#5a0a1e" />
        <path d="M12 3 C18 9 18 15 12 19 C6 15 6 9 12 3 Z M12 19 C15 23 15 27 12 30 C9 27 9 23 12 19 Z" fill="#6e1428" />
        <path d="M0 14 C3 17 3 21 0 24 M24 14 C21 17 21 21 24 24" fill="none" stroke="#6e1428" strokeWidth="1.2" />
      </pattern>
      <linearGradient id="jr-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff0a8"], [0.4, "#d8a030"], [0.7, "#fff4c0"], [1, "#9a6a10"]]} />
      </linearGradient>
      <symbol id="jr-wall" viewBox="0 0 220 307">
        <path d={`${FULL} ${ARCH_D}`} fillRule="evenodd" fill="url(#jr-damask)" />
        <path d={ARCH_D} fill="none" stroke="url(#jr-gold)" strokeWidth="5" />
        <path d={ARCH_D} fill="none" stroke="#3a0410" strokeWidth="0.8" />
        <path d="M110 26 L110 12 M106 16 H114" stroke="url(#jr-gold)" strokeWidth="2" />
        <circle cx="110" cy="10" r="2.6" fill="url(#jr-gold)" />
        {/* Banderole */}
        <path d="M8 246 L24 246 L20 256 L24 266 L8 266 L14 256 Z M212 246 L196 246 L200 256 L196 266 L212 266 L206 256 Z" fill="#8a1028" />
        <path d="M20 240 Q110 234 200 240 V270 Q110 264 20 270 Z" fill="#f8ecd4" stroke="url(#jr-gold)" strokeWidth="1.6" />
      </symbol>
    </>
  );
}

export function Venise({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jr">
      <Win x={BOX.x} y={BOX.y} w={BOX.w} h={BOX.h} style={{ clipPath: ARCH_CLIP }}>
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#jr-wall" />
      </Layer>
      <Layer className="jr-live">
        {/* Masque de Colombine */}
        <path d="M206 0 Q200 20 188 34" fill="none" stroke="#c8102e" strokeWidth="1" />
        <g className="jr-mask">
          <g className="jr-plumes">
            <ellipse cx="200" cy="18" rx="3.4" ry="16" transform="rotate(30 200 32)" fill="#2a9a8a" />
            <ellipse cx="206" cy="22" rx="3" ry="14" transform="rotate(55 206 34)" fill="#8a5af0" />
            <ellipse cx="196" cy="16" rx="2.6" ry="13" transform="rotate(10 196 30)" fill="#f4c030" />
          </g>
          <path d="M160 40 C164 30 178 30 186 36 C190 32 200 30 206 36 C212 44 206 54 196 52 C190 50 188 46 184 46 C178 48 176 54 168 54 C158 52 156 46 160 40 Z" fill="url(#jr-gold)" stroke="#6a4408" strokeWidth="0.6" />
          <path d="M166 42 C170 38 176 38 180 42 C176 46 170 46 166 42 Z M188 42 C192 38 198 38 202 42 C198 46 192 46 188 42 Z" fill="#1a0408" />
          <path d="M162 48 C170 50 176 46 184 46" fill="none" stroke="#c8102e" strokeWidth="0.6" />
          <circle cx="184" cy="38" r="1.6" fill="#c8102e" />
        </g>
        {/* Losanges d'Arlequin */}
        {Array.from({ length: 7 }, (_, i) => {
          const x = 56 + i * 18;
          return <path key={i} d={`M${x} 280 L${x + 8} 291 L${x} 302 L${x - 8} 291 Z`} fill={i < d ? HARLEQUIN[i % 3] : "#3a0410"} stroke="#e0b040" strokeWidth="0.6" className={i < d ? "jr-dia on" : "jr-dia"} />;
        })}
        {CONFETTI.map((c, i) => (
          <rect key={i} className="jr-confetti" style={{ "--dl": `${c.dl}s`, "--x": `${c.x}px` } as CSSProperties} x="-1.6" y="-1" width="3.2" height="2" fill={c.c} />
        ))}
      </Layer>
      <div className="jr-rank">{rankTxt(card.rank)}</div>
      <div className="jr-name fr-line" style={{ fontSize: fit(card.name, 1.3, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="jr-anime fr-line" title={`Jour ${d} sur 7`}>
        {card.anime || "—"}
      </div>
    </div>
  );
}
