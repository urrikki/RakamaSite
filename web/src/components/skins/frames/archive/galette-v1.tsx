import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, rankTxt } from "../kit";
import { f2 } from "../trace";
import "./galette-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de l'Epiphanie, version du 2026-12-13 : la galette des rois.
// La phrase : le perso a eu la feve, et la couronne en carton dore se pose
// sur sa tete, en haut de la carte.
// Construction A, un objet reel : la couronne de la galette. Ses codes : dents
// pointues terminees par une boule, carton dore gaufre en losanges, gros
// cabochon rouge sur la dent du milieu, petits losanges rouges imprimes,
// bandeau imprime en rouge.
// Le nom est imprime sur le bandeau de la couronne ; le rang est dans le
// cabochon ; l'anime est imprime dessous.
// Animation : la couronne tombe du haut et rebondit, un reflet passe sur le
// carton dore, des eclats brillent. A la souris, la couronne penche avec la
// carte et le reflet suit la main.
// En bas, la galette entamee : la part coupee montre la feve dans la
// frangipane. Deux objets du meme theme, pas plus.
// Squelette : la couronne en haut, la galette en bas, l'image libre entre les
// deux et sur les cotes, sans cadre.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** La couronne fait le tour d'une tete : vue de face, son milieu descend */
const BAND_TOP = 32;
const BAND_BOT = 64;
const SAG = 8;
const off = (x: number) => SAG * (1 - ((x - 110) / 116) ** 2);
/** Courbe d'un bord a l'autre a la hauteur y (milieu abaisse de SAG) */
const arc = (y: number, back = false) => (back ? `L226 ${y} Q110 ${y + SAG * 2} -6 ${y}` : `M-6 ${y} Q110 ${y + SAG * 2} 226 ${y}`);
const TIPS = [-3, -2, -1, 0, 1, 2, 3].map((k) => 110 + k * 31.4);
const CROWN = (() => {
  let d = `M-6 ${BAND_BOT} L-6 ${BAND_TOP} L${f2(TIPS[0] - 15.7)} ${f2(BAND_TOP + off(TIPS[0] - 15.7))}`;
  for (const x of TIPS) d += ` L${f2(x)} ${f2(7 + off(x))} L${f2(x + 15.7)} ${f2(BAND_TOP + off(x + 15.7))}`;
  return `${d} L226 ${BAND_TOP} ${arc(BAND_BOT, true)} Z`;
})();
/** Petits losanges rouges imprimes sur les dents */
const DIAMONDS = TIPS.filter((x) => x !== 110)
  .map((x) => {
    const y = 23.5 + off(x);
    return `M${f2(x)} ${f2(y - 5.5)} L${f2(x + 3.2)} ${f2(y)} L${f2(x)} ${f2(y + 5.5)} L${f2(x - 3.2)} ${f2(y)} Z`;
  })
  .join(" ");
/** Eclats sur le carton : position, retard */
const GLINTS: [number, number, number][] = [
  [47, 19, 0],
  [172, 25, 1.3],
  [16, 42, 2.1],
  [204, 58, 0.7],
  [79, 69, 2.8],
  [141, 17, 1.8],
];
/** La galette, au premier plan : dessus dore et raye, une part coupee devant */
const GX = 110;
const GY = 272;
const GRX = 140;
const GRY = 26;
const DEPTH = 13;
const rim = (deg: number, dy = 0): [number, number] => [GX + GRX * Math.cos((deg * Math.PI) / 180), GY + dy + GRY * Math.sin((deg * Math.PI) / 180)];
const P = (p: [number, number]) => `${f2(p[0])} ${f2(p[1])}`;
const CUT_A = 66;
const CUT_B = 114;
const TOP = `M${P(rim(CUT_B))} A${GRX} ${GRY} 0 1 1 ${P(rim(CUT_A))} L${GX} ${GY} Z`;
/** Le flanc feuillete, visible sous le bord avant (hors de la part coupee) */
const SIDE = [
  `M${P(rim(180))} A${GRX} ${GRY} 0 0 0 ${P(rim(CUT_B))} L${P(rim(CUT_B, DEPTH))} A${GRX} ${GRY} 0 0 1 ${P(rim(180, DEPTH))} Z`,
  `M${P(rim(CUT_A))} A${GRX} ${GRY} 0 0 0 ${P(rim(0))} L${P(rim(0, DEPTH))} A${GRX} ${GRY} 0 0 1 ${P(rim(CUT_A, DEPTH))} Z`,
].join(" ");
/** Les deux faces de la coupe : croute, frangipane, croute */
const FACE_L = `M${GX} ${GY} L${P(rim(CUT_B))} L${P(rim(CUT_B, DEPTH))} L${GX} ${GY + DEPTH} Z`;
const FACE_R = `M${GX} ${GY} L${P(rim(CUT_A))} L${P(rim(CUT_A, DEPTH))} L${GX} ${GY + DEPTH} Z`;
/** Rayures de dorure : arcs en rosace, du centre au bord */
const SCORE = Array.from({ length: 22 }, (_, k) => {
  const pts = Array.from({ length: 7 }, (_, i) => {
    const s = 0.1 + (i / 6) * 0.86;
    const a = ((k * 360) / 22 + s * 48) * (Math.PI / 180);
    return `${f2(GX + GRX * s * Math.cos(a))} ${f2(GY + GRY * s * Math.sin(a))}`;
  });
  return `M${pts[0]} L${pts.slice(1).join(" L")}`;
}).join(" ");
/** Le chiquetage du bord : petites encoches sur le pourtour */
const NOTCH = Array.from({ length: 64 }, (_, k) => {
  const d = k * 5.625;
  if (d > CUT_A - 2 && d < CUT_B + 2) return "";
  const a = rim(d);
  const b = rim(d, 2.2);
  return `M${P(a)} L${P(b)}`;
}).join(" ");
/** Strates du feuilletage sur les flancs */
const LAYERS = [3.5, 6.5, 9.5, 12].map((dy) => `M${P(rim(180, dy))} A${GRX} ${GRY} 0 0 0 ${P(rim(CUT_B, dy))} M${P(rim(CUT_A, dy))} A${GRX} ${GRY} 0 0 0 ${P(rim(0, dy))}`).join(" ");

