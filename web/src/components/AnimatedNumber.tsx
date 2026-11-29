import { useEffect, useRef, useState } from "react";

/**
 * Nombre qui defile quand il change d'un coup (ouverture de packs, quiz).
 * Les +1 des points passifs s'affichent directement, sans animation.
 */
export function AnimatedNumber({ value, duration = 650 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  const raf = useRef(0);

  useEffect(() => {
    const start = from.current;
    const delta = value - start;
    cancelAnimationFrame(raf.current);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (Math.abs(delta) <= 1 || reduced) {
      from.current = value;
      setShown(value);
      return;
    }
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
      const v = Math.round(start + delta * eased);
      from.current = v;
      setShown(v);
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [value, duration]);

  return <>{shown.toLocaleString("fr-FR")}</>;
}
