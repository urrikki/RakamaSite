import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { HOLIDAY_SKINS } from "./holidays";
import { Arcade } from "./frames/arcade";
import { Jukebox } from "./frames/jukebox";
import { Joaillerie } from "./frames/joaillerie";
import { Enluminure } from "./frames/enluminure";
import { Volcan } from "./frames/volcan";
import { TresorMap } from "./frames/tresormap";
import { Arene } from "./frames/arene";
import { Serre } from "./frames/serre";
import { Steampunk } from "./frames/steampunk";
import { ArtNouveau } from "./frames/artnouveau";
import { Cirque } from "./frames/cirque";
import { Samourai } from "./frames/samourai";
import { Mecha } from "./frames/mecha";
import { Theatre } from "./frames/theatre";
import { Grimoire } from "./frames/grimoire";
import { Glace } from "./frames/glace";
import { Laque } from "./frames/laque";
import "./skins.css";

// ─────────────────────────────────────────────────────────────
// Skins a concept des cartes evenement : une idee par semaine, une carte
// structurellement differente (comme les Archives en ecran cathodique).
// Toutes les tailles sont en em (1em = largeur de la carte / 22).
// `day` = numero du pack dans la semaine (1 a 7) : chaque skin le montre a sa facon.
// ─────────────────────────────────────────────────────────────

export type SkinProps = { card: CardT; day: number; seed: number };

