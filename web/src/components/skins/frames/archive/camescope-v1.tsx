import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./camescope-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Camescope » (id synthwave), version 1 du 2026-12-16.
// Remplace Feu de la Saint-Jean (1/2). Le perso filme au camescope, sur une
// vieille cassette VHS : l'image elle-meme prend le grain de la bande.
// Planche de tendance : le point rouge « REC » qui clignote, la pile, la date
// incrustee en bas, le compteur, la police de l'ecran du camescope, les
// lignes de balayage, les couleurs qui bavent (rouge et cyan decales), la
// bande de « tracking » qui descend en tordant l'image, le grain.
// Construction :
//   - l'image plein cadre, passee au filtre de bande : couleurs decalees,
//     saturation et contraste de cassette, lignes de balayage, grain ;
//   - en haut, REC et le compteur ; la pile a droite ;
//   - en bas, le titre incruste (le nom), l'anime, la date (le jour) et la
//     cassette (le rang).
// Animations :
//   - REC clignote, le grain bouge ;
//   - toutes les 6 s une bande de tracking descend en tordant l'image ;
//   - survol : PAUSE, l'image tremble comme une pause de magnetoscope.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function CamescopeDefs() {
  return (
    <filter id="vh-tape" x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
      <feOffset in="r" dx="2.5" dy="0" result="r2" />
      <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
      <feOffset in="gb" dx="-1.5" dy="0" result="gb2" />
      <feBlend in="r2" in2="gb2" mode="screen" result="rgb" />
      <feColorMatrix in="rgb" type="saturate" values="1.25" />
    </filter>
  );
}

export function Camescope({ card, day }: P) {
  return (
    <div className="sk sk-vh">
      <Win x={0} y={0} w={220} h={307} className="vh-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="vh-track" />
      <i className="vh-scan" />
      <i className="vh-head" />
      <div className="vh-top">
        <span className="vh-rec">
          <i /> REC
        </span>
        <span className="vh-pause">PAUSE ‖</span>
        <span className="vh-bat">
          <i />
        </span>
      </div>
      <div className="vh-tc">SP 0:{String(day * 7).padStart(2, "0")}:{String((card.rank ?? 59) % 60).padStart(2, "0")}</div>
      <div className="vh-bot">
        <div className="vh-name fr-line" style={{ fontSize: fit(card.name, 2.1, 12, 1.1) }}>
          {card.name}
        </div>
        <div className="vh-anime fr-line">{card.anime || "—"}</div>
        <div className="vh-date">
          <span>JOUR {day} · 1997</span>
          <span>CASSETTE {rankTxt(card.rank)}</span>
        </div>
      </div>
    </div>
  );
}
