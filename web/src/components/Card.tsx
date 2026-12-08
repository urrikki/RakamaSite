import { memo, useMemo, useRef, type CSSProperties } from "react";
import type { Card as CardT } from "../types";
import { RARITY_META, cardFace, isIconCard } from "../types";
import { eventTheme, eventYear } from "../eventThemes";
import { eventName } from "../eventNames";
import { Motif } from "./motifs";
import { SKINS } from "./skins/skins";
import { Fleuron, type Tier } from "./gothic/GothicDefs";
import { RARITY_SKINS } from "./rarity/skins";
import "./card.css";
import "./gothic/gothic.css";
import "./classic.css";
import "./gifts.css";

interface Props {
  card: CardT;
  width?: number;
  interactive?: boolean; // inclinaison 3D a la souris
  flipped?: boolean; // affiche le dos
  lite?: boolean; // moins de particules (grilles)
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

/** Mouvement reduit demande par le systeme : pas d'inclinaison 3D des cartes */
const REDUCED_MOTION = typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function CardImpl({ card, width = 240, interactive = true, flipped = false, lite = false, onClick, className = "", style }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  const onMove = (e: React.PointerEvent) => {
    if (!interactive || !ref.current) return;
    const el = ref.current;
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
      if (!REDUCED_MOTION) {
        el.style.setProperty("--rx", `${(0.5 - py) * 22}deg`);
        el.style.setProperty("--ry", `${(px - 0.5) * 26}deg`);
      }
      el.style.setProperty("--hyp", `${Math.min(1, Math.hypot(px - 0.5, py - 0.5) * 2)}`);
      el.style.setProperty("--bgx", `${40 + px * 20}%`);
      el.style.setProperty("--bgy", `${40 + py * 20}%`);
      el.classList.add("is-active");
    });
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    el.classList.remove("is-active");
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    el.style.setProperty("--mx", "50%");
    el.style.setProperty("--my", "50%");
    el.style.setProperty("--hyp", "0");
  };

  const variant = card.kind === "normal" ? (card.rarity ?? "C") : card.kind;
  const face = card.kind === "normal" ? cardFace(card) : undefined;
  const theme = card.kind === "event" ? eventTheme(card.eventId) : null;
  // Semaines a concept : skin structurellement different (voir components/skins)
  const Skin = theme?.skin ? SKINS[theme.skin] : undefined;

  const vars = {
    "--w": `${width}px`,
    ...(theme ? { "--ev-deep": theme.deep, "--ev-a": theme.a, "--ev-b": theme.b, "--ev-glow": theme.glow } : {}),
    // Recadrage choisi par le joueur (voir FrameEditor)
    ...(card.framing ? { "--img-x": `${card.framing.x}%`, "--img-y": `${card.framing.y}%`, "--img-z": card.framing.z } : {}),
    ...style,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      className={`tcg ${className} ${onClick ? "is-clickable" : ""} ${face === "gothique" ? "is-gothic" : ""} ${isIconCard(card) ? "is-icon" : ""}`}
      data-variant={variant}
      data-face={face}
      data-skin={Skin ? theme?.skin : undefined}
      data-lite={lite ? "" : undefined}
      data-framed={card.framing ? "" : undefined}
      style={vars}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={onClick}
    >
      <div className={`tcg-rot ${flipped ? "is-flipped" : ""}`}>
        <div className="tcg-face tcg-front">
          {card.kind === "legacy" ? (
            <LegacyFace card={card} />
          ) : Skin ? (
            <Skin card={card} day={Math.min(7, Math.max(1, card.evDay ?? 1))} seed={hash(card.uid)} />
          ) : card.kind === "event" ? (
            <EventFace card={card} lite={lite} />
          ) : (
            <NormalFace card={card} />
          )}
          {card.origin === "birthday" && <BirthdaySeal year={card.obtainedAt ? new Date(card.obtainedAt).getFullYear() : null} />}
          <div className="tcg-glare" />
        </div>
        <div className="tcg-face tcg-back">
          <CardBack />
        </div>
      </div>
    </div>
  );
}

export const Card = memo(CardImpl);

// ─────────────────────────────────────────────
// Faces
// ─────────────────────────────────────────────

