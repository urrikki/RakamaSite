import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt } from "../kit";
import "./poselongue-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Pose longue » (id wanted), version du 2026-12-11.
// Remplace le Sablier (archive dans frames/archive/).
// Le perso photographie de nuit en pose longue, pendant qu'on peint avec
// la lumiere autour de lui : l'image est assombrie et refroidie, et trois
// quatre trainees de lumiere (orange, cyan, jaune, magenta) bouclent sur
// les bords, sans jamais traverser ni entourer le visage. Chaque trainee est
// faite de traits superposes (halo large et pale, coeur blanc fin), sans
// filtre. Le nom est ecrit a la lampe, en cursive lumineuse ; le rang et
// les reglages de l'appareil sont en haut a gauche.
// Animation : a l'apparition, les trainees se tracent comme pendant
// l'exposition, puis le nom s'ecrit ; ensuite des points de lumiere
// parcourent les trainees en boucle. Les trainees suivent un peu la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const TRAILS = [
  {
    k: "a",
    d: "M-8 252 C20 242 32 216 20 198 C8 180 32 166 42 182 C52 198 26 208 16 192 C4 172 14 142 12 120 C10 98 32 86 42 98 C52 110 32 124 20 112 C8 98 16 66 6 42 C0 28 -4 16 -10 6",
    c: "#ffb347",
  },
  {
    k: "b",
    d: "M232 212 C192 196 150 212 140 232 C130 254 158 270 178 258 C196 246 182 222 156 226 C120 232 82 248 42 238 C12 230 -2 216 -10 206",
    c: "#58e1ff",
  },
  {
    k: "d",
    d: "M232 74 C210 76 194 62 198 46 C202 30 222 28 224 42 C226 56 206 58 198 46 C188 30 196 12 214 -6",
    c: "#ffe680",
  },
  {
    k: "c",
    d: "M212 312 C202 290 220 276 208 258 C196 240 216 226 206 206 C198 190 216 176 208 158 C202 146 214 134 224 128",
    c: "#ff4fd8",
  },
];

export function PoseLongueDefs(): ReactElement {
  return <></>;
}

export function PoseLongue({ card }: P) {
  return (
    <div className="sk sk-pl">
      <Win x={0} y={0} w={220} h={307} className="pl-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="pl-night" />
      <Layer className="pl-trails">
        {TRAILS.map((t, i) => (
          <g key={t.k} className={`pl-trail pl-t${t.k}`} style={{ "--pl-d": `${0.2 + i * 0.5}s` } as CSSProperties}>
            <path d={t.d} pathLength={1} stroke={t.c} strokeWidth="9" opacity="0.12" />
            <path d={t.d} pathLength={1} stroke={t.c} strokeWidth="4.2" opacity="0.35" />
            <path d={t.d} pathLength={1} stroke={t.c} strokeWidth="2" opacity="0.9" />
            <path d={t.d} pathLength={1} stroke="#fffaf0" strokeWidth="0.8" />
            {/* Point de lumiere qui parcourt la trainee */}
            <path className="pl-head" d={t.d} pathLength={1} stroke="#fff" strokeWidth="3.4" style={{ "--pl-h": `${i * 2.3}s` } as CSSProperties} />
            <path className="pl-head pl-head-glow" d={t.d} pathLength={1} stroke={t.c} strokeWidth="9" style={{ "--pl-h": `${i * 2.3}s` } as CSSProperties} />
          </g>
        ))}
      </Layer>
      <div className="pl-exif">
        <b>{rankTxt(card.rank)}</b>
        <span>30 s · f/8 · ISO 100</span>
      </div>
      <div className="pl-title">
        <div className="pl-name fr-line" style={{ fontSize: fit(card.name, 2.5, 11, 1.4) }}>
          {card.name}
        </div>
        <div className="pl-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
