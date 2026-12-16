import type { ReactElement } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Stops, Win, fit, rankTxt } from "../kit";
import { f2 } from "../trace";
import "./passeport-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Passeport » (id passeport), version du 2026-12-13. Remplace le
// Temple perdu, le Daguerreotype et la Station spatiale (jamais plus de 2).
// La phrase : le perso est la photo de la page d'identite de son passeport,
// sous le film de securite.
// Construction A, une vraie page de passeport. Ses codes : l'en-tete
// (PASSEPORT / PASSPORT, le pays, type P, code pays), les guillochis fins du
// papier de securite, le film holographique qui irise quand on penche, les
// champs bilingues (nom, lieu de naissance, numero, date de delivrance), la
// photo fantome en petit, et la bande lisible par machine (deux lignes de 44
// signes, chevrons et chiffres de controle).
// Le nom est dans le champ Nom et dans la bande ; l'anime est le lieu de
// naissance ; le rang est le numero de passeport ; le jour, la date de
// delivrance.
// Animation : le film holographique irise et suit la souris ; la bande se
// lit, comme passee au lecteur.
// Squelette : en-tete fin en haut, champs et bande en bas, les cotes libres.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

/** Guillochis : une famille de sinusoides entrelacees, dans une bande */
const guilloche = (y0: number, h: number, n: number, f: number) => {
  let d = "";
  for (let k = 0; k < n; k++) {
    const p = (k / n) * Math.PI * 2;
    let s = "";
    for (let x = -4; x <= 224; x += 2) {
      const y = y0 + h / 2 + Math.sin(x * f + p) * (h / 2) * Math.cos(x * f * 0.27 + p * 0.5);
      s += `${s ? " L" : "M"}${f2(x)} ${f2(y)}`;
    }
    d += `${s} `;
  }
  return d;
};
const G_TOP = guilloche(2, 30, 7, 0.09);
const G_BOT = guilloche(222, 84, 9, 0.06);
/** Le cachet sec sur le coin de la photo */
const SEAL: [number, number, number] = [184, 196, 24];

/** Bande lisible par machine : lettres A-Z, chiffres, chevrons, 44 signes */
const mrzName = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "<")
    .replace(/^<+|<+$/g, "");
const pad = (s: string, n: number) => (s + "<".repeat(n)).slice(0, n);
/** Chiffre de controle OACI : poids 7, 3, 1 */
const check = (s: string) => {
  const v = (c: string) => (c === "<" ? 0 : /\d/.test(c) ? Number(c) : c.charCodeAt(0) - 55);
  return String([...s].reduce((a, c, i) => a + v(c) * [7, 3, 1][i % 3], 0) % 10);
};

export function PasseportDefs(): ReactElement {
  return (
    <>
      <linearGradient id="pp-holo" x1="0" y1="0" x2="1" y2="1">
        <Stops s={[[0, "#f6e7a8"], [0.3, "#bfe6d6"], [0.55, "#f4c8dc"], [0.8, "#cfe0f6"], [1, "#f6e7a8"]]} />
      </linearGradient>
      <path id="pp-seal-ring" d={`M${SEAL[0] - SEAL[2] + 5} ${SEAL[1]} a${SEAL[2] - 5} ${SEAL[2] - 5} 0 1 1 ${(SEAL[2] - 5) * 2} 0 a${SEAL[2] - 5} ${SEAL[2] - 5} 0 1 1 ${-(SEAL[2] - 5) * 2} 0`} />
    </>
  );
}

export function Passeport({ card, day }: P) {
  const no = rankTxt(card.rank).replace("#", "").replace("+", "");
  const parts = card.name.trim().split(/\s+/);
  const surname = parts.length > 1 ? parts[parts.length - 1] : parts[0];
  const given = parts.length > 1 ? parts.slice(0, -1).join(" ") : "";
  const line1 = pad(`P<RKM${mrzName(surname)}<<${mrzName(given)}`, 44);
  const docNo = pad(`RK${no}`, 9);
  const dob = `27060${Math.min(9, day)}`;
  const exp = "370101";
  const body = `${docNo}${check(docNo)}RKM${dob}${check(dob)}<${exp}${check(exp)}`;
  const line2 = pad(body, 42) + check(body) + check(line1.slice(5, 10));
  return (
    <div className="sk sk-pp">
      <Win x={0} y={0} w={220} h={307} className="pp-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      {/* Le film holographique, qui irise et suit la souris */}
      <i className="pp-holo" />

      {/* Le papier de securite en haut et en bas, ses guillochis */}
      <Layer className="pp-paper">
        <path d="M0 0 H220 V34 H0 Z" className="pp-band pp-top" />
        <path d="M0 222 H220 V307 H0 Z" className="pp-band" />
        <path d={G_TOP} className="pp-gl" />
        <path d={G_BOT} className="pp-gl" />
        <path d="M0 34 H220 M0 222 H220" className="pp-edge" />
      </Layer>
      {/* Le cachet sec, a cheval sur la photo et la page */}
      <Layer className="pp-seal">
        <circle cx={SEAL[0]} cy={SEAL[1]} r={SEAL[2]} />
        <circle cx={SEAL[0]} cy={SEAL[1]} r={SEAL[2] - 9} />
        <text className="pp-seal-t">
          <textPath href="#pp-seal-ring">RÉPUBLIQUE DE RAKAMA · 2027 ·</textPath>
        </text>
        <path d={`M${SEAL[0]} ${SEAL[1] - 11} L${SEAL[0] + 3} ${SEAL[1] - 3} L${SEAL[0] + 11} ${SEAL[1] - 3} L${SEAL[0] + 4.6} ${SEAL[1] + 2} L${SEAL[0] + 7} ${SEAL[1] + 10} L${SEAL[0]} ${SEAL[1] + 5} L${SEAL[0] - 7} ${SEAL[1] + 10} L${SEAL[0] - 4.6} ${SEAL[1] + 2} L${SEAL[0] - 11} ${SEAL[1] - 3} L${SEAL[0] - 3} ${SEAL[1] - 3} Z`} />
      </Layer>

      <div className="pp-head">
        <div className="pp-title">
          <b>PASSEPORT</b> <i>PASSPORT</i>
        </div>
        <div className="pp-country">RÉPUBLIQUE DE RAKAMA</div>
        <div className="pp-type">
          <span>Type</span> P <span>Code</span> RKM
        </div>
      </div>

      <div className="pp-data">
        <div className="pp-field">
          <span>Nom / Surname</span>
          <b className="pp-name fr-line" style={{ fontSize: fit(card.name, 1.3, 15, 0.9) }}>
            {card.name}
          </b>
        </div>
        <div className="pp-row">
          <div className="pp-field pp-wide">
            <span>Lieu de naissance / Place of birth</span>
            <b className="fr-line">{card.anime || "—"}</b>
          </div>
          <div className="pp-field">
            <span>N°</span>
            <b>{rankTxt(card.rank)}</b>
          </div>
          <div className="pp-field">
            <span>Délivré</span>
            <b>jour {day}</b>
          </div>
        </div>
        {/* La photo fantome */}
        <div className="pp-ghost">
          <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </div>
      </div>

      <div className="pp-mrz" aria-hidden>
        <div>{line1}</div>
        <div>{line2}</div>
        <i className="pp-scan" />
      </div>
    </div>
  );
}