/** Sceau de cire des Mythiques offertes pour un anniversaire (pas tirees au hasard) */
function BirthdaySeal({ year }: { year: number | null }) {
  const pts = Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2;
    const r = i % 2 ? 19.5 : 21.5;
    return `${(22 + r * Math.cos(a)).toFixed(2)},${(22 + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
  return (
    <div className="bday-seal" title={`Offerte pour l'anniversaire${year ? " " + year : ""}, pas tirée au hasard`}>
      <svg viewBox="0 0 44 44" aria-hidden>
        <polygon points={pts} fill="#9e0c24" />
        <circle cx="22" cy="22" r="17" fill="#d21c3a" stroke="#ffd36b" strokeWidth="1.4" />
        <circle cx="22" cy="22" r="14" fill="none" stroke="#ffd36b" strokeWidth="0.5" strokeDasharray="1.2 1.4" />
        {/* Gateau et bougie */}
        <rect x="14.5" y="15" width="15" height="7.5" rx="1.2" fill="#ffd36b" />
        <path d="M14.5 17 Q16.4 19 18.2 17 T22 17 T25.8 17 T29.5 17 V15.6 Q29.5 15 28.9 15 H15.1 Q14.5 15 14.5 15.6 Z" fill="#fff3cf" />
        <rect x="21.3" y="9.5" width="1.4" height="5.5" fill="#fff3cf" />
        <ellipse cx="22" cy="8.2" rx="1.2" ry="1.9" fill="#ffb02e" />
      </svg>
      <b>{year ?? "ANNIV."}</b>
    </div>
  );
}

function RankMedal({ card }: { card: CardT }) {
  const migration = card.rankSource === "migration";
  return (
    <div className={`tcg-rank ${migration ? "is-migration" : ""}`} title={migration ? "Rang relevé lors de la migration" : "Rang de favori AniList au moment du drop"}>
      <span className="tcg-rank-label">{migration ? "RANG 2026" : "RANG"}</span>
      <span className="tcg-rank-num">{card.rank ? `#${card.rank}` : "#5000+"}</span>
    </div>
  );
}

function Art({ card }: { card: CardT }) {
  return (
    <div className="tcg-art">
      <img src={card.image} alt={card.name} loading="lazy" decoding="async" draggable={false} />
    </div>
  );
}

function Stars({ n }: { n: number }) {
  return (
    <div className="tcg-stars">
      {Array.from({ length: n }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24">
          <path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z" />
        </svg>
      ))}
    </div>
  );
}

/** Couronne de laurier des UR / MYTH du top 100 (remplace le medaillon de rang) */
function IconLaurel({ rank }: { rank: number }) {
  const leaves = Array.from({ length: 7 }, (_, i) => i);
  return (
    <div className="ic-laurel" title="Top 100 AniList">
      <svg viewBox="0 0 100 100" aria-hidden>
        {[-1, 1].map((side) => (
          <g key={side} transform={side === 1 ? "translate(100 0) scale(-1 1)" : undefined}>
            <path d="M50 92 C 26 88, 12 66, 16 34" fill="none" stroke="currentColor" strokeWidth="2.4" />
            {leaves.map((i) => {
              const t = i / 6;
              const x = 50 - 34 * Math.sin(t * 1.9) - 2;
              const y = 90 - t * 58;
              return <ellipse key={i} cx={x} cy={y} rx="5.5" ry="2.6" transform={`rotate(${-40 - t * 60} ${x} ${y})`} />;
            })}
          </g>
        ))}
      </svg>
      <b>#{rank}</b>
      <span>TOP 100</span>
    </div>
  );
}

function IconLayer() {
  return (
    <>
      <div className="ic-ring" />
      <div className="ic-stars">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`s${i}`}>
            <Motif name={i % 3 === 0 ? "crown" : "sparkle"} size={14} />
          </span>
        ))}
      </div>
    </>
  );
}

/** Cadre classique (avant les niches gothiques) : cartes C a SSR, et style au choix des UR / MYTH */
function ClassicFace({ card }: { card: CardT }) {
  const r = card.rarity ?? "C";
  const meta = RARITY_META[r];
  const icon = isIconCard(card);
  return (
    <div className="tcg-normal">
      <div className="tcg-frame" />
      <div className="tcg-window">
        <Art card={card} />
        {icon && <div className="ic-rays" />}
        <div className="tcg-holo" />
        <div className="tcg-glitter" />
        <div className="tcg-shade" />
      </div>
      {icon ? <IconLaurel rank={card.rank!} /> : <RankMedal card={card} />}
      {icon && <IconLayer />}
      <div className="tcg-gem" title={meta.label}>
        <span>{r}</span>
      </div>
      <div className="tcg-plate">
        <div className="tcg-name">{card.name}</div>
        <div className="tcg-anime">{card.anime || "—"}</div>
        <Stars n={meta.stars} />
      </div>
      <div className="tcg-frame-shine" />
    </div>
  );
}

