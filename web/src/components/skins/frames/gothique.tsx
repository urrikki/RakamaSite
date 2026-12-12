import type { Card as CardT } from "../../../types";
import { GothicFace } from "../../Card";
import { rng } from "./kit";
import "./gothique.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Gothique » (id vitrail), version du 2026-12-12.
// Le cadre ne change pas (5/5 des deux joueurs) : c'est le palier NOIR du
// cadre gothique, fer noirci, amethyste et argent (gothic/GothicDefs.tsx).
// Ajoute : la lumiere. Le soleil passe par une verriere qu'on ne voit pas,
// en haut a gauche, et entre en larges rayons violet, rose et bleu ou
// danse la poussiere ; les rayons tournent lentement, comme au fil de
// l'heure, et suivent un peu la souris. A l'apparition la niche est dans la
// nuit, les deux rosaces du cadre s'allument, puis la lumiere entre.
// (Une rosace projetee en taches a ete essayee : elle salit le visage.)
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Poussiere dans le rayon (% de la niche), periode et retard */
const DUST = (() => {
  const r = rng(512);
  return Array.from({ length: 16 }, (_, i) => {
    const t = r();
    return { x: 12 + t * 62 + r() * 16, y: 6 + t * 78 + (r() - 0.5) * 18, s: 0.1 + r() * 0.13, d: 5 + r() * 5, w: -r() * 9, k: i };
  });
})();

export function Gothique({ card, day }: P) {
  return (
    <div className="sk sk-cath">
      <GothicFace card={{ ...card, rarity: "MYTH" }} day={day} tier="NOIR" />
      {/* Entre l'image (sans z-index) et le cadre (z-index 4) */}
      <div className="ca-niche" aria-hidden>
        <i className="ca-beams" />
        <i className="ca-beams is-glow" />
        {DUST.map((p) => (
          <i key={p.k} className="ca-dust" style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.s}em`, height: `${p.s}em`, animationDuration: `${p.d}s`, animationDelay: `${p.w}s` }} />
        ))}
        <i className="ca-night" />
      </div>
    </div>
  );
}
