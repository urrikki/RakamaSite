import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "../kit";
import "./station-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Station » (id passeport), version du 2026-12-08.
// Un casque d'astronaute vu de face, dans l'espace : l'image est la visiere
// doree, avec un reflet de la Terre, un balayage d'affichage tete haute et
// ses lectures (oxygene, jour de mission). Les lampes du casque clignotent,
// les etoiles scintillent autour. Dessous, la combinaison : la bande de
// nom brodee et l'ecusson de mission qui porte le rang.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const VISOR = { cx: 110, cy: 122, rx: 80, ry: 84 };
const VISOR_D = `M${VISOR.cx - VISOR.rx} ${VISOR.cy} A${VISOR.rx} ${VISOR.ry} 0 1 0 ${VISOR.cx + VISOR.rx} ${VISOR.cy} A${VISOR.rx} ${VISOR.ry} 0 1 0 ${VISOR.cx - VISOR.rx} ${VISOR.cy} Z`;
const SHELL_D = "M110 10 C176 10 212 58 212 124 C212 178 190 214 160 230 H60 C30 214 8 178 8 124 C8 58 44 10 110 10 Z";
const STARS = (() => {
  const r = rng(77);
  return Array.from({ length: 26 }, () => ({ x: r() * 220, y: r() * 250, s: 0.4 + r() * 0.9, dl: r() * 4 }));
})();

export function StationDefs(): ReactElement {
  return (
    <>
      <radialGradient id="jc-shell" cx="35%" cy="25%" r="85%">
        <Stops s={[[0, "#ffffff"], [0.55, "#dfe4ec"], [1, "#8a94a6"]]} />
      </radialGradient>
      <linearGradient id="jc-suit" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#f2f4f8"], [1, "#c4cad6"]]} />
      </linearGradient>
      <linearGradient id="jc-ring" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#6a7280"], [0.3, "#e8ecf2"], [0.6, "#9aa2b0"], [1, "#5a6270"]]} />
      </linearGradient>
      <linearGradient id="jc-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "rgba(255,210,120,0.45)"], [0.5, "rgba(255,190,90,0.12)"], [1, "rgba(160,100,30,0.4)"]]} />
      </linearGradient>
      <radialGradient id="jc-earth" cx="40%" cy="35%" r="70%">
        <Stops s={[[0, "#8ad0ff"], [0.6, "#2a70c0"], [1, "#0e2a60"]]} />
      </radialGradient>
      <symbol id="jc-helmet" viewBox="0 0 220 307">
        <path d={`${FULL} ${VISOR_D}`} fillRule="evenodd" fill="#05060e" />
        {/* Combinaison */}
        <path d="M0 250 Q20 232 60 228 H160 Q200 232 220 250 V307 H0 Z" fill="url(#jc-suit)" />
        <path d="M30 307 V262 M190 307 V262 M110 246 V307" stroke="#a8b0bc" strokeWidth="0.6" />
        {/* Coque du casque */}
        <path d={`${SHELL_D} ${VISOR_D}`} fillRule="evenodd" fill="url(#jc-shell)" />
        <path d={SHELL_D} fill="none" stroke="#6a7484" strokeWidth="0.8" />
        {/* Bague du cou */}
        <path d="M54 226 H166 Q170 236 166 244 H54 Q50 236 54 226 Z" fill="url(#jc-ring)" stroke="#4a5260" strokeWidth="0.6" />
        {/* Visiere : liseré et dorure */}
        <path d={VISOR_D} fill="url(#jc-gold)" />
        <path d={VISOR_D} fill="none" stroke="#c8a050" strokeWidth="3" />
        <path d={VISOR_D} fill="none" stroke="#4a5260" strokeWidth="0.8" />
        {/* Reflets */}
        <path d="M52 92 C60 64 82 48 106 44" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.4" />
        <path d="M48 112 C49 106 50 102 52 98" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
        <circle cx="162" cy="70" r="12" fill="url(#jc-earth)" opacity="0.55" />
        <path d="M156 64 q4 -2 6 2 q2 4 -2 6 M164 74 q3 0 4 3" fill="none" stroke="#6ad08a" strokeWidth="1.4" opacity="0.6" />
        {/* Supports de lampe */}
        <rect x="10" y="98" width="12" height="20" rx="3" fill="url(#jc-ring)" />
        <rect x="198" y="98" width="12" height="20" rx="3" fill="url(#jc-ring)" />
        {/* Bande de nom */}
        <rect x="24" y="258" width="118" height="20" rx="2" fill="#16224a" />
        <rect x="25.5" y="259.5" width="115" height="17" rx="1.5" fill="none" stroke="#c4cad6" strokeWidth="0.5" strokeDasharray="1.4 1" />
        {/* Ecusson */}
        <circle cx="174" cy="272" r="22" fill="#16224a" stroke="#e0b040" strokeWidth="2" />
        <circle cx="174" cy="272" r="17" fill="none" stroke="#c4cad6" strokeWidth="0.5" strokeDasharray="1.4 1" />
        <path d="M156 280 Q174 256 194 266" fill="none" stroke="#e8483a" strokeWidth="1.6" />
      </symbol>
    </>
  );
}

export function Station({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-jc">
      <Win x={VISOR.cx - VISOR.rx} y={VISOR.cy - VISOR.ry} w={VISOR.rx * 2} h={VISOR.ry * 2} className="jc-visor">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        <div className="jc-scan" />
        <div className="jc-hud">
          <span>O₂ 98 %</span>
          <span>J {d}/7</span>
        </div>
      </Win>
      <Layer>
        <use href="#jc-helmet" />
      </Layer>
      <Layer className="jc-live">
        {STARS.map((s, i) => (
          <circle key={i} className="jc-star" style={{ "--dl": `${s.dl.toFixed(2)}s` } as CSSProperties} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.s.toFixed(2)} fill="#fff" />
        ))}
        <circle className="jc-lamp" cx="16" cy="108" r="3.4" fill="#ff4a3a" />
        <circle className="jc-lamp b" cx="204" cy="108" r="3.4" fill="#4af07a" />
        {/* Crochets de l'affichage */}
        <path d="M70 84 h-8 v8 M150 84 h8 v8 M70 164 h-8 v-8 M150 164 h8 v-8" fill="none" stroke="#7ae8ff" strokeWidth="0.8" opacity="0.8" />
      </Layer>
      <div className="jc-name fr-line" style={{ fontSize: fit(card.name, 0.95, 16, 0.62) }}>
        {card.name}
      </div>
      <div className="jc-anime fr-line">{card.anime || "—"}</div>
      <div className="jc-rank">{rankTxt(card.rank)}</div>
    </div>
  );
}