function NormalFace({ card }: { card: CardT }) {
  const face = cardFace(card);
  if (face === "classique") return <ClassicFace card={card} />;
  if (face === "gothique") return <GothicFace card={card} />;
  const Face = RARITY_SKINS[face];
  return <Face card={card} />;
}

/** Rang dans l'oculus : « # » jusqu'a 3 chiffres, sans « # » a 4 chiffres, « 5k+ » sans rang */
function oculusRank(rank: number | null | undefined): { text: string; size: string } {
  if (!rank) return { text: "5k+", size: "0.9em" };
  if (rank < 100) return { text: `#${rank}`, size: "1.15em" };
  if (rank < 1000) return { text: `#${rank}`, size: "0.9em" };
  return { text: String(rank), size: "0.85em" };
}

/** Nom en lettres gothiques : jamais sous 1.1em, points de suspension au-dela */
const gothicNameSize = (name: string) => (name.length <= 14 ? "1.45em" : name.length <= 19 ? "1.25em" : "1.1em");

/** `day` : carte d'evenement (la pastille montre le jour au lieu de la rarete) ; `tier` force la matiere (NOIR) */
export function GothicFace({ card, day, tier }: { card: CardT; day?: number; tier?: Tier }) {
  const r = tier ?? ((card.rarity ?? "C") as Tier);
  const meta = RARITY_META[r === "NOIR" ? "MYTH" : r];
  const icon = isIconCard(card);
  const rank = oculusRank(card.rank);
  const migration = card.rankSource === "migration";
  return (
    <div className="gth" data-tier={r}>
      {/* L'illustration passe sous le cadre, perce d'un arc brise */}
      <div className="gth-window">
        <Art card={card} />
        <div className="gth-glitter" />
        <div className="gth-ray" />
        <div className="gth-shade" />
      </div>
      <svg className="gth-frame" viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
        <use href={`#gth-${r}${icon ? "-icon" : ""}`} />
      </svg>
      <div className="gth-foil" />
      {(r === "MYTH" || r === "NOIR") && (
        <>
          <i className="gth-pulse l" />
          <i className="gth-pulse r" />
        </>
      )}
      {r === "MYTH" && (
        <>
          <i className="gth-flame l" />
          <i className="gth-flame r" />
        </>
      )}
      {icon ? (
        <div className="gth-icon-rank" title="Top 100 AniList" style={{ fontSize: card.rank! < 100 ? "1.15em" : "0.92em" }}>
          #{card.rank}
        </div>
      ) : (
        <div
          className={`gth-rank ${migration ? "is-migration" : ""}`}
          title={migration ? "Rang relevé lors de la migration" : "Rang de favori AniList au moment du drop"}
        >
          <span style={{ fontSize: rank.size }}>{rank.text}</span>
        </div>
      )}
      <div className="gth-tier" title={day ? `Jour ${day} sur 7` : meta.label}>
        {day ? `J${day}` : r}
      </div>
      <div className="gth-name">
        <span style={{ fontSize: gothicNameSize(card.name) }}>{card.name}</span>
      </div>
      <div className="gth-anime">
        <span>{card.anime || "—"}</span>
      </div>
      <div className="gth-fleurs" aria-label={`${meta.stars} sur 6`}>
        {Array.from({ length: meta.stars }, (_, i) => (
          <Fleuron key={i} t={r} />
        ))}
      </div>
      <div className="gth-shine" />
    </div>
  );
}

