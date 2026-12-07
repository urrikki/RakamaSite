import type { CSSProperties, ReactElement, ReactNode } from "react";
import type { Card as CardT } from "../../../types";
import { FULL, InnerShadow, Layer, Mat, Stops, Win, fit, frameMask, rng, starPts, type Stop } from "./kit";
import "./luxe.css";

// ─────────────────────────────────────────────────────────────
// Cadre « luxe » commun aux cartes d'evenement refaites apres les avis
// du 2026-12-07 (les cartes notees 5/5 sont Gothique, Celeste, Art nouveau).
// Ce qu'elles partagent : fond sombre profond, fins filets de metal,
// grande fenetre facon arche, cartouche pour le nom, medaillons en haut,
// une rangee de 7 pastilles pour le jour, un ciel de particules.
// Chaque theme fournit sa palette, la forme de sa fenetre, ses motifs au
// trait, son embleme, ses pastilles et son animation signature.
// ─────────────────────────────────────────────────────────────

export type LuxePalette = {
  /** Fond : haut et bas du degrade */
  top: string;
  bot: string;
  /** Lueur coloree (nebuleuse) et sa position en % */
  glow: string;
  glowAt?: [string, string];
  /** Metal des filets (degrade 115 degres) */
  metal: Stop[];
  /** Couleur du texte et des traits clairs */
  ink: string;
  /** Fond des cartouches */
  plate: string;
};

export type Particle = "star" | "flake" | "spark" | "pixel" | "bubble" | "ember";

export type LuxeTheme = {
  /** Prefixe des ids et classes (2-3 lettres, unique) */
  id: string;
  pal: LuxePalette;
  /** Fenetre de l'image (chemin ferme) et sa boite englobante */
  win: string;
  box: { x: number; y: number; w: number; h: number };
  /** Anneau gradue anime autour de la fenetre (chemin ouvert) */
  ring?: string;
  /** Degrades propres au theme (ids prefixes par id) */
  defs?: (p: LuxePalette) => ReactNode;
  /** Motifs au trait, fixes, dessines dans le symbole (m = url du metal) */
  deco: (m: string, p: LuxePalette) => ReactNode;
  /** Embleme du medaillon de droite, centre en (0, 0), rayon 10 environ */
  emblem: (m: string, p: LuxePalette) => ReactNode;
  /** Pastille du jour, centree en (0, 0), rayon 6 environ */
  pip: (on: boolean, m: string, p: LuxePalette) => ReactNode;
  /** Particules du ciel */
  particle: Particle;
  /** Calque anime en plus (signature), au-dessus du cadre */
  live?: (m: string, p: LuxePalette, seed: number) => ReactNode;
  /** Cartouche du nom (chemin ferme), banderole par defaut */
  plate?: string;
  /** Police du nom */
  font: string;
  /** Libelle du jour sous le nom (« jour », « acte », « nuit »...) */
  dayWord: string;
};

const PLATE = "M18 240 H202 L193 261 L202 282 H18 L27 261 Z";

/** Points de particules hors fenetre et hors cartouche */
function sky(win: LuxeTheme["box"], n: number, seed: number) {
  const r = rng(seed);
  const out: { x: number; y: number; s: number }[] = [];
  let guard = 0;
  while (out.length < n && guard++ < 2000) {
    const x = 5 + r() * 210;
    const y = 5 + r() * 297;
    const inWin = x > win.x - 6 && x < win.x + win.w + 6 && y > win.y - 6 && y < win.y + win.h + 6;
    const inPlate = y > 236 && y < 286;
    const inMed = y < 44 && (x < 44 || x > 176);
    if (!inWin && !inPlate && !inMed) out.push({ x, y, s: 0.4 + r() * 0.9 });
  }
  return out;
}

function ParticleShape({ kind, ink }: { kind: Particle; ink: string }) {
  switch (kind) {
    case "flake":
      return (
        <g stroke={ink} strokeWidth="0.55" strokeLinecap="round">
          {[0, 60, 120].map((a) => (
            <path key={a} d="M0 -3.6 V3.6 M-1 -2.6 L0 -1.6 L1 -2.6 M-1 2.6 L0 1.6 L1 2.6" transform={`rotate(${a})`} />
          ))}
        </g>
      );
    case "pixel":
      return <path d="M-1 -3 H1 V-1 H3 V1 H1 V3 H-1 V1 H-3 V-1 H-1 Z" fill={ink} />;
    case "bubble":
      return <circle r="2.2" fill="none" stroke={ink} strokeWidth="0.5" />;
    case "ember":
      return <circle r="1.2" fill={ink} />;
    case "spark":
      return <path d="M0 -4 Q0.7 -0.7 4 0 Q0.7 0.7 0 4 Q-0.7 0.7 -4 0 Q-0.7 -0.7 0 -4 Z" fill={ink} />;
    default:
      return <polygon points={starPts(0, 0, 4, 3.4, 0.8)} fill="#fff" />;
  }
}

