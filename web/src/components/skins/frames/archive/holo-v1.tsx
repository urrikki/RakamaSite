import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import "./holo-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Hologramme » (id radio), version 1 du 2026-12-15.
// Remplace Cinema en plein air (Urrikki : « pas beau du tout »), qui
// remplacait Figurine.
// Planche de tendance (la transmission holographique des animes de SF) :
// projecteur rond au sol, cone de lumiere qui monte, image bleutee faite de
// lignes de balayage, tranches qui se decalent quand le signal saute, franges
// cyan et magenta, reticules et donnees dans les coins, signal en barres,
// grille au sol, piece sombre.
// Ce qui transforme l'image (comme le givre ou les stores des acceptees) :
// le perso EST l'hologramme ; il se dissout vers le bas dans le cone.
// Construction :
//   - fond : piece sombre bleu nuit, grille au sol en perspective ;
//   - l'image plein cadre, teintee cyan, lignes de balayage qui montent,
//     franges colorees, fondu vers le bas ;
//   - le projecteur au sol : disque de metal, anneau lumineux, cone ;
//   - coins : reticules ; en haut, « transmission » et le canal (le jour),
//     barres de signal ; en bas : le nom en lettres de lumiere, l'anime, l'ID
//     (le rang).
// Animations :
//   - entree : le cone s'allume, l'image monte depuis le projecteur ;
//   - boucle : balayage, scintillement, une tranche se decale toutes les 5 s,
//     l'anneau du projecteur pulse ;
//   - survol : le signal se stabilise, l'image reprend ses couleurs.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Grille au sol en perspective : point de fuite au centre, vers y = 230 */
const GRID = (() => {
  const v: string[] = [];
  for (let i = -6; i <= 6; i++) v.push(`M${110 + i * 9} 236 L${110 + i * 46} 312`);
  const h: string[] = [];
  for (let k = 0; k < 6; k++) {
    const y = 236 + (76 * (k * k)) / 25;
    h.push(`M0 ${y.toFixed(1)} H220`);
  }
  return [...v, ...h].join(" ");
})();

/** Reticule de coin */
const corner = (x: number, y: number, sx: number, sy: number) =>
  `M${x} ${y + sy * 12} V${y} H${x + sx * 12} M${x + sx * 4} ${y + sy * 4} h${sx * 3}`;

export function HoloDefs(): ReactElement {
  return (
    <>
      <linearGradient id="hx-cone" gradientUnits="userSpaceOnUse" x1="110" y1="292" x2="110" y2="40">
        <Stops s={[[0, "rgba(120,240,255,0.55)"], [0.35, "rgba(90,210,255,0.18)"], [1, "rgba(90,210,255,0)"]]} />
      </linearGradient>
      <radialGradient id="hx-disc" cx="0.5" cy="0.35" r="0.7">
        <Stops s={[[0, "#5a6a80"], [0.5, "#2a3448"], [0.8, "#141a28"], [1, "#0a0e18"]]} />
      </radialGradient>
      <radialGradient id="hx-ring" cx="0.5" cy="0.5" r="0.5">
        <Stops s={[[0.6, "rgba(140,250,255,0)"], [0.82, "rgba(140,250,255,0.95)"], [0.9, "#ffffff"], [1, "rgba(140,250,255,0)"]]} />
      </radialGradient>
    </>
  );
}

export function Holo({ card, day }: P) {
  const bars = card.rank && card.rank <= 500 ? 4 : card.rank && card.rank <= 2000 ? 3 : 2;
  return (
    <div className="sk sk-hx">
      <Layer className="hx-room">
        <path d={GRID} fill="none" stroke="#3ad8ff" strokeWidth="0.5" opacity="0.35" />
      </Layer>
      <Layer className="hx-cone">
        <path d="M84 292 L136 292 L232 20 L-12 20 Z" fill="url(#hx-cone)" />
      </Layer>

      {/* le perso, en hologramme */}
      <div className="hx-body">
        <Win x={0} y={0} w={220} h={307} className="hx-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Win x={0} y={0} w={220} h={307} className="hx-slice" style={{ "--s": "38%" } as CSSProperties}>
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="hx-scan" />
        <i className="hx-sweep" />
      </div>

      {/* le projecteur au sol */}
      <Layer className="hx-emitter">
        <ellipse cx="110" cy="296" rx="50" ry="11" fill="url(#hx-disc)" stroke="#6a7a90" strokeWidth="0.6" />
        <ellipse className="hx-ring" cx="110" cy="292" rx="40" ry="7" fill="url(#hx-ring)" />
        <ellipse cx="110" cy="292" rx="18" ry="3" fill="#e8fdff" opacity="0.85" />
      </Layer>

      {/* interface */}
      <Layer className="hx-ui">
        <path d={`${corner(8, 8, 1, 1)} ${corner(212, 8, -1, 1)}`} fill="none" stroke="#8af4ff" strokeWidth="1.1" />
      </Layer>
      <div className="hx-head">
        <span>
          <i className="hx-dot" />
          TRANSMISSION
        </span>
        <span className="hx-sig">
          CANAL {day}
          <b>
            {[1, 2, 3, 4].map((i) => (
              <i key={i} className={i <= bars ? "on" : ""} style={{ height: `${0.3 + i * 0.15}em` }} />
            ))}
          </b>
        </span>
      </div>
      <div className="hx-foot">
        <div className="hx-name fr-line" style={{ fontSize: fit(card.name, 1.7, 12, 1) }}>
          {card.name}
        </div>
        <div className="hx-meta">
          <span className="fr-line">{card.anime || "—"}</span>
          <b>ID {rankTxt(card.rank)}</b>
        </div>
      </div>
    </div>
  );
}
