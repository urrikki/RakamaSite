import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./tokyo-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Néons de Tokyo » (id radio), version du 2026-12-14. Remplace En
// live (3/2 : « trop comme le truc Tinder »), les ecrans d'appli sont bannis.
// La phrase : le perso est dans une ruelle de Tokyo, la nuit, sous la pluie,
// eclaire par les neons.
// Construction B, une ambiance : la nuit des anime urbains. Ses codes : les
// enseignes verticales en katakana qui gresillent sur les cotes ; la lumiere
// rose et bleue des neons qui decoupe le perso par les bords ; la pluie fine
// en biais ; le sol mouille en bas, ou les neons se refletent en longues
// traines ; le nom ecrit en tubes de neon qui s'allument.
// Image : assombrie et refroidie comme une nuit, mais jamais voilee au
// centre ; les lumieres s'ajoutent sur les bords.
// Le nom est l'enseigne principale ; le rang, la petite enseigne du bas ;
// le jour, l'heure.
// Animation : a l'apparition, les neons s'allument en gresillant, puis le nom.
// En boucle, la pluie tombe, les reflets ondulent, une enseigne gresille de
// temps en temps. A la souris, un eclair blanc traverse la pluie et tous les
// neons montent d'un cran.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const SIGNS_L = ["ラーメン", "カラオケ", "居酒屋"];
const SIGNS_R = ["ゲーム", "ホテル", "喫茶店"];

/** Reflets des neons sur le sol mouille : de longues traines verticales */
const GLINTS = (() => {
  const r = rng(616);
  return Array.from({ length: 10 }, (_, i) => ({ x: 4 + i * 10 + (r() - 0.5) * 5, w: 0.25 + r() * 0.5, pink: r() < 0.5, d: r() * 3 }));
})();

export function TokyoDefs(): ReactElement {
  return <></>;
}

export function Tokyo({ card, day, seed }: P) {
  return (
    <div className="sk sk-nt">
      <Win x={0} y={0} w={220} h={307} className="nt-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="nt-night" />
      <i className="nt-rim" />
      <i className="nt-rain" />
      <i className="nt-rain nt-rain2" />
      <i className="nt-flash" />

      <div className="nt-sign nt-left" aria-hidden>
        {SIGNS_L[seed % 3]}
      </div>
      <div className="nt-sign nt-right" aria-hidden>
        {SIGNS_R[(seed + day) % 3]}
      </div>

      <div className="nt-ground" aria-hidden>
        {GLINTS.map((g, i) => (
          <i key={i} className={g.pink ? "is-pink" : ""} style={{ left: `${f2(g.x)}%`, width: `${f2(g.w)}em`, animationDelay: `${f2(g.d)}s` } as CSSProperties} />
        ))}
      </div>

      <div className="nt-bottom">
        <div className="nt-where">
          新宿 · 23:{String(day * 7).padStart(2, "0")} · <span className="fr-line">{card.anime || "—"}</span>
        </div>
        <div className="nt-name" style={{ fontSize: fit(card.name, 2.5, 10, 1.25) }}>
          {card.name}
        </div>
        <div className="nt-rank">{rankTxt(card.rank)}</div>
      </div>
    </div>
  );
}
