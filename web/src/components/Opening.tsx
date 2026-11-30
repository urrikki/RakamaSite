import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { api } from "../api";
import { useStore } from "../store";
import { toast } from "../toast";
import { Card } from "./Card";
import { Pack, NORMAL_PACK, type PackLook } from "./Pack";
import { ShaderBackdrop, hexToRgb, type BackdropHandle } from "./ShaderBackdrop";
import { Bursts, type BurstsHandle } from "./Bursts";
import { eventTheme } from "../eventThemes";
import { eventName } from "../eventNames";
import { reloadEvents } from "../useEvents";
import { RARITY_META, RARITY_ORDER, isIconCard, type Card as CardT, type OpenResult, type PackResult, type Rarity } from "../types";
import { sfx } from "../sound";
import "./opening.css";

export type OpeningMode = { kind: "normal"; count: number } | { kind: "event"; eventId: string; count: number };

const DRAMATIC: Rarity[] = ["SSR", "UR", "MYTH"];
const LEVEL: Record<string, number> = { C: 0, R: 1, SR: 2, SSR: 4, UR: 5, MYTH: 6 };

function levelOf(c: CardT) {
  return c.kind === "event" ? 2 : (LEVEL[c.rarity ?? "C"] ?? 0);
}

/** Tri du resume : du plus rare au plus commun, puis par rang AniList */
function byRarity(a: CardT, b: CardT) {
  return levelOf(b) - levelOf(a) || (a.rank ?? 1e9) - (b.rank ?? 1e9);
}

function tellOf(c: CardT): string {
  if (c.kind === "event") return "event";
  return c.rarity && ["SR", ...DRAMATIC].includes(c.rarity) ? c.rarity : "none";
}

function colorOf(c: CardT): string {
  if (c.kind === "event") return eventTheme(c.eventId).glow;
  return RARITY_META[c.rarity ?? "C"].color;
}

function bestOf(cards: CardT[]): CardT | undefined {
  return [...cards].sort((a, b) => {
    const ra = a.kind === "event" ? -1 : RARITY_ORDER.indexOf(a.rarity ?? "C");
    const rb = b.kind === "event" ? -1 : RARITY_ORDER.indexOf(b.rarity ?? "C");
    return ra - rb;
  })[0];
}