function EventFace({ card, lite }: { card: CardT; lite: boolean }) {
  const theme = eventTheme(card.eventId);
  const year = eventYear(card.eventId);
  const seed = hash(card.uid);

  // Motifs sur le pourtour du cadre
  const border = useMemo(() => {
    const spots: { x: number; y: number; s: number; rot: number; m: string; d: number }[] = [];
    const per = 6;
    for (let i = 0; i < per; i++) {
      const t = (i + 0.5) / per;
      spots.push({ x: t * 100, y: 0, s: 1, rot: -8 + (i % 3) * 8, m: theme.motifs[i % theme.motifs.length], d: i * 0.4 });
      spots.push({ x: t * 100, y: 100, s: 1, rot: 8 - (i % 3) * 8, m: theme.motifs[(i + 1) % theme.motifs.length], d: i * 0.3 });
    }
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      spots.push({ x: 0, y: t * 100, s: 0.85, rot: (i % 2) * 20 - 10, m: theme.motifs[(i + 2) % theme.motifs.length], d: i * 0.5 });
      spots.push({ x: 100, y: t * 100, s: 0.85, rot: (i % 2) * -20 + 10, m: theme.motifs[i % theme.motifs.length], d: i * 0.35 });
    }
    return spots;
  }, [theme]);

  const particles = useMemo(() => {
    const n = lite ? 5 : 12;
    return Array.from({ length: n }, (_, i) => {
      const h = hash(`${seed}-${i}`);
      return {
        left: (h % 1000) / 10,
        top: ((h >> 10) % 1000) / 10,
        delay: ((h >> 4) % 6000) / 1000,
        dur: 5 + ((h >> 8) % 5000) / 1000,
        size: 0.6 + ((h >> 12) % 100) / 100,
        m: theme.motifs[i % theme.motifs.length],
      };
    });
  }, [seed, lite, theme]);

  return (
    <div className="tcg-event" data-fx={theme.fx}>
      <div className="tcg-ev-frame" />
      <div className="tcg-window">
        <Art card={card} />
        <div className="tcg-ev-holo" />
        <div className="tcg-glitter" />
        <div className="tcg-shade" />
        <div className="tcg-ev-particles">
          {particles.map((p, i) => (
            <span
              key={i}
              style={{
                left: `${p.left}%`,
                top: `${p.top}%`,
                animationDelay: `-${p.delay}s`,
                animationDuration: `${p.dur}s`,
                fontSize: `${p.size}em`,
              }}
            >
              <Motif name={p.m} size={16} />
            </span>
          ))}
        </div>
        {theme.showYear && (
          <div className="tcg-ev-year">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`tcg-ev-burst b${i}`}>
                <Motif name="firework" size={64} />
              </span>
            ))}
            <span className="tcg-ev-year-text">{year}</span>
          </div>
        )}
      </div>
      <div className="tcg-ev-border">
        {[0, 1, 2, 3].map((i) => (
          <span key={`c${i}`} className={`tcg-ev-corner k${i}`}>
            <Motif name={theme.motifs[i % 2 === 0 ? 0 : Math.min(1, theme.motifs.length - 1)]} size={40} />
          </span>
        ))}
        {border.map((b, i) => (
          <span
            key={i}
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              transform: `translate(-50%, -50%) rotate(${b.rot}deg) scale(${b.s})`,
              animationDelay: `${b.d}s`,
              color: i % 3 === 0 ? "var(--ev-b)" : "var(--ev-a)",
            }}
          >
            <Motif name={b.m} size={18} />
          </span>
        ))}
      </div>
      <RankMedal card={card} />
      <div className="tcg-plate tcg-ev-plate">
        <div className="tcg-name">{card.name}</div>
        <div className="tcg-anime">{card.anime || "—"}</div>
        <div className="tcg-ev-ribbon">
          <Motif name={theme.motifs[0]} size={12} />
          <span>{eventName(card.eventId)}</span>
          <Motif name={theme.motifs[0]} size={12} />
        </div>
      </div>
      <div className="tcg-frame-shine" />
    </div>
  );
}

function LegacyFace({ card }: { card: CardT }) {
  return (
    <div className="tcg-legacy">
      <div className="crt-body">
        <div className="crt-screen">
          <div className="crt-picture">
            <img src={card.image} alt={card.name} loading="lazy" decoding="async" draggable={false} />
          </div>
          <div className="crt-scan" />
          <div className="crt-roll" />
          <div className="crt-noise" />
          <div className="crt-vignette" />
          <div className="crt-osd crt-osd-top">
            <span>CH {card.rank ? String(card.rank).padStart(4, "0") : "5000+"}</span>
            <span className="crt-rec">● ARCHIVE</span>
          </div>
          <div className="crt-osd crt-osd-bottom">
            <div className="crt-name">{card.name}</div>
            <div className="crt-anime">{card.anime}</div>
          </div>
          <div className="crt-glass" />
        </div>
        <div className="crt-panel">
          <div className="crt-brand">RAKAMA · DISCORD</div>
          <div className="crt-grille" />
          <div className="crt-knobs">
            <i />
            <i />
          </div>
        </div>
      </div>
      <div className="crt-rank-tag" title="Rang relevé lors de la migration">
        rang {card.rank ? `#${card.rank}` : "#5000+"}
      </div>
    </div>
  );
}

export function CardBack() {
  return (
    <div className="tcg-backface">
      <div className="tcg-back-pattern" />
      <div className="tcg-back-emblem">
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="none" stroke="url(#card-back-emb)" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="36" fill="none" stroke="url(#card-back-emb)" strokeWidth="1" strokeDasharray="2 3" />
          <path d="M50 14l9 27h28L64 57l9 28-23-17-23 17 9-28-23-16h28z" fill="url(#card-back-emb)" opacity=".9" />
        </svg>
        <span>RAKAMA</span>
      </div>
    </div>
  );
}
