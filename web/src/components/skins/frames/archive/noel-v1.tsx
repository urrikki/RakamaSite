import type { CSSProperties, ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt, rng, starPts } from "../kit";
import { bez, dir, f2, trace, type Pt } from "../trace";
import "./noel-v1.css";

// ─────────────────────────────────────────────────────────────
// Fete de Noel, version 4 du 2026-12-12.
// Avis : Urrikki 3/5 (« la composition est interessante », mais la ficelle est
// figee et « ca devrait faire un peu plus magique »), Sigeir 2/5.
// Theme : une boule de verre dans le sapin, la nuit. Emotion : l'emerveillement.
//   - partout : le perso, flou et chaud, comme vu a travers les lumieres ;
//     il n'est net que dans la boule, trois fois plus grande qu'avant ;
//   - quatre coins et cotes : branches de sapin enneigees, guirlande allumee,
//     pommes de pin, houx ;
//   - haut gauche : petite boule rouge (rang) ; haut droite : etoile doree ;
//   - bas : etiquette de cadeau nouee a la boule (nom, anime).
// Animation : la boule, la ficelle et l'etiquette se balancent ensemble, une
// poussiere d'or fait le tour du verre, la guirlande clignote, la neige tombe.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const CY = 133;
const R = 99;

/** Branche de sapin : trois epaisseurs d'aiguilles couchees vers la pointe */
function fir(pts: Pt[], len: number, seed: number) {
  const r = rng(seed);
  const s = bez(pts, 46);
  const tones = ["", "", "", ""];
  s.forEach((p, i) => {
    const { t, n } = dir(s, i);
    const k = len * (1 - (i / 46) * 0.62);
    for (let j = 0; j < 8; j++) {
      const side = j % 2 ? 1 : -1;
      const a = 0.5 + r() * 0.75;
      const l = k * (0.7 + r() * 0.5);
      const x = p[0] + (r() - 0.5) * 1.6;
      const y = p[1] + (r() - 0.5) * 1.6;
      const dx = (t[0] * Math.cos(a) + n[0] * side * Math.sin(a)) * l;
      const dy = (t[1] * Math.cos(a) + n[1] * side * Math.sin(a)) * l;
      const tone = j < 3 ? 0 : j < 6 ? 1 : r() < 0.7 ? 2 : 3;
      tones[tone] += `M${f2(x)} ${f2(y)} l${f2(dx)} ${f2(dy)} `;
    }
  });
  return { wood: trace(s.filter((_, i) => i % 6 === 0), false), tones, s };
}
const BRANCHES = [
  fir([[-8, 60], [4, 108], [2, 168]], 17, 3),
  fir([[228, 64], [216, 116], [219, 172]], 17, 4),
  fir([[-10, 306], [10, 262], [2, 200]], 19, 5),
  fir([[230, 306], [210, 262], [218, 200]], 19, 6),
  fir([[-10, -6], [30, 22], [92, 8]], 19, 7),
  fir([[230, -6], [190, 22], [130, 8]], 19, 8),
  fir([[-10, -8], [14, 20], [12, 78]], 19, 9),
  fir([[230, -8], [206, 20], [208, 78]], 19, 10),
  fir([[-10, 312], [30, 288], [78, 300]], 18, 11),
  fir([[230, 312], [190, 288], [142, 300]], 18, 12),
];
/** Neige posee sur le dessus des branches */
const SNOW = [4, 5, 8, 9].map((i, k) => {
  const r = rng(60 + k);
  // Trois amas bombes, qui s'affinent aux deux bouts
  return [[2, 15], [17, 27], [30, 38]]
    .map(([a, b]) => {
      const s = BRANCHES[i].s.slice(a, b + 1);
      const bump = (u: number) => Math.sin(Math.PI * u) ** 0.6;
      const top: Pt[] = s.map((p, j) => [p[0], p[1] - 1 - bump(j / (s.length - 1)) * (3.6 + r() * 1.6)]);
      const low: Pt[] = s.map((p, j) => [p[0], p[1] - 1 + bump(j / (s.length - 1)) * (1 + r() * 2.2)]);
      return trace([...top, ...low.reverse()]);
    })
    .join(" ");
});

/** Guirlande : le fil fait le tour de la carte, une ampoule tous les 19 pas */
const WIRE = bez([[-4, 150], [26, 60], [-12, 10], [70, 16]], 40)
  .concat(bez([[70, 16], [104, 26], [120, 2], [152, 15]], 24).slice(1))
  .concat(bez([[152, 15], [232, 14], [194, 64], [224, 152]], 40).slice(1));
