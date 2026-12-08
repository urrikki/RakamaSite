import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./automne.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Foret d'automne » (id thanksgiving), version 5 du 2026-12-08.
// Meme grammaire que le Palais de glace (image plein cadre qui respire,
// effet leger sur les bords, une piece dans chaque coin du haut, le nom
// sobre en bas), mais son identite a elle : la lumiere doree d'une fin
// d'apres-midi d'octobre.
//   - etalonnage chaud, soleil bas en haut a droite, rais de lumiere ;
//   - poussieres dorees qui flottent et scintillent dans la lumiere ;
//   - quelques feuilles qui tombent en tournoyant ;
//   - rang dans une feuille d'erable pourpre (haut gauche), jour dans une
//     feuille d'erable doree (haut droite) ;
//   - en bas, une brume chaude ou le nom est ecrit, filet d'or et petite feuille.
// L'ancienne version (planche clouee) : frames/archive/automne-v1.tsx.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const f1 = (n: number) => n.toFixed(1);
const f2 = (n: number) => n.toFixed(2);

/** Feuille d'erable centree sur (0, 0), tige vers le bas, environ 20 u */
const MAPLE = (() => {
  const P: [number, number][] = [
    [-150, 2.4], [-122, 5.4], [-106, 6.8], [-93, 4.8], [-79, 3.8], [-64, 7.6], [-52, 9.2], [-40, 6.8], [-27, 4.6],
    [-13, 7.8], [0, 10.2], [13, 7.8], [27, 4.6], [40, 6.8], [52, 9.2], [64, 7.6], [79, 3.8], [93, 4.8], [106, 6.8],
    [122, 5.4], [150, 2.4],
  ];
  const pts = P.map(([a, r]) => {
    const t = (a * Math.PI) / 180;
    return `${f2(r * Math.sin(t))} ${f2(-r * Math.cos(t))}`;
  });
  return `M${pts.join(" L")} L0.5 3.4 L0.7 10 L-0.7 10 L-0.5 3.4 Z`;
})();
const VEINS = "M0 9.6 V-9 M0 1.6 L7.4 -5.6 M0 1.6 L-7.4 -5.6 M0 2.6 L6 4.4 M0 2.6 L-6 4.4";

const LEAF_COLORS = ["#b8301a", "#d9561c", "#e88a22", "#f2b43a", "#8e2414"];

/** Poussieres dorees : le long des bords et dans le bas, jamais sur le visage */
const MOTES = (() => {
  const r = rng(733);
  return Array.from({ length: 12 }, (_, i) => {
    const zone = i % 3;
    const x = zone === 0 ? 8 + r() * 40 : zone === 1 ? 172 + r() * 40 : 30 + r() * 160;
    const y = zone === 2 ? 190 + r() * 40 : 60 + r() * 150;
    return { x, y, s: 0.8 + r() * 1.4, t: 5 + r() * 5, d: -r() * 10 };
  });
})();

/** Bokeh dore du contre-jour, flou, le long des bords et sous le soleil : x, y, rayon, retard */
const BOKEH = (() => {
  const r = rng(4409);
  return Array.from({ length: 11 }, (_, i) => {
    const side = i % 3;
    const x = side === 0 ? -4 + r() * 26 : side === 1 ? 198 + r() * 26 : 120 + r() * 100;
    const y = side === 2 ? -6 + r() * 40 : 50 + r() * 190;
    return { x, y, rr: 5 + r() * 9, o: 0.35 + r() * 0.4, d: -r() * 8 };
  });
})();

/** Feuilles qui tombent, surtout sur les cotes : x, taille, couleur, duree, retard, derive, repos */
const FALL = (() => {
  const r = rng(2611);
  return Array.from({ length: 6 }, (_, i) => {
    const x = i % 2 ? 176 + r() * 40 : 4 + r() * 40;
    return {
      x,
      s: 0.55 + r() * 0.35,
      c: Math.floor(r() * LEAF_COLORS.length),
      t: 9 + r() * 6,
      d: -r() * 15,
      dx: (r() - 0.5) * 30,
      y0: 80 + r() * 140,
      a0: Math.floor(r() * 360),
    };
  });
})();

/** Filet d'or sous le nom : deux traits qui s'affinent vers la feuille centrale */
const RULE_L = "M48 276.5 L98 276.5";
const RULE_R = "M122 276.5 L172 276.5";
const TIPS = [44, 176].map((x) => `M${x - 3} 276.5 L${x} 274.3 L${x + 3} 276.5 L${x} 278.7 Z`).join(" ");

