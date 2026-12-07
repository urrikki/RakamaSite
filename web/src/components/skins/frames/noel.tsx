import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, Layer, Stops, Win, fit, rankTxt, rng } from "./kit";
import "./noel.css";

// ─────────────────────────────────────────────────────────────
// Fete de Noel, version 3 du 2026-12-07.
// Mise en page a part : une grosse boule de Noel en verre suspendue a un
// ruban, l'image vue a travers le verre (fenetre ronde), qui se balance
// doucement. Fond de velours rouge et neige doree. Le nom est ecrit a la
// main sur une etiquette de cadeau cartonnee, nouee sous la boule.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CX = 110;
const CY = 128;
const R = 88;
const BALL = `M${CX - R} ${CY} A${R} ${R} 0 1 0 ${CX + R} ${CY} A${R} ${R} 0 1 0 ${CX - R} ${CY} Z`;
const TAG = "M40 236 H180 L194 250 V298 H26 V250 Z";

/** Flocons dores hors de la boule et de l'etiquette */
const SNOW = (() => {
  const r = rng(1225);
  const out: { x: number; y: number; s: number }[] = [];
  while (out.length < 26) {
    const x = r() * 220;
    const y = r() * 240;
    if (Math.hypot(x - CX, y - CY) < R + 8) continue;
    if (Math.abs(x - CX) < 12 && y < 44) continue;
    out.push({ x, y, s: 0.5 + r() * 1.2 });
  }
  return out;
})();

export function NoelDefs(): ReactElement {
  return (
    <>
      <radialGradient id="zn-velvet" cx="50%" cy="40%" r="75%">
        <Stops s={[[0, "#a3121f"], [0.6, "#6a0710"], [1, "#2a0206"]]} />
      </radialGradient>
      <linearGradient id="zn-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff1b8"], [0.3, "#e6b54a"], [0.6, "#8a5a12"], [0.85, "#f4d27a"], [1, "#a8741c"]]} />
      </linearGradient>
      <linearGradient id="zn-card" x1="0" y1="0" x2="0" y2="1">
        <Stops s={[[0, "#fbf3e2"], [1, "#eadbbb"]]} />
      </linearGradient>
      <radialGradient id="zn-glass" cx="50%" cy="50%" r="50%">
        <Stops s={[[0, "rgba(255,255,255,0)"], [0.8, "rgba(255,255,255,0)"], [0.97, "rgba(120,0,10,0.45)"], [1, "rgba(60,0,4,0.7)"]]} />
      </radialGradient>
      <symbol id="zn-back" viewBox="0 0 220 307">
        <path d={`${FULL} ${BALL}`} fillRule="evenodd" fill="url(#zn-velvet)" />
        {/* Ombre de la boule sur le velours */}
        <ellipse cx="116" cy="222" rx="70" ry="8" fill="#000" opacity="0.35" />
      </symbol>
      <symbol id="zn-ball" viewBox="0 0 220 307">
        {/* Ruban qui descend du haut de la carte */}
        <path d="M106 0 H114 V34 H106 Z" fill="#c8102e" />
        <path d="M107.5 0 V34 M112.5 0 V34" stroke="url(#zn-gold)" strokeWidth="0.7" />
        {/* Verre : ombre sur le pourtour, reflets sur le bord seulement */}
        <path d={BALL} fill="url(#zn-glass)" />
        <path d={BALL} fill="none" stroke="url(#zn-gold)" strokeWidth="2.2" />
        <path d="M34 98 A82 82 0 0 1 80 50" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <path d="M30 118 A82 82 0 0 1 32 108" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.5" />
        <path d="M186 168 A82 82 0 0 1 160 200" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity="0.35" />
        {/* Attache doree */}
        <path d="M92 44 H128 L126 34 H94 Z" fill="url(#zn-gold)" stroke="#5a3608" strokeWidth="0.6" />
        <path d="M96 34 V44 M101 34 V44 M106 34 V44 M111 34 V44 M116 34 V44 M121 34 V44" stroke="#5a3608" strokeWidth="0.4" opacity="0.7" />
        <path d="M104 34 C104 26 116 26 116 34" fill="none" stroke="url(#zn-gold)" strokeWidth="2" />
        {/* Brin de houx sur l'attache */}
        <path d="M90 40 C80 30 70 34 62 30 C66 36 64 42 70 44 C74 40 82 44 90 40 Z" fill="#1f6b33" stroke="#0c3a1a" strokeWidth="0.5" />
        <path d="M130 40 C140 30 150 34 158 30 C154 36 156 42 150 44 C146 40 138 44 130 40 Z" fill="#1f6b33" stroke="#0c3a1a" strokeWidth="0.5" />
        <circle cx="88" cy="44" r="3" fill="#e01b2c" />
        <circle cx="93" cy="47" r="2.6" fill="#c8102e" />
        <circle cx="132" cy="44" r="3" fill="#e01b2c" />
        {/* Ficelle de l'etiquette */}
        <path d="M110 216 C104 224 116 232 110 244" fill="none" stroke="#e6c27a" strokeWidth="1" />
      </symbol>
      <symbol id="zn-tag" viewBox="0 0 220 307">
        <path d={TAG} fill="#000" opacity="0.35" transform="translate(2 3)" />
        <path d={TAG} fill="url(#zn-card)" stroke="#b8925a" strokeWidth="0.6" />
        <path d="M44 240 H178 L190 252 V294 H30 V252 Z" fill="none" stroke="#c8102e" strokeWidth="0.6" strokeDasharray="3 2" />
        <circle cx="110" cy="246" r="3" fill="#2a0206" stroke="url(#zn-gold)" strokeWidth="1.2" />
      </symbol>
    </>
  );
}

export function Noel({ card, day }: P) {
  const d = Math.max(1, Math.min(7, day || 1));
  return (
    <div className="sk sk-zn">
      <Layer>
        <use href="#zn-back" />
      </Layer>
      <Layer className="zn-snow">
        {SNOW.map((s, i) => (
          <circle key={i} className="zn-flake" style={{ "--i": i } as CSSProperties} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.s.toFixed(2)} fill="#f4d27a" />
        ))}
      </Layer>
      <div className="zn-swing">
        <Win x={CX - R} y={CY - R} w={R * 2} h={R * 2} r={R} className="zn-win">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Layer>
          <use href="#zn-ball" />
        </Layer>
      </div>
      <div className="zn-tagbox">
        <Layer>
          <use href="#zn-tag" />
        </Layer>
        <div className="zn-name fr-line" style={{ fontSize: fit(card.name, 1.5, 15, 0.95) }}>
          {card.name}
        </div>
        <div className="zn-anime fr-line">{card.anime || "—"}</div>
        <div className="zn-foot">
          <span>{rankTxt(card.rank)}</span>
          <span>jour {d} / 7</span>
        </div>
      </div>
    </div>
  );
}
