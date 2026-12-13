import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./lecteur-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Fete de la musique » (id fete-de-la-musique), version du
// 2026-12-13 au soir. Remplace le concert (live.tsx, 1/1). Urrikki aimait
// l'idee du karaoke (la musique, l'ecoute) ; les deux versions dessinees
// (paroles en ruban, foule et faisceaux) etaient laides.
// La phrase : le perso est le titre qu'on ecoute, plein ecran, dans une appli
// de musique.
// Construction A, modele copie : l'ecran « lecture en cours » d'une appli de
// musique sur telephone. Ses codes : en-tete « lecture depuis la playlist »
// avec chevron et menu ; pochette plein ecran qui bouge doucement (le petit
// film en boucle des applis) ; titre en tres gros, coeur vert ; artiste avec
// le badge carre (ici le rang, a la place du « E ») ; barre de lecture et
// ses temps ; aleatoire, precedent, gros bouton pause, suivant, repetition ;
// en bas, la carte « Paroles » qui depasse, ou la ligne chantee s'allume mot
// a mot (le karaoke qu'Urrikki aimait). Une couleur : le vert, sur
// noir et blanc. Rien en fausse matiere, l'image n'est pas touchee : seul un
// degrade sombre en bas porte les commandes, comme dans l'appli.
// Le nom est le titre du morceau ; le rang, le badge carre de l'artiste ; le
// jour, dans le nom de la playlist.
// Animation : a l'apparition le lecteur monte du bas ; la pochette bouge en
// boucle, la lecture avance, la ligne des paroles s'allume. A la souris, on fait
// defiler le morceau : la tete de lecture suit la main.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

function Icon({ d, cls, fill }: { d: string; cls?: string; fill?: boolean }) {
  return (
    <svg className={cls} viewBox="0 0 24 24" aria-hidden>
      <path d={d} fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} />
    </svg>
  );
}

const CHEVRON = "M5 9 L12 16 L19 9";
const DOTS = "M5 12 h0.01 M12 12 h0.01 M19 12 h0.01";
const HEART = "M12 20.6 C5.4 15.9 2.4 12.6 2.4 8.7 C2.4 5.8 4.6 3.6 7.4 3.6 C9.3 3.6 11 4.6 12 6.2 C13 4.6 14.7 3.6 16.6 3.6 C19.4 3.6 21.6 5.8 21.6 8.7 C21.6 12.6 18.6 15.9 12 20.6 Z";
const SHUFFLE = "M3 7 H6.5 C9 7 10.4 8.4 12 11 C13.6 13.6 15 17 17.5 17 H21 M18 14 L21 17 L18 20 M3 17 H6.5 C8.4 17 9.5 16.2 10.6 14.8 M13.4 9.2 C14.5 7.8 15.6 7 17.5 7 H21 M18 4 L21 7 L18 10";
const PREV = "M6 5 V19 M19 5 L8.5 12 L19 19 Z";
const NEXT = "M18 5 V19 M5 5 L15.5 12 L5 19 Z";
const PAUSE = "M8 5 H10.6 V19 H8 Z M13.4 5 H16 V19 H13.4 Z";
const REPEAT = "M4 11 V9 C4 7.3 5.3 6 7 6 H19 M16 3 L19 6 L16 9 M20 13 V15 C20 16.7 18.7 18 17 18 H5 M8 21 L5 18 L8 15";

/** Paroles : une ligne, choisie par la graine */
const LYRICS = ["Ce soir tout le monde chante ton nom", "Encore un refrain, encore une fois", "La ville entière danse avec toi", "On monte le son jusqu'au matin"];
const CARDS = ["#a3243f", "#1f4fa3", "#a8441d"];

export function LecteurDefs(): ReactElement {
  return <></>;
}

export function Lecteur({ card, day, seed }: P) {
  return (
    <div className="sk sk-lec">
      <div className="lec-canvas">
        <Win x={0} y={0} w={220} h={307} className="lec-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
      </div>
      <i className="lec-shade" />

      <div className="lec-top">
        <Icon d={CHEVRON} cls="lec-ico" />
        <div className="lec-from">
          <small>Lecture depuis la playlist</small>
          <b>Fête de la musique · jour {day}</b>
        </div>
        <Icon d={DOTS} cls="lec-ico lec-dots" />
      </div>

      <div className="lec-panel">
        <div className="lec-title">
          <div className="lec-name fr-line" style={{ fontSize: fit(card.name, 1.85, 12, 1.05) }}>
            {card.name}
          </div>
          <Icon d={HEART} cls="lec-heart" fill />
        </div>
        <div className="lec-artist">
          <span className="lec-badge">{rankTxt(card.rank)}</span>
          <span className="fr-line">{card.anime || "—"}</span>
        </div>
        <div className="lec-bar">
          <i className="lec-fill" />
          <span className="lec-knob">
            <i />
          </span>
        </div>
        <div className="lec-times" aria-hidden>
          <span>1:2{day}</span>
          <span>-2:{String(10 + ((day * 7) % 49)).padStart(2, "0")}</span>
        </div>
        <div className="lec-ctrl">
          <Icon d={SHUFFLE} cls="lec-ico lec-on" />
          <Icon d={PREV} cls="lec-ico lec-big" fill />
          <span className="lec-play">
            <Icon d={PAUSE} fill />
          </span>
          <Icon d={NEXT} cls="lec-ico lec-big" fill />
          <Icon d={REPEAT} cls="lec-ico" />
        </div>
      </div>
      <div className="lec-lyrics" style={{ background: CARDS[seed % CARDS.length] }}>
        <b>Paroles</b>
        <span className="lec-line fr-line">{LYRICS[seed % LYRICS.length]}</span>
      </div>
    </div>
  );
}