export function makeLuxe(t: LuxeTheme) {
  const P = t.pal;
  const m = `url(#${t.id}-metal)`;
  const plate = t.plate ?? PLATE;
  const dust = sky(t.box, 46, t.id.length * 97 + 13);
  const live = dust.filter((_, i) => i % 5 === 0);
  const mask = frameMask(t.win);

  function Defs(): ReactElement {
    const [gx, gy] = P.glowAt ?? ["24%", "80%"];
    return (
      <>
        <Mat id={`${t.id}-metal`} s={P.metal} />
        <linearGradient id={`${t.id}-sky`} x1="0" y1="0" x2="0.25" y2="1">
          <Stops s={[[0, P.top], [1, P.bot]]} />
        </linearGradient>
        <radialGradient id={`${t.id}-glow`} cx={gx} cy={gy} r="62%">
          <Stops s={[[0, P.glow], [1, "transparent"]]} />
        </radialGradient>
        {t.defs?.(P)}
        <clipPath id={`${t.id}-clip`}>
          <path d={t.win} />
        </clipPath>
        <symbol id={`${t.id}-frame`} viewBox="0 0 220 307">
          {/* Fond sombre perce, lueur, grain */}
          <path d={`${FULL} ${t.win}`} fillRule="evenodd" fill={`url(#${t.id}-sky)`} />
          <path d={`${FULL} ${t.win}`} fillRule="evenodd" fill={`url(#${t.id}-glow)`} opacity="0.42" />
          <path d={`${FULL} ${t.win}`} fillRule="evenodd" fill="url(#gth-grain)" opacity="0.1" />
          <g fill={P.ink}>
            {dust.map((s, i) => (
              <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={(s.s * 0.8).toFixed(2)} opacity={0.25 + (i % 4) * 0.12} />
            ))}
          </g>
          {/* Motifs du theme */}
          {t.deco(m, P)}
          {/* Bord : double filet */}
          <rect x="4" y="4" width="212" height="299" rx="5" fill="none" stroke={m} strokeWidth="1.3" />
          <rect x="8" y="8" width="204" height="291" rx="3" fill="none" stroke={m} strokeWidth="0.5" opacity="0.7" />
          {/* Fenetre : ombre interieure, gorge sombre, triple filet */}
          <InnerShadow d={t.win} clip={`${t.id}-clip`} />
          <path d={t.win} fill="none" stroke="#000" strokeWidth="9" opacity="0.45" />
          <path d={t.win} fill="none" stroke={m} strokeWidth="5.6" />
          <path d={t.win} fill="none" stroke={P.plate} strokeWidth="3.2" />
          <path d={t.win} fill="none" stroke={m} strokeWidth="1.3" />
          {/* Cartouche du nom */}
          <path d={plate} fill="#000" opacity="0.4" transform="translate(0 2)" />
          <path d={plate} fill={P.plate} stroke={m} strokeWidth="1.3" />
          <path d="M34 244.5 H186 M34 277.5 H186" stroke={m} strokeWidth="0.45" opacity="0.7" />
          {/* Medaillons : rang a gauche, embleme a droite */}
          {[25, 195].map((x) => (
            <g key={x}>
              <circle cx={x} cy="26" r="17" fill="#000" opacity="0.35" />
              <circle cx={x} cy="26" r="15.5" fill={m} />
              <circle cx={x} cy="26" r="13.2" fill={P.plate} stroke="#000" strokeWidth="0.6" strokeOpacity="0.5" />
              <circle cx={x} cy="26" r="11.6" fill="none" stroke={m} strokeWidth="0.4" opacity="0.8" />
            </g>
          ))}
          <g transform="translate(195 26)">{t.emblem(m, P)}</g>
        </symbol>
      </>
    );
  }

  function LuxeCard({ card, day, seed }: { card: CardT; day: number; seed: number }) {
    const d = Math.max(1, Math.min(7, day || 1));
    const style = { "--fr-mask": mask, "--lx-ink": P.ink, "--lx-font": t.font } as CSSProperties;
    return (
      <div className={`sk sk-lx sk-${t.id}`} style={style}>
        <Win x={t.box.x} y={t.box.y} w={t.box.w} h={t.box.h} className="lx-win">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </Win>
        <Layer>
          <use href={`#${t.id}-frame`} />
        </Layer>
        <Layer className="lx-live">
          {t.ring && (
            <>
              <path className="lx-ticks" d={t.ring} fill="none" stroke={m} strokeWidth="5" strokeDasharray="0.9 7.1" />
              <path className="lx-ticks slow" d={t.ring} fill="none" stroke={P.ink} strokeWidth="1.8" strokeDasharray="2 38" opacity="0.75" />
            </>
          )}
          {live.map((s, i) => (
            <g key={i} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`}>
              <g className={`lx-p lx-${t.particle}`} style={{ "--i": i } as CSSProperties}>
                <ParticleShape kind={t.particle} ink={P.ink} />
              </g>
            </g>
          ))}
          {t.live?.(m, P, seed)}
          {/* Pastilles du jour : les d premieres sont allumees */}
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} transform={`translate(${110 + (i - 3) * 17} 294)`} className={i < d ? "lx-pip on" : "lx-pip"}>
              {t.pip(i < d, m, P)}
            </g>
          ))}
        </Layer>
        <div className="lx-rank" title="Rang de favori AniList au moment du drop">
          {card.rank ? (card.rank < 1000 ? `#${card.rank}` : card.rank) : "5k+"}
        </div>
        <div className="lx-name fr-line" style={{ fontSize: fit(card.name, 1.12, 14, 0.8) }}>
          {card.name}
        </div>
        <div className="lx-anime fr-line">
          {card.anime || "—"} · {t.dayWord} {d}
        </div>
        <i className="fr-sheen" />
      </div>
    );
  }

  return { Defs, Card: LuxeCard };
}

/** Arche en plein cintre de x0 a x1, base en yb, naissance de l'arc en ys */
export function archWin(x0: number, x1: number, ys: number, yb: number): string {
  const r = (x1 - x0) / 2;
  return `M${x0} ${yb} V${ys} A${r} ${r} 0 0 1 ${x1} ${ys} V${yb} Z`;
}
