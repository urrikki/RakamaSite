import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../types";
import { HOLIDAY_SKINS } from "./holidays";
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

// ── 1. Polaroid : photo instantanee punaisee sur du liege
function Polaroid({ card, day }: SkinProps) {
  const d = when(card);
  return (
    <div className="sk sk-polaroid" style={{ "--tilt": `${(day - 4) * 0.9}deg` } as CSSProperties}>
      <div className="pol-photo">
        <div className="pol-img">
          <Img card={card} />
          <i className="pol-date">
            &apos;{String(d.getFullYear()).slice(2)} {pad(d.getMonth() + 1)} {pad(d.getDate())}
          </i>
        </div>
        <div className="pol-caption">
          <b>{card.name}</b>
          <span>
            {card.anime} <em>{rankTxt(card)}</em>
          </span>
        </div>
      </div>
      <i className="pol-tape t1" />
      <i className="pol-tape t2" />
    </div>
  );
}

// ── 2. Vitre givree : le givre s'efface sous la souris
function Givre({ card }: SkinProps) {
  return (
    <div className="sk sk-givre">
      <Img card={card} className="gv-img" />
      <div className="gv-frost">
        <Img card={card} className="gv-blur" />
      </div>
      <div className="gv-crystals" />
      <div className="gv-text">
        <b>{card.name}</b>
        <span>{card.anime}</span>
      </div>
      <i className="gv-rank">{rankTxt(card)}</i>
    </div>
  );
}

// ── 3. Cartouche 8 bits : console de poche, 4 tons de vert
function Pixel({ card, day }: SkinProps) {
  return (
    <div className="sk sk-pixel">
      <div className="px-bezel">
        <i className="px-led" />
        <span className="px-brand">DOT MATRIX · NIVEAU {day}</span>
        <div className="px-screen">
          <Img card={card} className="px-img" />
          <div className="px-grid" />
          <div className="px-hud">
            <span>{card.name}</span>
            <span>{rankTxt(card)}</span>
          </div>
        </div>
      </div>
      <div className="px-logo">
        RAKAMA <i>boy</i>
      </div>
      <div className="px-controls">
        <i className="px-dpad" />
        <span className="px-ab">
          <i>B</i>
          <i>A</i>
        </span>
      </div>
      <div className="px-anime">{card.anime}</div>
    </div>
  );
}

// ── 4. Estampe d'Edo : gravure sur bois, cartouche vertical, sceau rouge
function Estampe({ card, day }: SkinProps) {
  return (
    <div className="sk sk-estampe">
      <div className="es-paper">
        <div className="es-img">
          <Img card={card} />
        </div>
        <div className="es-cartouche">
          <b>{card.name}</b>
        </div>
        <div className="es-seal">
          <span>{rankOf(card)}</span>
        </div>
        <div className="es-caption">
          {card.anime} · planche {ROMAN[day - 1]}
        </div>
      </div>
    </div>
  );
}

// ── 5. Avant-premiere : ticket de cinema avec talon detachable
function Ticket({ card, seed }: SkinProps) {
  const salle = (seed % 12) + 1;
  const row = "ABCDEFGHJK"[seed % 10];
  return (
    <div className="sk sk-ticket">
      <div className="tk-main">
        <div className="tk-head">
          <span>AVANT-PREMIÈRE</span>
          <span>SALLE {salle}</span>
        </div>
        <div className="tk-img">
          <Img card={card} />
        </div>
        <div className="tk-title">
          <b>{card.name}</b>
          <span>{card.anime}</span>
        </div>
      </div>
      <div className="tk-stub">
        <span>
          RANG {row} · PLACE {rankOf(card)}
        </span>
        <i className="tk-barcode" />
        <span>ADMIS · 1 PERSONNE · {dmy(card)}</span>
      </div>
    </div>
  );
}

// ── 6. Neo-Tokyo : tubes neon et image qui grésille
function Neon({ card }: SkinProps) {
  return (
    <div className="sk sk-neon">
      <div className="ne-frame">
        <div className="ne-img">
          <Img card={card} />
          <Img card={card} className="ne-ghost" />
          <div className="ne-scan" />
        </div>
      </div>
      <div className="ne-sign">ネオン</div>
      <div className="ne-name">{card.name}</div>
      <div className="ne-anime">{card.anime}</div>
      <div className="ne-rank">{rankTxt(card)}</div>
    </div>
  );
}

