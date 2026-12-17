import type { Card as CardT } from "../../../types";
import { Win, fit, rankTxt } from "./kit";
import "./evolution.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Evolution » (id cahier), version 1 du 2026-12-16.
// Remplace Train du soir (2/2). L'ecran d'evolution des jeux de monstres :
// le perso brille, palpite, un eclair blanc, et il apparait sous sa vraie
// forme.
// Planche de tendance : l'image passee en lumiere bleue et blanche qui
// palpite, les rayons qui tournent derriere, l'eclair blanc, les etincelles
// qui tombent apres, la boite de dialogue blanche a double bord des vieux
// jeux, le petit triangle qui clignote, le niveau.
// Construction :
//   - l'image plein cadre ; pendant l'evolution elle est rendue en lumiere
//     (niveaux de gris pousses, teinte bleue) avec des rayons ;
//   - en haut a gauche, le niveau (le rang) ;
//   - en bas, la boite de dialogue : « Hein ? Ton perso evolue ! » puis
//     « ... est devenu » et le nom en grand.
// Apres l'evolution, l'image garde la lumiere de sa nouvelle forme : un
// halo doux (copie floue en ecran), des rayons dores lents venus des bords,
// les bords qui luisent, des grains de lumiere qui montent sans cesse.
// Animations (boucle de 10 s) :
//   - l'image palpite en lumiere, les rayons tournent ;
//   - eclair blanc, l'image revient en couleurs, etincelles, le texte change ;
//   - survol : l'evolution va trois fois plus vite.
// En grille et en mouvement reduit : l'image en couleurs et le nom.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

export function Evolution({ card, day }: P) {
  return (
    <div className="sk sk-ev">
      <Win x={0} y={0} w={220} h={307} className="ev-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <Win x={0} y={0} w={220} h={307} className="ev-bloom">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="ev-aura" />
      <i className="ev-edge" />
      <div className="ev-motes">
        {Array.from({ length: 18 }, (_, i) => (
          <i key={i} style={{ left: `${3 + ((i * 53) % 94)}%`, animationDelay: `${(i * 0.37) % 5}s`, animationDuration: `${4 + (i % 4)}s` }} />
        ))}
      </div>
      <i className="ev-tint" />
      <i className="ev-rays" />
      <i className="ev-flash" />
      <div className="ev-sparks">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} style={{ left: `${4 + ((i * 47) % 92)}%`, animationDelay: `${(i % 5) * 0.18}s` }} />
        ))}
      </div>
      <div className="ev-lv">
        Nv <b>{rankTxt(card.rank).replace("#", "")}</b>
      </div>
      <div className="ev-box">
        <div className="ev-a">Hein&nbsp;? Ton perso évolue&nbsp;!</div>
        <div className="ev-b">
          <span className="fr-line">
            Jour {day} · {card.anime || "—"} · est devenu
          </span>
          <div className="ev-name fr-line" style={{ fontSize: fit(card.name, 1.45, 12, 0.9) }}>
            {card.name}&nbsp;!
          </div>
        </div>
        <i className="ev-tri" />
      </div>
    </div>
  );
}
