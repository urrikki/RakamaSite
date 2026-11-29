import { useEffect, useState } from "react";
import { api } from "../api";
import { useStore } from "../store";
import type { DuelEntry } from "../types";
import "./duel.css";

type Row = { label: string; a: number; b: number; show: (v: number) => string; lowerWins?: boolean };

/** Duel des deux frères : quelques chiffres face à face, avec une barre de rapport de force. */
export function Duel() {
  const { me, cards } = useStore();
  const [data, setData] = useState<DuelEntry[] | null>(null);

  // Recharge quand ta collection change (apres une ouverture)
  useEffect(() => {
    let alive = true;
    api<DuelEntry[]>("/game/duel")
      .then((d) => alive && setData(d))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [cards.length]);

  if (!me || !data || data.length < 2) return null;
  const mine = data.find((d) => d.id === me.id);
  const other = data.find((d) => d.id !== me.id);
  if (!mine || !other) return null;

  const rows: Row[] = [
    { label: "Cartes", a: mine.cards, b: other.cards, show: String },
    { label: "Persos différents", a: mine.unique, b: other.unique, show: String },
    { label: "UR et MYTH", a: mine.top, b: other.top, show: String },
    { label: "Meilleur rang", a: mine.best?.rank ?? 0, b: other.best?.rank ?? 0, show: (v) => (v ? `#${v}` : "—"), lowerWins: true },
    { label: "Série de quiz", a: mine.quizStreak, b: other.quizStreak, show: (v) => `${v} j` },
    { label: "Série d'événement", a: mine.week, b: other.week, show: (v) => `${v}/7` },
  ];

  const diff = mine.unique - other.unique;
  const lead =
    diff > 0
      ? `Tu mènes de ${diff} perso${diff > 1 ? "s" : ""}.`
      : diff < 0
        ? `${other.name} te devance de ${-diff} perso${diff < -1 ? "s" : ""}.`
        : "Égalité parfaite sur les persos.";

  return (
    <section className="duel">
      <div className="duel-head">
        <h2>
          {mine.name} <span className="muted">contre</span> {other.name}
        </h2>
        <span className="muted">{lead}</span>
      </div>
      <div className="duel-rows">
        {rows.map((r) => {
          // Part de la barre : pour le rang, le plus petit gagne (0 = pas encore de carte)
          const va = r.lowerWins ? (r.a ? 1 / r.a : 0) : r.a;
          const vb = r.lowerWins ? (r.b ? 1 / r.b : 0) : r.b;
          const share = va + vb > 0 ? va / (va + vb) : 0.5;
          const win = share > 0.5 ? "a" : share < 0.5 ? "b" : "";
          return (
            <div key={r.label} className="duel-row">
              <span className={`duel-v ${win === "a" ? "win" : ""}`}>{r.show(r.a)}</span>
              <div className="duel-mid">
                <span className="duel-label">{r.label}</span>
                <div className="duel-bar">
                  <i style={{ width: `${share * 100}%` }} />
                </div>
              </div>
              <span className={`duel-v right ${win === "b" ? "win" : ""}`}>{r.show(r.b)}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
