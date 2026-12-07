import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../api";
import { useStore } from "../store";
import { toast } from "../toast";
import { sfx } from "../sound";
import { Card } from "./Card";
import { Bursts, type BurstsHandle } from "./Bursts";
import type { Card as CardT, Gift, Me } from "../types";
import "./gifts.css";

// Bandeau des cadeaux du moment (anniversaire, Noel) et revelation de la carte offerte.

export function GiftBanner() {
  const { me, setMe, setCards } = useStore();
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<CardT | null>(null);
  if (!me?.gifts?.length) return shown ? <GiftReveal card={shown} name={me?.name ?? ""} onClose={() => setShown(null)} /> : null;

  const claim = async (g: Gift) => {
    if (busy) return;
    setBusy(true);
    try {
      const r = await api<{ card: CardT | null; user: Me }>(`/game/gifts/${g.key}/claim`, { method: "POST", body: {} });
      setMe(r.user);
      if (r.card) {
        setCards((cs) => [r.card!, ...cs]);
        setShown(r.card);
      } else {
        sfx.jackpot();
        toast(`${g.packs} packs offerts ajoutés !`);
      }
    } catch (e) {
      toast((e as Error).message, true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {me.gifts.map((g) => (
        <section key={g.key} className={`gift-banner is-${g.kind}`}>
          <div className="gift-box" aria-hidden>
            <i className="gift-lid" />
            <i className="gift-ribbon" />
          </div>
          <div className="gift-text">
            <h2>{g.title}</h2>
            <p>
              {g.packs} packs offerts
              {g.myth ? " et un pack anniversaire : une carte Mythique rien que pour toi." : " pour fêter ça."}
            </p>
          </div>
          <button className="btn gold gift-btn" disabled={busy} onClick={() => claim(g)}>
            {busy ? "Ouverture…" : "Ouvrir mon cadeau"}
          </button>
        </section>
      ))}
      {shown && <GiftReveal card={shown} name={me.name} onClose={() => setShown(null)} />}
    </>
  );
}

function GiftReveal({ card, name, onClose }: { card: CardT; name: string; onClose: () => void }) {
  const bursts = useRef<BurstsHandle>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    sfx.charge(1.1);
    const t = setTimeout(() => {
      setOpen(true);
      sfx.jackpot();
      bursts.current?.rain(["#ff2d55", "#ffd36b", "#ffffff", "#ff8fb8"], 260);
      bursts.current?.burst(window.innerWidth / 2, window.innerHeight / 2, ["#ffd36b", "#ff2d55", "#fff"], 220, 1.5);
    }, 1100);
    return () => clearTimeout(t);
  }, []);
  return createPortal(
    <div className="gift-reveal" onClick={open ? onClose : undefined}>
      <div className="gift-rays" />
      <div className="gift-reveal-inner" onClick={(e) => e.stopPropagation()}>
        <div className="gift-reveal-kicker">Pack anniversaire</div>
        <h2>Joyeux anniversaire, {name} !</h2>
        <div className={`gift-reveal-card ${open ? "is-open" : ""}`}>
          <Card card={card} width={320} flipped={!open} />
        </div>
        <p className="muted">Une Mythique offerte : elle porte le sceau d’anniversaire pour toujours.</p>
        <button className="btn gold" onClick={onClose} disabled={!open}>
          Merci !
        </button>
      </div>
      <Bursts ref={bursts} />
    </div>,
    document.body,
  );
}