export default function Opening({ mode, onClose }: { mode: OpeningMode; onClose: () => void }) {
  const { cards: owned, refresh, setMe } = useStore();
  const ownedBefore = useMemo(() => new Set(owned.map((c) => c.charId)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const [result, setResult] = useState<OpenResult | null>(null);
  const [phase, setPhase] = useState<"intro" | "tearing" | "reveal" | "summary">("intro");
  const [packIdx, setPackIdx] = useState(0);
  const [flipped, setFlipped] = useState<boolean[]>([]);
  const [charging, setCharging] = useState<number | null>(null);
  const [tear, setTear] = useState(0);
  // Mode rafale : dechirure et retournements automatiques, pause seulement avant les cartes rares
  const [auto, setAuto] = useState(mode.count >= 5);
  const [showCommons, setShowCommons] = useState(false);
  // Icone (UR / MYTH du top 100) qui vient d'etre revelee : bandeau « TOP 100 »
  const [iconHit, setIconHit] = useState<string | null>(null);

  const backdrop = useRef<BackdropHandle>({ color: [0.55, 0.36, 1], intensity: 0.2, target: 0.6 });
  const bursts = useRef<BurstsHandle>(null);
  const packRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const look: PackLook = useMemo(() => {
    if (mode.kind === "normal") return NORMAL_PACK;
    const t = eventTheme(mode.eventId);
    return { a: t.a, b: t.b, deep: t.deep, glow: t.glow, title: eventName(mode.eventId), subtitle: "1 carte · Événement", motif: t.motifs[0] };
  }, [mode]);

  useEffect(() => {
    backdrop.current.color = hexToRgb(look.glow);
  }, [look]);

  // ── Appel API des l'ouverture de l'ecran
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (mode.kind === "normal") {
          const r = await api<OpenResult>("/game/packs/open", { body: { count: mode.count } });
          if (alive) {
            setResult(r);
            setMe(r.user);
          }
        } else {
          const r = await api<{ cards: CardT[]; user: OpenResult["user"] }>(`/game/events/${mode.eventId}/open`, {
            body: { count: mode.count },
          });
          if (alive) {
            setResult({ packs: r.cards.map((c) => ({ type: "pack", pity: false, cards: [c] })), fusions: [], recycled: [], user: r.user });
            setMe(r.user);
          }
        }
      } catch (e) {
        toast((e as Error).message, true);
        onClose();
      }
    })();
    return () => {
      alive = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const packs: PackResult[] = result?.packs ?? [];
  const pack = packs[packIdx];

  // ── Dechirure du pack
  const doTear = useCallback(() => {
    if (!result || phase !== "intro") return;
    setPhase("tearing");
    sfx.tear();
    const fast = auto ? 0.55 : 1;
    const best = bestOf(pack.cards);
    const color = best ? colorOf(best) : look.glow;
    backdrop.current.color = hexToRgb(color);
    const el = packRef.current!;
    const top = el.querySelector(".pack-top")!;
    const body = el.querySelector(".pack-body")!;
    const r = el.getBoundingClientRect();
    const tl = gsap.timeline({
      onComplete: () => {
        setFlipped(pack.cards.map(() => false));
        setPhase("reveal");
      },
    });
    tl.to({}, { duration: 0.01, onStart: () => setTear(1) })
      .to(top, { x: r.width * 0.9, y: -r.height * 0.35, rotate: 28, opacity: 0, duration: 0.6 * fast, ease: "power2.out" })
      .add(() => {
        bursts.current?.burst(r.left + r.width / 2, r.top + r.height * 0.13, [color, "#ffffff", look.b], 140, 1.1);
        backdrop.current.target = 1.6;
      }, 0.05)
      .fromTo(flashRef.current, { opacity: 0 }, { opacity: 0.85, duration: 0.12, yoyo: true, repeat: 1 }, 0.1)
      .to(body, { y: r.height * 0.5, scale: 0.85, opacity: 0, duration: 0.55 * fast, ease: "power2.in" }, 0.35 * fast)
      .add(() => {
        backdrop.current.target = 0.8;
      }, 0.9 * fast);
  }, [result, phase, pack, look, auto]);

  // Glisser sur le pack pour le dechirer
  const drag = useRef<{ x: number; w: number } | null>(null);
  const onPackDown = (e: React.PointerEvent) => {
    if (!result) return;
    const r = packRef.current!.getBoundingClientRect();
    drag.current = { x: e.clientX, w: r.width };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPackMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const t = Math.max(0, Math.min(1, (e.clientX - drag.current.x) / (drag.current.w * 0.85)));
    setTear(t);
    if (t >= 0.98) {
      drag.current = null;
      doTear();
    }
  };
  const onPackUp = () => {
    if (!drag.current) return;
    drag.current = null;
    if (tear > 0.55) doTear();
    else setTear(0);
  };

  // ── Arrivee des cartes
  useEffect(() => {
    if (phase !== "reveal" || !rowRef.current) return;
    const slots = rowRef.current.querySelectorAll(".reveal-slot");
    gsap.fromTo(
      slots,
      { y: 260, scale: 0.4, opacity: 0, rotate: (i) => (i - 2) * 8 },
      { y: 0, scale: 1, opacity: 1, rotate: 0, duration: auto ? 0.45 : 0.7, stagger: auto ? 0.05 : 0.09, ease: "back.out(1.4)" },
    );
  }, [phase, packIdx]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Retourner une carte
  const flip = useCallback(
    (i: number) => {
      if (phase !== "reveal" || flipped[i] || charging !== null || !pack) return;
      const card = pack.cards[i];
      const slot = rowRef.current?.querySelectorAll<HTMLElement>(".reveal-slot")[i];
      const color = colorOf(card);
      const reveal = () => {
        setFlipped((f) => f.map((v, j) => (j === i ? true : v)));
        const lvl = levelOf(card);
        const icon = isIconCard(card);
        if (icon) {
          setIconHit(card.uid);
          setTimeout(() => setIconHit((u) => (u === card.uid ? null : u)), 2200);
          setTimeout(() => bursts.current?.rain(["#fff6c8", "#ffd36b", "#ff8fd8", "#8fe3ff"], 260), 250);
        }
        if (lvl >= 4) sfx.reveal(icon ? 6 : lvl);
        else sfx.flip(lvl);
        if (!ownedBefore.has(card.charId)) setTimeout(() => sfx.pop(), 180);
        if (slot) {
          const r = slot.getBoundingClientRect();
          const big = card.kind === "normal" && card.rarity && DRAMATIC.includes(card.rarity);
          const sr = card.rarity === "SR" || card.kind === "event";
          if (big || sr) {
            bursts.current?.burst(r.left + r.width / 2, r.top + r.height / 2, [color, "#ffffff", color], big ? 220 : 80, big ? 1.4 : 0.8);
          }
          if (big) {
            backdrop.current.color = hexToRgb(color);
            backdrop.current.intensity = 2.2;
            gsap.fromTo(stageRef.current, { x: -8 }, { x: 0, duration: 0.5, ease: "elastic.out(1, 0.25)" });
            gsap.fromTo(flashRef.current, { opacity: 0.7, background: color }, { opacity: 0, duration: 0.7 });
            if (card.rarity === "UR" || card.rarity === "MYTH") bursts.current?.rain([color, "#ffffff", "#ffe08a"], 140);
          }
        }
      };
      if (card.kind === "normal" && card.rarity && DRAMATIC.includes(card.rarity)) {
        setCharging(i);
        backdrop.current.target = 1.4;
        const wait = card.rarity === "SSR" ? 650 : 1100;
        sfx.charge(wait / 1000);
        setTimeout(() => {
          setCharging(null);
          reveal();
          backdrop.current.target = 0.9;
        }, wait);
      } else {
        reveal();
      }
    },
    [phase, flipped, charging, pack],
  );

  const flipAll = () => {
    if (!pack) return;
    const order = pack.cards.map((_, i) => i).filter((i) => !flipped[i]);
    let delay = 0;
    for (const i of order) {
      const c = pack.cards[i];
      const dramatic = c.kind === "normal" && c.rarity && DRAMATIC.includes(c.rarity);
      setTimeout(() => flipBypass(i), delay);
      delay += dramatic ? 1400 : auto ? 130 : 260;
    }
  };
  // flip sans le verrou "charging" pour l'enchainement automatique
  const flipRef = useRef(flip);
  flipRef.current = flip;
  const flipBypass = (i: number) => flipRef.current(i);

  const allFlipped = flipped.length > 0 && flipped.every(Boolean);

  const nextPack = () => {
    if (packIdx + 1 < packs.length) {
      setPackIdx(packIdx + 1);
      setTear(0);
      setPhase("intro");
      backdrop.current.target = 0.6;
      backdrop.current.color = hexToRgb(look.glow);
    } else {
      setPhase("summary");
      backdrop.current.target = 0.5;
    }
  };

  // ── Rafale : dechire, retourne et passe au pack suivant tout seul
  useEffect(() => {
    if (!auto || !result) return;
    if (phase === "intro") {
      const t = setTimeout(() => doTear(), 280);
      return () => clearTimeout(t);
    }
    if (phase === "reveal" && pack) {
      if (!flipped.length || charging !== null) return;
      if (!allFlipped) {
        if (flipped.every((f) => !f)) {
          const t = setTimeout(flipAll, 420);
          return () => clearTimeout(t);
        }
        return;
      }
      // Toutes retournees : on laisse admirer plus longtemps les packs avec une carte rare
      const rare = pack.cards.some((c) => levelOf(c) >= 4);
      const t = setTimeout(nextPack, rare ? 1500 : 650);
      return () => clearTimeout(t);
    }
  }); // eslint-disable-line react-hooks/exhaustive-deps

  // Mouvement reduit : les animations GSAP vont 6 fois plus vite
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.globalTimeline.timeScale(6);
    return () => {
      gsap.globalTimeline.timeScale(1);
    };
  }, []);

  // Clavier : espace / entree pour avancer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && phase === "summary") finish();
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (phase === "intro") doTear();
      else if (phase === "reveal") {
        const next = flipped.findIndex((f) => !f);
        if (next >= 0) flip(next);
        else nextPack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const finish = async () => {
    await refresh();
    reloadEvents().catch(() => {});
    onClose();
  };

  // Resume final
  useEffect(() => {
    if (phase !== "summary") return;
    const all = packs.flatMap((p) => p.cards);
    const best = bestOf(all);
    if (best && best.kind === "normal" && (best.rarity === "UR" || best.rarity === "MYTH")) {
      bursts.current?.rain([colorOf(best), "#fff", "#ffe08a"], 200);
    }
    // Duree totale plafonnee : meme 250 cartes arrivent en moins d'une seconde
    gsap.fromTo(".summary-card", { y: 40, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, stagger: { amount: 0.8 }, duration: 0.45, ease: "power3.out" });
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const allCards = packs.flatMap((p) => p.cards);
  // Resume : la meilleure carte en vedette, les communes repliees
  const sorted = [...allCards, ...(result?.fusions.map((f) => f.card) ?? [])].sort(byRarity);
  const hero = sorted[0];
  const rest = sorted.slice(1);
  const notCommon = rest.filter((c) => c.kind !== "normal" || c.rarity !== "C");
  const commons = rest.filter((c) => c.kind === "normal" && c.rarity === "C");
  const tally = RARITY_ORDER.map((r) => ({ r, n: allCards.filter((c) => c.kind === "normal" && c.rarity === r).length })).filter(
    (t) => t.n > 0,
  );

  return createPortal(
    <div className="opening" ref={stageRef}>
      <ShaderBackdrop handle={backdrop} />
      <div className="opening-flash" ref={flashRef} />

      <div className="opening-top">
        {phase !== "summary" && packs.length > 0 && (
          <div className="opening-counter">
            {mode.kind === "event" ? "Pack événement" : pack?.type === "bonus" ? "Pack bonus ♻" : "Pack"} {packIdx + 1} / {packs.length}
            {pack?.pity && <span className="tag pity">Pity : UR garantie</span>}
            {pack?.type === "bonus" && pack.bonusFrom && (
              <span className="tag">Recyclage de {result?.recycled.find((r) => r.rarity === pack.bonusFrom)?.destroyed} cartes {pack.bonusFrom}</span>
            )}
          </div>
        )}
        {phase !== "summary" && result && (
          <div className="opening-controls">
            {packs.length > 1 && (
              <button className={`btn ghost sm ${auto ? "is-on" : ""}`} onClick={() => setAuto((a) => !a)} aria-pressed={auto}>
                {auto ? "Rafale : activée" : "Rafale : désactivée"}
              </button>
            )}
            <button className="btn ghost sm" onClick={() => setPhase("summary")}>
              Aller au résumé
            </button>
          </div>
        )}
      </div>

      {(phase === "intro" || phase === "tearing") && (
        <div className="opening-center">
          <div
            className={`opening-pack ${result ? "ready" : "loading"}`}
            onPointerDown={onPackDown}
            onPointerMove={onPackMove}
            onPointerUp={onPackUp}
            onPointerCancel={onPackUp}
            key={packIdx}
          >
            <Pack ref={packRef} look={pack?.type === "bonus" ? { ...look, title: "BONUS", subtitle: "Recyclage" } : look} width={300} tear={tear} />
          </div>
          <div className="opening-hint">
            {!result ? (
              <>
                <span className="spinner sm" /> Le pack se prépare…
              </>
            ) : phase === "intro" ? (
              <>
                Glisse sur le pack vers la droite pour le déchirer
                <button className="btn sm" onClick={doTear}>
                  Ouvrir
                </button>
              </>
            ) : null}
          </div>
        </div>
      )}

      {phase === "reveal" && pack && (
        <div className="opening-reveal">
          <div className="reveal-row" ref={rowRef} data-count={pack.cards.length}>
            {pack.cards.map((c, i) => (
              <div
                key={c.uid}
                className={`reveal-slot ${flipped[i] ? "is-open" : ""} ${charging === i ? "is-charging" : ""}`}
                data-tell={tellOf(c)}
                style={{ "--tell": colorOf(c) } as React.CSSProperties}
                onClick={() => flip(i)}
              >
                <Card card={c} width={pack.cards.length === 1 ? 330 : 210} flipped={!flipped[i]} interactive={!!flipped[i]} />
                {flipped[i] && !ownedBefore.has(c.charId) && <div className="new-badge">NOUVEAU</div>}
                {iconHit === c.uid && (
                  <div className="icon-flash">
                    <span>TOP 100</span>
                    <b>#{c.rank}</b>
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="reveal-actions">
            {!allFlipped ? (
              <button className="btn ghost" onClick={flipAll}>
                Tout retourner
              </button>
            ) : (
              <button className="btn gold" onClick={nextPack}>
                {packIdx + 1 < packs.length ? `Pack suivant (${packIdx + 2}/${packs.length})` : "Voir le résumé"}
              </button>
            )}
          </div>
        </div>
      )}

      {phase === "summary" && result && (
        <div className="opening-summary">
          <h2 className="title">Résumé</h2>
          <p className="subtitle">
            {allCards.length} carte{allCards.length > 1 ? "s" : ""} obtenue{allCards.length > 1 ? "s" : ""}
            {result.user && <> · il te reste {result.user.points} points</>}
          </p>
          {(result.fusions.length > 0 || result.recycled.length > 0) && (
            <div className="summary-notes">
              {result.recycled.map((r, i) => (
                <div key={i} className="note recycle">
                  ♻ {r.destroyed} cartes {r.rarity} recyclées → 1 pack bonus
                </div>
              ))}
              {result.fusions.map((f, i) => (
                <div key={i} className="note fusion">
                  ✦ Fusion : {f.count}× {f.from} → <b>{f.card.rarity}</b> {f.card.name}
                </div>
              ))}
            </div>
          )}
          {tally.length > 1 && (
            <div className="summary-tally">
              {tally.map((t) => (
                <span key={t.r} style={{ color: RARITY_META[t.r].color }}>
                  <b>{t.n}</b> {t.r}
                </span>
              ))}
            </div>
          )}
          {hero && (
            <div className="summary-hero">
              <div className="summary-card summary-best" style={{ "--tell": colorOf(hero) } as React.CSSProperties}>
                <Card card={hero} width={sorted.length > 1 ? 250 : 300} />
                {!ownedBefore.has(hero.charId) && <div className="new-badge">NOUVEAU</div>}
              </div>
            </div>
          )}
          {notCommon.length > 0 && (
            <div className="summary-grid">
              {notCommon.map((c) => (
                <div key={c.uid} className="summary-card">
                  <Card card={c} width={150} lite />
                  {!ownedBefore.has(c.charId) && <div className="new-badge sm">NOUVEAU</div>}
                </div>
              ))}
            </div>
          )}
          {commons.length > 0 && (
            <div className="summary-commons">
              <button className="btn ghost sm" onClick={() => setShowCommons((v) => !v)} aria-expanded={showCommons}>
                {showCommons ? "Masquer" : "Voir"} les {commons.length} commune{commons.length > 1 ? "s" : ""}
              </button>
              {showCommons && (
                <div className="summary-grid compact">
                  {commons.map((c) => (
                    <div key={c.uid} className="summary-card">
                      <Card card={c} width={110} lite interactive={false} />
                      {!ownedBefore.has(c.charId) && <div className="new-badge sm">NOUVEAU</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          <button className="btn gold" onClick={finish}>
            Terminer
          </button>
        </div>
      )}

      <Bursts ref={bursts} />
    </div>,
    document.body,
  );
}