const SPARK = "M0 -5 C0.6 -1.2 1.2 -0.6 5 0 C1.2 0.6 0.6 1.2 0 5 C-0.6 1.2 -1.2 0.6 -5 0 C-1.2 -0.6 -0.6 -1.2 0 -5Z";

export function GaletteDefs(): ReactElement {
  return (
    <>
      <linearGradient id="fv-gold" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="66">
        <Stops s={[[0, "#fff6c2"], [0.22, "#f1c556"], [0.45, "#a9741c"], [0.6, "#e6b347"], [0.8, "#fff0a6"], [1, "#9c6716"]]} />
      </linearGradient>
      <radialGradient id="fv-ball" cx="0.35" cy="0.3" r="0.8">
        <Stops s={[[0, "#fffbe0"], [0.4, "#f0c255"], [1, "#7d520f"]]} />
      </radialGradient>
      <radialGradient id="fv-ruby" cx="0.38" cy="0.3" r="0.85">
        <Stops s={[[0, "#ff9b8a"], [0.3, "#d8232a"], [0.75, "#8a0d17"], [1, "#4d050c"]]} />
      </radialGradient>
      <linearGradient id="fv-shine" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "rgba(255,255,255,0)"], [0.5, "rgba(255,255,240,0.85)"], [1, "rgba(255,255,255,0)"]]} />
      </linearGradient>
      {/* Gaufrage du carton : losanges en relief */}
      <pattern id="fv-emboss" width="7" height="7" patternUnits="userSpaceOnUse">
        <path d="M0 3.5 L3.5 0 L7 3.5 L3.5 7 Z" fill="none" stroke="rgba(255,250,220,0.45)" strokeWidth="0.45" />
        <path d="M0.5 4 L3.5 1 L6.5 4" fill="none" stroke="rgba(90,55,5,0.35)" strokeWidth="0.4" transform="translate(0 0.7)" />
      </pattern>
      <path id="fv-name-path" d={arc(49.5)} />
      <path id="fv-anime-path" d={arc(BAND_BOT - 7.6)} />
      <radialGradient id="fv-glaze" gradientUnits="userSpaceOnUse" cx="98" cy="266" r="150">
        <Stops s={[[0, "#ffd77e"], [0.3, "#eaa543"], [0.62, "#c2741f"], [0.86, "#8f4810"], [1, "#5e2a07"]]} />
      </radialGradient>
      <linearGradient id="fv-flank" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#d2913b"], [1, "#7c4211"]]} />
      </linearGradient>
      <linearGradient id="fv-crumb" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#c9832b"], [0.18, "#e9b65a"], [0.3, "#f6e2a4"], [0.72, "#f1d58c"], [0.84, "#dba04a"], [1, "#a8661c"]]} />
      </linearGradient>
      <symbol id="fv-galette" viewBox="0 0 220 307">
        <ellipse cx={GX} cy={GY + DEPTH + 4} rx={GRX + 4} ry={GRY + 3} fill="rgba(25,10,0,0.5)" />
        {/* Le plat, qu'on voit dans la part coupee */}
        <ellipse cx={GX} cy={GY + DEPTH} rx={GRX + 2} ry={GRY + 1} fill="#efe4cf" />
        <ellipse cx={GX} cy={GY + DEPTH + 2} rx={GRX - 30} ry={GRY - 6} fill="none" stroke="#c9b48d" strokeWidth="0.6" />
        <path d={SIDE} fill="url(#fv-flank)" />
        <path d={LAYERS} fill="none" stroke="#f4cf86" strokeWidth="0.55" opacity="0.8" />
        <path d={FACE_L} fill="url(#fv-crumb)" />
        <path d={FACE_R} fill="url(#fv-crumb)" />
        <path d={`M${GX} ${GY} V${GY + DEPTH}`} stroke="rgba(90,45,5,0.35)" strokeWidth="0.6" />
        <path d={TOP} fill="url(#fv-glaze)" />
        <path d={SCORE} fill="none" stroke="#5e2a07" strokeWidth="1.1" strokeLinecap="round" opacity="0.55" />
        <path d={SCORE} fill="none" stroke="#fff0c0" strokeWidth="0.45" strokeLinecap="round" opacity="0.55" transform="translate(-0.7 -0.6)" />
        <path d={NOTCH} stroke="#6e360b" strokeWidth="0.7" />
        <path d={TOP} fill="none" stroke="#6e360b" strokeWidth="0.6" />
        <ellipse cx="86" cy="262" rx="46" ry="7" fill="#fff6d6" opacity="0.2" />
        <ellipse cx="80" cy="260" rx="22" ry="3" fill="#fffbe8" opacity="0.28" />
        {/* La feve, prise dans la frangipane */}
        <g transform="translate(121 289) scale(1.35)">
          <path d="M-4.2 3 L-4.8 -2.2 L-2.2 0 L0 -3.6 L2.2 0 L4.8 -2.2 L4.2 3 Z" fill="#fbfaf6" stroke="#2f4f9a" strokeWidth="0.55" strokeLinejoin="round" />
          <path d="M-3.6 1.6 H3.6" stroke="#2f4f9a" strokeWidth="0.5" />
          <circle cx="-1.6" cy="-0.4" r="0.7" fill="#fff" />
        </g>
      </symbol>
      <clipPath id="fv-clip">
        <path d={CROWN} />
      </clipPath>
      <symbol id="fv-spark" viewBox="-5 -5 10 10">
        <path d={SPARK} />
      </symbol>
    </>
  );
}

