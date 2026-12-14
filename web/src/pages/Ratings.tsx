import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { api } from "../api";
import { useStore } from "../store";
import { useEvents } from "../useEvents";
import { toast } from "../toast";
import { sfx } from "../sound";
import { Card } from "../components/Card";
import { CARD_VERSIONS } from "../cardVersions";
import { eventTheme } from "../eventThemes";
import { persosFor, type Perso } from "../previewPersos";
import type { Card as CardT } from "../types";
import "../components/modal.css";
import "./ratings.css";

// Avis sur le design des cartes : chaque joueur note de 1 a 5 et dit ce qu'il aime ou non.
// Chaque carte se montre animee, avec trois persos au choix (voir previewPersos).
// Trois onglets :
// - A noter : les cartes que Claude vient de refaire (aNoter dans cardVersions) ;
// - A refaire : les autres, tant qu'un joueur leur donne moins de 4 ;
// - Acceptees : 4 ou 5 chez les deux joueurs, ou declaree finie par Urrikki ; on n'y touche plus.
// Le bouton « Copier pour Claude » ne copie que les cartes a noter.

interface Rating {
  userId: string;
  userName: string;
  itemId: string;
  stars: number;
  comment: string;
  at: number;
}

interface Item {
  id: string;
  name: string;
  persos: Perso[];
}

type Tab = "noter" | "refaire" | "ok";
const TABS: { id: Tab; label: string }[] = [
  { id: "noter", label: "À noter" },
  { id: "refaire", label: "À refaire" },
  { id: "ok", label: "Acceptées" },
];

interface Draft {
  stars: number;
  comment: string;
}

const EMPTY: Draft = { stars: 0, comment: "" };
/** Un rang court, un long, un hors classement, et trois jours : tout ce qu'une carte peut afficher */
const RANKS = [68, 1523, null];
const DAYS = [1, 4, 7];

/** La note parle-t-elle de la carte actuelle, et non d'une version remplacee depuis ? */
const isCurrent = (r: Rating) => {
  const v = CARD_VERSIONS[r.itemId];
  return !v || r.at >= new Date(v.since.includes("T") ? v.since : `${v.since}T00:00:00`).getTime();
};

