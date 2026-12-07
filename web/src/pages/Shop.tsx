import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { useLiveMe, useStore } from "../store";
import { useEvents } from "../useEvents";
import { Pack, NORMAL_PACK } from "../components/Pack";
import type { OpeningMode } from "../components/Opening";
import { AnimatedNumber } from "../components/AnimatedNumber";
import { Recap } from "../components/Recap";
import { Duel } from "../components/Duel";
import { eventTheme } from "../eventThemes";
import { Motif } from "../components/motifs";
import { RARITY_META } from "../types";
import { useFeed, feedText, timeAgo } from "./Feed";
import { Card } from "../components/Card";
import { GiftBanner } from "../components/Gifts";
import { sfx } from "../sound";
import "./shop.css";
import "./feed.css";

function fmt(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h ? `${h}h ${String(m).padStart(2, "0")}min` : `${m}min ${String(sec).padStart(2, "0")}s`;
}

const RATE_COLS = ["UR", "SSR", "SR", "R", "C"] as const;

// L'ecran d'ouverture (GSAP, WebGL) n'est charge qu'au premier pack ouvert
const Opening = lazy(() => import("../components/Opening"));

export default function Shop() {
  const { rules, quizToday } = useStore();
  const me = useLiveMe();
  const { data: ev } = useEvents();
  const [opening, setOpeningRaw] = useState<OpeningMode | null>(null);
  /** Lancer une ouverture fait claquer le levier de la machine */
  const setOpening = (m: OpeningMode | null) => {
    if (m) sfx.lever();
    setOpeningRaw(m);
  };
  const feed = useFeed(8);
  if (!me || !rules) return null;

  // Les packs offerts (anniversaire, Noel) passent avant les points
  const free = me.freePacks ?? 0;
  const canOpen = free + Math.floor(me.points / rules.packCost);
  const costOf = (n: number) => Math.max(0, n - free) * rules.packCost;
  const toNextPack = rules.packCost - (me.points % rules.packCost);
  const msToNextPack = (toNextPack - 1) * rules.msPerPoint + me.nextPointInMs;
  const progress = 1 - toNextPack / rules.packCost;
  const choices = [1, 2, 5, 10];
  const maxN = Math.min(canOpen, rules.maxPacksPerOpen);

  const current = ev?.events.find((e) => e.id === ev.current);
  const pendingEvents = ev?.events.filter((e) => e.available > 0 && e.id !== ev.current) ?? [];

  return (
    <div className="page shop">
      <Recap eventPacks={ev?.events.reduce((n, e) => n + e.available, 0) ?? 0} />
      <GiftBanner />
      <section className="shop-hero">
        <div className="shop-pack-stage">
          <div className="shop-pack-halo" />
          <Pack look={NORMAL_PACK} width={270} className="shop-pack" />
          <div className="shop-pack-shadow" />
        </div>

        <div className="shop-panel">
          <div className="shop-points">
            <div className="kicker">Tes points</div>
            <div className="shop-points-value">
              <span className="coin big">✦</span>
              <AnimatedNumber value={me.points} />
              <span className="shop-points-packs">
                soit {canOpen} pack{canOpen > 1 ? "s" : ""}
                {free > 0 && <em className="shop-free"> dont {free} offert{free > 1 ? "s" : ""}</em>}
              </span>
            </div>
            <div className="shop-bar">
              <div className="shop-bar-fill" style={{ width: `${progress * 100}%` }} />
            </div>
            <div className="shop-bar-legend">
              <span>
                Prochain pack dans <b>{fmt(msToNextPack)}</b>
              </span>
              <span className="muted">+{rules.pointsPerDay} pts / jour</span>
            </div>
          </div>

          <div className="shop-open">
            <div className="kicker">Ouvrir des packs · {rules.packCost} pts l'unité</div>
            <div className="shop-open-grid">
              {choices.map((n) => (
                <button key={n} className="shop-qty" disabled={n > canOpen} onClick={() => setOpening({ kind: "normal", count: n })}>
                  <span className="shop-qty-n">×{n}</span>
                  <span className="shop-qty-cost">{costOf(n) ? `${costOf(n)} pts` : "offert"}</span>
                </button>
              ))}
              <button className="shop-qty max" disabled={maxN < 1} onClick={() => setOpening({ kind: "normal", count: maxN })}>
                <span className="shop-qty-n">Max ×{maxN}</span>
                <span className="shop-qty-cost">{costOf(maxN) ? `${costOf(maxN)} pts` : "offert"}</span>
              </button>
            </div>
          </div>

          <div className="shop-pity">
            <div className="shop-pity-head">
              <span className="kicker">Pity UR</span>
              <span className="mono">
                <b>{me.pity}</b> / {rules.pityThreshold}
              </span>
            </div>
            <div className="shop-pity-pips">
              {Array.from({ length: rules.pityThreshold }, (_, i) => (
                <i key={i} className={i < me.pity ? "on" : ""} />
              ))}
            </div>
            <div className="muted small">UR garantie en 5e carte après {rules.pityThreshold} packs sans UR.</div>
          </div>
        </div>
      </section>

      <section className="shop-row">
        {current && (
          <EventTile
            id={current.id}
            name={current.name}
            blurb={current.blurb}
            available={current.available}
            unlocked={current.unlocked}
            onOpen={(n) => setOpening({ kind: "event", eventId: current.id, count: n })}
          />
        )}
        <QuizTile status={quizToday?.status ?? "none"} points={quizToday?.points ?? 0} streak={quizToday?.streak ?? 0} />
        <div className="shop-tile panel rules-tile">
          <div className="kicker">Mécaniques</div>
          <dl className="rules-list">
            <div>
              <dt>Recyclage</dt>
              <dd>
                {rules.recycle.C} C, {rules.recycle.R} R ou {rules.recycle.SR} SR → 1 pack bonus
              </dd>
            </div>
            <div>
              <dt>Fusion</dt>
              <dd>3× la même SSR → UR · 2× la même UR → MYTH</dd>
            </div>
            <div>
              <dt>Favoris</dt>
              <dd>Jamais recyclés ni fusionnés</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="rates panel">
        <div className="kicker">Taux de tirage par carte</div>
        <p className="muted small">Les chances montent carte après carte. Une UR ne peut sortir qu'en 4e ou 5e carte.</p>
        <table className="rates-table">
          <thead>
            <tr>
              <th />
              {RATE_COLS.map((r) => (
                <th key={r} style={{ color: RARITY_META[r].color }}>
                  {r}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(rules.slotRates).map(([slot, rates]) => (
              <tr key={slot}>
                <td>Carte {Number(slot) + 1}</td>
                {RATE_COLS.map((r) => (
                  <td key={r} className={rates[r] ? "" : "zero"}>
                    {rates[r] ? `${rates[r].toLocaleString("fr-FR")} %` : "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {pendingEvents.length > 0 && (
        <section className="shop-pending">
          <div className="kicker">Packs d'événements en attente</div>
          <div className="pending-list">
            {pendingEvents.map((e) => {
              const t = eventTheme(e.id);
              return (
                <button key={e.id} className="pending-item" style={{ "--a": t.a, "--b": t.b } as React.CSSProperties} onClick={() => setOpening({ kind: "event", eventId: e.id, count: e.available })}>
                  <Motif name={t.motifs[0]} size={22} color={t.a} />
                  <span>{e.name}</span>
                  <b>×{e.available}</b>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {feed && feed.length > 0 && (
        <section className="luck">
          <div className="luck-head">
            <div className="kicker">Derniers coups de chance</div>
            <Link to="/fil" className="tile-link">
              Voir tout le fil
            </Link>
          </div>
          <div className="luck-row">
            {feed.map((e) => (
              <div key={e.id} className="luck-item">
                <Card card={e.card} width={140} lite />
                <span>
                  <b>{e.userName}</b> {feedText(e).replace(/ :$/, "")}
                </span>
                <span className="muted">{timeAgo(e.at)}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <Duel />

      {opening && (
        <Suspense fallback={null}>
          <Opening mode={opening} onClose={() => setOpening(null)} />
        </Suspense>
      )}
    </div>
  );
}

function QuizTile({ status, points, streak }: { status: string; points: number; streak: number }) {
  const done = status === "won" || status === "lost";
  return (
    <Link to="/quiz" className={`shop-tile quiz-tile panel ${done ? "is-done" : "is-todo"}`}>
      <div className="kicker">
        Quiz du jour
        {streak > 0 && <span className="quiz-streak">série de {streak} jour{streak > 1 ? "s" : ""}</span>}
      </div>
      <div className="tile-title">Devine l'anime</div>
      {status === "won" ? (
        <p>
          Trouvé aujourd'hui : <b className="gold">+{points} points</b>. Nouvel anime demain à minuit.
        </p>
      ) : status === "lost" ? (
        <p className="muted">Raté aujourd'hui. Nouvel anime demain à minuit, ta série repart de zéro.</p>
      ) : (
        <p className="muted">
          {status === "playing" ? "Partie en cours. " : "Pas encore joué. "}
          Trouve-le dès le 1er indice pour gagner 100 points, soit 1 pack.
        </p>
      )}
      <span className="tile-link">{done ? "Voir la réponse" : status === "playing" ? "Reprendre le quiz" : "Jouer au quiz"}</span>
    </Link>
  );
}

function EventTile({
  id,
  name,
  blurb,
  available,
  unlocked,
  onOpen,
}: {
  id: string;
  name: string;
  blurb: string;
  available: number;
  unlocked: number;
  onOpen: (n: number) => void;
}) {
  const t = eventTheme(id);
  return (
    <div className="shop-tile event-tile panel" style={{ "--a": t.a, "--b": t.b, "--deep": t.deep, "--glow": t.glow } as React.CSSProperties}>
      <div className="event-tile-bg">
        {t.motifs.concat(t.motifs).map((m, i) => (
          <Motif key={i} name={m} size={30 + (i % 3) * 14} className={`et-m et-m${i}`} />
        ))}
      </div>
      <div className="kicker">Événement de la semaine</div>
      <div className="tile-title">{name}</div>
      <p className="muted">{blurb}</p>
      <div className="event-days">
        {Array.from({ length: 7 }, (_, i) => (
          <i key={i} className={i < unlocked ? (i < unlocked - available ? "used" : "ready") : ""} />
        ))}
      </div>
      <div className="event-actions">
        <button className="btn sm" style={{ "--c1": t.a, "--c2": t.b } as React.CSSProperties} disabled={!available} onClick={() => onOpen(1)}>
          {available ? `Ouvrir (${available} dispo)` : "Reviens demain"}
        </button>
        {available > 1 && (
          <button className="btn ghost sm" onClick={() => onOpen(available)}>
            Tout ouvrir
          </button>
        )}
      </div>
    </div>
  );
}
