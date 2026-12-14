import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, fit, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./champion-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Finale » (id hublot), version du 2026-12-13. Remplace le Grand
// bleu, jamais aime (2/3 au mieux) : l'image teintee de bleu partout perd les
// deux joueurs. Mai est le mois des finales de coupe.
// La phrase : le perso vient d'etre sacre champion, sous une pluie de confettis.
// Construction B : une lumiere (les projecteurs dores du podium, qui tombent du
// haut) et un motif fin d'une seule famille, or et blanc, qui part du bord du
// haut et passe sur l'image : les confettis et les serpentins. Le visage reste
// clair.
// Le nom est le titre du vainqueur, en grandes capitales d'or penchees, comme a
// la tele ; le rang est son numero de maillot, en grand dans le coin ; le jour
// est le jour de la finale.
// Animation : les confettis tombent en tournoyant, les serpentins ondulent, et
// de temps en temps les deux canons a confettis du bas tirent. A la souris, un
// canon tire depuis la main.
// Squelette : numero en haut a droite, titre en bas a gauche ; rien sur les
// cotes.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Confettis qui tombent : x (%), depart (%), taille, duree, retard, couleur */
const RAIN = (() => {
  const r = rng(2027);
  return Array.from({ length: 56 }, () => ({
    x: r() * 100,
    y: r() * 90,
    w: 0.5 + r() * 0.45,
    t: 4.5 + r() * 3.5,
    d: -r() * 8,
    s: (r() - 0.5) * 3,
    gold: r() < 0.7,
  }));
})();
/** Une salve : chaque confetti part en eventail */
const SALVO = (() => {
  const r = rng(9);
  return Array.from({ length: 20 }, () => ({ a: -60 - r() * 54, v: 10 + r() * 9, gold: r() < 0.6, d: r() * 0.15 }));
})();
/** Serpentins accroches au bord du haut */
const STREAMERS = [
  { x: 8, l: 96, k: 1 },
  { x: 30, l: 60, k: -1 },
  { x: 56, l: 36, k: 1 },
  { x: 150, l: 30, k: -1 },
  { x: 176, l: 52, k: 1 },
  { x: 198, l: 74, k: -1 },
  { x: 214, l: 110, k: 1 },
].map(({ x, l, k }) => {
  let d = `M${x} -4`;
  for (let y = 0; y < l; y += 24) d += ` q${f2(k * 7)} 6 0 12 q${f2(-k * 7)} 6 0 12`;
  return { d, x };
});

function Salvo({ cls }: { cls: string }) {
  return (
    <div className={`cp-salvo ${cls}`} aria-hidden>
      {SALVO.map((p, i) => (
        <i
          key={i}
          className={p.gold ? "cp-c cp-gold" : "cp-c"}
          style={{ "--a": `${f2(p.a)}deg`, "--v": `${f2(p.v)}em`, "--d": `${f2(p.d)}s` } as CSSProperties}
        />
      ))}
    </div>
  );
}

export function ChampionDefs(): ReactElement {
  return (
    <linearGradient id="cp-ribbon" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#9a6a18" />
      <stop offset="0.5" stopColor="#ffe9a8" />
      <stop offset="1" stopColor="#b8862a" />
    </linearGradient>
  );
}

export function Champion({ card, day }: P) {
  const rank = rankTxt(card.rank).replace("#", "");
  return (
    <div className="sk sk-cp">
      <Win x={0} y={0} w={220} h={307} className="cp-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Les projecteurs dores du podium */}
      <i className="cp-light" />
      <i className="cp-floor" />

      {/* Serpentins */}
      <Layer className="cp-streamers">
        {STREAMERS.map((s, i) => (
          <path key={i} d={s.d} className="cp-streamer" style={{ transformOrigin: `${s.x}px 0px`, animationDelay: `${-i * 1.3}s` } as CSSProperties} />
        ))}
      </Layer>

      {/* La pluie de confettis */}
      {RAIN.map((c, i) => (
        <i
          key={i}
          className={c.gold ? "cp-rain cp-gold" : "cp-rain"}
          style={{ left: `${f2(c.x)}%`, top: `${f2(c.y)}%`, width: `${f2(c.w)}em`, "--t": `${f2(c.t)}s`, "--d": `${f2(c.d)}s`, "--s": `${f2(c.s)}em` } as CSSProperties}
        />
      ))}
      {/* Les deux canons du bas, et celui de la main */}
      <Salvo cls="cp-left" />
      <Salvo cls="cp-right" />
      <Salvo cls="cp-hand" />

      {/* Le numero de maillot */}
      <div className="cp-num" title="Rang de favori AniList" style={{ fontSize: fit(rank, 3.4, 3, 2) }}>
        {rank}
      </div>

      {/* Le titre du vainqueur */}
      <div className="cp-title">
        <div className="cp-kicker">champion 2027 · finale, jour {day}</div>
        <div className="cp-name fr-line" style={{ fontSize: fit(card.name, 2.3, 10, 1.2) }}>
          {card.name}
        </div>
        <div className="cp-anime fr-line">{card.anime || "—"}</div>
      </div>
    </div>
  );
}
