import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Win, rankTxt, rng } from "../kit";
import { f2 } from "../trace";
import "./departs-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Grands departs » (id fete-de-la-musique), version du 2026-12-13
// dans la nuit. Le theme de la Fete de la musique est abandonne : cinq
// versions (Lutherie, concert, karaoke, concert, lecteur de musique), jamais
// a 4 chez Urrikki, sans visuel fort a elle. Fin juin, l'ete commence : les
// gares affichent les departs en vacances.
// La phrase : le perso est la destination qui s'affiche au tableau des
// departs de la gare, le soir du grand depart.
// Construction A, modele copie : le tableau d'affichage a palettes des gares
// (split-flap). Ses codes : en-tete jaune « Departs », colonnes heure, numero
// de train, information, voie ; la destination en grandes palettes ; la ligne « desservant »
// qui defile ; l'horloge de gare au-dessus, qui donne la meme heure.
// Image intacte : le tableau occupe le bas, l'horloge le coin du haut.
// Le nom est la destination ; le rang, le numero du train ; le jour, la voie.
// Animation : a l'apparition, les palettes tournent et s'arretent sur le nom
// lettre apres lettre ; elles retournent de temps en temps ; la ligne
// desservant defile, la trotteuse tourne. A la souris, tout le tableau
// retourne.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Une palette : des lettres au hasard puis la bonne ; l'espace reste une palette vide */
function Flap({ ch, k, seed }: { ch: string; k: number; seed: number }) {
  if (ch === " ") return <span className="dp-cell is-blank" />;
  const r = rng(seed * 97 + k * 13 + 1);
  const n = 4 + Math.floor(r() * 4);
  const strip = Array.from({ length: n }, () => ABC[Math.floor(r() * ABC.length)]);
  return (
    <span className="dp-cell">
      <span className="dp-reel" style={{ "--n": n, animationDelay: `${f2(0.3 + k * 0.035)}s` } as CSSProperties}>
        {[...strip, ch].map((c, i) => (
          <b key={i}>{c}</b>
        ))}
      </span>
    </span>
  );
}

function Flaps({ text, seed, from = 0 }: { text: string; seed: number; from?: number }) {
  return (
    <>
      {[...text].map((c, i) => (
        <Flap key={i} ch={c} k={from + i} seed={seed} />
      ))}
    </>
  );
}

/** Coupe le nom en une ou deux lignes de palettes, 12 au plus par ligne si possible */
function lines(name: string): string[] {
  const up = name.toUpperCase();
  if (up.length <= 12 || !up.includes(" ")) return [up];
  const words = up.split(" ");
  let best = [up];
  let worst = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const m = Math.max(a.length, b.length);
    if (m < worst) {
      worst = m;
      best = [a, b];
    }
  }
  return best;
}

/** Horloge de gare : 12 barres, 48 traits, aiguilles sur 21 h 06 */
const TICKS = (() => {
  let bars = "";
  let mins = "";
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const [s, c] = [Math.sin(a), -Math.cos(a)];
    const big = i % 5 === 0;
    const [r0, r1] = big ? [13.2, 17.4] : [16, 17.4];
    const seg = `M${f2(20 + s * r0)} ${f2(20 + c * r0)} L${f2(20 + s * r1)} ${f2(20 + c * r1)} `;
    if (big) bars += seg;
    else mins += seg;
  }
  return { bars, mins };
})();

export function DepartsDefs(): ReactElement {
  return <></>;
}

export function Departs({ card, day, seed }: P) {
  const rows = lines(card.name);
  const longest = Math.max(...rows.map((l) => l.length));
  const size = Math.min(2.3, 20.2 / (longest * 0.84));
  // Comme sur un vrai tableau, le champ destination a un nombre fixe de palettes
  const cols = Math.max(longest, Math.floor(20.2 / (size * 0.84)));
  const rank = rankTxt(card.rank).replace("#", "");
  const via = `Desservant : ${card.anime || "—"} · Rakama-Centre · Gare de l'Événement · `;
  return (
    <div className="sk sk-dp">
      <Win x={0} y={0} w={220} h={307} className="dp-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>

      <svg className="dp-clock" viewBox="0 0 40 40" aria-hidden>
        <circle cx="20" cy="20" r="19" className="dp-rim" />
        <circle cx="20" cy="20" r="18" className="dp-dial" />
        <path d={TICKS.mins} className="dp-min" />
        <path d={TICKS.bars} className="dp-bar" />
        <path d="M20 23.5 L20 9.8" className="dp-hour" transform="rotate(273 20 20)" />
        <path d="M20 24 L20 4.6" className="dp-minute" transform="rotate(36 20 20)" />
        <g className="dp-second">
          <path d="M20 25.5 L20 6.8" />
          <circle cx="20" cy="7.4" r="1.7" />
        </g>
        <circle cx="20" cy="20" r="0.9" className="dp-pin" />
      </svg>

      <div className="dp-board">
        <div className="dp-head">
          <span className="dp-title">
            <svg viewBox="0 0 24 24" aria-hidden>
              <path d="M7 3 H17 C19 3 20 4 20 6 V15 C20 16.6 18.8 17.6 17.4 17.8 L19.5 21 H17.2 L15.5 18 H8.5 L6.8 21 H4.5 L6.6 17.8 C5.2 17.6 4 16.6 4 15 V6 C4 4 5 3 7 3 Z M6.5 6.5 V11 H17.5 V6.5 Z M8 15.3 A1.2 1.2 0 1 0 8 15.31 M16 15.3 A1.2 1.2 0 1 0 16 15.31" />
            </svg>
            Départs
          </span>
          <span className="dp-line" aria-hidden>
            Grandes lignes
          </span>
        </div>
        <div className="dp-meta">
          <span className="dp-col">
            <i>Heure</i>
          <span className="dp-grp dp-time">
            <Flaps text="21" seed={seed} from={0} />
            <em>:</em>
            <Flaps text="06" seed={seed} from={2} />
          </span>
          </span>
          <span className="dp-col">
            <i>Train</i>
            <span className="dp-grp">
              <Flaps text={rank} seed={seed} from={4} />
            </span>
          </span>
          <span className="dp-col">
            <i>Information</i>
            <span className="dp-grp dp-info">
              <Flaps text="A L'HEURE" seed={seed} from={40} />
            </span>
          </span>
          <span className="dp-col">
            <i>Voie</i>
            <span className="dp-grp dp-voie">
              <Flaps text={String(day)} seed={seed} from={9} />
            </span>
          </span>
        </div>
        <div className="dp-dest" style={{ fontSize: `${f2(size)}em` }}>
          {rows.map((l, i) => (
            <div key={i} className="dp-row">
              <Flaps text={l.padEnd(cols, " ")} seed={seed} from={10 + i * 14} />
            </div>
          ))}
        </div>
        <div className="dp-via" aria-hidden>
          <span>
            {via}
            {via}
          </span>
        </div>
      </div>
    </div>
  );
}
