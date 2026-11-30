import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { Motif } from "../motifs";
import "./holidays.css";

// ─────────────────────────────────────────────────────────────
// Skins des fetes populaires : chacun a sa propre structure, comme les
// semaines a concept (plus de simple cadre a motifs).
// Tailles en em (1em = largeur de la carte / 22).
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const rankTxt = (c: CardT) => (c.rank ? `#${c.rank}` : "#5000+");
const yearOf = (c: CardT) => c.eventId?.match(/(\d{4})$/)?.[1] ?? String(new Date().getFullYear());

function Img({ card, className }: { card: CardT; className?: string }) {
  return <img className={className} src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />;
}

// ── Thanksgiving : bocal de recolte, etiquette kraft et feuilles d'automne
function Thanksgiving({ card }: P) {
  return (
    <div className="sk sk-thanks">
      {[0, 1, 2, 3].map((i) => (
        <Motif key={i} name="maple" size={40} className={`tg-leaf l${i}`} />
      ))}
      <div className="tg-jar">
        <div className="tg-glass">
          <Img card={card} />
          <i className="tg-shine" />
        </div>
        <div className="tg-lid" />
        <div className="tg-label">
          <b>{card.name}</b>
          <span>
            Récolte {yearOf(card)} · {card.anime}
          </span>
          <em>{rankTxt(card)}</em>
        </div>
      </div>
    </div>
  );
}

// ── Noel : boule a neige sur socle en bois, la neige tourbillonne au survol
function Noel({ card }: P) {
  return (
    <div className="sk sk-noel">
      <div className="sg-base">
        <div className="sg-plaque">
          <b>{card.name}</b>
          <span>{card.anime}</span>
        </div>
      </div>
      <div className="sg-globe">
        <Img card={card} />
        <i className="sg-snow" />
        <i className="sg-snow s2" />
        <i className="sg-shine" />
      </div>
      <div className="sg-rank">{rankTxt(card)}</div>
    </div>
  );
}

// ── Nouvel An : l'annee ecrite au cierge magique, le perso dans une flute de champagne
function NouvelAn({ card }: P) {
  return (
    <div className="sk sk-nye">
      <i className="ny-burst b1" />
      <i className="ny-burst b2" />
      <i className="ny-burst b3" />
      <div className="ny-year">{yearOf(card)}</div>
      <div className="ny-flute">
        <Img card={card} />
        <i className="ny-bubbles" />
      </div>
      <i className="ny-stem" />
      <div className="ny-name">{card.name}</div>
      <div className="ny-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── Epiphanie : le perso est la feve en porcelaine, sur la galette, sous la couronne
function Epiphanie({ card }: P) {
  return (
    <div className="sk sk-galette">
      <div className="ga-crown">
        <b>{card.name}</b>
      </div>
      <div className="ga-feve">
        <Img card={card} />
        <i className="ga-glaze" />
      </div>
      <div className="ga-anime">
        {card.anime} · fève {rankTxt(card)}
      </div>
    </div>
  );
}

// ── Chandeleur : une crepe dans la poele, le perso dessine a la pate
function Chandeleur({ card }: P) {
  return (
    <div className="sk sk-crepe">
      <i className="cr-handle" />
      <div className="cr-pan">
        <div className="cr-crepe">
          <Img card={card} />
          <i className="cr-lace" />
        </div>
      </div>
      <div className="cr-candle">
        <i />
      </div>
      <div className="cr-name">{card.name}</div>
      <div className="cr-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── Saint-Valentin : lettre d'amour qui sort de son enveloppe scellee
function Valentin({ card }: P) {
  return (
    <div className="sk sk-letter">
      <div className="lv-back" />
      <div className="lv-letter">
        <Img card={card} />
      </div>
      <div className="lv-front">
        <div className="lv-address">
          <span>À l'attention de</span>
          <b>{card.name}</b>
          <span>{card.anime}</span>
        </div>
      </div>
      <div className="lv-seal">♥</div>
      <div className="lv-stamp">{rankTxt(card)}</div>
    </div>
  );
}

// ── Paques : un oeuf peint, motifs en bandes, dans l'herbe
function Paques({ card }: P) {
  return (
    <div className="sk sk-egg">
      <div className="eg-egg">
        <Img card={card} />
        <i className="eg-band top" />
        <i className="eg-band bot" />
        <i className="eg-shine" />
      </div>
      <i className="eg-grass" />
      <div className="eg-name">{card.name}</div>
      <div className="eg-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── Fete de la musique : sur scene, sous les projecteurs, devant la foule
function Musique({ card }: P) {
  return (
    <div className="sk sk-stage">
      <div className="st-img">
        <Img card={card} />
      </div>
      <i className="st-beam b1" />
      <i className="st-beam b2" />
      <i className="st-beam b3" />
      <div className="st-eq">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <i className="st-crowd" />
      <div className="st-marquee">
        <span>EN CONCERT</span>
        <b>{card.name}</b>
      </div>
      <div className="st-anime">
        {card.anime} · 21.06 · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── 14 juillet : cocarde tricolore plissee et rubans
function Juillet({ card }: P) {
  return (
    <div className="sk sk-cocarde">
      <i className="cc-ribbon l" />
      <i className="cc-ribbon r" />
      <div className="cc-rosette">
        <div className="cc-center">
          <Img card={card} />
        </div>
      </div>
      <div className="cc-banner">
        <b>{card.name}</b>
      </div>
      <div className="cc-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── Halloween : portrait hante dans un cadre dore, citrouille et chauves-souris
function Halloween({ card }: P) {
  return (
    <div className="sk sk-haunt">
      <i className="hn-web tl" />
      <i className="hn-web tr" />
      {[0, 1, 2].map((i) => (
        <Motif key={i} name="bat" size={26} className={`hn-bat b${i}`} />
      ))}
      <div className="hn-frame">
        <div className="hn-canvas">
          <Img card={card} />
          <i className="hn-glow" />
        </div>
      </div>
      <div className="hn-plaque">
        <b>{card.name}</b>
        <span>
          {card.anime} · {rankTxt(card)}
        </span>
      </div>
      <i className="hn-pumpkin" />
    </div>
  );
}

export const HOLIDAY_SKINS: Record<string, (p: P) => ReactElement> = {
  thanksgiving: Thanksgiving,
  noel: Noel,
  "nouvel-an": NouvelAn,
  epiphanie: Epiphanie,
  chandeleur: Chandeleur,
  "saint-valentin": Valentin,
  paques: Paques,
  "fete-de-la-musique": Musique,
  "14-juillet": Juillet,
  halloween: Halloween,
};