export function AutomneDefs(): ReactElement {
  return (
    <>
      {/* Brume chaude du bas, ou vit le nom */}
      <linearGradient id="ta-haze" gradientUnits="userSpaceOnUse" x1="0" y1="196" x2="0" y2="307">
        <Stops s={[[0, "rgba(70,24,6,0)"], [0.35, "rgba(70,24,6,0.42)"], [0.6, "rgba(52,16,4,0.78)"], [1, "rgba(34,10,2,0.94)"]]} />
      </linearGradient>
      {/* Brume doree des coins du haut, sous les deux feuilles */}
      <radialGradient id="ta-corner" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0, "rgba(40,12,2,0.55)"], [0.6, "rgba(40,12,2,0.25)"], [1, "rgba(40,12,2,0)"]]} />
      </radialGradient>
      {/* Feuilles-medaillons : pourpre (rang), or (jour) */}
      <linearGradient id="ta-red" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#e05a2a"], [0.35, "#c23a1c"], [0.7, "#8e1e12"], [1, "#5e1208"]]} />
      </linearGradient>
      <linearGradient id="ta-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#ffd36a"], [0.35, "#eea732"], [0.7, "#c8741a"], [1, "#8a4a0e"]]} />
      </linearGradient>
      <linearGradient id="ta-rim" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff0c2"], [0.5, "#e8b860"], [1, "#9a6420"]]} />
      </linearGradient>
      <radialGradient id="ta-bokeh">
        <Stops s={[[0, "rgba(255,222,150,0.55)"], [0.7, "rgba(255,190,100,0.35)"], [0.88, "rgba(255,206,130,0.5)"], [1, "rgba(255,180,90,0)"]]} />
      </radialGradient>
      <radialGradient id="ta-mote">
        <Stops s={[[0, "rgba(255,246,206,1)"], [0.3, "rgba(255,214,120,0.85)"], [1, "rgba(255,170,60,0)"]]} />
      </radialGradient>
      <symbol id="ta-leaf" viewBox="-11 -11 22 22" overflow="visible">
        <path d={MAPLE} fill="currentColor" stroke="currentColor" strokeWidth="0.5" strokeLinejoin="round" />
        <path d={VEINS} fill="none" stroke="rgba(60,14,0,0.5)" strokeWidth="0.45" strokeLinecap="round" />
        <path d="M-0.4 8 V-7.6" fill="none" stroke="rgba(255,236,190,0.45)" strokeWidth="0.3" />
      </symbol>

      <symbol id="ta-air" viewBox="0 0 220 307">
        <path d="M0 196 H220 V307 H0 Z" fill="url(#ta-haze)" />
        <ellipse cx="28" cy="32" rx="44" ry="40" fill="url(#ta-corner)" />
        <ellipse cx="192" cy="32" rx="44" ry="40" fill="url(#ta-corner)" />
        {/* Filet d'or du nom, petite feuille au centre */}
        <g fill="none" strokeLinecap="round">
          <path d={`${RULE_L} ${RULE_R}`} stroke="#000" strokeWidth="1.6" opacity="0.35" transform="translate(0 0.8)" />
          <path d={`${RULE_L} ${RULE_R}`} stroke="#e8b860" strokeWidth="0.7" />
        </g>
        <path d={TIPS} fill="#e8b860" />
        <g transform="translate(110 276.5) rotate(-8) scale(0.62)">
          <use href="#ta-leaf" x="-11" y="-11" width="22" height="22" color="#d9561c" />
          <path d={MAPLE} fill="none" stroke="#f3c46a" strokeWidth="0.9" />
        </g>
      </symbol>

      {/* Feuille-medaillon (rang ou jour) : ombre, feuille, liseré d'or, nervures */}
      {(["red", "gold"] as const).map((c) => (
        <symbol key={c} id={`ta-badge-${c}`} viewBox="-12 -12 24 24" overflow="visible">
          <path d={MAPLE} fill="#000" opacity="0.4" transform="translate(0.5 0.9)" />
          <path d={MAPLE} fill={`url(#ta-${c})`} stroke="url(#ta-rim)" strokeWidth="0.6" strokeLinejoin="round" />
          <path d={VEINS} fill="none" stroke={c === "red" ? "rgba(255,200,160,0.35)" : "rgba(120,50,0,0.35)"} strokeWidth="0.4" strokeLinecap="round" />
          <path d={MAPLE} fill="none" stroke="#fff4d0" strokeWidth="0.3" opacity="0.5" transform="translate(-0.25 -0.25)" />
        </symbol>
      ))}
      {/* Plaque ovale au coeur de la feuille, immobile, ou le texte se lit */}
      <radialGradient id="ta-plate-fill" cx="0.4" cy="0.3" r="0.8">
        <Stops s={[[0, "#6a2c0c"], [0.6, "#3e1606"], [1, "#260c02"]]} />
      </radialGradient>
      <symbol id="ta-plate" viewBox="-12 -12 24 24" overflow="visible">
        <ellipse cx="0.3" cy="0.5" rx="6.6" ry="5.4" fill="#000" opacity="0.45" />
        <ellipse rx="6.6" ry="5.4" fill="url(#ta-plate-fill)" stroke="url(#ta-rim)" strokeWidth="0.55" />
        <ellipse rx="5.8" ry="4.6" fill="none" stroke="rgba(255,214,140,0.35)" strokeWidth="0.25" />
      </symbol>
    </>
  );
}

