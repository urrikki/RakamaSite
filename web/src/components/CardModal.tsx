import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../api";
import { useStore } from "../store";
import { toast } from "../toast";
import { Card } from "./Card";
import { eventName } from "../eventNames";
import { CARD_SKINS, RARITY_META, cardFace, isSkinnable, type Card as CardT, type CardSkin } from "../types";
import { sfx } from "../sound";
import "./modal.css";

const ORIGIN: Record<string, string> = {
  pack: "Pack",
  pity: "Pack (pity)",
  recycle: "Pack bonus de recyclage",
  fusion: "Fusion",
  event: "Pack événement",
  discord: "Discord",
  birthday: "Cadeau d’anniversaire",
};

export default function CardModal({
  card,
  readOnly,
  onClose,
  onPrev,
  onNext,
  position,
}: {
  card: CardT;
  readOnly?: boolean;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  position?: string;
}) {
  const { me, cards: myCards, setCards, setMe, rules } = useStore();
  const [flipped, setFlipped] = useState(false);
  const [confirmGrind, setConfirmGrind] = useState(false);
  const inShowcase = me?.showcase.includes(card.uid) ?? false;

  useEffect(() => {
    setFlipped(false);
    setConfirmGrind(false);
  }, [card.uid]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev?.();
      if (e.key === "ArrowRight") onNext?.();
      if (e.key === "f" || e.key === " ") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  const toggleFav = async () => {
    const on = !card.favorite;
    if (on) sfx.pop();
    setCards((cs) => cs.map((c) => (c.uid === card.uid ? { ...c, favorite: on } : c)));
    try {
      await api(`/game/cards/${card.uid}/favorite`, { body: { on } });
    } catch (e) {
      toast((e as Error).message, true);
      setCards((cs) => cs.map((c) => (c.uid === card.uid ? { ...c, favorite: !on } : c)));
    }
  };

  const toggleShowcase = async () => {
    if (!me) return;
    const next = inShowcase ? me.showcase.filter((u) => u !== card.uid) : [...me.showcase, card.uid];
    if (next.length > 4) return toast("Ton top 4 est plein. Retires-en une d’abord.", true);
    try {
      const r = await api<{ user: typeof me }>("/me", { method: "PATCH", body: { showcase: next } });
      setMe(r.user);
      if (!inShowcase) sfx.pop();
      toast(inShowcase ? "Retirée du top 4" : "Ajoutée au top 4");
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  // UR / MYTH : changer le style du cadre (enregistre sur la carte)
  const setSkin = async (skin: CardSkin) => {
    const prev = card.skin ?? null;
    if (cardFace(card) === skin) return;
    sfx.pop();
    setCards((cs) => cs.map((c) => (c.uid === card.uid ? { ...c, skin } : c)));
    try {
      await api(`/game/cards/${card.uid}/skin`, { body: { skin } });
    } catch (e) {
      toast((e as Error).message, true);
      setCards((cs) => cs.map((c) => (c.uid === card.uid ? { ...c, skin: prev } : c)));
    }
  };

  const grind = async () => {
    if (!confirmGrind) return setConfirmGrind(true);
    try {
      const r = await api<{ gained: number; user: NonNullable<typeof me> }>("/game/cards/grind", { body: { uids: [card.uid] } });
      setMe(r.user);
      setCards((cs) => cs.filter((c) => c.uid !== card.uid));
      sfx.coin();
      toast(`Carte broyée : +${r.gained} points`);
      if (onNext) onNext();
      else if (onPrev) onPrev();
      else onClose();
    } catch (e) {
      toast((e as Error).message, true);
    }
  };

  const rarity = card.kind === "normal" && card.rarity ? RARITY_META[card.rarity] : null;
  const kindLabel = card.kind === "event" ? "Carte événement" : card.kind === "legacy" ? "Carte Archives" : rarity?.label;
  const accent = card.kind === "event" ? "#ff7ad9" : card.kind === "legacy" ? "#c9b89a" : rarity?.color;
  // Fusion : 3 SSR du meme perso donnent une UR. On montre ou on en est.
  const ssrCopies =
    !readOnly && card.kind === "normal" && card.rarity === "SSR"
      ? myCards.filter((c) => c.kind === "normal" && c.rarity === "SSR" && c.charId === card.charId).length
      : 0;

  return createPortal(
    <div className="modal" onClick={onClose}>
      <div className="modal-inner" onClick={(e) => e.stopPropagation()} style={{ "--acc": accent } as React.CSSProperties}>
        <button className="modal-nav prev" disabled={!onPrev} onClick={onPrev} aria-label="Précédente">
          ‹
        </button>
        <div className="modal-card" key={card.uid}>
          <Card card={card} width={380} flipped={flipped} onClick={() => setFlipped((f) => !f)} />
          <div className="modal-hint muted">Clique la carte (ou F) pour la retourner</div>
        </div>
        <div className="modal-info">
          {position && <div className="modal-pos muted mono">{position}</div>}
          <div className="modal-kind" style={{ color: accent }}>
            {kindLabel}
            {rarity && <span className="mono"> · {card.rarity}</span>}
          </div>
          <h2 className="modal-name">{card.name}</h2>
          <div className="modal-anime">{card.anime || "Anime inconnu"}</div>

          <dl className="modal-stats">
            <div>
              <dt>Rang de favori</dt>
              <dd className="mono">
                {card.rank ? `#${card.rank}` : "#5000+"}
                <small>{card.rankSource === "migration" ? "relevé à la migration" : "figé au moment du drop"}</small>
              </dd>
            </div>
            <div>
              <dt>Obtenue</dt>
              <dd>
                {card.obtainedAt ? new Date(card.obtainedAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "Sur Discord"}
                <small>{ORIGIN[card.origin] ?? card.origin}</small>
              </dd>
            </div>
            {card.kind === "event" && (
              <div>
                <dt>Événement</dt>
                <dd>
                  {eventName(card.eventId)}
                  {card.evDay ? <small>pack n° {card.evDay} sur 7 de la semaine</small> : null}
                </dd>
              </div>
            )}
            {ssrCopies > 0 && (
              <div className="wide">
                <dt>Fusion</dt>
                <dd>
                  {ssrCopies}/3 exemplaires SSR de ce perso
                  <small>
                    {ssrCopies >= 2 ? "Encore une SSR de ce perso et elles fusionnent en UR." : "3 SSR identiques fusionnent en UR."}
                  </small>
                  <span className="fuse-bar">
                    <i style={{ width: `${Math.min(100, (ssrCopies / 3) * 100)}%` }} />
                  </span>
                </dd>
              </div>
            )}
            {card.kind === "legacy" && (
              <div className="wide">
                <dt>Archives</dt>
                <dd>
                  <small>Carte d'avant le site, hors rareté, hors fusion et recyclage. Un souvenir de l'époque Discord.</small>
                </dd>
              </div>
            )}
          </dl>

          {!readOnly && isSkinnable(card) && (
            <div className="skin-pick" role="radiogroup" aria-label="Style du cadre">
              <span className="skin-pick-title">Style du cadre</span>
              <div className="skin-pick-list">
                {CARD_SKINS.map((s) => (
                  <button
                    key={s.id}
                    role="radio"
                    aria-checked={cardFace(card) === s.id}
                    className={`skin-chip ${cardFace(card) === s.id ? "is-on" : ""}`}
                    data-skin={s.id}
                    title={s.blurb}
                    onClick={() => setSkin(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!readOnly && (
            <div className="modal-actions">
              <button className={`btn ${card.favorite ? "gold" : "ghost"}`} onClick={toggleFav}>
                {card.favorite ? "★ Favorite" : "☆ Favori"}
              </button>
              <button className={`btn ${inShowcase ? "" : "ghost"}`} onClick={toggleShowcase}>
                {inShowcase ? "Retirer du top 4" : "Mettre dans le top 4"}
              </button>
              {card.kind === "event" && (
                <button className="btn danger" onClick={grind} disabled={card.favorite}>
                  {confirmGrind ? "Confirmer ?" : `Broyer (+${rules?.grindEventPoints ?? 25} pts)`}
                </button>
              )}
            </div>
          )}
          <a className="modal-link muted" href={`https://anilist.co/character/${card.charId}`} target="_blank" rel="noreferrer">
            Voir sur AniList ↗
          </a>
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
