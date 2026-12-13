import type { ReactElement } from "react";
import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./direct.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Flash info » (id neon), version du 2026-12-13. Remplace Neon, qui
// n'a jamais plu (« on dirait un melange entre deux styles »).
// La phrase : le perso fait l'ouverture du journal televise, en direct.
// Construction A, un ecran reel. Ses codes : pastille EN DIRECT qui clignote,
// logo de la chaine en haut a droite, bandeau « Edition speciale », synthe du
// nom en deux etages, bandeau defilant en bas avec l'heure.
// Le nom est le synthe du direct (le vrai objet en a un) ; le rang est le
// chiffre du jour au bout du synthe ; l'anime est la ligne du dessous.
// Animation : l'habillage entre comme a l'antenne (bandeau rouge, puis synthe
// qui se deroule), le bandeau defile, la pastille clignote. A la souris, la
// camera avance doucement sur le perso.
// Squelette : petites marques dans les deux coins du haut, habillage en bas a
// gauche, defilant tout en bas ; aucun decor sur l'image.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function DirectDefs(): ReactElement {
  return <></>;
}

export function Direct({ card }: P) {
  const rank = rankTxt(card.rank);
  const anime = card.anime || "—";
  const news = [`${card.name.toUpperCase()} CLASSÉ ${rank} DES PERSOS LES PLUS AIMÉS`, `${anime.toUpperCase()} : LES FANS SE RASSEMBLENT`, "NOUVELLE SEMAINE D'ÉVÉNEMENT SUR RAKAMA"];
  const line = news.join("   •   ") + "   •   ";
  return (
    <div className="sk sk-dx">
      <Win x={0} y={0} w={220} h={307} className="dx-cam">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="dx-shade" />

      <div className="dx-live">
        <i />
        EN DIRECT
      </div>
      <div className="dx-bug">
        RKM<b>24</b>
      </div>

      {/* Habillage du direct */}
      <div className="dx-third">
        <div className="dx-tag">ÉDITION SPÉCIALE</div>
        <div className="dx-bar">
          <span className="dx-name fr-line" style={{ fontSize: fit(card.name, 1.42, 13, 0.85) }}>
            {card.name}
          </span>
          <b className="dx-rank">{rank}</b>
        </div>
        <div className="dx-sub fr-line">{anime}</div>
      </div>

      <div className="dx-ticker">
        <b className="dx-clock">
          20<i>:</i>00
        </b>
        <div className="dx-roll">
          <span>
            {line}
            {line}
          </span>
        </div>
      </div>
    </div>
  );
}
