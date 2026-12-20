import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./lapinchoco.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Pâques » (id paques, fete imposee), scenario d'Urrikki du
// 2026-12-20. Remplace l'Oeuf de joaillier, juge pas beau et dont la forme
// coupait le visage. La carte garde sa forme : un rectangle arrondi.
// On est dans une prairie et on suit un lapin qui saute. Il bondit plus haut
// que l'ecran, la camera se baisse vers le sol : la carte est la, dans
// l'herbe, emballee dans son papier dore. Le papier se dechire et le perso
// est en chocolat. A la fin la camera se releve et le lapin retombe devant.
// Les matieres (alu, herbe, lapin, collines) ne sont pas dessinees en SVG :
// ce sont de vrais rendus 3D, dans src/assets/cartes (choco-*.webp).
// Le chocolat est un filtre sur l'image du joueur : trois chocolats selon la
// clarte (noir, au lait, blanc) et un relief moule eclaire d'en haut a gauche.
// Boucle de 17 s = 25 bonds de 0,68 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const ROWS = 13;

/** k : finesse du relief, plus petite sur les petites cartes */
const Choco = ({ id, k }: { id: string; k: number }) => (
    <filter id={id} colorInterpolationFilters="sRGB" x="0" y="0" width="1" height="1">
      <feColorMatrix in="SourceGraphic" type="matrix" values=".34 .5 .16 0 0  .34 .5 .16 0 0  .34 .5 .16 0 0  0 0 0 1 0" result="gris" />
      <feGaussianBlur in="gris" stdDeviation={0.6 * k} result="doux" />
      <feComponentTransfer in="doux" result="ton">
        <feFuncR type="table" tableValues=".13 .26 .39 .53 .68 .84 .93" />
        <feFuncG type="table" tableValues=".05 .11 .185 .29 .45 .66 .80" />
        <feFuncB type="table" tableValues=".022 .05 .09 .155 .275 .47 .63" />
      </feComponentTransfer>
      <feGaussianBlur in="gris" stdDeviation={1.8 * k} result="masse" />
      <feColorMatrix in="masse" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .5 .5 0 0 0" result="relief" />
      <feDiffuseLighting in="relief" surfaceScale={7.5 * k} diffuseConstant="1.26" lightingColor="#fff" result="jour">
        <feDistantLight azimuth="235" elevation="53" />
      </feDiffuseLighting>
      <feSpecularLighting in="relief" surfaceScale={7.5 * k} specularConstant="0.7" specularExponent="24" lightingColor="#ffe9d0" result="eclat">
        <feDistantLight azimuth="235" elevation="50" />
      </feSpecularLighting>
      <feComposite in="ton" in2="jour" operator="arithmetic" k1="1" k2="0.05" k3="0" k4="0" result="moule" />
      <feComposite in="eclat" in2="moule" operator="arithmetic" k1="0" k2="0.5" k3="1" k4="0" />
    </filter>
);

export function LapinChocoDefs() {
  return (
    <>
      <Choco id="gx-choco" k={1} />
      <Choco id="gx-choco-s" k={0.55} />
    </>
  );
}

export function LapinChoco({ card, day }: P) {
  return (
    <div className="sk sk-gx">
      <div className="gx-pre">
        <i className="gx-loin" />
        <div className="gx-champ">
        {Array.from({ length: ROWS }, (_, i) => (
          <i key={i} className="gx-rang" style={{ "--k": i / ROWS, "--x": `${(i * 23) % 56}em` } as CSSProperties} />
        ))}
        <div className="gx-bond">
          <i className="gx-ombre" />
          <div className="gx-saut">
            <i className="gx-lapin" />
          </div>
        </div>
        </div>
      </div>
      <div className="gx-sol">
        <Win x={0} y={0} w={220} h={307} r={11} className="gx-choc">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="gx-lueur" />
        <div className="gx-plaque">
          <b className="fr-line" style={{ fontSize: fit(card.name, 1.9, 13, 0.98) }}>
            {card.name}
          </b>
          <span className="fr-line">{card.anime || "—"}</span>
          <small>
            Rang {rankTxt(card.rank)} &nbsp;·&nbsp; Jour {day} sur 7
          </small>
        </div>
        <i className="gx-alu" />
        <i className="gx-brille" />
        <i className="gx-herbe" />
        <i className="gx-bout gx-g" />
        <i className="gx-bout gx-d" />
        <i className="gx-bout gx-b" />
      </div>
    </div>
  );
}