// ── 7. Planche de manga : trames, cases, bulle et onomatopee
function Manga({ card }: SkinProps) {
  return (
    <div className="sk sk-manga">
      <div className="mg-panel mg-big">
        <Img card={card} className="mg-img" />
        <div className="mg-tone" />
        <div className="mg-speed" />
      </div>
      <div className="mg-panel mg-zoom">
        <Img card={card} className="mg-img" />
        <div className="mg-tone" />
      </div>
      <div className="mg-caption">
        <b>{card.anime}</b>
        <span>{rankTxt(card)}</span>
      </div>
      <div className="mg-bubble">{card.name}</div>
      <div className="mg-sfx">ドン</div>
    </div>
  );
}

// ── 8. Pellicule 35 mm : negatif qui se developpe au survol
function Pellicule({ card, day }: SkinProps) {
  return (
    <div className="sk sk-pellicule">
      <div className="pe-strip">
        <i className="pe-holes l" />
        <i className="pe-holes r" />
        <div className="pe-edge">RAKAMA 400 · {day * 2 + 10}A ▸</div>
        <div className="pe-frame">
          <Img card={card} className="pe-img" />
          <i className="pe-mask" />
        </div>
        <div className="pe-edge">◂ {day * 2 + 11} · {rankTxt(card)}</div>
      </div>
      <div className="pe-label">
        <b>{card.name}</b>
        <span>{card.anime}</span>
      </div>
    </div>
  );
}

// ── 9. Arcanes : carte de tarot ornee d'or, arcane = jour de la semaine
function Tarot({ card, day }: SkinProps) {
  return (
    <div className="sk sk-tarot">
      <div className="ta-frame" />
      <div className="ta-num">{ROMAN[day - 1]}</div>
      <div className="ta-window">
        <Img card={card} />
      </div>
      <div className="ta-title">{card.name}</div>
      <div className="ta-anime">
        {card.anime} · {rankTxt(card)}
      </div>
      <div className="ta-orbs">
        <i className="sun" />
        <i className="moon" />
      </div>
    </div>
  );
}

// ── 10. Plan d'architecte : cyanotype, cotes et cartouche technique
function Blueprint({ card, day }: SkinProps) {
  return (
    <div className="sk sk-blueprint">
      <div className="bp-img">
        <Img card={card} />
      </div>
      <div className="bp-dim bp-h">
        <span>{180 + rankOf(card) % 120} mm</span>
      </div>
      <div className="bp-dim bp-v">
        <span>{rankOf(card)}</span>
      </div>
      <div className="bp-block">
        <div className="wide">
          <i>SUJET</i>
          <b>{card.name}</b>
        </div>
        <div className="wide">
          <i>PROJET</i>
          <b>{card.anime}</b>
        </div>
        <div>
          <i>PLAN</i>
          <b>N° {rankOf(card)}</b>
        </div>
        <div>
          <i>FEUILLE</i>
          <b>{day}/7</b>
        </div>
      </div>
    </div>
  );
}

