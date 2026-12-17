import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./thermique.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Thermique » (id thermique), version 1 du 2026-12-16.
// Remplace Hanami (1/2). Le perso vu par une camera thermique : l'image est
// entierement reinterpretee par la chaleur, comme le givre transforme l'image
// du Palais de glace.
// Planche de tendance : la palette de chaleur (noir, bleu nuit, violet, rouge,
// orange, jaune, blanc), le reticule au centre, les relevés de temperature,
// l'echelle de couleurs graduee sur le bord, le point rouge REC, l'horodatage,
// le bruit du capteur, le passage en vue normale.
// Construction :
//   - l'image passee au filtre thermique (luminance puis carte de couleurs) ;
//   - le reticule et la mesure du point chaud ;
//   - a droite, l'echelle de temperature ;
//   - en haut, REC, le mode et l'heure (le jour) ;
//   - en bas, le nom en caracteres d'instrument et la cible (le rang).
// Animations :
//   - entree : l'image se reveille en chaleur depuis le noir ;
//   - boucle : le capteur rafraichit (leger scintillement), la mesure bouge,
//     une ligne de balayage descend ;
//   - la traque (17/12, « aucune sensation ») : des crochets cherchent puis
//     se referment sur le visage, virent au rouge, « CIBLE VERROUILLEE »
//     clignote, le pouls s'affole et les bords battent en rouge ;
//   - survol : bascule en vue normale, l'image reprend ses vraies couleurs.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function ThermiqueDefs() {
  return (
    <filter id="tq-heat" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" />
      <feComponentTransfer>
        <feFuncR type="table" tableValues="0.02 0.1 0.45 0.85 1 1 1 1" />
        <feFuncG type="table" tableValues="0.02 0.02 0.05 0.1 0.35 0.65 0.9 1" />
        <feFuncB type="table" tableValues="0.08 0.45 0.6 0.4 0.1 0.02 0.2 0.9" />
      </feComponentTransfer>
    </filter>
  );
}

export function Thermique({ card, day, seed }: P) {
  const t = (34 + (seed % 40) / 10).toFixed(1);
  return (
    <div className="sk sk-tq">
      <Win x={0} y={0} w={220} h={307} className="tq-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="tq-noise" />
      <i className="tq-scan" />
      <div className="tq-top">
        <span className="tq-rec">
          <i />
          REC
        </span>
        <span>THERM · IR</span>
        <span>J{day} 23:{String(10 + day * 7).padStart(2, "0")}</span>
      </div>
      <i className="tq-pulse" />
      <div className="tq-lock">
        <span>CIBLE VERROUILLÉE</span>
      </div>
      <div className="tq-aim">
        <i />
        <span>{t} °C</span>
      </div>
      <div className="tq-scale">
        <span>40°</span>
        <i />
        <span>18°</span>
      </div>
      <div className="tq-ecg">
        <i />
        <b>BPM {110 + (seed % 40)}</b>
      </div>
      <div className="tq-foot">
        <div className="tq-name fr-line" style={{ fontSize: fit(card.name, 1.5, 13, 0.95) }}>
          {card.name}
        </div>
        <div className="tq-sub fr-line">
          CIBLE {rankTxt(card.rank)} · {card.anime || "—"}
        </div>
      </div>
      <div className="tq-mode">VUE NORMALE</div>
    </div>
  );
}
