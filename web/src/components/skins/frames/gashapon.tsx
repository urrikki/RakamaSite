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
// 2026-12-27 (4/2, « l'animation est cool, la carte est moche ») : la carte arretee
// n'etait qu'un bout de plastique rose. Elle devient l'affiche collee sur le
// distributeur : titre, prix, nom enorme, serie de sept capsules (jour = la
// capsule obtenue, les suivantes sont encore des silhouettes).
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
        <i className="zq-rayons" />
      </div>
      <i className="zq-verre" />
      <i className="zq-coque" />
      <div className="zq-haut">
        <b>ラカマ★ガチャ</b>
        <span>全7種</span>
      </div>
      <i className="zq-bas" />
      <div className="zq-prix">
        <b>1回</b>
        <span>8時間</span>
      </div>
      <div className="zq-titre">
        <b data-n={card.name} style={{ fontSize: fit(card.name, 3.4, 10.5, 1.35) }}>
          <span>{card.name}</span>
        </b>
      </div>
      <div className="zq-serie">
        {Array.from({ length: 7 }, (_, k) => (
          <i key={k} data-on={k + 1 < day ? "" : undefined} data-la={k + 1 === day ? "" : undefined}>
            <i style={{ backgroundPositionX: k + 1 === day ? "75%" : "0%" }} />
            <u>{k + 1}</u>
          </i>
        ))}
      </div>
      <div className="zq-pied">
        <em>{rankTxt(card.rank)}</em>
        <span className="fr-line">{card.anime || "—"}</span>
      </div>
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
