import { Link } from "react-router-dom";
import { useStore } from "../store";
import { Card } from "./Card";
import "./recap.css";

function awayText(ms: number) {
  const h = Math.floor(ms / 3_600_000);
  if (h >= 48) return `${Math.floor(h / 24)} jours`;
  if (h >= 24) return "1 jour";
  if (h >= 1) return `${h} h`;
  return `${Math.max(1, Math.round(ms / 60_000))} min`;
}

/** Bandeau « depuis ta dernière visite » : ce qui t'attend, et ce que l'autre a tiré. */
export function Recap({ eventPacks }: { eventPacks: number }) {
  const { recap, dismissRecap, quizToday, rules } = useStore();
  if (!recap) return null;
  const packs = rules ? Math.floor(recap.pointsEarned / rules.packCost) : 0;
  const quizPending = !quizToday || quizToday.status === "none" || quizToday.status === "playing";
  const other = recap.others[0]?.userName;

  return (
    <section className="recap" aria-label="Depuis ta dernière visite">
      <div className="recap-text">
        <h2>Depuis ta dernière visite, il y a {awayText(recap.awayMs)}</h2>
        <ul>
          <li>
            <b className="gold">+{recap.pointsEarned.toLocaleString("fr-FR")} points</b>
            {packs > 0 && <span className="muted">, soit {packs} pack{packs > 1 ? "s" : ""}</span>}
          </li>
          {eventPacks > 0 && (
            <li>
              <Link to="/events">
                {eventPacks} pack{eventPacks > 1 ? "s" : ""} d'événement à ouvrir
              </Link>
            </li>
          )}
          {quizPending && (
            <li>
              <Link to="/quiz">Le quiz du jour t'attend</Link>
            </li>
          )}
          {other && (
            <li>
              <Link to="/fil">
                {other} a fait {recap.othersCount} gros tirage{recap.othersCount > 1 ? "s" : ""}
              </Link>
            </li>
          )}
        </ul>
      </div>
      {recap.others.length > 0 && (
        <div className="recap-cards">
          {recap.others.slice(0, 3).map((e) => (
            <Card key={e.id} card={e.card} width={74} lite interactive={false} />
          ))}
        </div>
      )}
      <button className="btn ghost sm" onClick={dismissRecap}>
        C'est noté
      </button>
    </section>
  );
}
