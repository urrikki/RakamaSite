import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Layer, Win, fit, rankTxt, rng } from "./kit";
import "./magazine.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Une de magazine » (id journal), version du 2026-12-11.
// Remplace l'Enluminure (archivee dans frames/archive/).
// Le perso fait la couverture d'un magazine d'anime japonais : l'image en
// pleine page, couche brillante ; en haut le titre du magazine (RAKAMA,
// couleur tiree de la graine, pour que les numeros different), la ligne
// du numero (le rang) ; sur le cote, un titre vertical en japonais ; une
// pastille « edition collector » ; en bas, l'anime en dossier special et
// le nom du perso en gros titre ; code-barres et prix dans le coin.
// Animation : les titres entrent l'un apres l'autre ; la pastille tourne
// doucement ; le vernis de la couverture suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const INKS = [
  { mast: "#e8202a", tag: "#ffe14a", tagInk: "#1a1012" },
  { mast: "#14b4e6", tag: "#ff3f8a", tagInk: "#ffffff" },
  { mast: "#ffd21e", tag: "#e8202a", tagInk: "#ffffff" },
  { mast: "#ff4fa0", tag: "#22c8a0", tagInk: "#0c1a16" },
];

/** Code-barres tire de la graine */
function barcode(seed: number): string {
  const r = rng(seed * 7 + 11);
  let x = 0;
  let d = "";
  while (x < 26) {
    const w = 0.35 + Math.floor(r() * 3) * 0.35;
    d += `M${x.toFixed(2)} 0 h${w.toFixed(2)} v11 h${(-w).toFixed(2)} Z `;
    x += w + 0.35 + Math.floor(r() * 2) * 0.35;
  }
  return d;
}

export function MagazineDefs(): ReactElement {
  return <></>;
}

export function Magazine({ card, seed }: P) {
  const s = Math.abs(seed || 1);
  const ink = INKS[s % INKS.length];
  const no = rankTxt(card.rank).replace("#", "No.");
  return (
    <div className="sk sk-mz" style={{ "--mz-mast": ink.mast, "--mz-tag": ink.tag, "--mz-tag-ink": ink.tagInk } as CSSProperties}>
      <Win x={0} y={0} w={220} h={307} className="mz-photo">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="mz-shade" />
      <div className="mz-mast">RAKAMA</div>
      <div className="mz-issue">
        <span>ANIME &amp; CULTURE</span>
        <span>
          {no} · 2027年4月号
        </span>
      </div>
      <div className="mz-vert">総力特集</div>
      <div className="mz-badge">
        <b>保存版</b>
        <small>COLLECTOR</small>
      </div>
      <div className="mz-lines">
        <div className="mz-l1">ポスター付き</div>
        <div className="mz-l2">独占インタビュー</div>
      </div>
      <div className="mz-cover">
        <div className="mz-tag fr-line">特集 · {card.anime || "—"}</div>
        <div className="mz-name fr-line" style={{ fontSize: fit(card.name, 2.4, 9, 1.15) }}>
          {card.name}
        </div>
      </div>
      <Layer className="mz-code">
        <rect x="180" y="276" width="32" height="22" fill="#fff" />
        <path d={barcode(s)} transform="translate(183 278.5)" fill="#111" />
        <text x="196" y="295.6" textAnchor="middle" fontSize="3.4" className="mz-price">
          ¥780
        </text>
      </Layer>
      <i className="mz-gloss" />
    </div>
  );
}
