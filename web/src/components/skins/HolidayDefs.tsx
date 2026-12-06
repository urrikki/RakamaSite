import type { ReactElement } from "react";

// Degrades partages par les cartes de fete (definis une seule fois dans la page,
// pour ne pas dupliquer d'identifiants d'une carte a l'autre).
export function HolidayDefs(): ReactElement {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        {/* Noel : etoile d'or */}
        <linearGradient id="no-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a5a08" />
          <stop offset="0.3" stopColor="#f6dc8a" />
          <stop offset="0.5" stopColor="#fff6d6" />
          <stop offset="0.7" stopColor="#d9a12e" />
          <stop offset="1" stopColor="#6b4300" />
        </linearGradient>
        <radialGradient id="no-glow">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.9" />
          <stop offset="0.4" stopColor="#ffd36b" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffd36b" stopOpacity="0" />
        </radialGradient>
        {/* Nouvel An : filets d'or */}
        <linearGradient id="ny-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="220" y2="307">
          <stop offset="0" stopColor="#7a5212" />
          <stop offset="0.25" stopColor="#e8c063" />
          <stop offset="0.5" stopColor="#fff0bf" />
          <stop offset="0.75" stopColor="#c9952f" />
          <stop offset="1" stopColor="#7a5212" />
        </linearGradient>
        {/* Epiphanie : couronne en papier dore, feve en porcelaine */}
        <linearGradient id="ga-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1c2" />
          <stop offset="0.35" stopColor="#f2c661" />
          <stop offset="0.7" stopColor="#d9a13a" />
          <stop offset="1" stopColor="#a8721c" />
        </linearGradient>
        <radialGradient id="ga-porcelain" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e6e0d4" />
        </radialGradient>
      </defs>
    </svg>
  );
}
