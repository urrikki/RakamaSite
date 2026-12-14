import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./avantpremiere-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Avant-premiere » (id wanted), version du 2026-12-13 au soir.
// Remplace le Tapis rouge (tapis.tsx, 1/1 : une rangee d'appareils photo
// posee sous l'image). On garde la soiree du tapis rouge, mais par ce qu'un
// graphiste en fait : l'affiche officielle du film.
// La phrase : le perso est la vedette de l'affiche de son film, le soir de
// l'avant-premiere.
// Construction A, modele copie : l'affiche de cinema (format « one-sheet »).
// Ses codes : le bandeau « numero au box-office » en haut, la citation de
// critique avec ses etoiles, la palme de selection officielle (deux branches
// de laurier), « Rakama Pictures presente », le titre en tres grandes
// capitales romaines, « d'apres » l'oeuvre, la date de sortie en gras, le
// bloc de generique en lettres etroites, les mentions de version. Image
// intacte : seuls les degrades d'affiche en haut et en bas portent le texte.
// Le nom est le titre du film ; le rang, le classement au box-office ; le
// jour, la date de sortie.
// Animation : a l'apparition le titre arrive comme dans une bande-annonce
// (lettres qui se resserrent dans la lumiere) ; ensuite un reflet passe sur
// le titre et les flashs des photographes eclatent sur les bords. A la
// souris, c'est la rafale.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Une branche de laurier (gauche) : tige en arc, feuilles par paires vers la pointe */
const LAUREL = (() => {
  const [cx, cy, r] = [22, 20, 16];
  let stem = "";
  for (let i = 0; i <= 20; i++) {
    const a = ((100 + (150 * i) / 20) * Math.PI) / 180;
    stem += `${i ? "L" : "M"}${f2(cx + r * Math.cos(a))} ${f2(cy + r * Math.sin(a))}`;
  }
  let leaves = "";
  for (let k = 0; k < 12; k++) {
    const a = ((106 + k * 12) * Math.PI) / 180;
    const [x, y] = [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const t = Math.atan2(Math.cos(a), -Math.sin(a));
    const L = 6.2 - k * 0.24;
    for (const s of [-1, 1]) {
      const g = t + s * 0.62;
      const [ex, ey] = [x + Math.cos(g) * L, y + Math.sin(g) * L];
      const [nx, ny] = [-Math.sin(g) * L * 0.27, Math.cos(g) * L * 0.27];
      const [mx, my] = [(x + ex) / 2, (y + ey) / 2];
      leaves += `M${f2(x)} ${f2(y)} Q${f2(mx + nx)} ${f2(my + ny)} ${f2(ex)} ${f2(ey)} Q${f2(mx - nx)} ${f2(my - ny)} ${f2(x)} ${f2(y)} Z `;
    }
  }
  return { stem, leaves };
})();

const QUOTES = ["Bouleversant.", "Un chef-d'œuvre.", "Inoubliable.", "Le film de l'année."];
const STAR = "M12 2.6 L14.9 8.9 L21.8 9.7 L16.7 14.4 L18.1 21.2 L12 17.8 L5.9 21.2 L7.3 14.4 L2.2 9.7 L9.1 8.9 Z";

/** Flashs des photographes : sur les bords, jamais sur le visage */
const FLASHES = (() => {
  const r = rng(808);
  const spots: [number, number][] = [
    [4, 30],
    [93, 24],
    [6, 58],
    [95, 52],
    [3, 78],
    [96, 74],
  ];
  return spots.map(([x, y], i) => ({ x, y, w: f2(r() * 5), s: f2(2.2 + r() * 1.6), i }));
})();

export function AvantPremiereDefs(): ReactElement {
  return (
    <symbol id="avp-laurel" viewBox="0 0 30 40">
      <path d={LAUREL.stem} fill="none" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
      <path d={LAUREL.leaves} fill="currentColor" />
    </symbol>
  );
}

export function AvantPremiere({ card, day, seed }: P) {
  return (
    <div className="sk sk-avp">
      <Win x={0} y={0} w={220} h={307} className="avp-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="avp-shade" />
      <div className="avp-flashes" aria-hidden>
        {FLASHES.map((f) => (
          <i key={f.i} style={{ left: `${f.x}%`, top: `${f.y}%`, width: `${f.s}em`, height: `${f.s}em`, animationDelay: `${f.w}s` } as CSSProperties} />
        ))}
      </div>

      <div className="avp-head">
        <div className="avp-box">
          <i />
          {rankTxt(card.rank)} au box-office
          <i />
        </div>
        <div className="avp-quote">
          « {QUOTES[seed % QUOTES.length]} »
          <span className="avp-stars" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <svg key={i} viewBox="0 0 24 24">
                <path d={STAR} />
              </svg>
            ))}
          </span>
          <small>Rakama Magazine</small>
        </div>
      </div>

      <div className="avp-foot">
        <div className="avp-palm">
          <svg viewBox="0 0 30 40" aria-hidden>
            <use href="#avp-laurel" />
          </svg>
          <span>
            Sélection officielle
            <br />
            Rakama 2027
          </span>
          <svg viewBox="0 0 30 40" className="avp-mirror" aria-hidden>
            <use href="#avp-laurel" />
          </svg>
        </div>
        <div className="avp-presents" aria-hidden>
          Rakama Pictures présente
        </div>
        <div className="avp-title fr-line" style={{ fontSize: fit(card.name, 2.3, 10, 1.15) }}>
          {card.name}
        </div>
        <div className="avp-after fr-line">d'après {card.anime || "—"}</div>
        <div className="avp-date">Le {day} mai au cinéma</div>
        <div className="avp-credits" aria-hidden>
          Rakama Pictures présente une production Rakama en association avec les studios de l'Événement · un film de la Semaine {day} · {card.name} dans le rôle-titre · musique originale de l'Orchestre Rakama · image et montage
          de l'Équipe · produit par les deux frères · réalisé par Rakama
        </div>
        <div className="avp-logos" aria-hidden>
          <span className="avp-studio">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="10.5" />
              <path d="M8.5 17.5 V6.5 H12.6 C14.8 6.5 16 7.7 16 9.6 C16 11.5 14.8 12.6 12.6 12.6 H8.5 M12.4 12.6 L16 17.5" />
            </svg>
            Rakama
            <br />
            Pictures
          </span>
          <span className="avp-dd">
            <i />
            <i />
            Digital
          </span>
          <span className="avp-tag">VF</span>
          <span className="avp-tag">VOSTFR</span>
          <span className="avp-tag">4K</span>
          <span className="avp-tag avp-age">TP</span>
        </div>
        <div className="avp-web" aria-hidden>
          #Rakama2027 · rakama.film
        </div>
      </div>
    </div>
  );
}
