import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { api } from "../api";
import { useStore } from "../store";
import { toast } from "../toast";
import { sfx } from "../sound";
import { Card } from "./Card";
import type { Card as CardT, Framing } from "../types";
import "./frame-editor.css";

// ─────────────────────────────────────────────────────────────
// Recadrer l'image d'une carte : on glisse l'image dans sa fenetre, on
// zoome a la molette, au pincement ou au curseur. L'apercu est la vraie
// carte, avec son cadre. Le reglage est enregistre sur la carte (API).
// x, y : decalage en % de la fenetre de l'image ; z : zoom (0.5 a 3).
// ─────────────────────────────────────────────────────────────

const Z_MIN = 0.5;
const Z_MAX = 3;
const NEUTRAL: Framing = { x: 0, y: 0, z: 1 };
const clampZ = (z: number) => Math.min(Z_MAX, Math.max(Z_MIN, z));
const clampXY = (v: number) => Math.min(150, Math.max(-150, v));
const same = (a: Framing, b: Framing) => Math.abs(a.x - b.x) < 0.01 && Math.abs(a.y - b.y) < 0.01 && Math.abs(a.z - b.z) < 0.001;

export default function FrameEditor({ card, onClose }: { card: CardT; onClose: () => void }) {
  const { setCards } = useStore();
  const [f, setF] = useState<Framing>(card.framing ?? NEUTRAL);
  const [saving, setSaving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ f: Framing; dist: number; mid: { x: number; y: number } } | null>(null);
  const width = Math.min(360, Math.round(window.innerWidth * 0.78), Math.round((window.innerHeight - 230) / 1.395));

  /** Taille de la fenetre de l'image, pour convertir des pixels en % */
  const winSize = () => {
    const img = wrap.current?.querySelector<HTMLImageElement>(".tcg-front img");
    return { w: img?.offsetWidth || width, h: img?.offsetHeight || width * 1.395 };
  };

  const snapshot = () => {
    const pts = [...pointers.current.values()];
    const mid = pts.reduce((a, p) => ({ x: a.x + p.x / pts.length, y: a.y + p.y / pts.length }), { x: 0, y: 0 });
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    return { mid, dist };
  };

  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    start.current = { f, ...snapshot() };
    setDragging(true);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId) || !start.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const now = snapshot();
    const s = start.current;
    const { w, h } = winSize();
    const z = s.dist && now.dist ? clampZ((s.f.z * now.dist) / s.dist) : s.f.z;
    setF({ x: clampXY(s.f.x + ((now.mid.x - s.mid.x) / w) * 100), y: clampXY(s.f.y + ((now.mid.y - s.mid.y) / h) * 100), z });
  };
  const onUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    start.current = pointers.current.size ? { f, ...snapshot() } : null;
    if (!pointers.current.size) setDragging(false);
  };

  // Molette : zoom (listener natif pour pouvoir bloquer le defilement de la page)
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      setF((p) => ({ ...p, z: clampZ(p.z * Math.exp(-e.deltaY * 0.0015)) }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const body = same(f, NEUTRAL) ? { reset: true } : f;
      const r = await api<{ framing: Framing | null }>(`/game/cards/${card.uid}/framing`, { body });
      setCards((cs) => cs.map((c) => (c.uid === card.uid ? { ...c, framing: r.framing } : c)));
      sfx.pop();
      toast("Image recadrée");
      onClose();
    } catch (e) {
      toast((e as Error).message, true);
      setSaving(false);
    }
  };

  // Clavier : fleches pour deplacer, + / - pour zoomer, Entree pour garder, Echap pour annuler
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 5 : 1;
      if (e.key === "Escape") onClose();
      else if (e.key === "Enter") save();
      else if (e.key === "ArrowLeft") setF((p) => ({ ...p, x: clampXY(p.x - step) }));
      else if (e.key === "ArrowRight") setF((p) => ({ ...p, x: clampXY(p.x + step) }));
      else if (e.key === "ArrowUp") setF((p) => ({ ...p, y: clampXY(p.y - step) }));
      else if (e.key === "ArrowDown") setF((p) => ({ ...p, y: clampXY(p.y + step) }));
      else if (e.key === "+" || e.key === "=") setF((p) => ({ ...p, z: clampZ(p.z * 1.1) }));
      else if (e.key === "-") setF((p) => ({ ...p, z: clampZ(p.z / 1.1) }));
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  });

  const zoomBy = (k: number) => setF((p) => ({ ...p, z: clampZ(p.z * k) }));
  const changed = !same(f, card.framing ?? NEUTRAL);

  return createPortal(
    <div
      className="fe"
      onClick={(ev) => {
        // Le portail remonte les clics a la fiche de la carte : on les arrete ici
        ev.stopPropagation();
        onClose();
      }}
    >
      <div className="fe-inner" onClick={(e) => e.stopPropagation()}>
        <header className="fe-head">
          <h2>Recadrer l’image</h2>
          <p className="muted">Glisse l’image pour la déplacer. Molette, pincement ou curseur pour zoomer.</p>
        </header>

        <div
          ref={wrap}
          className={`fe-stage ${dragging ? "is-dragging" : ""}`}
          style={{ width }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <Card card={{ ...card, framing: f }} width={width} interactive={false} />
          <div className="fe-grip" aria-hidden>
            <i className="h1" />
            <i className="h2" />
            <i className="v1" />
            <i className="v2" />
          </div>
        </div>

        <div className="fe-zoom">
          <button className="fe-round" onClick={() => zoomBy(1 / 1.15)} aria-label="Dézoomer" disabled={f.z <= Z_MIN}>
            −
          </button>
          <input
            type="range"
            min={Math.log(Z_MIN)}
            max={Math.log(Z_MAX)}
            step={0.01}
            value={Math.log(f.z)}
            onChange={(e) => setF((p) => ({ ...p, z: clampZ(Math.exp(Number(e.target.value))) }))}
            aria-label="Zoom"
            style={{ "--fill": `${((Math.log(f.z) - Math.log(Z_MIN)) / (Math.log(Z_MAX) - Math.log(Z_MIN))) * 100}%` } as React.CSSProperties}
          />
          <button className="fe-round" onClick={() => zoomBy(1.15)} aria-label="Zoomer" disabled={f.z >= Z_MAX}>
            +
          </button>
          <span className="fe-pct mono">{Math.round(f.z * 100)} %</span>
        </div>

        <div className="fe-actions">
          <button className="btn ghost" onClick={() => setF(NEUTRAL)} disabled={same(f, NEUTRAL)}>
            Recentrer
          </button>
          <span className="fe-spacer" />
          <button className="btn ghost" onClick={onClose}>
            Annuler
          </button>
          <button className="btn gold" onClick={save} disabled={saving || !changed}>
            {saving ? "…" : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
