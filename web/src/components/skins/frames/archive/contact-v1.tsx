import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt } from "../kit";
import { f2 } from "../trace";
import "./contact-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Planche contact » (id bureau), version du 2026-12-13. Remplace les
// Iles celestes, le Glitch et le Robot en fer-blanc (jamais plus de 2).
// La phrase : le perso est LA photo que le photographe a choisie sur sa planche
// contact, entouree au crayon gras rouge.
// Construction A, un vrai tirage contact. Ses codes : la bande de film en haut
// et en bas (perforations, inscriptions du bord en orange, numero d'image),
// la boucle de crayon gras qui entoure l'image choisie, les petites equerres de
// recadrage, le mot du photographe ecrit au crayon, la loupe.
// Le nom est le mot du photographe ; le rang est le numero de l'image sur le
// bord du film ; le jour est le numero du rouleau.
// Animation : le crayon gras entoure la photo, les equerres se posent, puis le
// mot s'ecrit. A la souris, la loupe du photographe grossit l'image sous la
// main.
// Squelette : bandes de film en haut et en bas seulement, les cotes libres.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const BAND = 22;
const HOLES = Array.from({ length: 20 }, (_, i) => 3 + i * 11.2);

/** La boucle au crayon gras : un ovale qui ne se referme pas tout a fait */
const LOOP = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 90; i++) {
    const u = i / 90;
    const a = -1.95 + u * (Math.PI * 2 + 0.4);
    const w = 1 + u * 0.05 + 0.012 * Math.sin(u * 9);
    pts.push(`${f2(110 + Math.cos(a) * 115 * w)} ${f2(154 + Math.sin(a) * 147 * w)}`);
  }
  return `M${pts.join(" L")}`;
})();
/** Equerres de recadrage, au crayon */
const CROPS = "M18 50 V36 H32 M202 50 V36 H188 M18 252 V266 H32 M202 252 V266 H188";

export function ContactDefs(): ReactElement {
  return <></>;
}

export function Contact({ card, day }: P) {
  const rank = rankTxt(card.rank).replace("#", "");
  return (
    <div className="sk sk-ct">
      <Win x={0} y={0} w={220} h={307} className="ct-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      {/* La bande de film */}
      <Layer className="ct-film">
        <rect width="220" height={BAND} className="ct-base" />
        <rect y={307 - BAND} width="220" height={BAND} className="ct-base" />
        {HOLES.map((x) => (
          <g key={x}>
            <rect x={f2(x)} y="3" width="6.2" height="4.4" rx="1" className="ct-hole" />
            <rect x={f2(x)} y={307 - 7.4} width="6.2" height="4.4" rx="1" className="ct-hole" />
          </g>
        ))}
        <text x="8" y="17.4" className="ct-edge">
          RAKAMA 400
        </text>
        <text x="212" y="17.4" textAnchor="end" className="ct-edge">
          ROULEAU {day}
        </text>
        <text x="110" y="17.4" textAnchor="middle" className="ct-edge ct-dim">
          {Number(rank.replace("+", "")) % 36 || 36}
        </text>
        <text x="10" y="296.6" className="ct-edge ct-big">
          {rank}A
        </text>
        <text x="212" y="296.6" textAnchor="end" className="ct-edge ct-dim">
          RAKAMA 400
        </text>
      </Layer>

      {/* Le crayon gras du photographe */}
      <Layer className="ct-pencil">
        <path d={LOOP} pathLength={1} className="ct-loop" />
        <path d={CROPS} className="ct-crop" />
      </Layer>
      <div className="ct-note">
        <div className="ct-name" style={{ fontSize: fit(card.name, 1.9, 11, 1.1) }}>
          {card.name}
        </div>
        <div className="ct-anime fr-line">{card.anime || "—"} · celle-là !</div>
      </div>

      {/* La loupe : elle grossit ce qui est sous la main */}
      <div className="ct-lens" aria-hidden>
        <div className="ct-zoom">
          <Win x={0} y={0} w={220} h={307}>
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
        </div>
      </div>
      <i className="ct-ring" />
    </div>
  );
}