const rankOf = (c: CardT) => c.rank ?? 5000;
const rankTxt = (c: CardT) => (c.rank ? `#${c.rank}` : "#5000+");
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];
const when = (c: CardT) => new Date(c.obtainedAt ?? Date.now());
const pad = (n: number) => String(n).padStart(2, "0");
const dmy = (c: CardT) => {
  const d = when(c);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${String(d.getFullYear()).slice(2)}`;
};
const fr = (n: number) => n.toLocaleString("fr-FR");

/** Petit generateur pseudo-aleatoire deterministe (meme carte = meme dessin) */
function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909);
    s ^= s >>> 16;
    return (s >>> 0) / 4294967296;
  };
}

function Img({ card, className, style }: { card: CardT; className?: string; style?: CSSProperties }) {
  return <img className={className} style={style} src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />;
}

// ── 1. Grimoire : voir frames/grimoire.tsx
// ── 2. Palais de glace : voir frames/glace.tsx
// ── 3. Borne d'arcade : voir frames/arcade.tsx

// ── 4. Laque japonaise : voir frames/laque.tsx
// ── 5. Theatre : voir frames/theatre.tsx
// ── 6. Mecha : voir frames/mecha.tsx
// ── 7. Samourai : voir frames/samourai.tsx
// ── 8. Cirque : voir frames/cirque.tsx
// ── 9. ArtNouveau : voir frames/artnouveau.tsx
// ── 10. Steampunk : voir frames/steampunk.tsx
// ── 11. Serre : voir frames/serre.tsx
// ── 12. Arene : voir frames/arene.tsx
// ── 13. TresorMap : voir frames/tresormap.tsx
// ── 14. Volcan : voir frames/volcan.tsx
// ── 15. Enluminure : voir frames/enluminure.tsx
// ── 16. Joaillerie : voir frames/joaillerie.tsx
// ── 17. Jukebox : voir frames/jukebox.tsx
// ── 18. Abysses : vu par le hublot d'un sous-marin
function Hublot({ card }: SkinProps) {
  return (
    <div className="sk sk-hublot">
      <div className="hb-ring">
        <div className="hb-glass">
          <Img card={card} />
          <i className="hb-caustics" />
          <span className="hb-bubbles">
            {[0, 1, 2, 3, 4].map((i) => (
              <i key={i} style={{ "--i": i } as CSSProperties} />
            ))}
          </span>
        </div>
      </div>
      <div className="hb-gauge">
        PROFONDEUR <b>{fr(rankOf(card) * 2)} m</b>
      </div>
      <div className="hb-name">{card.name}</div>
      <div className="hb-anime">{card.anime}</div>
    </div>
  );
}

// ── 19. Bureau 98 : visionneuse d'un vieil ordinateur
function Bureau({ card }: SkinProps) {
  const slug = card.name.toLowerCase().normalize("NFKD").replace(/[^\w]+/g, "_").slice(0, 14);
  return (
    <div className="sk sk-bureau">
      <div className="bu-win">
        <div className="bu-title">
          <span>{slug}.jpg - Visionneuse</span>
          <i>_</i>
          <i>□</i>
          <i>×</i>
        </div>
        <div className="bu-menu">
          <span>Fichier</span>
          <span>Édition</span>
          <span>Affichage</span>
        </div>
        <div className="bu-view">
          <Img card={card} />
        </div>
        <div className="bu-status">
          <span>{card.name}</span>
          <span>Rang {rankOf(card)}</span>
        </div>
      </div>
      {rankOf(card) <= 300 && (
        <div className="bu-dialog">
          <div className="bu-dtitle">Avertissement</div>
          <p>Ce perso est très populaire ({rankTxt(card)}).</p>
          <span className="bu-ok">OK</span>
        </div>
      )}
      <div className="bu-taskbar">
        <span className="bu-start">Démarrer</span>
        <span className="bu-task">{card.anime}</span>
        <span className="bu-clock">{`${pad(when(card).getHours())}:${pad(when(card).getMinutes())}`}</span>
      </div>
    </div>
  );
}

// ── 20. Avis de recherche : la prime grimpe avec la popularite
function Wanted({ card }: SkinProps) {
  const bounty = Math.round(5_000_000 / Math.sqrt(rankOf(card)) / 1000) * 1000;
  return (
    <div className="sk sk-wanted">
      <div className="wa-paper">
        <div className="wa-title">RECHERCHÉ</div>
        <div className="wa-photo">
          <Img card={card} />
        </div>
        <div className="wa-name">{card.name}</div>
        <div className="wa-bounty">
          <small>récompense</small>
          <b>{fr(bounty)} pièces d'or</b>
        </div>
        <div className="wa-anime">vu pour la dernière fois dans {card.anime}</div>
      </div>
      <i className="wa-nail" />
    </div>
  );
}

// ── 21. Face A : pochette de vinyle, le disque depasse
function Vinyle({ card, day }: SkinProps) {
  return (
    <div className="sk sk-vinyle">
      <div className="vi-disc">
        <div className="vi-label">
          <b>{card.name}</b>
          <small>45 tours</small>
        </div>
      </div>
      <div className="vi-sleeve">
        <Img card={card} />
        <i className="vi-wear" />
        <span className="vi-sticker">{rankTxt(card)}</span>
      </div>
      <div className="vi-tracks">
        <b>FACE A</b>
        <ol>
          <li>{card.name}</li>
          <li>{card.anime}</li>
          <li>Piste {day} (inédit)</li>
        </ol>
      </div>
    </div>
  );
}

// ── 22. Atlas celeste : le perso devient une constellation
function Atlas({ card, seed }: SkinProps) {
  const rand = rng(seed);
  const stars = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + rand() * 0.6;
    const r = 38 + rand() * 9;
    return { x: 50 + Math.cos(a) * r, y: 52 + Math.sin(a) * r * 0.95, s: 0.8 + rand() * 1.4 };
  });
  return (
    <div className="sk sk-atlas">
      <div className="at-grid" />
      <div className="at-lens">
        <Img card={card} />
      </div>
      <svg className="at-const" viewBox="0 0 100 140" aria-hidden>
        <polyline points={stars.map((s) => `${s.x.toFixed(1)},${s.y.toFixed(1)}`).join(" ")} />
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.s} />
        ))}
      </svg>
      <div className="at-name">{card.name}</div>
      <div className="at-meta">
        {card.anime} · magnitude {(rankOf(card) / 1000).toFixed(2).replace(".", ",")}
      </div>
    </div>
  );
}

// ── 23. Cahier Seyes : colle au scotch, ecrit a la plume
function Cahier({ card }: SkinProps) {
  return (
    <div className="sk sk-cahier">
      <div className="ca-photo">
        <Img card={card} />
      </div>
      <i className="ca-tape a" />
      <i className="ca-tape b" />
      <div className="ca-name">{card.name}</div>
      <div className="ca-anime">{card.anime}</div>
      <div className="ca-note">{rankOf(card)}e de la classe</div>
      <i className="ca-holes" />
    </div>
  );
}

// ── 24. Outrun 1986 : soleil a rayures, grille et chrome
function Synthwave({ card }: SkinProps) {
  return (
    <div className="sk sk-synth">
      <i className="sy-sunbg" />
      <svg className="sy-mtn" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden>
        <polygon points="0,30 0,16.5 12,9 22,15.6 35,5.4 47,14.4 58,7.8 70,16.5 82,6.6 92,13.5 100,9 100,30" />
        <polyline points="12,9 16,30 M35,5.4 31,30 M35,5.4 40,30 M58,7.8 55,30 M82,6.6 79,30 M82,6.6 87,30" />
      </svg>
      <i className="sy-grid" />
      <div className="sy-img">
        <Img card={card} />
      </div>
      <div className="sy-name">{card.name}</div>
      <div className="sy-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── 25. Passeport : page d'identite, tampons et ligne lisible par machine
function Passeport({ card }: SkinProps) {
  const clean = card.name
    .toUpperCase()
    .normalize("NFKD")
    .replace(/[^A-Z ]/g, "")
    .trim()
    .replace(/\s+/g, "<");
  const l1 = `P<RAK${clean}`.padEnd(30, "<").slice(0, 30);
  const l2 = `${String(rankOf(card)).padStart(6, "0")}<RAK<${dmy(card).replace(/\./g, "")}`.padEnd(30, "<").slice(0, 30);
  return (
    <div className="sk sk-passeport">
      <div className="pa-head">
        <span>PASSEPORT</span>
        <span>RAKAMA</span>
      </div>
      <div className="pa-photo">
        <Img card={card} />
        <i className="pa-holo" />
      </div>
      <dl className="pa-fields">
        <dt>Nom</dt>
        <dd>{card.name}</dd>
        <dt>Œuvre</dt>
        <dd>{card.anime}</dd>
        <dt>N°</dt>
        <dd>{rankOf(card)}</dd>
        <dt>Délivré le</dt>
        <dd>{dmy(card)}</dd>
      </dl>
      <div className="pa-stamp">
        ENTRÉE
        <b>{dmy(card)}</b>
      </div>
      <div className="pa-mrz">
        <span>{l1}</span>
        <span>{l2}</span>
      </div>
    </div>
  );
}

// ── 26. As de coeur : carte a jouer a deux tetes
const SUITS = ["♥", "♠", "♦", "♣"];
function CarteAJouer({ card, seed }: SkinProps) {
  const suit = SUITS[seed % 4];
  const red = suit === "♥" || suit === "♦";
  const idx = rankOf(card) <= 1 ? "A" : String(rankOf(card));
  return (
    <div className={`sk sk-cartejeu ${red ? "red" : ""}`}>
      <div className="cj-corner tl">
        <b>{idx}</b>
        <i>{suit}</i>
      </div>
      <div className="cj-corner br">
        <b>{idx}</b>
        <i>{suit}</i>
      </div>
      <div className="cj-court">
        <div className="cj-half top">
          <Img card={card} />
        </div>
        <div className="cj-half bot">
          <Img card={card} />
        </div>
        <div className="cj-band">
          <b>{card.name}</b>
          <span>{card.anime}</span>
        </div>
      </div>
    </div>
  );
}

// ── 27. Radiographie : rayons X sur le negatoscope
function Radio({ card }: SkinProps) {
  return (
    <div className="sk sk-radio">
      <i className="ra-clip l" />
      <i className="ra-clip r" />
      <div className="ra-film">
        <Img card={card} />
        <span className="ra-marker">R</span>
        <span className="ra-label">
          {card.name.toUpperCase()} · {dmy(card)}
        </span>
      </div>
      <div className="ra-name">{card.name}</div>
      <div className="ra-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── 28. Mur de Shibuya : pochoir, coulures et tag
function Graffiti({ card }: SkinProps) {
  return (
    <div className="sk sk-graffiti">
      <div className="gr-stencil">
        <Img card={card} />
      </div>
      <i className="gr-drips" />
      <div className="gr-tag">{card.name}</div>
      <div className="gr-sticker">{rankTxt(card)}</div>
      <div className="gr-anime">{card.anime}</div>
    </div>
  );
}

// ── 29. Photomaton : quatre poses, quatre eclairages
function Photomaton({ card }: SkinProps) {
  return (
    <div className="sk sk-photomaton">
      <div className="ph-strip">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`ph-shot s${i}`}>
            <Img card={card} />
          </div>
        ))}
        <div className="ph-stamp">{card.name}</div>
      </div>
      <div className="ph-meta">
        <span>{card.anime}</span>
        <span>
          {rankTxt(card)} · {dmy(card)}
        </span>
      </div>
    </div>
  );
}

// ── 30. Risographie : deux encres decalees
function Riso({ card }: SkinProps) {
  return (
    <div className="sk sk-riso">
      <div className="ri-img">
        <div className="ri-layer pink">
          <Img card={card} />
        </div>
        <div className="ri-layer blue">
          <Img card={card} />
        </div>
      </div>
      <div className="ri-title">{card.name}</div>
      <div className="ri-meta">
        {card.anime} — n° {rankOf(card)}
      </div>
      <i className="ri-grain" />
    </div>
  );
}

// ── 31. Boite de dialogue : le perso rejoint l'equipe
function Rpg({ card }: SkinProps) {
  const lvl = Math.max(1, 100 - Math.round(Math.log10(rankOf(card) + 1) * 25));
  return (
    <div className="sk sk-rpg">
      <Img card={card} className="rp-img" />
      <div className="rp-stats">
        <b>NIV. {lvl}</b>
        <span className="rp-hp">
          PV <i style={{ width: `${Math.min(100, lvl + 10)}%` }} />
        </span>
      </div>
      <div className="rp-box">
        <div className="rp-tab">{card.name}</div>
        <p>
          {card.name} rejoint l'équipe !<span>{card.anime}</span>
        </p>
        <i className="rp-arrow">▼</i>
      </div>
    </div>
  );
}

// ── 32. Mixtape : jaquette et cassette audio
function Cassette({ card }: SkinProps) {
  return (
    <div className="sk sk-cassette">
      <div className="cs-cover">
        <Img card={card} />
      </div>
      <div className="cs-shell">
        <div className="cs-label">
          <b>{card.name}</b>
          <span>{card.anime}</span>
          <i className="cs-side">A</i>
        </div>
        <div className="cs-window">
          <i className="cs-reel" />
          <i className="cs-reel" />
        </div>
        <span className="cs-len">C-{rankOf(card) % 90 + 30}</span>
      </div>
    </div>
  );
}

// ── 33. Tableau noir : la rentree, dessin a la craie
function Tableau({ card, day }: SkinProps) {
  return (
    <div className="sk sk-tableau">
      <i className="tn-chalk" />
      <div className="tn-img">
        <Img card={card} />
      </div>
      <i className="tn-magnet l" />
      <i className="tn-magnet r" />
      <div className="tn-name">{card.name}</div>
      <div className="tn-anime">{card.anime}</div>
      <div className="tn-math">
        {rankOf(card)} + {day} = {rankOf(card) + day}
      </div>
      <i className="tn-tray" />
    </div>
  );
}

// ── 34. Ligne Yamanote : chaque perso est une station
function Metro({ card, seed }: SkinProps) {
  return (
    <div className="sk sk-metro">
      <svg className="me-lines" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden>
        <path className="l1" d="M-5 118 C 20 118, 18 96, 40 96 S 70 120, 105 104" />
        <path className="l2" d="M78 -5 C 78 20, 96 30, 96 60 S 70 90, 104 100" />
        <path className="l3" d="M-5 22 C 15 22, 22 8, 44 8 S 70 18, 105 12" />
        <circle cx="40" cy="96" r="2.6" />
        <circle cx="96" cy="60" r="2.6" />
        <circle cx="44" cy="8" r="2.6" />
      </svg>
      <div className="me-img">
        <Img card={card} />
      </div>
      <div className="me-station">
        <span className="me-badge">
          JY
          <b>{(seed % 30) + 1}</b>
        </span>
        <div>
          <b>{card.name}</b>
          <span>
            {card.anime} · {rankTxt(card)}
          </span>
        </div>
      </div>
    </div>
  );
}

// ── 35. Encre de Chine : lavis et sceau rouge
function Encre({ card }: SkinProps) {
  return (
    <div className="sk sk-encre">
      <div className="en-img">
        <Img card={card} />
      </div>
      <div className="en-name">{card.name}</div>
      <div className="en-seal">{rankOf(card)}</div>
      <div className="en-anime">{card.anime}</div>
    </div>
  );
}

// ── 36. Fiche de bibliotheque : tapee, tamponnee
function Fiche({ card, seed }: SkinProps) {
  const cote = `${String.fromCharCode(65 + (seed % 26))}${seed % 900 + 100}.${rankOf(card)}`;
  return (
    <div className="sk sk-fiche">
      <div className="fi-head">
        <span>FICHE N° {rankOf(card)}</span>
        <span>{dmy(card)}</span>
      </div>
      <div className="fi-photo">
        <Img card={card} />
        <i className="fi-clip" />
      </div>
      <dl className="fi-fields">
        <dt>Titre</dt>
        <dd>{card.name}</dd>
        <dt>Œuvre</dt>
        <dd>{card.anime}</dd>
        <dt>Cote</dt>
        <dd>{cote}</dd>
      </dl>
      <div className="fi-stamps">
        <i>RENDU</i>
        <i>{dmy(card)}</i>
      </div>
    </div>
  );
}

// ── 37. Vitrail : verre teinte et plombs
const VT_CELLS = [
  "0,0 38,0 30,26 0,20",
  "38,0 70,0 62,22 30,26",
  "70,0 100,0 100,24 62,22",
  "0,20 30,26 24,52 0,50",
  "30,26 62,22 70,48 24,52",
  "62,22 100,24 100,52 70,48",
  "0,50 24,52 32,80 0,84",
  "24,52 70,48 64,82 32,80",
  "70,48 100,52 100,86 64,82",
  "0,84 32,80 40,112 0,116",
  "32,80 64,82 70,110 40,112",
  "64,82 100,86 100,118 70,110",
  "0,116 40,112 50,140 0,140",
  "40,112 70,110 100,118 100,140 50,140",
];
function Vitrail({ card }: SkinProps) {
  return (
    <div className="sk sk-vitrail">
      <div className="vt-window">
        <Img card={card} />
        <svg className="vt-lead" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden>
          {VT_CELLS.map((p, i) => (
            <polygon key={i} points={p} className={`c${i % 6}`} />
          ))}
        </svg>
        <svg className="vt-oval" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden>
          <ellipse cx="50" cy="52" rx="38" ry="38" />
        </svg>
        <i className="vt-light" />
      </div>
      <div className="vt-name">{card.name}</div>
      <div className="vt-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── 38. Azulejos : carreaux de faience bleu et blanc
function Azulejo({ card }: SkinProps) {
  return (
    <div className="sk sk-azulejo">
      <div className="az-frame">
        <Img card={card} />
      </div>
      <div className="az-banner">
        <b>{card.name}</b>
        <span>
          {card.anime} · {rankTxt(card)}
        </span>
      </div>
    </div>
  );
}

// ── 39. Pliage : papier plie et grue en origami
function Origami({ card, day }: SkinProps) {
  return (
    <div className="sk sk-origami" style={{ "--hue": `${day * 51}deg` } as CSSProperties}>
      <svg className="or-facets" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        <polygon points="0,0 110,0 17.6,18.4" fill="#f2efe0" />
        <polygon points="110,0 220,0 202.4,18.4 17.6,18.4" fill="#e3dfcb" />
        <polygon points="220,0 220,150 202.4,214.9 202.4,18.4" fill="#d4cfb6" />
        <polygon points="0,0 17.6,18.4 17.6,214.9 0,150" fill="#ebe7d5" />
        <polygon points="0,150 17.6,214.9 110,214.9 0,307" fill="#e3dfcb" />
        <polygon points="110,214.9 202.4,214.9 220,150 220,307" fill="#d9d4bd" />
        <polygon points="0,307 110,214.9 220,307" fill="#efebdb" />
        <g fill="none" stroke="#b9b39a" strokeWidth="0.6">
          <path d="M0 0 L17.6 18.4 M220 0 L202.4 18.4 M0 307 L110 214.9 L220 307 M0 150 L17.6 214.9 M220 150 L202.4 214.9 M110 0 L17.6 18.4" />
        </g>
      </svg>
      <div className="or-paper">
        <Img card={card} />
      </div>
      <svg className="or-crane" viewBox="0 0 24 20" aria-hidden>
        <polygon points="12,11 3.5,1 10,10.4" className="f1" />
        <polygon points="12,11 21,2 13.4,10.6" className="f2" />
        <polygon points="6,12 12,11 18,12 12,15.6" className="f3" />
        <polygon points="6,12 2.4,5 7.2,11.6" className="f2" />
        <polygon points="2.4,5 1,7.6 3.4,6.6" className="f3" />
        <polygon points="18,12 23.2,6.4 17,11.2" className="f1" />
      </svg>
      <div className="or-name">{card.name}</div>
      <div className="or-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── 40. Billet de banque : plus le perso est connu, plus il vaut cher
function Billet({ card, seed }: SkinProps) {
  const value = Math.max(50, Math.round(10000 / Math.sqrt(rankOf(card)) / 50) * 50);
  const serial = `${String.fromCharCode(65 + (seed % 26))}${String.fromCharCode(65 + ((seed >> 5) % 26))} ${String(seed % 10000000).padStart(7, "0")}`;
  return (
    <div className="sk sk-billet">
      <div className="bi-head">BANQUE DE RAKAMA</div>
      <div className="bi-oval">
        <Img card={card} />
      </div>
      <div className="bi-value tl">{fr(value)}</div>
      <div className="bi-value br">{fr(value)}</div>
      <div className="bi-name">{card.name}</div>
      <div className="bi-anime">{card.anime}</div>
      <div className="bi-serial">{serial}</div>
    </div>
  );
}

// ── 41. Ecusson brode : point satin et surpiqures
function Broderie({ card }: SkinProps) {
  return (
    <div className="sk sk-broderie">
      <div className="br-patch">
        <div className="br-img">
          <Img card={card} />
          <i className="br-thread" />
        </div>
        <div className="br-name">{card.name}</div>
      </div>
      <div className="br-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── 42. Cinema muet : sepia qui tremble et intertitre Art deco
function AnneesFolles({ card, day }: SkinProps) {
  return (
    <div className="sk sk-folles">
      <div className="af-screen">
        <Img card={card} />
        <i className="af-grain" />
        <i className="af-scratch" />
      </div>
      <div className="af-title">
        <span>~ {card.name} ~</span>
      </div>
      <div className="af-meta">
        {card.anime} · bobine {ROMAN[day - 1]} · {rankTxt(card)}
      </div>
    </div>
  );
}

export const SKINS: Record<string, (p: SkinProps) => ReactElement> = {
  polaroid: Grimoire,
  givre: Glace,
  pixel: Arcade,
  estampe: Laque,
  ticket: Theatre,
  neon: Mecha,
  manga: Samourai,
  pellicule: Cirque,
  tarot: ArtNouveau,
  blueprint: Steampunk,
  aquarelle: Serre,
  versus: Arene,
  timbre: TresorMap,
  thermique: Volcan,
  journal: Enluminure,
  kintsugi: Joaillerie,
  comics: Jukebox,
  hublot: Hublot,
  bureau: Bureau,
  wanted: Wanted,
  vinyle: Vinyle,
  atlas: Atlas,
  cahier: Cahier,
  synthwave: Synthwave,
  passeport: Passeport,
  "carte-a-jouer": CarteAJouer,
  radio: Radio,
  graffiti: Graffiti,
  photomaton: Photomaton,
  riso: Riso,
  rpg: Rpg,
  cassette: Cassette,
  tableau: Tableau,
  metro: Metro,
  encre: Encre,
  fiche: Fiche,
  vitrail: Vitrail,
  azulejo: Azulejo,
  origami: Origami,
  billet: Billet,
  broderie: Broderie,
  "annees-folles": AnneesFolles,
  // Fetes populaires (voir holidays.tsx)
  ...HOLIDAY_SKINS,
};

/** Skins dont la silhouette n'est pas un rectangle arrondi (masque sur la face) */
export const SHAPED_SKINS = new Set<string>();
