import type { Card as CardT } from "../../../../types";
import { Win, fit, rankTxt } from "../kit";
import "./statut-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Fenetre de statut » (id bureau), version 1 du 2026-12-16.
// Remplace Planche contact (1/4). Meme famille que les acceptees Boss final,
// Cinq etoiles et Visual novel : un ecran que les joueurs d'anime connaissent.
// Planche de tendance (les animes d'isekai et de « systeme ») : la fenetre de
// statut bleue translucide qui s'ouvre devant le heros, ses crochets d'angle
// lumineux, les lignes Nom, Classe, Niveau, les jauges PV et PM, les
// competences, les messages du systeme (« Vous avez obtenu un titre »), le
// son et l'eclair bleu a l'ouverture.
// Construction :
//   - l'image plein cadre, refroidie en bas ;
//   - en haut a gauche, une notification du systeme ;
//   - en bas, la fenetre de statut sur verre bleu : nom, classe (l'anime),
//     niveau (le jour), rang, jauges PV et PM, deux competences.
// Animations :
//   - entree : la fenetre s'ouvre depuis une ligne de lumiere, les lignes
//     apparaissent, les jauges se remplissent ;
//   - boucle : un balayage de lumiere descend la fenetre, la notification
//     revient toutes les 9 s ;
//   - survol : « NIVEAU SUPERIEUR » s'affiche, les jauges brillent.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function Statut({ card, day }: P) {
  const lv = 40 + day * 7;
  return (
    <div className="sk sk-sw">
      <Win x={0} y={0} w={220} h={307} className="sw-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <div className="sw-note">
        <b>!</b>
        <span>Titre obtenu : « Élu du tirage »</span>
      </div>
      <div className="sw-win">
        <i className="sw-corner sw-tl" />
        <i className="sw-corner sw-tr" />
        <i className="sw-corner sw-bl" />
        <i className="sw-corner sw-br" />
        <i className="sw-scan" />
        <div className="sw-head">STATUT</div>
        <div className="sw-name fr-line" style={{ fontSize: fit(card.name, 1.45, 13, 0.95) }}>
          {card.name}
        </div>
        <div className="sw-row">
          <span className="fr-line">
            Classe <em>{card.anime || "—"}</em>
          </span>
        </div>
        <div className="sw-row sw-two">
          <span>
            Niveau <em>{lv}</em>
          </span>
          <span>
            Rang <em>{rankTxt(card.rank)}</em>
          </span>
        </div>
        <div className="sw-bar sw-hp">
          <span>PV</span>
          <i>
            <i />
          </i>
        </div>
        <div className="sw-bar sw-mp">
          <span>PM</span>
          <i>
            <i />
          </i>
        </div>
        <div className="sw-up">NIVEAU SUPÉRIEUR&nbsp;!</div>
      </div>
    </div>
  );
}
