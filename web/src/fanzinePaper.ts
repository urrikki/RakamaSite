// Couleur du papier des cartes Fanzine punk (semaine « cassette »), au choix de chaque joueur.
// Demande d'Urrikki du 2026-12-14 : jaune par defaut pour lui (la version d'origine),
// blanc pour Sigeir (qui n'aimait pas le jaune), et chacun peut en changer quand il veut.
// Le choix est garde dans le navigateur et pose deux variables CSS sur la page.

import { useEffect, useState } from "react";

export interface Paper {
  id: string;
  label: string;
  a: string;
  b: string;
}

export const PAPERS: Paper[] = [
  { id: "jaune", label: "Jaune fluo", a: "#fff670", b: "#fdee52" },
  { id: "blanc", label: "Blanc", a: "#f4f2ec", b: "#e6e3da" },
  { id: "cyan", label: "Cyan", a: "#7fd8ff", b: "#5cc4f5" },
  { id: "vert", label: "Vert acide", a: "#d4f75a", b: "#bfe93c" },
  { id: "orange", label: "Orange", a: "#ff9f52", b: "#ff8a3a" },
];

const KEY = "rakama.fanzine-paper";
const listeners = new Set<(id: string) => void>();

/** Papier par defaut : blanc pour Sigeir, jaune pour les autres */
const defaultFor = (name?: string) => (name?.toLowerCase().includes("sigeir") ? "blanc" : "jaune");

export function paperOf(name?: string): string {
  const id = localStorage.getItem(KEY);
  return PAPERS.some((p) => p.id === id) ? id! : defaultFor(name);
}

function apply(id: string) {
  const p = PAPERS.find((q) => q.id === id) ?? PAPERS[0];
  const root = document.documentElement.style;
  root.setProperty("--fz-a", p.a);
  root.setProperty("--fz-b", p.b);
}

export function setPaper(id: string) {
  localStorage.setItem(KEY, id);
  apply(id);
  listeners.forEach((l) => l(id));
}

/** Pose le papier du joueur connecte et suit ses changements */
export function useFanzinePaper(name?: string): string {
  const [id, setId] = useState(() => paperOf(name));
  useEffect(() => {
    const cur = paperOf(name);
    setId(cur);
    apply(cur);
    listeners.add(setId);
    return () => {
      listeners.delete(setId);
    };
  }, [name]);
  return id;
}
