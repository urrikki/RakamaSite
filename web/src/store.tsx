import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api, getToken, setToken } from "./api";
import type { Card, Me, QuizToday, Recap, Rules } from "./types";

interface Store {
  me: Me | null;
  cards: Card[];
  rules: Rules | null;
  loading: boolean;
  /** Instant de la derniere synchro des points avec le serveur */
  syncedAt: number;
  quizToday: QuizToday | null;
  recap: Recap | null;
  refresh: () => Promise<void>;
  setMe: (m: Me) => void;
  setCards: (fn: (c: Card[]) => Card[]) => void;
  setQuizToday: (q: QuizToday) => void;
  dismissRecap: () => void;
  logout: () => void;
  login: (token: string) => Promise<void>;
}

const Ctx = createContext<Store>(null as never);

type MeResponse = { user: Me; cards: Card[]; rules: Rules; quizToday: QuizToday; recap: Recap | null };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [me, setMeState] = useState<Me | null>(null);
  const [cards, setCardsState] = useState<Card[]>([]);
  const [rules, setRules] = useState<Rules | null>(null);
  const [loading, setLoading] = useState(!!getToken());
  const [syncedAt, setSyncedAt] = useState(Date.now());
  const [quizToday, setQuizToday] = useState<QuizToday | null>(null);
  const [recap, setRecap] = useState<Recap | null>(null);
  // La premiere synchro de la session compte comme une « visite » (recapitulatif cote serveur)
  const firstLoad = useRef(true);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    try {
      const visit = firstLoad.current;
      firstLoad.current = false;
      const d = await api<MeResponse>(visit ? "/me?visit=1" : "/me");
      setMeState(d.user);
      setCardsState(d.cards);
      setRules(d.rules);
      setQuizToday(d.quizToday);
      if (visit) setRecap(d.recap);
      setSyncedAt(Date.now());
    } catch {
      setMeState(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const setMe = useCallback((m: Me) => {
    setMeState(m);
    setSyncedAt(Date.now());
  }, []);
  const setCards = useCallback((fn: (c: Card[]) => Card[]) => setCardsState(fn), []);
  const dismissRecap = useCallback(() => setRecap(null), []);
  const logout = useCallback(() => {
    setToken(null);
    setMeState(null);
    setCardsState([]);
    setRecap(null);
  }, []);
  const login = useCallback(
    async (token: string) => {
      setToken(token);
      setLoading(true);
      firstLoad.current = true;
      await refresh();
    },
    [refresh],
  );

  // Valeur memoisee : les pages ne se re-rendent que si les donnees changent vraiment
  const value = useMemo<Store>(
    () => ({ me, cards, rules, loading, syncedAt, quizToday, recap, refresh, setMe, setCards, setQuizToday, dismissRecap, logout, login }),
    [me, cards, rules, loading, syncedAt, quizToday, recap, refresh, setMe, setCards, dismissRecap, logout, login],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);

/**
 * Points en direct : les points passifs tombent en continu, on les recalcule chaque seconde.
 * Seuls les composants qui affichent les points utilisent ce hook (pas toute l'appli).
 */
export function useLiveMe(): Me | null {
  const { me, rules, syncedAt } = useStore();
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);
  if (!me || !rules) return me;
  const elapsed = Date.now() - syncedAt;
  const firstGap = me.nextPointInMs;
  let gained = 0;
  let nextIn = firstGap - elapsed;
  if (elapsed >= firstGap) {
    gained = 1 + Math.floor((elapsed - firstGap) / rules.msPerPoint);
    nextIn = rules.msPerPoint - ((elapsed - firstGap) % rules.msPerPoint);
  }
  return { ...me, points: me.points + gained, nextPointInMs: nextIn };
}
