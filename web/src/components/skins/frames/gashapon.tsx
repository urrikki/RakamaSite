import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./gashapon.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Gashapon » (id chandeleur), 2026-12-23. Remplace Coup special (2/2,
// une aura posee sur l'image).
// Phrase : le distributeur de capsules devant la boutique d'anime ; on tourne
// la poignee, la capsule tombe, elle tremble, elle s'ouvre : c'est lui.
// Planche de tendance : rouge et jaune des machines, plastique brillant,
// capsules deux tons, poignee chromee, 1回, autocollants, piece, bac, secousse,
// eclat, confettis, lettres rondes.
// Le nom est moule sur la moitie basse de la capsule, qui reste sous le perso ;
// la moitie transparente reste au-dessus. La couleur change avec le jour.
// Machine, poignee, capsule et moities : vrais rendus 3D (gacha-*.webp).
// Boucle de 16 s.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** cinq couleurs de capsule, une par jour */
const CONFETTIS = ["#ffd23a", "#ff5a8a", "#39c5ff", "#6ae08a", "#ffffff"];

export function Gashapon({ card, day, seed }: P) {
  return (
    <div className="sk sk-zq" style={{ "--t": `${((day - 1) % 5) * 25}%` } as CSSProperties}>
      <div className="zq-rue">
        <i className="zq-machine" style={{ left: "-20.2em", filter: "hue-rotate(205deg)" }} />
        <i className="zq-machine" style={{ left: "21.9em", filter: "hue-rotate(130deg)" }} />
        <i className="zq-machine" />
        <i className="zq-molette" />
      </div>
      <i className="zq-ombre" />
      <div className="zq-dedans">
        <Win x={0} y={0} w={220} h={307} className="zq-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <i className="zq-lueur" />
      </div>
      <i className="zq-verre" />
      <div className="zq-coque">
        <i />
        <div>
          <b className="fr-line" style={{ fontSize: fit(card.name, 2.1, 11, 1.1) }}>
            {card.name}
          </b>
          <span>
            <em>{rankTxt(card.rank)}</em>
            <u className="fr-line">{card.anime || "—"}</u>
            <em>{day}/7</em>
          </span>
        </div>
      </div>
      <i className="zq-petite" style={{ left: "-2.3em", top: "24.4em", rotate: "-28deg", backgroundPositionX: `${((day + 1) % 5) * 25}%` }} />
      <i className="zq-petite" style={{ left: "17.9em", top: "25.2em", rotate: "34deg", backgroundPositionX: `${((day + 1) % 5) * 25}%` }} />
      {Array.from({ length: 30 }, (_, i) => (
        <i key={i} className="zq-pose" style={{ left: `${(i * 6.13 + seed) % 21.4}em`, top: `${21 + Math.abs(((i * 6.13 + seed) % 21.4) - 10.7) * 0.13 + ((i * 1.37) % 3)}em`, rotate: `${(i * 71) % 180}deg`, background: CONFETTIS[(i % 2) * 4], animationDelay: `${(i % 6) * 0.07}s` }} />
      ))}
      <i className="zq-capsule" />
      <i className="zq-eclat" />
      {Array.from({ length: 16 }, (_, i) => {
        const a = ((i + (seed % 5) * 0.2) / 16) * Math.PI * 2;
        const r = 11 + ((i * 7) % 5) * 1.6;
        return <i key={i} className="zq-conf" style={{ "--x": `${(Math.cos(a) * r).toFixed(1)}em`, "--y": `${(Math.sin(a) * r * 1.25).toFixed(1)}em`, "--r": `${(i * 97) % 360}deg`, background: CONFETTIS[i % 5] } as CSSProperties} />;
      })}
    </div>
  );
}
