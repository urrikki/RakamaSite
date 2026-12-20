import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./metroquai-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Quai de métro » (id billet, debut novembre), version 1 du
// 2026-12-20. Remplace Succes debloque (2/1 : un ecran de jeu).
// Lecon du 20/12 : scene en vraie 3D, moment attendu, perso en grand.
// Le moment : on attend sur le quai, la rame file devant nous, et quand elle
// est passee, l'affiche geante du perso est la, en face.
// Planche de tendance : station parisienne, carreaux blancs biseautes, cadre
// de ceramique, plaque emaillee bleue au nom de la station (le perso), rond
// de couleur de la ligne (le jour), bande podotactile, rame blanche et verte.
// Construction en perspective CSS : le mur d'en face a z = 0 ; les voies en
// contrebas ; la rame a z = 12em ; le bord du quai a z = 18em.
// Boucle de 16 s : la rame finit de passer, l'affiche, on s'approche au-dessus
// des voies, on reste, on recule, une autre rame arrive et tout recommence.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** couleurs et encre des lignes 1 a 7 du metro de Paris */
const LINES = [
  ["#ffcd00", "#1a1a1a"],
  ["#0a5bb5", "#ffffff"],
  ["#9b993b", "#ffffff"],
  ["#bb4d98", "#ffffff"],
  ["#f28e42", "#1a1a1a"],
  ["#77c696", "#1a1a1a"],
  ["#f59fb3", "#1a1a1a"],
];

/** voyageurs en ombre derriere les vitres de la rame */
const RIDERS = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 220 130'><g fill='#5b4a3a' opacity='0.75'>" +
    [18, 47, 78, 104, 172]
      .map((x, i) => {
        const y = [58, 40, 66, 48, 44][i];
        return `<circle cx='${x}' cy='${y}' r='9'/><path d='M${x - 17} 130 V${y + 28} Q${x - 15} ${y + 13} ${x} ${y + 12} Q${x + 15} ${y + 13} ${x + 17} ${y + 28} V130 Z'/>`;
      })
      .join("") +
    "</g></svg>",
)}")`;

/** un siege coque de quai, vu de face */
function Seat({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M3 4 Q15 -2 27 4 L28 34 Q15 39 2 34 Z" fill="#f08a1d" />
      <path d="M6 7 Q15 2 24 7 L24 18 Q15 14 6 18 Z" fill="#ffb760" />
      <path d="M0 34 Q15 41 30 34 L31 46 Q15 53 -1 46 Z" fill="#c9650c" />
      <path d="M13 49 H17 V70 H13 Z" fill="#3d4347" />
    </g>
  );
}

export function MetroQuai({ card, day }: P) {
  const [bg, ink] = LINES[(day - 1) % 7];
  return (
    <div className="sk sk-mq">
      <div className="mq-cam">
        <div className="mq-wall" />
        <div className="mq-v mq-v1" />
        <div className="mq-v mq-v2" />
        <div className="mq-v mq-v3" />
        <div className="mq-across" />
        {["a", "b"].map((k) => (
          <svg key={k} className={`mq-seats mq-s${k}`} viewBox="0 0 100 70" aria-hidden>
            {[2, 35, 68].map((x) => (
              <Seat key={x} x={x} />
            ))}
          </svg>
        ))}
        <svg className="mq-frame" viewBox="0 0 288 380" aria-hidden>
          <path d="M0 16 Q0 0 16 0 H272 Q288 0 288 16 V364 Q288 380 272 380 H16 Q0 380 0 364 Z M28 28 V352 H260 V28 Z" fill="#8a4b16" fillRule="evenodd" />
          <rect x="14" y="14" width="260" height="352" fill="none" stroke="#d98f3e" strokeWidth="19" />
          <rect x="9" y="9" width="270" height="362" rx="9" fill="none" stroke="#ffd79a" strokeWidth="3" />
          <rect x="14" y="14" width="260" height="352" fill="none" stroke="#7a3d0e" strokeWidth="11" strokeLinecap="round" strokeDasharray="0 29.1" />
          <rect x="14" y="14" width="260" height="352" fill="none" stroke="#1b55b8" strokeWidth="8" strokeLinecap="round" strokeDasharray="0 29.1" />
          <rect x="13" y="12" width="260" height="352" fill="none" stroke="#b9d6ff" strokeWidth="2.6" strokeLinecap="round" strokeDasharray="0 29.1" />
          <rect x="25.5" y="25.5" width="237" height="329" fill="none" stroke="#5a2c08" strokeWidth="4" />
          {[14, 274].map((x) =>
            [14, 366].map((y) => (
              <g key={`${x}-${y}`}>
                <circle cx={x} cy={y} r="13" fill="#e6a04c" stroke="#7a3d0e" strokeWidth="2" />
                <circle cx={x} cy={y} r="6" fill="#1b55b8" stroke="#ffd79a" strokeWidth="2" />
              </g>
            )),
          )}
        </svg>
        <div className="mq-poster">
          <Win x={0} y={0} w={220} h={307} className="mq-img">
            <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
          </Win>
          <i className="mq-paper" />
        </div>
        <div className="mq-sign">
          <b className="fr-line" style={{ fontSize: fit(card.name, 2.5, 11, 1.3) }}>
            {card.name}
          </b>
          <div>
            <span style={{ background: bg, color: ink }}>{day}</span>
            <em className="fr-line">
              {rankTxt(card.rank)} · {card.anime || "—"}
            </em>
          </div>
        </div>
        <div className="mq-pit" />
        <div className="mq-exit">
          <b>Sortie</b>
          <i>→</i>
        </div>
        <div className="mq-next">
          <span style={{ background: bg, color: ink }}>{day}</span>
          <b>00 min</b>
        </div>
        <div className="mq-train">
          {[0, 1, 2].map((i) => (
            <i key={i}>
              <u style={{ backgroundImage: RIDERS }} />
            </i>
          ))}
        </div>
        <div className="mq-edge" />
        <div className="mq-quay" />
      </div>
      <i className="mq-flash" />
    </div>
  );
}