export default function Ratings() {
  const { me } = useStore();
  const { data } = useEvents();
  const [ratings, setRatings] = useState<Rating[] | null>(null);
  const [onlyTodo, setOnlyTodo] = useState(false);
  const [tab, setTab] = useState<Tab | null>(null);
  // Brouillons communs a la liste et a la vue en grand : rien ne se perd en passant de l'une a l'autre
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [open, setOpen] = useState<{ id: string; who: number } | null>(null);

  useEffect(() => {
    api<Rating[]>("/game/ratings")
      .then((rs) => setRatings(rs.filter(isCurrent)))
      .catch((e) => toast((e as Error).message, true));
  }, []);

  const items: Item[] = useMemo(
    () => (data?.events ?? []).map((e, i) => ({ id: e.id, name: CARD_VERSIONS[e.id]?.name ?? e.name, persos: persosFor(i, e.id) })),
    [data],
  );

  if (!me) return null;
  const byItem = new Map<string, Rating[]>();
  for (const r of ratings ?? []) byItem.set(r.itemId, [...(byItem.get(r.itemId) ?? []), r]);
  const mine = (id: string) => byItem.get(id)?.find((r) => r.userId === me.id);
  const others = (id: string) => (byItem.get(id) ?? []).filter((r) => r.userId !== me.id);
  // Les joueurs : tous ceux qui ont deja note une carte, meme une ancienne version
  const players = new Set([me.id, ...(ratings ?? []).map((r) => r.userId)]);
  const tabOf = (id: string): Tab => {
    if (CARD_VERSIONS[id]?.aNoter) return "noter";
    if (CARD_VERSIONS[id]?.accepte) return "ok";
    const rs = byItem.get(id) ?? [];
    const accepted = [...players].every((p) => (rs.find((r) => r.userId === p)?.stars ?? 0) >= 4);
    return accepted ? "ok" : "refaire";
  };
  const count = (t: Tab) => items.filter((i) => tabOf(i.id) === t).length;
  // Par defaut : les cartes a noter s'il y en a, sinon celles a refaire
  const active: Tab = tab ?? (count("noter") ? "noter" : "refaire");
  const inTab = items.filter((i) => tabOf(i.id) === active);
  const shown = onlyTodo ? inTab.filter((i) => !mine(i.id)) : inTab;
  const done = inTab.filter((i) => mine(i.id)).length;
  const toRate = items.filter((i) => tabOf(i.id) === "noter");

  const draftOf = (id: string): Draft => drafts[id] ?? mine(id) ?? EMPTY;
  const edit = (id: string, change: Partial<Draft>) => setDrafts((ds) => ({ ...ds, [id]: { ...draftOf(id), ...change } }));
  const isDirty = (id: string) => {
    const d = drafts[id];
    return !!d && d.stars > 0 && (d.stars !== mine(id)?.stars || d.comment.trim() !== (mine(id)?.comment ?? ""));
  };
  const pending = items.filter((i) => isDirty(i.id)).length;

  const save = async (id: string) => {
    const { stars, comment: raw } = draftOf(id);
    const comment = raw.trim();
    try {
      await api(`/game/ratings/${id}`, { body: { stars, comment } });
      sfx.pop();
      setRatings((rs) => [
        { userId: me.id, userName: me.name, itemId: id, stars, comment, at: Date.now() },
        ...(rs ?? []).filter((r) => !(r.userId === me.id && r.itemId === id)),
      ]);
      setDrafts(({ [id]: _, ...rest }) => rest);
      return true;
    } catch (e) {
      toast((e as Error).message, true);
      return false;
    }
  };

  const copyAll = async () => {
    const lines = ["# Avis sur les cartes Rakama (cartes à noter)", ""];
    for (const it of toRate) {
      const rs = byItem.get(it.id);
      if (!rs?.length) continue;
      lines.push(`## ${it.name} (${it.id})`, `Persos montrés : ${it.persos.map((p) => p.name).join(", ")}`);
      for (const r of rs) lines.push(`- ${r.userName} : ${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}${r.comment ? ` · ${r.comment}` : ""}`);
      lines.push("");
    }
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      toast("Avis copiés : colle-les à Claude pour qu’il refasse les cartes.");
    } catch {
      toast("Copie impossible sur ce navigateur.", true);
    }
  };

  const formFor = (id: string) => ({
    draft: draftOf(id),
    saved: !!mine(id),
    dirty: isDirty(id),
    others: others(id),
    onEdit: (change: Partial<Draft>) => edit(id, change),
  });

  const at = open ? shown.findIndex((i) => i.id === open.id) : -1;
  const current = open && items.find((i) => i.id === open.id);
  const go = (i: number) => (shown[i] ? () => setOpen({ id: shown[i].id, who: 0 }) : undefined);

  return (
    <div className={`page ratings ${open ? "is-studying" : ""}`}>
      <div className="page-head">
        <div>
          <div className="kicker">Pour améliorer les cartes</div>
          <h1 className="title">Avis</h1>
          <p className="subtitle">
            {active === "noter"
              ? "Les cartes que Claude vient de refaire : change de perso sous la carte, clique dessus pour la voir en grand, puis note-la."
              : active === "refaire"
                ? "Les cartes qui n’ont pas encore 4 chez vous deux : Claude les refera, quelques-unes à la fois."
                : "4 ou 5 chez vous deux : ces cartes sont finies, on n’y touche plus."}{" "}
            {done}/{inTab.length} notées par toi
            {pending > 0 && <b className="rt-pending"> · {pending} à enregistrer</b>}
          </p>
        </div>
        <div className="rt-tools">
          <button className={`chip ${onlyTodo ? "on" : ""}`} onClick={() => setOnlyTodo((v) => !v)}>
            Pas encore notées par moi
          </button>
          <button className="btn sm" onClick={copyAll} disabled={!toRate.some((i) => byItem.get(i.id)?.length)}>
            Copier pour Claude
          </button>
        </div>
      </div>

      <div className="rt-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={active === t.id} className={`chip ${active === t.id ? "on" : ""}`} onClick={() => setTab(t.id)}>
            {t.label} <span className="n">{ratings ? count(t.id) : "…"}</span>
          </button>
        ))}
      </div>

      {!ratings ? (
        <div className="spinner" />
      ) : shown.length === 0 ? (
        <p className="muted rt-empty">
          {active === "noter" ? "Rien à noter pour l’instant : Claude n’a pas refait de carte depuis vos dernières notes." : onlyTodo ? "Tu as tout noté ici." : "Aucune carte ici."}
        </p>
      ) : (
        <div className="rt-list">
          {shown.map((it) => (
            <article key={it.id} className={`rt-row ${mine(it.id) ? "is-done" : ""}`}>
              <Stage item={it} width={240} onEnlarge={(who) => setOpen({ id: it.id, who })} />
              <div className="rt-body">
                <h3>{it.name}</h3>
                <RateForm {...formFor(it.id)} onSave={() => save(it.id)} />
              </div>
            </article>
          ))}
        </div>
      )}

      {open && current && (
        <Study
          item={current}
          who={open.who}
          position={at >= 0 ? `${at + 1} / ${shown.length}` : ""}
          onClose={() => setOpen(null)}
          onPrev={go(at - 1)}
          onNext={at >= 0 ? go(at + 1) : undefined}
        >
          <RateForm
            {...formFor(current.id)}
            saveLabel={at >= 0 && shown[at + 1] ? "Enregistrer et voir la suivante" : undefined}
            onSave={async () => {
              const next = at >= 0 ? go(at + 1) : undefined;
              if (await save(current.id)) (next ?? (() => setOpen(null)))();
            }}
          />
        </Study>
      )}
    </div>
  );
}

/** Vrai des que l'element est a l'ecran, faux quand il en est entierement sorti */
function useOnScreen() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => {
        const e = es[es.length - 1];
        setOn((was) => e.isIntersecting && (was || e.intersectionRatio >= 0.3));
      },
      { threshold: [0, 0.3] },
    );
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return [ref, on] as const;
}

