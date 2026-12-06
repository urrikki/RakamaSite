import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rankTxt, rng, rrect, starPts } from "./kit";
import "./planetarium.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Planetarium » (id atlas) : une sphere armillaire de laiton.
// Ciel bleu nuit seme d'etoiles, orbites gravees, soleil rayonnant en
// cimier, anneau du zodiaque, plaque de laiton gravee de constellations.
// Animation : les planetes tournent autour de l'image, le soleil pivote.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const WIN = rrect(34, 52, 152, 170, 6);
const OX = 110;
const OY = 137;

const STARS = (() => {
  const r = rng(42);
  const out: [number, number, number][] = [];
  while (out.length < 60) {
    const x = r() * 220;
    const y = r() * 307;
    if (x > 30 && x < 190 && y > 48 && y < 226) continue;
    out.push([x, y, 0.4 + r() * 0.9]);
  }
  return out;
})();

/** Une planete sur une orbite elliptique : la boule reste ronde */
function Planet({ rx, ry, r, fill, dur, delay, ring }: { rx: number; ry: number; r: number; fill: string; dur: number; delay: number; ring?: boolean }) {
  const k = ry / rx;
  const st = { "--dur": `${dur}s`, "--delay": `${delay}s` } as CSSProperties;
  return (
    <g transform={`translate(${OX} ${OY}) scale(1 ${k})`}>
      <g className="pl-spin" style={st}>
        <g transform={`translate(${rx} 0)`}>
          <g className="pl-unspin" style={st}>
            <g transform={`scale(1 ${1 / k})`}>
              <circle r={r} fill={fill} />
              <circle r={r} fill="none" stroke="#fff" strokeWidth="0.4" opacity="0.5" />
              {ring && <ellipse rx={r * 1.9} ry={r * 0.5} fill="none" stroke="#e8c88a" strokeWidth="0.9" transform="rotate(-18)" />}
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

export function PlanetariumDefs(): ReactElement {
  return (
    <>
      <radialGradient id="pl-night" cx="50%" cy="40%" r="75%">
        <Stops s={[[0, "#1a2a5a"], [0.6, "#0c1430"], [1, "#04081a"]]} />
      </radialGradient>
      <Mat id="pl-brass" s={[[0, "#5a3e0a"], [0.18, "#d8aa44"], [0.3, "#fff0b8"], [0.46, "#b8862a"], [0.64, "#f0cc6a"], [0.82, "#7a5410"], [1, "#d8aa44"]]} />
      <radialGradient id="pl-sun" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#fff6c8"], [0.5, "#f0b830"], [1, "#a86200"]]} />
      </radialGradient>
      <radialGradient id="pl-mars" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#ffb08a"], [1, "#8a2a10"]]} />
      </radialGradient>
      <radialGradient id="pl-earth" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#bfe8ff"], [0.5, "#2a7ad0"], [1, "#0a2a5a"]]} />
      </radialGradient>
      <radialGradient id="pl-saturn" cx="35%" cy="30%" r="70%">
        <Stops s={[[0, "#fff0c8"], [1, "#a8823a"]]} />
      </radialGradient>
      <clipPath id="pl-clip">
        <path d={WIN} />
      </clipPath>
      <symbol id="pl-sphere" viewBox="0 0 220 307">
        <path d={`${FULL} ${WIN}`} fillRule="evenodd" fill="url(#pl-night)" />
        {STARS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.4 + r * 0.4} />
        ))}
        {/* Orbites gravees */}
        <ellipse cx={OX} cy={OY} rx="94" ry="104" fill="none" stroke="url(#pl-brass)" strokeWidth="0.8" opacity="0.8" />
        <ellipse cx={OX} cy={OY} rx="102" ry="118" fill="none" stroke="url(#pl-brass)" strokeWidth="0.6" opacity="0.6" strokeDasharray="2 2" />
        {/* Anneau du zodiaque autour de l'image */}
        <path d={`${rrect(26, 44, 168, 186, 10)} ${WIN}`} fillRule="evenodd" fill="url(#pl-brass)" />
        <path d={rrect(26, 44, 168, 186, 10)} fill="none" stroke="#3a2600" strokeWidth="0.6" />
        <path d={rrect(30, 48, 160, 178, 8)} fill="none" stroke="#3a2600" strokeWidth="0.5" />
        {Array.from({ length: 48 }, (_, i) => {
          const t = i / 48;
          const p = t < 0.25 ? [30 + t * 4 * 160, 46] : t < 0.5 ? [192, 48 + (t - 0.25) * 4 * 178] : t < 0.75 ? [190 - (t - 0.5) * 4 * 160, 228] : [28, 226 - (t - 0.75) * 4 * 178];
          return <circle key={i} cx={p[0]} cy={p[1]} r={i % 4 ? 0.5 : 0.9} fill="#3a2600" />;
        })}
        <InnerShadow d={WIN} clip="pl-clip" />
        <path d={WIN} fill="none" stroke="#2a1a00" strokeWidth="1" />
        {/* Plaque gravee */}
        <path d={rrect(22, 240, 176, 58, 6)} fill="url(#pl-brass)" stroke="#3a2600" strokeWidth="0.8" />
        <path d={rrect(26, 244, 168, 50, 4)} fill="#0c1430" stroke="#3a2600" strokeWidth="0.6" />
        <path d="M34 252 L42 258 L50 254 L58 262 M162 250 L170 256 L178 252 L186 260 L180 266" fill="none" stroke="#d8aa44" strokeWidth="0.5" opacity="0.8" />
        {[[34, 252], [42, 258], [50, 254], [58, 262], [162, 250], [170, 256], [178, 252], [186, 260], [180, 266]].map(([x, y], i) => (
          <circle key={`c${i}`} cx={x} cy={y} r="1" fill="#fff6c8" />
        ))}
      </symbol>
    </>
  );
}

export function Planetarium({ card, day }: P) {
  return (
    <div className="sk sk-planet" style={{ "--fr-mask": PL_MASK } as CSSProperties}>
      <Win x={34} y={52} w={152} h={170} r={6} className="pl-win">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Layer className="pl-frame">
        <use href="#pl-sphere" />
      </Layer>
      {/* Planetes : masquees par le cadre, elles passent « derriere » l'image */}
      <Layer className="pl-orbits">
        <Planet rx={94} ry={104} r={4.2} fill="url(#pl-earth)" dur={14} delay={0} />
        <Planet rx={94} ry={104} r={3} fill="url(#pl-mars)" dur={14} delay={-7} />
        <Planet rx={102} ry={118} r={4.6} fill="url(#pl-saturn)" dur={22} delay={-4} ring />
      </Layer>
      <Layer className="pl-live">
        <g className="pl-sun">
          <polygon points={starPts(110, 24, 16, 20, 11)} fill="url(#pl-brass)" stroke="#3a2600" strokeWidth="0.5" />
          <circle cx="110" cy="24" r="10" fill="url(#pl-sun)" stroke="#3a2600" strokeWidth="0.6" />
        </g>
        {STARS.filter((_, i) => i % 6 === 0).map(([x, y], i) => (
          <polygon key={i} className="pl-twinkle" style={{ "--i": i } as CSSProperties} points={starPts(x, y, 4, 3, 0.6)} fill="#fff" />
        ))}
      </Layer>
      <div className="pl-name fr-line" style={{ fontSize: fit(card.name, 1.15, 11) }}>
        {card.name}
      </div>
      <div className="pl-meta fr-line">
        {card.anime} · {rankTxt(card.rank)} · nuit {day}
      </div>
      <i className="fr-sheen" />
    </div>
  );
}

const PL_MASK = frameMask(WIN);