const WIRE2 = [bez([[-4, 190], [20, 236], [-6, 284], [52, 300]], 40), bez([[224, 194], [200, 238], [226, 284], [168, 300]], 40)];
const BULBS = [...WIRE.filter((_, i) => i % 9 === 4), ...WIRE2.flatMap((w) => w.filter((_, i) => i % 9 === 4))];
const WARM = [
  ["#fff6d8", "#ffc24a", "255,178,60"],
  ["#ffe1d6", "#ff4b3a", "255,66,44"],
  ["#f2fff0", "#57d67a", "70,220,120"],
];

/** Lumieres floues de la piece, derriere */
const BOKEH = (() => {
  const r = rng(2412);
  return Array.from({ length: 22 }, (_, i) => ({ x: r() * 220, y: r() * 307, s: 4 + r() * 11, c: i % 4 === 0 ? "#ff5a3c" : i % 4 === 1 ? "#fff0c4" : "#ffc25a", o: 0.3 + r() * 0.45 }));
})();
const FLAKES = (() => {
  const r = rng(77);
  return [0, 1].map((k) => Array.from({ length: 30 }, () => ({ x: r() * 220, y: r() * 307, s: (k ? 0.9 : 0.5) + r() * (k ? 1 : 0.6) })));
})();
const GLITTER = Array.from({ length: 9 }, (_, i) => ({ a: -90 - i * 7.5, d: (i % 3) * 2.4 - 1.4, s: 5.2 - i * 0.46 }));

function Cone({ x, y, a }: { x: number; y: number; a: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <ellipse cx="0" cy="11" rx="8" ry="12" fill="#2a1206" />
      {Array.from({ length: 6 }, (_, j) => {
        const w = [5, 7.4, 8, 7.4, 5.8, 3.4][j];
        return [-1, 0, 1].map((k) => (
          <path key={`${j}${k}`} d={`M${f2(k * w * 0.62 - w * 0.4)} ${f2(j * 3.7)} q${f2(w * 0.4)} 6.4 ${f2(w * 0.8)} 0 q${f2(-w * 0.4)} -2 ${f2(-w * 0.8)} 0 Z`} fill={k === -1 ? "#a96a35" : "#7a4420"} stroke="#200d03" strokeWidth="0.5" />
        ));
      })}
      <path d="M-5 0 q5 -4 10 0 q-5 2.4 -10 0 Z" fill="#fff" opacity="0.9" />
    </g>
  );
}