// ── 11. Carnet d'aquarelle : bords qui bavent et nuancier
function Aquarelle({ card, day }: SkinProps) {
  return (
    <div className="sk sk-aquarelle" style={{ "--hue": `${day * 48}deg` } as CSSProperties}>
      <div className="aq-img">
        <Img card={card} />
      </div>
      <div className="aq-swatches">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <div className="aq-name">{card.name}</div>
      <div className="aq-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── 12. Round 1 : ecran de jeu de combat
function Versus({ card, day }: SkinProps) {
  const hp = Math.max(8, 100 - Math.round(Math.log10(rankOf(card) + 1) * 22));
  return (
    <div className="sk sk-versus">
      <div className="vs-bg" />
      <div className="vs-img">
        <Img card={card} />
      </div>
      <div className="vs-hud">
        <span className="vs-p1">P1</span>
        <div className="vs-bar">
          <i style={{ width: `${hp}%` }} />
        </div>
        <span className="vs-timer">{99 - day * 7}</span>
      </div>
      <div className="vs-vs">VS</div>
      <div className="vs-name">{card.name}</div>
      <div className="vs-anime">{card.anime}</div>
      <div className="vs-power">
        PUISSANCE <b>{fr(Math.round(9000 / Math.sqrt(rankOf(card))))}</b>
      </div>
    </div>
  );
}

// ── 13. Courrier de Tokyo : timbre dentele et oblitere
function Timbre({ card }: SkinProps) {
  return (
    <div className="sk sk-timbre">
      <div className="tb-paper">
        <div className="tb-img">
          <Img card={card} />
        </div>
        <div className="tb-value">
          {rankOf(card)}
          <small>¥</small>
        </div>
        <div className="tb-name">{card.name}</div>
        <div className="tb-country">RAKAMA · {card.anime}</div>
      </div>
      <div className="tb-cancel">
        <span>TOKYO</span>
        <b>{dmy(card)}</b>
      </div>
      <i className="tb-waves" />
    </div>
  );
}

// ── 14. Vision thermique : le perso en couleurs de chaleur
function Thermique({ card }: SkinProps) {
  const temp = (41.5 - Math.log10(rankOf(card) + 1) * 1.6).toFixed(1);
  return (
    <div className="sk sk-thermique">
      <Img card={card} className="th-img" />
      <div className="th-scan" />
      <div className="th-hud">
        <i className="c tl" />
        <i className="c tr" />
        <i className="c bl" />
        <i className="c br" />
        <i className="th-cross" />
        <span className="th-rec">● THERMO-CAM</span>
      </div>
      <div className="th-scale">
        <span>45°</span>
        <span>20°</span>
      </div>
      <div className="th-temp">{temp.replace(".", ",")} °C</div>
      <div className="th-name">{card.name}</div>
      <div className="th-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── 15. Edition speciale : le perso fait la une
function Journal({ card, day }: SkinProps) {
  return (
    <div className="sk sk-journal">
      <div className="jn-mast">Le Rakama Quotidien</div>
      <div className="jn-meta">
        <span>{when(card).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</span>
        <span>Édition n° {day}</span>
        <span>{rankTxt(card)}</span>
      </div>
      <div className="jn-headline">{card.name} fait la une</div>
      <div className="jn-photo">
        <Img card={card} />
        <i className="jn-dots" />
      </div>
      <div className="jn-caption">{card.anime}</div>
      <div className="jn-cols">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

// ── 16. Kintsugi : fêlures reparees a l'or, uniques pour chaque carte
function Kintsugi({ card, seed }: SkinProps) {
  const rand = rng(seed);
  const cracks: string[] = [];
  for (let k = 0; k < 3; k++) {
    // une fêlure part d'un bord et serpente vers l'interieur
    let x = k === 0 ? 0 : k === 1 ? 100 : 20 + rand() * 60;
    let y = k === 2 ? 0 : 20 + rand() * 80;
    let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
    for (let i = 0; i < 6; i++) {
      x += (k === 0 ? 1 : k === 1 ? -1 : rand() - 0.5) * (8 + rand() * 10);
      y += (rand() - 0.35) * 18;
      d += ` L${Math.max(0, Math.min(100, x)).toFixed(1)} ${Math.max(0, Math.min(140, y)).toFixed(1)}`;
    }
    cracks.push(d);
  }
  return (
    <div className="sk sk-kintsugi">
      <div className="ki-img">
        <Img card={card} />
        <svg className="ki-cracks" viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden>
          {cracks.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </svg>
      </div>
      <div className="ki-name">{card.name}</div>
      <div className="ki-anime">
        {card.anime} · {rankTxt(card)}
      </div>
    </div>
  );
}

// ── 17. Pop art : trames de points et onomatopees
function Comics({ card }: SkinProps) {
  return (
    <div className="sk sk-comics">
      <div className="co-panel">
        <Img card={card} />
        <i className="co-dots" />
      </div>
      <div className="co-caption">Pendant ce temps…</div>
      <div className="co-burst">{rankTxt(card)} !</div>
      <div className="co-name">{card.name}</div>
      <div className="co-anime">{card.anime}</div>
    </div>
  );
}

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
      <div className="sy-sun">
        <Img card={card} />
      </div>
      <i className="sy-mountains" />
      <i className="sy-grid" />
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
        <span className="cs-cover-title">Mixtape</span>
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
      <div className="tn-img">
        <Img card={card} />
      </div>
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
      <div className="or-paper">
        <Img card={card} />
        <i className="or-folds" />
      </div>
      <svg className="or-crane" viewBox="0 0 24 24" aria-hidden>
        <path d="M2 13l7-1 3-8 2 6 8-3-5 7 2 4-6-2-4 4 1-5z" />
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
  polaroid: Polaroid,
  givre: Givre,
  pixel: Pixel,
  estampe: Estampe,
  ticket: Ticket,
  neon: Neon,
  manga: Manga,
  pellicule: Pellicule,
  tarot: Tarot,
  blueprint: Blueprint,
  aquarelle: Aquarelle,
  versus: Versus,
  timbre: Timbre,
  thermique: Thermique,
  journal: Journal,
  kintsugi: Kintsugi,
  comics: Comics,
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
export const SHAPED_SKINS = new Set(["ticket", "timbre"]);
