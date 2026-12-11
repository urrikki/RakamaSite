import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./byzance-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Byzance » (id riso), version du 2026-12-08.
// Une icone dans une mosaique d'or : tout le fond est fait de tesselles
// dorees qui accrochent la lumiere une a une. L'image est l'icone, sous un
// arc en plein cintre borde de perles et de cabochons ; un nimbe d'or
// ceint le haut de l'arc. Le nom est en lettres rouges sur la bande d'or.
// Le jour s'ecrit en chiffre grec (Α, Β, Γ...) dans un medaillon.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const GREEK = ["Α", "Β", "Γ", "Δ", "Ε", "ΣΤ", "Ζ"];
const ARCH = { x: 34, y: 34, w: 152, h: 190 };
const ARCH_D = `M${ARCH.x} ${ARCH.y + ARCH.h} V${ARCH.y + 76} A76 76 0 0 1 ${ARCH.x + ARCH.w} ${ARCH.y + 76} V${ARCH.y + ARCH.h} Z`;
const ARCH_OUT = `M${ARCH.x - 10} ${ARCH.y + ARCH.h + 10} V${ARCH.y + 76} A86 86 0 0 1 ${ARCH.x + ARCH.w + 10} ${ARCH.y + 76} V${ARCH.y + ARCH.h + 10} Z`;
const TESSERAE = (() => {
  const r = rng(1453);
  const out: { x: number; y: number; dl: number }[] = [];
  for (let i = 0; i < 22; i++) {
    let x = r() * 214, y = r() * 300;
    if (x > 18 && x < 200 && y > 14 && y < 240) x = r() < 0.5 ? r() * 16 : 202 + r() * 14;
    out.push({ x, y, dl: r() * 5 });
  }
  return out;
})();
/** Points le long de l'arc exterieur, pour les perles et cabochons */
const BEADS = (() => {
  const pts: { x: number; y: number; big: boolean }[] = [];
  const cx = 110, cy = ARCH.y + 76, R = 81;
  for (let i = 0; i <= 18; i++) {
    const a = Math.PI + (i / 18) * Math.PI;
    pts.push({ x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), big: i % 3 === 0 });
  }
  for (let y = ARCH.y + 92; y <= ARCH.y + ARCH.h; y += 16) {
    pts.push({ x: ARCH.x - 5, y, big: (y - ARCH.y) % 48 === 44 });
    pts.push({ x: ARCH.x + ARCH.w + 5, y, big: (y - ARCH.y) % 48 === 44 });
  }
  return pts;
})();

export function ByzanceDefs(): ReactElement {
  return (
    <>
      <pattern id="jh-tiles" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="#8a6418" />
        <rect x="0.4" y="0.4" width="5.2" height="5.2" fill="#d8a838" />
        <rect x="0.4" y="0.4" width="2.6" height="2.6" fill="#f0c858" opacity="0.6" />
      </pattern>
      <pattern id="jh-tiles2" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="translate(3 3)">
        <rect width="6" height="6" fill="none" />
        <rect x="1" y="1" width="2" height="2" fill="#fff0a0" opacity="0.35" />
      </pattern>
      <linearGradient id="jh-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff2b0"], [0.4, "#d8a030"], [0.7, "#fff0a0"], [1, "#9a6a10"]]} />
      </linearGradient>
      <radialGradient id="jh-ruby" cx="35%" cy="35%" r="70%">
        <Stops s={[[0, "#ff8a9a"], [0.6, "#b4102a"], [1, "#5a0010"]]} />
      </radialGradient>
      <radialGradient id="jh-sapph" cx="35%" cy="35%" r="70%">
        <Stops s={[[0, "#8ab0ff"], [0.6, "#1a3ab0"], [1, "#0a1a50"]]} />
      </radialGradient>
      <symbol id="jh-wall" viewBox="0 0 220 307">
        <path d={`${FULL} ${ARCH_D}`} fillRule="evenodd" fill="url(#jh-tiles)" />
        <path d={`${FULL} ${ARCH_D}`} fillRule="evenodd" fill="url(#jh-tiles2)" />
        {/* Nimbe et bordure de l'arc */}
        <path d={`${ARCH_OUT} ${ARCH_D}`} fillRule="evenodd" fill="#5a0a1a" />
        <path d={ARCH_OUT} fill="none" stroke="url(#jh-gold)" strokeWidth="1.6" />
        <path d={ARCH_D} fill="none" stroke="url(#jh-gold)" strokeWidth="2" />
        <path d="M24 110 A86 86 0 0 1 196 110" fill="none" stroke="#fff0a0" strokeWidth="0.5" opacity="0.8" transform="translate(0 -14) scale(1 1)" />
        {BEADS.map((b, i) =>
          b.big ? (
            <circle key={i} cx={b.x} cy={b.y} r="3.4" fill={i % 2 ? "url(#jh-ruby)" : "url(#jh-sapph)"} stroke="url(#jh-gold)" strokeWidth="0.8" />
          ) : (
            <circle key={i} cx={b.x} cy={b.y} r="1.5" fill="#fbf6ea" />
          ),
        )}
        {/* Bande du nom */}
        <rect x="14" y="244" width="192" height="30" fill="#f4e8c8" stroke="url(#jh-gold)" strokeWidth="2" />
        <path d="M18 248 H202 M18 270 H202" stroke="#b4102a" strokeWidth="0.5" />
        {/* Medaillon du jour */}
        <circle cx="110" cy="288" r="13" fill="#1a3ab0" stroke="url(#jh-gold)" strokeWidth="2" />
      </symbol>
    </>
  );
}

export function Byzance({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jh">
      <Win x={ARCH.x} y={ARCH.y} w={ARCH.w} h={ARCH.h} className="jh-icon">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer>
        <use href="#jh-wall" />
      </Layer>
      <Layer className="jh-live">
        {TESSERAE.map((t, i) => (
          <rect key={i} className="jh-tess" style={{ "--dl": `${t.dl.toFixed(2)}s` } as CSSProperties} x={t.x.toFixed(1)} y={t.y.toFixed(1)} width="4" height="4" fill="#fff6c8" />
        ))}
      </Layer>
      <div className="jh-candle" />
      <div className="jh-name fr-line" style={{ fontSize: fit(card.name, 1.3, 14, 0.8) }}>
        {card.name}
      </div>
      <div className="jh-day">{GREEK[d - 1]}</div>
      <div className="jh-anime fr-line">{card.anime || "—"}</div>
      <div className="jh-rank">{rankTxt(card.rank)}</div>
    </div>
  );
}