export function NoelDefs(): ReactElement {
  return (
    <>
      <linearGradient id="zn-gold" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#fff6cf"], [0.22, "#f0c45c"], [0.45, "#9a6412"], [0.6, "#ffe69a"], [0.8, "#b87c1e"], [1, "#ffeeb4"]]} />
      </linearGradient>
      <linearGradient id="zn-band" x1="0" y1="0" x2="1" y2="0">
        <Stops s={[[0, "#6a0710"], [0.3, "#e02236"], [0.5, "#ff6a70"], [0.7, "#c8102e"], [1, "#58040c"]]} />
      </linearGradient>
      <linearGradient id="zn-card" x1="0" y1="0" x2="0.3" y2="1">
        <Stops s={[[0, "#fffaf0"], [0.6, "#f6ead0"], [1, "#e4cfa4"]]} />
      </linearGradient>
      {/* Verre : clair au centre, plus dense et teinte au bord */}
      <radialGradient id="zn-glass" cx="50%" cy="50%" r="50%">
        <Stops s={[[0, "rgba(255,255,255,0)"], [0.82, "rgba(255,240,220,0)"], [0.93, "rgba(120,30,10,0.28)"], [0.985, "rgba(40,6,4,0.72)"], [1, "rgba(20,2,2,0.85)"]]} />
      </radialGradient>
      <radialGradient id="zn-red" cx="35%" cy="28%" r="80%">
        <Stops s={[[0, "#ffb3a8"], [0.16, "#f03a44"], [0.55, "#a80d1e"], [1, "#3c0208"]]} />
      </radialGradient>
      {WARM.map(([, , rgb], i) => (
        <radialGradient key={i} id={`zn-glow${i}`}>
          <Stops s={[[0, `rgba(${rgb},0.95)`], [0.25, `rgba(${rgb},0.45)`], [1, `rgba(${rgb},0)`]]} />
        </radialGradient>
      ))}
      <symbol id="zn-fir" viewBox="0 0 220 307">
        {BRANCHES.map((b, i) => (
          <g key={i} fill="none" strokeLinecap="round">
            <path d={b.tones[0]} stroke="#04170f" strokeWidth="1.9" />
            <path d={b.wood} stroke="#3a2110" strokeWidth="2.6" />
            <path d={b.tones[1]} stroke="#14522f" strokeWidth="1.15" />
            <path d={b.tones[2]} stroke="#3f9a5c" strokeWidth="0.8" />
            <path d={b.tones[3]} stroke="#d8f2e2" strokeWidth="0.7" />
          </g>
        ))}
        {SNOW.map((d, i) => (
          <g key={i}>
            <path d={d} fill="#9fb8d8" transform="translate(0 1.4)" />
            <path d={d} fill="#ffffff" />
          </g>
        ))}
        <Cone x={20} y={262} a={16} />
        <Cone x={201} y={262} a={-16} />
        {/* Houx dans les coins du bas */}
        {[1, -1].map((s) => (
          <g key={s} transform={`translate(${s > 0 ? 36 : 184} 291) scale(${s} 1)`}>
            {[-58, -8, 40].map((a) => (
              <path key={a} transform={`rotate(${a})`} d="M0 0 Q3 -6 7 -5 Q8 -8 12 -6.4 Q15 -8 17 -4.4 Q20 -4 23 0 Q20 3.4 17 3.6 Q15 7 12 5.4 Q8 7 7 4.4 Q3 5 0 0 Z" fill="#17643a" stroke="#04170f" strokeWidth="0.7" />
            ))}
            {[[0, -2], [4.6, 2.4], [-1.6, 4.2]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="3.1" fill="url(#zn-red)" stroke="#3c0208" strokeWidth="0.4" />
            ))}
          </g>
        ))}
        <g fill="none" strokeLinecap="round">
          {[WIRE, ...WIRE2].map((w, i) => (
            <path key={i} d={trace(w.filter((_, j) => j % 3 === 0), false)} stroke="#06140c" strokeWidth="1.1" />
          ))}
        </g>
      </symbol>
      <symbol id="zn-ball" viewBox="0 0 220 307">
        <path d="M105 -20 H115 V26 H105 Z" fill="url(#zn-band)" />
        <circle cx="110" cy={CY} r={R} fill="url(#zn-glass)" />
        <circle cx="110" cy={CY} r={R} fill="none" stroke="#2a0c02" strokeWidth="4.6" />
        <circle cx="110" cy={CY} r={R} fill="none" stroke="url(#zn-gold)" strokeWidth="3.2" />
        <path d="M25 104 A90 90 0 0 1 74 51 A104 104 0 0 0 25 104 Z" fill="#fff" stroke="#fff" strokeWidth="2.6" strokeLinejoin="round" opacity="0.78" />
        <path d="M21 124 A90 90 0 0 1 23 113" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity="0.6" />
        <path d="M196 160 A91 91 0 0 1 152 214" fill="none" stroke="#ffe0a8" strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        {/* Attache : calotte cannelee et anneau */}
        <path d="M103 25 C103 14 117 14 117 25" fill="none" stroke="#3c2004" strokeWidth="4" />
        <path d="M103 25 C103 14 117 14 117 25" fill="none" stroke="url(#zn-gold)" strokeWidth="2.6" />
        <path d="M91 39 Q93 25 98 24 H122 Q127 25 129 39 q-4.75 3.4 -9.5 0 q-4.75 3.4 -9.5 0 q-4.75 3.4 -9.5 0 q-4.75 3.4 -9.5 0 Z" fill="url(#zn-gold)" stroke="#3c2004" strokeWidth="0.9" />
        <path d="M100.6 25 V39 M110 25 V39 M119.4 25 V39" stroke="#6a3f08" strokeWidth="0.7" opacity="0.8" />
      </symbol>
      <symbol id="zn-tag" viewBox="0 0 220 307">
        <path d="M110 231 C105 237 115 242 110 249" fill="none" stroke="#3c2004" strokeWidth="2" />
        <path d="M110 231 C105 237 115 242 110 249" fill="none" stroke="#f0cf86" strokeWidth="1.2" />
        <path d="M46 243 H174 Q182 252 190 255 V296 H30 V255 Q38 252 46 243 Z" fill="#000" opacity="0.5" transform="translate(1.5 2.6)" />
        <path d="M46 243 H174 Q182 252 190 255 V296 H30 V255 Q38 252 46 243 Z" fill="url(#zn-card)" stroke="url(#zn-gold)" strokeWidth="1.5" />
        <path d="M48.4 246.4 H171.6 Q179.6 255 186.6 257.8 V292.6 H33.4 V257.8 Q40.4 255 48.4 246.4 Z" fill="none" stroke="#b5122a" strokeWidth="0.7" strokeDasharray="3 2" />
        <circle cx="110" cy="250" r="3.2" fill="#2a0c02" stroke="url(#zn-gold)" strokeWidth="1.6" />
      </symbol>
      <symbol id="zn-star" viewBox="-30 -40 60 80" overflow="visible">
        <path d="M0 -60 V-15" stroke="#f0cf86" strokeWidth="0.9" />
        <polygon points={starPts(0, 0, 5, 17, 7.4)} fill="url(#zn-gold)" stroke="#4a2804" strokeWidth="1" strokeLinejoin="round" />
        {Array.from({ length: 5 }, (_, i) => (
          <path key={i} d="M0 0 L0 -17 L4.35 -6 Z" transform={`rotate(${i * 72})`} fill="#5a3206" opacity="0.4" />
        ))}
      </symbol>
    </>
  );
}

