import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Stops, Win, fit, rankTxt, rng } from "./kit";
import "./torche.css";

// ─────────────────────────────────────────────────────────────
// Fete « Halloween », version du 2026-12-12.
// Remplace les citrouilles et la pierre tombale (frames/archive/).
// Tout est dans le noir. Une lampe torche eclaire le perso, et elle seule :
// son faisceau erre un peu, puis suit la souris. Autour, dans l'ombre, des
// yeux et des citrouilles creusees regardent ; ils s'eteignent des que la
// lumiere approche. Toutes les 10 s la pile lache : gresillement, noir
// complet, et il y avait bien plus d'yeux que prevu. Nom et rang brillent
// comme des entailles dans une citrouille.
// Technique : la position du faisceau est une paire de proprietes CSS
// enregistrees (--hw-x, --hw-y), donc animables ; l'obscurite, la lueur et
// le masque des yeux lisent la meme position.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Yeux toujours la, dans les coins sombres : x, y (%), taille (em), forme */
const WATCH: [number, number, number, number][] = [
  [11, 7.5, 4.4, 3],
  [87, 9, 3.2, 0],
  [94, 31, 2.2, 2],
  [5.5, 37, 2.3, 1],
  [8, 66, 3, 2],
  [91, 60, 4.2, 3],
  [63, 3.6, 2, 1],
];
/** Ceux qu'on ne voit que dans le noir complet */
const HIDDEN = (() => {
  const r = rng(1031);
  const out: [number, number, number, number][] = [];
  while (out.length < 17) {
    const x = 8 + r() * 84;
    const y = 5 + r() * 72;
    if ([...WATCH, ...out].some(([a, b]) => Math.abs(a - x) < 17 && Math.abs(b - y) < 8)) continue;
    out.push([x, y, 1.9 + r() * 2.3, Math.floor(r() * 3)]);
  }
  return out;
})();

export function TorcheDefs(): ReactElement {
  return (
    <>
      <radialGradient id="hw-fire" cx="0.5" cy="0.62" r="0.7">
        <Stops s={[[0, "#fff3b0"], [0.35, "#ffc234"], [0.75, "#ff7a0c"], [1, "#d43a00"]]} />
      </radialGradient>
      <radialGradient id="hw-halo">
        <Stops s={[[0, "#ff8a1e"], [1, "#ff5a00"]]} />
      </radialGradient>
      {/* 0 : chat, 1 : hibou, 2 : rouges et mauvais, 3 : citrouille */}
      <symbol id="hw-e0" viewBox="0 0 40 20" overflow="visible">
        <g fill="#e9ff5a">
          <path d="M2 10 Q9 2 17 11 Q9 17 2 10 Z M38 10 Q31 2 23 11 Q31 17 38 10 Z" />
        </g>
        <path d="M10 4.5 q2 5 0 10 q-2 -5 0 -10 Z M30 4.5 q2 5 0 10 q-2 -5 0 -10 Z" fill="#101400" />
      </symbol>
      <symbol id="hw-e1" viewBox="0 0 40 20" overflow="visible">
        <g fill="#ffb02e">
          <circle cx="10.5" cy="10" r="7.6" />
          <circle cx="29.5" cy="10" r="7.6" />
        </g>
        <circle cx="10.5" cy="10" r="3.4" fill="#180800" />
        <circle cx="29.5" cy="10" r="3.4" fill="#180800" />
        <path d="M8 7.6 a3 3 0 0 1 2 -1.6 M27 7.6 a3 3 0 0 1 2 -1.6" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </symbol>
      <symbol id="hw-e2" viewBox="0 0 40 20" overflow="visible">
        <path d="M2 4 L18 11 Q13 18 6 14 Q3 11 2 4 Z M38 4 L22 11 Q27 18 34 14 Q37 11 38 4 Z" fill="#ff2f1f" />
        <circle cx="10.6" cy="11" r="1.7" fill="#fff0c0" />
        <circle cx="29.4" cy="11" r="1.7" fill="#fff0c0" />
      </symbol>
      <symbol id="hw-e3" viewBox="0 0 40 34" overflow="visible">
        <g fill="url(#hw-fire)">
          <path d="M3 12 L11 1 L17 12 Q10 8.6 3 12 Z M37 12 L29 1 L23 12 Q30 8.6 37 12 Z" />
          <path d="M20 11.5 L23 17 H17 Z" />
          <path d="M1 17 Q6 21 10 21.4 L11.6 25 L15 22.4 H25 L28.4 25 L30 21.4 Q34 21 39 17 Q35 32 24 33 L22 28.6 L18 28.6 L16 33 Q5 32 1 17 Z" />
        </g>
      </symbol>
    </>
  );
}

function Eyes({ list, cls }: { list: [number, number, number, number][]; cls: string }) {
  return (
    <>
      {list.map(([x, y, s, k], i) => (
        <svg key={i} className={`hw-eye k${k} ${cls}`} viewBox={k === 3 ? "0 0 40 34" : "0 0 40 20"} aria-hidden style={{ left: `${x}%`, top: `${y}%`, width: `${s}em`, rotate: `${((i * 37) % 21) - 10}deg`, animationDelay: cls === "is-hidden" ? undefined : `${-i * 1.3}s` }}>
          <use href={`#hw-e${k}`} />
        </svg>
      ))}
    </>
  );
}

export function Torche({ card }: P) {
  return (
    <div className="sk sk-hw">
      <Win x={0} y={0} w={220} h={307} className="hw-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="hw-dark" />
      <i className="hw-beam" />
      <i className="hw-out" />
      <div className="hw-eyes" aria-hidden>
        <Eyes list={WATCH} cls="is-watch" />
      </div>
      <div className="hw-more" aria-hidden>
        <Eyes list={HIDDEN} cls="is-hidden" />
      </div>
      <div className="hw-text">
        <div className="hw-name fr-line" style={{ fontSize: fit(card.name, 2.7, 13, 1.4) }}>
          {card.name}
        </div>
        <div className="hw-line">
          <span className="hw-anime fr-line">{card.anime || "—"}</span>
          <span className="hw-rank">{rankTxt(card.rank)}</span>
        </div>
      </div>
    </div>
  );
}
