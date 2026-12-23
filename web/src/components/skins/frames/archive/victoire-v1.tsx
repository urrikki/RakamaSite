import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { fit, rankTxt, rng, Win } from "../kit";
import "./victoire-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Victoire » (id fiche), version 1 du 2026-12-16.
// Remplace Clair de lune (1/1). Meme famille que les acceptees Boss final et
// Cinq etoiles : un ecran de jeu que les joueurs connaissent par coeur.
// Planche de tendance (l'ecran de fin de combat d'un JRPG) : « VICTOIRE ! »
// en grand, penche, dore, rayons de lumiere derriere ; la pose de victoire du
// heros ; la fenetre des resultats (experience qui monte, « LEVEL UP ! »,
// objets obtenus avec leurs icones, or gagne) ; confettis d'etoiles.
// Construction :
//   - l'image plein cadre, eclaircie, rayons dores en haut ;
//   - en haut : la banniere VICTOIRE, penchee, avec ses etoiles ;
//   - en bas : la fenetre des resultats sur verre bleu nuit : le nom et le
//     niveau (le jour), la jauge d'experience, deux objets et l'or (le rang).
// Animations :
//   - entree : la banniere claque, la fenetre monte, la jauge se remplit,
//     LEVEL UP saute, les objets arrivent ;
//   - boucle : rayons qui tournent, etoiles qui scintillent, la jauge se
//     remplit a nouveau toutes les 8 s ;
//   - survol : LEVEL UP ressaute, pluie d'etoiles.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const STARS = (() => {
  const r = rng(1212);
  return Array.from({ length: 14 }, (_, i) => ({ x: 4 + r() * 92, y: 2 + r() * 40, s: 0.35 + r() * 0.5, d: -r() * 3, i }));
})();
const star = "M50 4 L61 38 L97 38 L68 59 L79 94 L50 72 L21 94 L32 59 L3 38 L39 38 Z";

export function Victoire({ card, day }: P) {
  const rank = rankTxt(card.rank);
  const gold = card.rank ? Math.max(100, 100000 - card.rank * 17).toLocaleString("fr-FR") : "100";
  return (
    <div className="sk sk-vk">
      <Win x={0} y={0} w={220} h={307} className="vk-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="vk-rays" />
      <i className="vk-shade" />
      <div className="vk-stars" aria-hidden>
        {STARS.map((s) => (
          <svg key={s.i} viewBox="0 0 100 100" style={{ left: `${s.x.toFixed(1)}%`, top: `${s.y.toFixed(1)}%`, width: `${s.s.toFixed(2)}em`, animationDelay: `${s.d.toFixed(1)}s` } as CSSProperties}>
            <path d={star} />
          </svg>
        ))}
      </div>
      <div className="vk-banner">
        <span>VICTOIRE&nbsp;!</span>
      </div>
      <div className="vk-panel">
        <div className="vk-head">
          <div className="vk-name fr-line" style={{ fontSize: fit(card.name, 1.4, 13, 0.95) }}>
            {card.name}
          </div>
          <b className="vk-lv">
            Nv <em>{day + 49}</em>
          </b>
        </div>
        <div className="vk-exp">
          <span>EXP</span>
          <i>
            <i />
          </i>
          <em className="vk-up">LEVEL UP&nbsp;!</em>
        </div>
        <div className="vk-loot">
          <span className="vk-item">
            <svg viewBox="0 0 20 20" aria-hidden>
              <path d="M10 1 L17 7 L10 19 L3 7 Z" fill="#7ad8ff" stroke="#1a4a7a" strokeWidth="0.8" />
              <path d="M3 7 H17 M7 7 L10 1 L13 7 L10 19" fill="none" stroke="#e8faff" strokeWidth="0.6" />
            </svg>
            Cristal ×1
          </span>
          <span className="vk-item vk-gold">
            <svg viewBox="0 0 20 20" aria-hidden>
              <circle cx="10" cy="10" r="8" fill="#f2c33a" stroke="#8a5a06" strokeWidth="1" />
              <circle cx="10" cy="10" r="5" fill="none" stroke="#fff0a0" strokeWidth="0.8" />
            </svg>
            {gold} or
          </span>
        </div>
        <div className="vk-anime fr-line">
          {card.anime || "—"} · {rank}
        </div>
      </div>
    </div>
  );
}
