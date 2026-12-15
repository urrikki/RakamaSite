import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./visualnovel.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Visual novel » (id riso, mi-aout), 2026-12-15, demarche d'Urrikki.
// Remplace Plage (1/3 : petits objets dessines, « horrible »).
//
// Planche de tendance : l'ecran d'un visual novel ; la CG plein ecran ; la boite
// de dialogue translucide ; l'etiquette du nom du personnage qui parle ; le texte
// qui s'ecrit lettre a lettre ; le triangle qui clignote pour passer a la suite ;
// le menu rapide AUTO SKIP LOG SAVE LOAD ; le carton de chapitre ; la date et le
// moment de la journee ; la jauge d'affinite (sans coeur : trop pres de la
// Saint-Valentin) ; « +1 » d'affinite ;
// la transition en fondu ; l'ete des visual novels (ciel bleu, cigales).
//
// Construction : le perso est l'heroine (ou le heros) de la scene, en CG plein
// cadre. Pas de bordure, pas d'objet dessine : uniquement l'interface du jeu,
// fidele, en aplats.
//   - En haut a gauche : la date du jeu (jour N, ete, apres-midi).
//   - En haut a droite : la jauge d'affinite (5 pastilles) et le rang.
//   - En bas : la boite de dialogue translucide, l'etiquette du nom (le nom en
//     titre), la replique qui s'ecrit, le triangle, le menu rapide.
//   - Typo : Fredoka (etiquette, carton), Sora (texte), comme les VN modernes.
// Animations :
//   - entree : fondu depuis le noir, carton « Chapitre N » qui passe, la boite
//     monte, la replique s'ecrit ;
//   - boucle : trois repliques s'ecrivent l'une apres l'autre (18 s), le
//     triangle clignote ;
//   - survol : « Confiance +1 », une pastille de plus s'allume.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Repliques de la scene, une serie par graine */
// Repliques de plusieurs genres (Urrikki, 15/12 : « uniquement des textes de
// romance, on n'est pas a la Saint-Valentin ») : enquete, rivalite, aventure,
// comedie, mystere, amitie. Le tirage suit la graine de la carte.
const LINES = [
  ["Quelqu'un ment dans cette maison.", "La porte était fermée de l'intérieur…", "Alors le coupable est encore ici."],
  ["Tu crois vraiment pouvoir me battre ?", "Montre-moi tout ce que tu as.", "…Pas mal. On remet ça demain."],
  ["Le portail ne restera ouvert qu'une nuit.", "Prends ce dont tu as besoin. Vite.", "Une fois de l'autre côté, pas de retour."],
  ["Attends… c'était MON dernier gâteau ?!", "Tu as dix secondes pour t'expliquer.", "…Bon. Tu m'en dois deux."],
  ["Tu entends ? Ça vient d'en dessous.", "Personne n'est descendu ici depuis dix ans.", "Reste derrière moi. Et n'éclaire rien."],
  ["Tu es resté, alors que tous sont partis.", "Je n'oublierai pas, tu sais.", "On finit ce qu'on a commencé. Ensemble."],
];
const MOMENTS = ["Matin", "Midi", "Après-midi", "Soir"];

/** Niveau d'affinite, 1 a 5 pastilles, selon le rang */
const hearts = (rank: number | null | undefined) => (!rank ? 1 : rank <= 50 ? 5 : rank <= 200 ? 4 : rank <= 800 ? 3 : rank <= 2500 ? 2 : 1);

export function VisualNovel({ card, day, seed }: P) {
  const lines = LINES[Math.abs(seed) % LINES.length];
  const lvl = hearts(card.rank);
  return (
    <div className="sk sk-vn">
      <Win x={0} y={0} w={220} h={307} className="vn-cg">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="vn-sky" />
      {/* Date du jeu */}
      <div className="vn-date">
        <b>Jour {day}</b>
        <span>Été · {MOMENTS[(day + Math.abs(seed)) % MOMENTS.length]}</span>
      </div>
      {/* Jauge d'affection */}
      <div className="vn-love">
        <span className="vn-label">Confiance</span>
        <div className="vn-gauge">
          {[1, 2, 3, 4, 5].map((i) => (
            <i key={i} className={i <= lvl ? "on" : ""} />
          ))}
          <i className="vn-plus" />
        </div>
        <span className="vn-rank">{rankTxt(card.rank)}</span>
        <span className="vn-up">Confiance +1</span>
      </div>
      {/* Carton de chapitre, a l'entree */}
      <div className="vn-chapter">
        <small>Chapitre {day}</small>
        <b>{card.anime || "—"}</b>
      </div>
      {/* Boite de dialogue */}
      <div className="vn-box">
        <div className="vn-tag fr-line" style={{ fontSize: fit(card.name, 1.7, 13, 1.05) }}>
          {card.name}
        </div>
        <div className="vn-text">
          {lines.map((l, k) => (
            <p key={k} className={`vn-line vn-line-${k}`}>
              {[...l].map((ch, i) => (
                <span key={i} style={{ "--i": i } as CSSProperties}>
                  {ch}
                </span>
              ))}
            </p>
          ))}
          <i className="vn-next" />
        </div>
        <i className="vn-corner vn-c1" />
        <i className="vn-corner vn-c2" />
        <div className="vn-menu">
          <span>AUTO</span>
          <span>SKIP</span>
          <span>LOG</span>
          <span>SAVE</span>
          <span>LOAD</span>
        </div>
      </div>
    </div>
  );
}
