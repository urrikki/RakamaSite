import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./jetable-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Appareil jetable » (id radio), version du 2026-12-11.
// Remplace l'Horlogerie (archivee dans frames/archive/).
// Le perso pris en photo avec un appareil jetable de vacances : flash de
// face (point chaud au centre, coins qui tombent dans le noir), couleurs
// de pellicule grand public (rouges vifs, ombres un peu vertes), grain,
// voiles de lumiere orange qui fuient par le bord, et le dateur orange en
// bas a droite, qui affiche le rang. Le nom est ecrit au feutre blanc sur
// la photo, l'anime dessous.
// Animation : a l'apparition, le flash part et la photo apparait
// surexposee puis se pose ; le flash repart toutes les 10 s ; les voiles
// de lumiere derivent et suivent un peu la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const dataSvg = (svg: string) => `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

/** Grain de pellicule */
const GRAIN = dataSvg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='2' seed='12' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='140' height='140' filter='url(#n)'/></svg>`,
);

export function JetableDefs(): ReactElement {
  return <></>;
}

export function Jetable({ card }: P) {
  return (
    <div className="sk sk-aj" style={{ "--aj-grain": GRAIN } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="aj-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="aj-tone" />
      <i className="aj-falloff" />
      <i className="aj-leak" />
      <i className="aj-grain" />
      <i className="aj-flash" />
      <div className="aj-title">
        <div className="aj-name fr-line" style={{ fontSize: fit(card.name, 1.7, 12, 1.05) }}>
          {card.name}
        </div>
        <div className="aj-anime fr-line">{card.anime || "—"}</div>
      </div>
      <div className="aj-stamp">{rankTxt(card.rank).replace("#", "'")}</div>
    </div>
  );
}
