import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { useStore } from "../store";
import { useEvents } from "../useEvents";
import { toast } from "../toast";
import { sfx } from "../sound";
import { Card } from "../components/Card";
import { CARD_SKINS, type Card as CardT } from "../types";
import "./ratings.css";

// Avis sur le design des cartes : chaque joueur note de 1 a 5 et dit ce qu'il aime ou non.
// Le bouton « Copier pour Claude » met tous les avis en texte pour refaire les cartes.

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
  group: "event" | "skin";
  preview: Partial<CardT>;
}

export default function Ratings() {
  const { me, cards } = useStore();
  const { data } = useEvents();
  const [ratings, setRatings] = useState<Rating[] | null>(null);
  const [onlyTodo, setOnlyTodo] = useState(false);

  useEffect(() => {
    api<Rating[]>("/game/ratings")
      .then(setRatings)
      .catch((e) => toast((e as Error).message, true));
  }, []);

  const images = useMemo(() => cards.filter((c) => c.kind !== "legacy").map((c) => c.image), [cards]);
  const items: Item[] = useMemo(
    () => [
      ...(data?.events ?? []).map((e) => ({
        id: e.id,
        name: e.name,
        group: "event" as const,
        preview: { kind: "event" as const, rarity: null, eventId: e.id, name: e.name },
      })),
      ...CARD_SKINS.map((s) => ({
        id: `skin-${s.id}`,
        name: `Style ${s.label} (UR / Mythique)`,
        group: "skin" as const,
        preview: { kind: "normal" as const, rarity: "MYTH" as const, skin: s.id, name: s.label },
      })),
    ],
    [data],
  );

  if (!me) return null;
  const byItem = new Map<string, Rating[]>();
  for (const r of ratings ?? []) byItem.set(r.itemId, [...(byItem.get(r.itemId) ?? []), r]);
  const mine = (id: string) => byItem.get(id)?.find((r) => r.userId === me.id);
  const shown = onlyTodo ? items.filter((i) => !mine(i.id)) : items;
  const done = items.filter((i) => mine(i.id)).length;

  const save = async (item: Item, stars: number, comment: string) => {
    try {
      await api(`/game/ratings/${item.id}`, { body: { stars, comment } });
      sfx.pop();
      setRatings((rs) => [
        { userId: me.id, userName: me.name, itemId: item.id, stars, comment, at: Date.now() },
        ...(rs ?? []).filter((r) => !(r.userId === me.id && r.itemId === item.id)),
      ]);
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  const copyAll = async () => {
    const lines = ["# Avis sur les cartes Rakama", ""];
    for (const it of items) {
      const rs = byItem.get(it.id);
      if (!rs?.length) continue;
      lines.push(`## ${it.name} (${it.id})`);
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

  return (
    <div className="page ratings">
      <div className="page-head">
        <div>
          <div className="kicker">Pour améliorer les cartes</div>
          <h1 className="title">Avis</h1>
          <p className="subtitle">
            Note chaque carte et dis ce qui marche ou pas. Tu vois aussi l’avis de l’autre. {done}/{items.length} notées.
          </p>
        </div>
        <div className="rt-tools">
          <button className={`chip ${onlyTodo ? "on" : ""}`} onClick={() => setOnlyTodo((v) => !v)}>
            Pas encore notées
          </button>
          <button className="btn sm" onClick={copyAll} disabled={!ratings?.length}>
            Copier pour Claude
          </button>
        </div>
      </div>

      {!ratings ? (
        <div className="spinner" />
      ) : (
        <div className="rt-list">
          {shown.map((it, i) => (
            <RatingRow
              key={it.id}
              item={it}
              image={images[(i * 7) % Math.max(1, images.length)] ?? ""}
              mine={mine(it.id)}
              others={(byItem.get(it.id) ?? []).filter((r) => r.userId !== me.id)}
              onSave={(s, c) => save(it, s, c)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RatingRow({
  item,
  image,
  mine,
  others,
  onSave,
}: {
  item: Item;
  image: string;
  mine?: Rating;
  others: Rating[];
  onSave: (stars: number, comment: string) => void;
}) {
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [comment, setComment] = useState(mine?.comment ?? "");
  const dirty = stars > 0 && (stars !== mine?.stars || comment.trim() !== (mine?.comment ?? ""));
  const card: CardT = {
    uid: `rt-${item.id}`,
    charId: 0,
    anime: "Aperçu",
    image,
    rank: 42,
    rankSource: "drop",
    eventId: null,
    evDay: 1,
    origin: "pack",
    obtainedAt: null,
    favorite: false,
    kind: "event",
    rarity: null,
    name: item.name,
    ...item.preview,
  } as CardT;

  return (
    <article className={`rt-row ${mine ? "is-done" : ""}`}>
      <div className="rt-card">
        <Card card={card} width={170} lite />
      </div>
      <div className="rt-body">
        <h3>{item.name}</h3>
        <div className="rt-stars" role="radiogroup" aria-label="Ta note">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} role="radio" aria-checked={stars === n} className={n <= stars ? "on" : ""} onClick={() => setStars(n)} title={`${n} sur 5`}>
              ★
            </button>
          ))}
        </div>
        <textarea
          className="input rt-comment"
          placeholder="Ce que tu aimes, ce qui ne va pas (couleurs, lisibilité, animation…)"
          value={comment}
          maxLength={600}
          rows={3}
          onChange={(e) => setComment(e.target.value)}
        />
        <div className="rt-foot">
          <button className="btn sm" disabled={!dirty} onClick={() => onSave(stars, comment.trim())}>
            {mine ? "Mettre à jour" : "Enregistrer"}
          </button>
          {others.map((o) => (
            <div key={o.userId} className="rt-other">
              <b>{o.userName}</b> <span className="rt-other-stars">{"★".repeat(o.stars)}</span>
              {o.comment && <span className="rt-other-text"> · {o.comment}</span>}
            </div>
          ))}
          {!others.length && <span className="muted small">L’autre n’a pas encore noté.</span>}
        </div>
      </div>
    </article>
  );
}
