import type { Card as CardT } from "../../../../types";
import { Win, fit } from "../kit";
import "./ultimate-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Carte de joueur » (id metro), version 1 du 2026-12-16.
// Remplace Miroir d'eau (1/4). La carte de joueur des jeux de foot : la note
// generale en gros en haut a gauche, le poste, l'ecusson du club, le nom en
// capitales et les six statistiques, sur fond d'or.
// Planche de tendance : la note geante (89), le poste (ATT, MIL...), l'ecusson
// rond du club (ici l'anime), l'or et le blanc des cartes de legende, les
// filets d'or, le nom en capitales, la grille des statistiques (VIT TIR PAS
// DRI DEF PHY), le reflet qui passe, les etincelles du tirage.
// Construction :
//   - l'image plein cadre, un liseré d'or fin tout autour ;
//   - en haut a gauche, la colonne note, poste, ecusson ;
//   - en bas, le panneau d'or degrade : le nom, un filet, les statistiques ;
//   - la note se tire du rang, les statistiques du rang et du nom.
// Animations :
//   - entree : la note puis les statistiques apparaissent une a une ;
//   - boucle : un reflet passe sur l'or toutes les 5 s, des etincelles
//     montent ;
//   - survol : la note brille, le reflet suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const POS = ["ATT", "MOC", "AG", "AD", "MC", "BU", "DC"];
const STATS = ["VIT", "TIR", "PAS", "DRI", "DEF", "PHY"];

function rating(rank: number | null | undefined) {
  if (!rank) return 78;
  return Math.max(75, Math.min(99, 99 - Math.round(Math.log10(rank) * 5.5)));
}

function initials(s: string) {
  return (
    s
      .split(/[\s:;-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "?"
  );
}

export function Ultimate({ card, day }: P) {
  const r = rating(card.rank);
  let h = 0;
  for (const ch of card.name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const vals = STATS.map((_, i) => Math.max(40, Math.min(99, r + (((h >> (i * 3)) & 15) - 9))));
  return (
    <div className="sk sk-ut">
      <Win x={0} y={0} w={220} h={307} className="ut-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ut-rim" />
      <div className="ut-sparks">
        {Array.from({ length: 10 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 43) % 100}%`, animationDelay: `${(i * 0.61) % 4}s` }} />
        ))}
      </div>
      <div className="ut-head">
        <b>{r}</b>
        <span>{POS[(day - 1) % 7]}</span>
        <i>{initials(card.anime || card.name)}</i>
      </div>
      <div className="ut-panel">
        <div className="ut-name fr-line" style={{ fontSize: fit(card.name, 1.5, 12, 0.9) }}>
          {card.name}
        </div>
        <div className="ut-anime fr-line">{card.anime || "—"}</div>
        <div className="ut-stats">
          {STATS.map((s, i) => (
            <span key={s} style={{ animationDelay: `${0.5 + i * 0.08}s` }}>
              <b>{vals[i]}</b> {s}
            </span>
          ))}
        </div>
      </div>
      <i className="ut-shine" />
    </div>
  );
}
