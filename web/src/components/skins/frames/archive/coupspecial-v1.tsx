import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import "./coupspecial-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Coup spécial » (id chandeleur), version 1 du 2026-12-17.
// Remplace Rang de style (2/2, « aucune sensation »). Le plan des animes
// juste avant l'attaque ultime : l'ecran se fige, une bande coupe l'image
// en diagonale et montre le regard du perso en tres gros plan, le nom de la
// technique tombe en lettres de pinceau.
// Planche de tendance : la bande du regard (cut-in), les lignes de
// concentration noires vers le centre, le rouge et le noir, l'eclair blanc,
// le kanji 奥義 (technique secrete), les eclaboussures d'encre, le
// tremblement, le nom crie.
// Construction :
//   - l'image plein cadre, contrastee, lignes de concentration autour ;
//   - la bande penchee, a hauteur des yeux, ou l'image est zoomee sur le
//     regard ; filets blancs, vitesse qui file dedans ;
//   - en bas, l'eclaboussure rouge, le kanji, le nom au pinceau, le rang.
// Animations (boucle de 7 s) :
//   - la bande tranche l'ecran de gauche a droite, eclair blanc ;
//   - le nom claque, l'image tremble ; puis tout respire jusqu'au suivant ;
//   - survol : la bande tient et les lignes s'affolent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const R = rng(9);
/** lignes de concentration : triangles fins qui partent des bords vers le centre */
const FOCUS = Array.from({ length: 130 }, (_, i) => {
  const a = (i / 130) * Math.PI * 2 + R() * 0.03;
  const w = 0.005 + R() * 0.014;
  const r0 = 78 + R() * 50;
  const p = (ang: number, r: number) => `${(110 + r * Math.cos(ang)).toFixed(1)},${(130 + r * 1.4 * Math.sin(ang)).toFixed(1)}`;
  return `M${p(a - w, 240)} L${p(a, r0)} L${p(a + w, 240)} Z`;
}).join(" ");
const SPLAT = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const r = i % 2 ? 26 + R() * 8 : 40 + R() * 14;
  return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * 0.5 * Math.sin(a)).toFixed(1)}`;
}).join(" ");

export function CoupSpecial({ card, day }: P) {
  return (
    <div className="sk sk-xc">
      <div className="xc-shake">
        <Win x={0} y={0} w={220} h={307} className="xc-img">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
      </div>
      <Layer className="xc-focus">
        <path d={FOCUS} fill="#0a0a0a" />
      </Layer>
      <i className="xc-red" />
      <div className="xc-band">
        <div className="xc-eyes">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </div>
        <i className="xc-speed" />
      </div>
      <i className="xc-flash" />
      <div className="xc-foot">
        <svg className="xc-splat" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <polygon points={SPLAT} fill="#c8141e" />
        </svg>
        <div className="xc-kanji">奥義</div>
        <div className="xc-name fr-line" style={{ fontSize: fit(card.name, 2.1, 10, 1.1) }}>
          {card.name}
        </div>
        <div className="xc-sub fr-line">
          Technique secrète n°{day} · {card.anime || "—"} · {rankTxt(card.rank)}
        </div>
      </div>
    </div>
  );
}
