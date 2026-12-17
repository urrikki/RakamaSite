import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt } from "../kit";
import "./style-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Rang de style » (id chandeleur), version 1 du 2026-12-16.
// Remplace Clair-obscur (1/3). Le compteur de style des jeux d'action : plus
// le combat est beau, plus la lettre monte (D, C, B, A, S, SS, SSS).
// Planche de tendance : la grande lettre gothique penchee qui claque, son
// embleme d'eclats rouges et orange derriere, le mot d'eloge en italique, la
// jauge qui se vide si on ne frappe plus, le compteur de coups, les etincelles
// de coups, le liseré rouge du jeu.
// Construction :
//   - l'image plein cadre ;
//   - a droite, sous le visage, l'embleme : eclats anguleux calcules, la
//     lettre (SSS, SS ou S selon le rang) et le mot d'eloge ;
//   - sous la lettre, la jauge de style ;
//   - en bas a gauche, le compteur de coups (le rang), le nom en italique et
//     l'anime ; en haut a gauche, la mission (le jour).
// Animations :
//   - boucle de 6 s : la lettre claque (eclair, secousse), la jauge se vide
//     puis remonte d'un coup avec une gerbe d'etincelles ;
//   - survol : la lettre pulse et les eclats tournent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

function grade(rank: number | null | undefined) {
  if (rank && rank <= 300) return { l: "SSS", w: "Sensationnel !" };
  if (rank && rank <= 2000) return { l: "SS", w: "Spectaculaire !" };
  return { l: "S", w: "Stylé !" };
}

/** eclats anguleux autour d'un centre */
const SHARDS = (() => {
  const out: string[] = [];
  const cx = 160;
  const cy = 200;
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + 0.3;
    const len = 48 + ((i * 7) % 4) * 9;
    const wd = 0.22;
    const p = (r: number, da: number) => `${(cx + Math.cos(a + da) * r).toFixed(1)} ${(cy + Math.sin(a + da) * r * 0.8).toFixed(1)}`;
    out.push(`M${p(12, -wd)} L${p(len, 0)} L${p(12, wd)} Z`);
  }
  return out.join(" ");
})();

export function Style({ card, day }: P) {
  const g = grade(card.rank);
  return (
    <div className="sk sk-rs">
      <Win x={0} y={0} w={220} h={307} className="rs-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="rs-shade" />
      <i className="rs-flash" />
      <Layer className="rs-emb">
        <g className="rs-shards">
          <path d={SHARDS} fill="#d8141e" />
          <path d={SHARDS} fill="#ff8a1a" transform="translate(160 200) scale(0.62) translate(-160 -196)" />
        </g>
        <g className="rs-hits" stroke="#fff3b0" strokeWidth="1.4" strokeLinecap="round">
          <path d="M108 166 l-12 -9 M116 156 l-5 -14 M208 170 l12 -7 M214 186 l12 0 M204 234 l10 9 M114 236 l-12 8" />
        </g>
      </Layer>
      <div className="rs-mission">MISSION {String(day).padStart(2, "0")}</div>
      <div className={`rs-rank rs-${g.l.length}`}>
        <b>{g.l}</b>
        <span>{g.w}</span>
        <i className="rs-gauge">
          <i />
        </i>
      </div>
      <div className="rs-txt">
        <div className="rs-combo">
          <b>{rankTxt(card.rank).replace("#", "")}</b> COUPS
        </div>
        <div className="rs-name fr-line" style={{ fontSize: fit(card.name, 1.55, 11, 0.9) }}>
          {card.name}
        </div>
        <div className="rs-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
