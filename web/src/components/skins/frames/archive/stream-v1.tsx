import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rng } from "../kit";
import { f2 } from "../trace";
import "./stream-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « En live » (id radio), version du 2026-12-14. Remplace Generique
// (2/1) et Booster avant lui (1/1 trois fois) : l'ouverture d'anime etait
// trop vide, theme abandonne.
// La phrase : le perso est en live, et le chat s'emballe.
// Construction A, modele copie : un stream en direct vu depuis la page de la
// chaine. Ses codes : la pastille rouge « LIVE » et le nombre de spectateurs
// en haut a gauche, la duree du live en haut a droite ; le chat qui defile,
// pseudos en couleur ; les coeurs qui montent sur le bord ; en bas, le titre
// du live, la categorie et le nom de la chaine en grand ; l'alerte
// « nouvel abonne » qui tombe en haut.
// Image intacte : un degrade sombre en bas porte le chat et le nom ; les
// coeurs montent sur le bord droit, loin du visage.
// Le nom est le nom de la chaine ; le rang, le nombre de spectateurs ; le jour,
// le numero du live.
// Animation : a l'apparition, la pastille LIVE s'allume, le nom glisse, le
// chat se remplit ligne a ligne. En boucle, le chat defile et des coeurs
// montent. A la souris, l'alerte « nouvel abonne » tombe et une gerbe de
// coeurs part.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const USERS = [
  { n: "Urrikki", c: "#ff5fa2" },
  { n: "Sigeir", c: "#5ee0ff" },
  { n: "otaku_du_93", c: "#ffd25e" },
  { n: "senpai.exe", c: "#8dff7a" },
  { n: "MangaFan", c: "#c79bff" },
  { n: "kawaii_desu", c: "#ff8a5e" },
];
const MSGS = ["W", "trop fort", "GG", "le meilleur perso", "KAWAII", "♥♥♥", "il est en forme", "on est là !", "carte légendaire", "laisse un follow", "LET'S GO", "incroyable"];

/** Le chat : 12 lignes, la liste est doublee pour un defilement sans couture */
const CHAT = (() => {
  const r = rng(424);
  return Array.from({ length: 12 }, (_, i) => ({ u: USERS[Math.floor(r() * USERS.length)], m: MSGS[i % MSGS.length], sub: r() < 0.5, mod: r() < 0.2 }));
})();

/** Coeurs qui montent sur le bord droit */
const HEARTS = (() => {
  const r = rng(77);
  return Array.from({ length: 9 }, (_, i) => ({ x: 84 + r() * 8, s: 0.7 + r() * 0.6, w: r() * 6, d: 3.2 + r() * 2, hover: i >= 6 }));
})();
const HEART = "M12 21 C5 15.5 2 12.2 2 8.2 C2 5.2 4.3 3 7.1 3 C9 3 10.8 4 12 5.6 C13.2 4 15 3 16.9 3 C19.7 3 22 5.2 22 8.2 C22 12.2 19 15.5 12 21 Z";

/** Le nombre de spectateurs vient du rang : mieux classe, plus de monde */
const viewers = (rank: number | null | undefined) => {
  const n = rank ? Math.max(1200, Math.round(120000 / Math.sqrt(rank))) : 640;
  return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(".", ",")} k` : String(n);
};

export function StreamDefs(): ReactElement {
  return <></>;
}

export function Stream({ card, day }: P) {
  return (
    <div className="sk sk-sr">
      <Win x={0} y={0} w={220} h={307} className="sr-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="sr-shade" />

      <div className="sr-top">
        <span className="sr-live">LIVE</span>
        <span className="sr-viewers">
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M12 12 m-4 0 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M1.5 12 C4.5 6.5 8 4.5 12 4.5 C16 4.5 19.5 6.5 22.5 12 C19.5 17.5 16 19.5 12 19.5 C8 19.5 4.5 17.5 1.5 12 Z" />
          </svg>
          {viewers(card.rank)}
        </span>
        <span className="sr-time">0{day}:2{day}:07</span>
      </div>
      <div className="sr-hype">
        <span>
          Train de la hype <b>niv. {day}</b>
        </span>
        <div className="sr-hype-bar">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <i key={i} className={i < day ? "on" : ""} style={{ animationDelay: `${f2(0.8 + i * 0.08)}s` }} />
          ))}
        </div>
      </div>

      <div className="sr-alert" aria-hidden>
        <b>Urrikki</b> vient de s’abonner !
      </div>

      <div className="sr-hearts" aria-hidden>
        {HEARTS.map((h, i) => (
          <svg key={i} viewBox="0 0 24 24" className={h.hover ? "is-hover" : ""} style={{ left: `${f2(h.x)}%`, width: `${f2(h.s)}em`, height: `${f2(h.s)}em`, animationDelay: `${f2(h.w)}s`, animationDuration: `${f2(h.d)}s` } as CSSProperties}>
            <path d={HEART} />
          </svg>
        ))}
      </div>

      <div className="sr-bottom">
        <div className="sr-chat" aria-hidden>
          <div className="sr-chat-run">
            {[...CHAT, ...CHAT].map((l, i) => (
              <p key={i}>
                {l.mod && <i className="sr-badge is-mod" />}
                {l.sub && <i className="sr-badge" style={{ background: l.u.c }} />}
                <b style={{ color: l.u.c }}>{l.u.n}</b> {l.m}
              </p>
            ))}
          </div>
        </div>
        <div className="sr-follow" aria-hidden>
          <svg viewBox="0 0 24 24">
            <path d={HEART} />
          </svg>
          Suivre
        </div>
        <div className="sr-title fr-line">
          Live n°{day} · on regarde {card.anime || "un anime"} !!
        </div>
        <div className="sr-tags" aria-hidden>
          <span>Anime</span>
          <span>Français</span>
          <span>Réaction</span>
        </div>
        <div className="sr-name" style={{ fontSize: fit(card.name, 2.4, 10, 1.2) }}>
          {card.name}
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M12 1.5 L14.6 4 L18.2 3.6 L18.9 7.1 L22 9 L20.5 12 L22 15 L18.9 16.9 L18.2 20.4 L14.6 20 L12 22.5 L9.4 20 L5.8 20.4 L5.1 16.9 L2 15 L3.5 12 L2 9 L5.1 7.1 L5.8 3.6 L9.4 4 Z" />
            <path className="sr-tick" d="M7.5 12.2 L10.6 15.2 L16.5 9" />
          </svg>
        </div>
      </div>
    </div>
  );
}