export function Noel({ card }: P) {
  const img = <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />;
  return (
    <div className="sk sk-zn">
      <Win x={0} y={0} w={220} h={307} className="zn-room">
        {img}
      </Win>
      <i className="zn-warm" />
      <Layer>
        {BOKEH.map((b, i) => (
          <circle key={i} cx={f2(b.x)} cy={f2(b.y)} r={f2(b.s)} fill={b.c} stroke={b.c} strokeWidth="0.8" strokeOpacity="0.8" fillOpacity="0.55" opacity={f2(b.o)} />
        ))}
      </Layer>

      <div className="zn-swing">
        <i className="zn-shade" />
        <Win x={0} y={0} w={220} h={307} className="zn-ball">
          {img}
        </Win>
        <Layer>
          <use href="#zn-ball" />
        </Layer>
        {/* Poussiere d'or qui fait le tour du verre */}
        <div className="zn-dust">
          <i />
          <svg viewBox="-110 -110 220 220" aria-hidden>
            {GLITTER.map((g, i) => {
              const a = (g.a * Math.PI) / 180;
              return <polygon key={i} points={starPts((R + g.d) * Math.cos(a), (R + g.d) * Math.sin(a), 4, g.s, g.s * 0.16)} fill="#fff6d0" />;
            })}
          </svg>
        </div>
      </div>

      <Layer>
        <use href="#zn-fir" />
      </Layer>
      {[0, 1, 2].map((k) => (
        <Layer key={k} className="zn-bulbs">
          {BULBS.map(([x, y], i) => i % 3 === k && <circle key={i} cx={f2(x)} cy={f2(y + 3)} r="13" fill={`url(#zn-glow${k})`} />)}
        </Layer>
      ))}
      <Layer>
        {BULBS.map(([x, y], i) => (
          <g key={i} transform={`translate(${f2(x)} ${f2(y)}) rotate(${((i * 47) % 50) - 25})`}>
            <rect x="-1.5" y="-1" width="3" height="3" fill="#0b2416" />
            <path d="M-2.3 2 C-3.4 5.6 -1.4 9 0 10 C1.4 9 3.4 5.6 2.3 2 Z" fill={WARM[i % 3][1]} />
            <ellipse cx="-0.3" cy="5" rx="1.1" ry="2.6" fill={WARM[i % 3][0]} />
          </g>
        ))}
      </Layer>

      <div className="zn-mini">
        <svg viewBox="-20 -60 40 80" aria-hidden>
          <path d="M0 -60 V-18" stroke="#f0cf86" strokeWidth="0.9" />
          <rect x="-4" y="-20" width="8" height="5" rx="1" fill="url(#zn-gold)" stroke="#3c2004" strokeWidth="0.5" />
          <circle r="16" fill="url(#zn-red)" stroke="#2a0206" strokeWidth="0.8" />
          <path d="M-14.6 -5 Q0 -1 14.6 -5 M-14.6 6 Q0 10 14.6 6" fill="none" stroke="url(#zn-gold)" strokeWidth="1.1" />
          <ellipse cx="-6" cy="-9.4" rx="3.4" ry="1.9" fill="#fff" opacity="0.85" transform="rotate(-32 -6 -9.4)" />
        </svg>
        <b title="Rang de favori AniList" style={{ fontSize: fit(rankTxt(card.rank), 1.05, 4.6, 0.72) }}>
          {rankTxt(card.rank)}
        </b>
      </div>
      <svg className="zn-starbox" viewBox="-30 -40 60 80" aria-hidden>
        <use href="#zn-star" x="-30" y="-40" width="60" height="80" />
      </svg>

      <div className="zn-snow">
        {FLAKES.map((f, k) => (
          <div key={k} className="zn-fall" style={{ "--t": k ? "11s" : "19s" } as CSSProperties}>
            {[0, 1].map((h) => (
              <svg key={h} viewBox="0 0 220 307" preserveAspectRatio="none" aria-hidden>
                {f.map((s, i) => (
                  <circle key={i} cx={f2(s.x)} cy={f2(s.y)} r={f2(s.s)} fill="#fff" />
                ))}
              </svg>
            ))}
          </div>
        ))}
      </div>
      <div className="zn-swing zn-tagbox">
        <Layer>
          <use href="#zn-tag" />
        </Layer>
        <div className="zn-name" style={{ fontSize: fit(card.name, 2.15, 15, 1.2) }}>
          {card.name}
        </div>
        <div className="zn-anime fr-line">{card.anime || "—"}</div>
      </div>

    </div>
  );
}
