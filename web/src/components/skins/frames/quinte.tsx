import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./quinte.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Quinte royale » (id epiphanie), version 2 du 2026-12-19.
// La version 1 (Sigeir 3) posait un eventail de cartes plates sur l'image.
// Ici on joue la main pour de vrai, en 3D : c'est le suspense de la derniere
// carte qui fait la sensation.
// Construction : une table de poker en perspective CSS, le tapis vert sous la
// lampe, des piles de jetons en vraie epaisseur. Quatre cartes sont ouvertes :
// 10, valet, dame, roi de coeur. La cinquieme est l'as : c'est le perso.
// Animations, boucle de 18 s : les cartes glissent une a une, la derniere
// arrive face cachee, se souleve, se retourne ; « QUINTE FLUSH ROYALE » ; la
// camera descend sur l'as, on reste devant, puis on recule.
// Survol : le reflet de l'as suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const HEART = "M0 -2.2 C-1.4 -4.4 -4.6 -3.6 -4.4 -1 C-4.2 1.2 -1.6 2.8 0 4.4 C1.6 2.8 4.2 1.2 4.4 -1 C4.6 -3.6 1.4 -4.4 0 -2.2 Z";
const HAND = [
  ["10", -28, -10],
  ["V", -21, -6],
  ["D", -14, -3],
  ["R", -7, -1],
] as const;
/** piles de jetons : x, y (em), nombre, couleur */
const CHIPS = [
  [-25, -14, 7, "#c8202c"],
  [-18, -17, 5, "#1d4fc4"],
  [-11, -14, 9, "#16181d"],
  [-4, -18, 4, "#c8202c"],
  [3, -15, 6, "#1b8a4a"],
] as const;

function Heart({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-5 -5 10 10" aria-hidden>
      <path d={HEART} fill="#d3121f" />
    </svg>
  );
}

function Index({ v }: { v: string }) {
  return (
    <span className="qf-idx">
      <b>{v}</b>
      <Heart />
    </span>
  );
}

export function Quinte({ card, day }: P) {
  return (
    <div className="sk sk-qf">
      <div className="qf-cam">
        <div className="qf-table">
          <span>RAKAMA POKER</span>
        </div>
        {CHIPS.map(([x, y, n, c], i) => (
          <div key={i} className="qf-pile" style={{ left: `${x}em`, top: `${y}em`, "--jeton": c } as CSSProperties}>
            {Array.from({ length: n }, (_, k) => (
              <i key={k} style={{ transform: `translateZ(${(k * 0.55 + 0.3).toFixed(2)}em) rotate(${(k * 37 + i * 20) % 60}deg)` }} />
            ))}
          </div>
        ))}
        {HAND.map(([v, x, r], i) => (
          <div key={v} className="qf-slot" style={{ transform: `translate3d(${x}em, ${Math.abs(r) * 0.12}em, ${0.1 + i * 0.12}em) rotate(${r}deg)` }}>
            <div className="qf-card" style={{ "--i": i } as CSSProperties}>
              <Index v={v} />
              <Heart className="qf-pip" />
              <span className="qf-big">{v}</span>
              <Index v={v} />
            </div>
          </div>
        ))}
        <div className="qf-ace">
          <div className="qf-back" />
          <div className="qf-face">
            <Win x={0} y={0} w={220} h={307} className="qf-img">
              <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
            </Win>
            <i className="qf-shade" />
            <Index v="A" />
            <div className="qf-txt">
              <div className="qf-name fr-line" style={{ fontSize: fit(card.name, 1.85, 12, 1.2) }}>
                {card.name}
              </div>
              <div className="qf-anime fr-line">{card.anime || "—"}</div>
              <div className="qf-bet">
                Mise {rankTxt(card.rank)} · table {day}/7
              </div>
            </div>
            <Index v="A" />
            <i className="qf-gloss" />
          </div>
        </div>
      </div>
      <div className="qf-call">
        QUINTE FLUSH
        <b>ROYALE</b>
      </div>
    </div>
  );
}
