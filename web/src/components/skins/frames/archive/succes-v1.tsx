import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./succes-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Succes debloque » (id billet), version 1 du 2026-12-16.
// Remplace Billet de banque (1/1). La notification de succes des consoles :
// le perso vient de debloquer un trophee.
// Planche de tendance : la bulle de notification qui s'ouvre en bas de
// l'ecran, le rond du trophee qui jaillit, le trophee platine, les points de
// succes, le pourcentage de joueurs qui l'ont (rarete), le reflet qui passe,
// le petit son « ding » (ici un anneau de lumiere).
// Construction :
//   - l'image plein cadre ; derriere la bulle, une gerbe de rayons verts
//     et des etincelles qui montent le long des bords ;
//   - la bulle de notification en bas : le rond du trophee a gauche, puis
//     « Succes debloque », le nom en titre, la barre de progression (le
//     jour), l'anime et la rarete ;
//   - en haut a droite, les points de succes (le rang).
// Animations :
//   - entree : le rond jaillit avec un anneau de lumiere, la bulle s'ouvre
//     vers la droite, le texte arrive ;
//   - boucle : toutes les 9 s la bulle se replie et se rouvre, un reflet
//     passe sur le trophee ;
//   - survol : le rond relance son anneau de lumiere.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

function pct(rank: number | null | undefined) {
  if (!rank) return "12,4";
  return (Math.min(rank, 5000) / 120 + 0.1).toFixed(1).replace(".", ",");
}

export function Succes({ card, day }: P) {
  return (
    <div className="sk sk-ac">
      <Win x={0} y={0} w={220} h={307} className="ac-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ac-shade" />
      <i className="ac-burst" />
      <div className="ac-sparks">
        {Array.from({ length: 12 }, (_, i) => (
          <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i * 0.53) % 4}s`, animationDuration: `${3 + (i % 4) * 0.6}s` }} />
        ))}
      </div>
      <div className="ac-pts">
        <b>{rankTxt(card.rank)}</b>
        <span>trophée {day}/7</span>
      </div>
      <div className="ac-toast">
        <div className="ac-badge">
          <i className="ac-ring" />
          <svg viewBox="0 0 40 40" aria-hidden>
            <path d="M12 8 H28 V16 C28 22 24 25 20 25 C16 25 12 22 12 16 Z" fill="#fff" />
            <path d="M12 10 H7 C7 16 9 18 12.5 18 M28 10 H33 C33 16 31 18 27.5 18" fill="none" stroke="#fff" strokeWidth="2.2" />
            <path d="M18 25 H22 V29 H25 V32 H15 V29 H18 Z" fill="#fff" />
          </svg>
        </div>
        <div className="ac-body">
          <div className="ac-kind">Succès débloqué</div>
          <div className="ac-name fr-line" style={{ fontSize: fit(card.name, 1.25, 12, 0.85) }}>
            {card.name}
          </div>
          <div className="ac-bar">
            <i style={{ width: `${(day / 7) * 100}%` }} />
          </div>
          <div className="ac-meta fr-line">
            {card.anime || "—"} · {pct(card.rank)} % des joueurs
          </div>
        </div>
      </div>
    </div>
  );
}
