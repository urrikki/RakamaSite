import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./postale-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Carte postale » (id carte-a-jouer), version du 2026-12-13.
// Remplace la Plage, le Casino Belle Epoque et le reste (jamais plus de 2).
// La phrase : le perso est la photo d'une vieille carte postale de vacances,
// sur laquelle on a ecrit un mot au stylo bleu avant de la poster.
// Construction A, une vraie carte postale photo. Ses codes : le bord blanc
// dentele, la photo un peu passee par le soleil, la legende imprimee a
// l'ancienne en haut (« 68. — LIEU. — La plage »), le nom de l'editeur en
// tout petit, et le mot ecrit a la main par-dessus la photo, signe.
// Le nom est la signature, a la main ; le rang est le numero de la carte dans
// la legende ; l'anime est le lieu ; le jour est dans le mot.
// Animation : le mot s'ecrit, la signature en dernier ; le reflet du papier
// glace suit la souris.
// Squelette : bord fin sur les cotes et en haut ; en bas, la marge blanche ou
// l'on ecrivait sa correspondance (et ou le mot se lit) ; legende en haut.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Le bord dentele : un festonnage fin tout autour, cote interieur */
const DECKLE = (() => {
  const r = rng(17);
  const pts: string[] = [];
  const edge = (x0: number, y0: number, x1: number, y1: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const j = (i % 2 ? 1.1 : 0) + r() * 0.5;
      const [x, y] = [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
      const nx = y1 === y0 ? 0 : x0 < 110 ? j : -j;
      const ny = x1 === x0 ? 0 : y0 < 120 ? j : -j;
      pts.push(`${f2(x + nx)} ${f2(y + ny)}`);
    }
  };
  const [a, b, c, d] = [6, 6, 214, 236];
  edge(a, b, c, b, 70);
  edge(c, b, c, d, 76);
  edge(c, d, a, d, 70);
  edge(a, d, a, b, 76);
  return `M-2 -2 H222 V309 H-2 Z M${pts.join(" L")} Z`;
})();

export function PostaleDefs(): ReactElement {
  return <></>;
}

export function Postale({ card, day }: P) {
  const no = rankTxt(card.rank).replace("#", "");
  const place = card.anime || "Rakama";
  return (
    <div className="sk sk-cpo">
      <Win x={0} y={0} w={220} h={307} className="cpo-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* La photo passee par le soleil, le reflet du papier glace */}
      <i className="cpo-fade" />
      <i className="cpo-gloss" />

      {/* Le bord blanc dentele */}
      <Layer className="cpo-border">
        <path d={DECKLE} fillRule="evenodd" />
      </Layer>
      {/* Au stylo, sur la photo : une fleche vers lui, « moi ! » */}
      <Layer className="cpo-ink">
        <path d="M188 34 C196 42 198 52 194 62" className="cpo-arrow" />
        <path d="M189.6 56 L194 62.6 L198.6 56.6" className="cpo-arrow" />
        <text x="170" y="30" className="cpo-moi">
          moi !
        </text>
        {/* Un soleil griffonne */}
        <circle cx="28" cy="30" r="5.4" className="cpo-arrow" />
        <path d={Array.from({ length: 9 }, (_, i) => {
          const a = (i / 9) * Math.PI * 2;
          return `M${f2(28 + Math.cos(a) * 8)} ${f2(30 + Math.sin(a) * 8)} L${f2(28 + Math.cos(a) * 12)} ${f2(30 + Math.sin(a) * 12)}`;
        }).join(" ")} className="cpo-arrow cpo-thin" />
        {/* Des vagues griffonnees, sous le mot */}
        <path d="M18 297 q4 -3 8 0 t8 0 t8 0 t8 0 t8 0" className="cpo-arrow cpo-thin" />
        <path d="M190 282 c-3 -4 -9 -2 -7 3 c1 3 7 6 7 6 c0 0 6 -3 7 -6 c2 -5 -4 -7 -7 -3 Z" className="cpo-heart" />
      </Layer>

      <div className="cpo-editor">Éd. Rakama · Phototypie</div>

      {/* Le mot, ecrit au stylo bleu */}
      {/* La legende imprimee dans la marge, puis le mot au stylo bleu */}
      <div className="cpo-caption fr-line">
        {no}. — {place}. — <i>La plage</i>
      </div>
      <div className="cpo-note">
        <div className="cpo-msg">
          Il fait beau, la mer est bonne.
          <br />
          Bisous du jour {day} !
        </div>
        <div className="cpo-sign" style={{ fontSize: fit(card.name, 2.2, 10, 1.3) }}>
          {card.name}
        </div>
      </div>
    </div>
  );
}