export function Automne({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-ta">
      <Win x={0} y={0} w={220} h={307} className="ta-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ta-grade" />
      <i className="ta-amber" />
      <i className="ta-sun" />
      <Layer>
        <use href="#ta-air" />
      </Layer>
      <Layer className="ta-live">
        {BOKEH.map((b, i) => (
          <circle key={`b${i}`} className="ta-bokeh" cx={f1(b.x)} cy={f1(b.y)} r={f1(b.rr)} fill="url(#ta-bokeh)" opacity={f2(b.o)} style={{ "--d": `${f1(b.d)}s` } as CSSProperties} />
        ))}
        {MOTES.map((m, i) => (
          <g key={`m${i}`} transform={`translate(${f1(m.x)} ${f1(m.y)})`}>
            <circle className="ta-mote" r={f2(m.s * 1.8)} fill="url(#ta-mote)" style={{ "--t": `${f1(m.t)}s`, "--d": `${f1(m.d)}s` } as CSSProperties} />
          </g>
        ))}
        {FALL.map((f, i) => (
          <g key={i} transform={`translate(${f1(f.x)} 0)`}>
            <g
              className="ta-fall"
              style={{ "--t": `${f1(f.t)}s`, "--d": `${f1(f.d)}s`, "--dx": `${f1(f.dx)}px`, "--y0": `${f1(f.y0)}px`, "--a0": `${f.a0}deg` } as CSSProperties}
            >
              <use href="#ta-leaf" x="-11" y="-11" width="22" height="22" transform={`scale(${f2(f.s)})`} color={LEAF_COLORS[f.c]} />
            </g>
          </g>
        ))}
        {/* Les deux feuilles-medaillons se balancent doucement */}
        <g transform="translate(29 32) rotate(-12) scale(2.35)">
          <g className="ta-sway">
            <use href="#ta-badge-red" x="-12" y="-12" width="24" height="24" />
          </g>
        </g>
        <use href="#ta-plate" x="-12" y="-12" width="24" height="24" transform="translate(29 32) scale(2.35)" />
        <g transform="translate(191 32) rotate(12) scale(2.35)">
          <g className="ta-sway r">
            <use href="#ta-badge-gold" x="-12" y="-12" width="24" height="24" />
          </g>
        </g>
        <use href="#ta-plate" x="-12" y="-12" width="24" height="24" transform="translate(191 32) scale(2.35)" />
      </Layer>
      <div className="ta-rank" title="Rang de favori AniList" style={{ fontSize: rankTxt(card.rank).length > 5 ? "0.68em" : "0.8em" }}>
        {rankTxt(card.rank)}
      </div>
      <div className="ta-day" title={`Jour ${d} sur 7`}>
        <b>{d}</b>
        <small>jour</small>
      </div>
      <div className="ta-name fr-line" style={{ fontSize: fit(card.name, 1.3, 13, 0.82) }}>
        {card.name}
      </div>
      <div className="ta-anime fr-line">{card.anime || "—"}</div>
      <i className="fr-sheen ta-sheen" style={{ "--fr-mask": "linear-gradient(#000, #000)" } as CSSProperties} />
    </div>
  );
}