export function Galette({ card }: P) {
  const size = Math.min(13.5, 206 / (card.name.length * 0.74));
  const rank = rankTxt(card.rank);
  const rx = Math.max(11, rank.length * 3.1 + 4);
  const anime = card.anime || "—";
  const short = anime.length > 36 ? anime.slice(0, 34).trimEnd() + "…" : anime;
  return (
    <div className="sk sk-fv">
      <Win x={0} y={0} w={220} h={307} className="fv-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* La lumiere doree de la couronne sur le perso */}
      <i className="fv-warm" />

      {/* La galette entamee, au premier plan, et l'eclat de la feve */}
      <Layer className="fv-cake">
        <use href="#fv-galette" />
        <use href="#fv-spark" x="122" y="278" width="10" height="10" className="fv-glint fv-feve" />
      </Layer>

      <Layer className="fv-crown">
        <g className="fv-fall">
          <g className="fv-tilt">
            <path d={CROWN} className="fv-shadow" />
            <path d={CROWN} fill="url(#fv-gold)" />
            <path d={CROWN} fill="url(#fv-emboss)" />
            <path d={CROWN} fill="none" stroke="#7a4d0c" strokeWidth="0.8" strokeLinejoin="round" />
            {/* Filets imprimes du bandeau */}
            <path d={`${arc(BAND_TOP + 3)} ${arc(BAND_BOT - 3)}`} fill="none" stroke="#8e1b12" strokeWidth="0.7" />
            <path d={DIAMONDS} fill="#b3161c" stroke="#5a0a0a" strokeWidth="0.3" />
            {TIPS.map((x) => (
              <circle key={x} cx={f2(x)} cy={f2(6 + off(x))} r="3.1" fill="url(#fv-ball)" stroke="#7a4d0c" strokeWidth="0.4" />
            ))}
            {/* Cabochon du milieu */}
            <ellipse cx="110" cy={25 + SAG} rx={f2(rx + 1.4)} ry="9.4" fill="url(#fv-ball)" stroke="#7a4d0c" strokeWidth="0.4" />
            <ellipse cx="110" cy={25 + SAG} rx={f2(rx)} ry="8" fill="url(#fv-ruby)" />
            <ellipse cx={f2(110 - rx * 0.4)} cy={21.6 + SAG} rx={f2(rx * 0.32)} ry="1.6" fill="#fff" opacity="0.55" />
            <text x="110" y={28.4 + SAG} className="fv-rank">
              {rank}
            </text>
            {/* Bandeau imprime */}
            <text fontSize={f2(size)} className="fv-name">
              <textPath href="#fv-name-path" startOffset="50%">
                {card.name}
              </textPath>
            </text>
            <text className="fv-anime">
              <textPath href="#fv-anime-path" startOffset="50%">
                {short}
              </textPath>
            </text>
            {/* Reflet qui passe sur le carton */}
            <g clipPath="url(#fv-clip)">
              <rect className="fv-shine" x="-22" y="0" width="44" height="70" fill="url(#fv-shine)" />
            </g>
            {GLINTS.map(([x, y, w], i) => (
              <use key={i} href="#fv-spark" x={x - 4} y={y - 4} width="8" height="8" className="fv-glint" style={{ animationDelay: `${w}s` } as CSSProperties} />
            ))}
          </g>
        </g>
      </Layer>
    </div>
  );
}