/**
 * Carte animee et ses trois persos. Elle n'existe que lorsqu'elle est a l'ecran (52 cartes
 * animees a la fois feraient ramer la page), et se remonte a chaque changement de perso :
 * l'animation d'apparition rejoue donc a chaque fois.
 */
function Stage({ item, width, start = 0, onEnlarge }: { item: Item; width: number; start?: number; onEnlarge?: (who: number) => void }) {
  const [who, setWho] = useState(start);
  const [take, setTake] = useState(0);
  const [ref, on] = useOnScreen();
  const perso = item.persos[who];
  const card = useMemo<CardT>(
    () => ({
      uid: `rt-${item.id}-${who}`,
      charId: 0,
      name: perso.name,
      anime: perso.anime,
      image: perso.image,
      kind: "event",
      rarity: null,
      rank: RANKS[who],
      rankSource: "drop",
      eventId: item.id,
      evDay: DAYS[who],
      origin: "pack",
      obtainedAt: null,
      favorite: false,
    }),
    [item.id, who, perso],
  );

  return (
    <div className="rt-stage">
      <div ref={ref} className="rt-card" style={{ "--w": `${width}px` } as CSSProperties}>
        {on && <Card key={`${who}-${take}`} card={card} width={width} onClick={onEnlarge && (() => onEnlarge(who))} />}
      </div>
      <div className="rt-persos" role="group" aria-label="Perso affiché">
        {item.persos.map((p, i) => (
          <button key={p.name} className="rt-perso" aria-pressed={i === who} title={p.name} onClick={() => setWho(i)}>
            <img src={p.image} alt={p.name} loading="lazy" decoding="async" draggable={false} />
          </button>
        ))}
        <button className="rt-replay" title="Rejouer l’apparition" aria-label="Rejouer l’apparition" onClick={() => setTake((t) => t + 1)}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M19.5 12a7.5 7.5 0 1 1-2.3-5.4M19.8 3.4v4.4h-4.4" />
          </svg>
        </button>
      </div>
    </div>
  );
}

function RateForm({
  draft,
  saved,
  dirty,
  others,
  saveLabel,
  onEdit,
  onSave,
}: {
  draft: Draft;
  saved: boolean;
  dirty: boolean;
  others: Rating[];
  saveLabel?: string;
  onEdit: (change: Partial<Draft>) => void;
  onSave: () => void;
}) {
  return (
    <>
      <div className="rt-stars" role="radiogroup" aria-label="Ta note">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            role="radio"
            aria-checked={draft.stars === n}
            className={n <= draft.stars ? "on" : ""}
            onClick={() => onEdit({ stars: n })}
            title={`${n} sur 5`}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        className="input rt-comment"
        placeholder="Ce que tu aimes, ce qui ne va pas (couleurs, lisibilité, animation…)"
        value={draft.comment}
        maxLength={600}
        rows={4}
        onChange={(e) => onEdit({ comment: e.target.value })}
      />
      <div className="rt-foot">
        <button className="btn sm" disabled={!dirty} onClick={onSave}>
          {saveLabel ?? (saved ? "Mettre à jour" : "Enregistrer")}
        </button>
        {others.map((o) => (
          <div key={o.userId} className="rt-other">
            <b>{o.userName}</b> <span className="rt-other-stars">{"★".repeat(o.stars)}</span>
            {o.comment && <span className="rt-other-text"> · {o.comment}</span>}
          </div>
        ))}
        {!others.length && <span className="muted small">L’autre n’a pas encore noté.</span>}
      </div>
    </>
  );
}

/** Une carte en grand, avec sa note a cote ; fleches pour passer d'une carte a l'autre */
function Study({
  item,
  who,
  position,
  onClose,
  onPrev,
  onNext,
  children,
}: {
  item: Item;
  who: number;
  position: string;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Telephone : la note est sous la carte, on remonte pour voir la carte suivante
  // (accolades obligatoires : scrollTo renvoie une promesse dans les Chrome recents)
  useEffect(() => {
    ref.current?.scrollTo(0, 0);
  }, [item.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if ((e.target as HTMLElement).tagName === "TEXTAREA") return;
      if (e.key === "ArrowLeft") onPrev?.();
      if (e.key === "ArrowRight") onNext?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  return createPortal(
    <div ref={ref} className="modal rt-study" onClick={onClose}>
      <div className="modal-inner" onClick={(e) => e.stopPropagation()} style={{ "--acc": eventTheme(item.id).glow } as CSSProperties}>
        <button className="modal-nav prev" disabled={!onPrev} onClick={onPrev} aria-label="Précédente">
          ‹
        </button>
        <div className="modal-card" key={item.id}>
          <Stage item={item} width={380} start={who} />
        </div>
        <div className="modal-info">
          <div className="modal-pos muted mono">{position}</div>
          <h2 className="modal-name">{item.name}</h2>
          {children}
        </div>
        <button className="modal-nav next" disabled={!onNext} onClick={onNext} aria-label="Suivante">
          ›
        </button>
        <button className="modal-close" onClick={onClose} aria-label="Fermer">
          ✕
        </button>
      </div>
    </div>,
    document.body,
  );
}
