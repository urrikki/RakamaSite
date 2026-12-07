import { useEffect, useState } from "react";
import { NavLink, Navigate, Route, Routes, Link } from "react-router-dom";
import { useLiveMe, useStore } from "./store";
import { AnimatedNumber } from "./components/AnimatedNumber";
import { SkinFilters } from "./components/skins/SkinFilters";
import { GothicDefs } from "./components/gothic/GothicDefs";
import { HolidayDefs } from "./components/skins/HolidayDefs";
import { onSoundChange, setSoundOn, soundOn } from "./sound";
import { Toaster } from "./toast";
import { useEvents } from "./useEvents";
import Login from "./pages/Login";
import Shop from "./pages/Shop";
import Collection from "./pages/Collection";
import Quiz from "./pages/Quiz";
import Events from "./pages/Events";
import Profile from "./pages/Profile";
import Styles from "./pages/Styles";
import Feed from "./pages/Feed";
import Ratings from "./pages/Ratings";

export default function App() {
  const { me, loading } = useStore();

  if (loading) {
    return (
      <>
        <div className="app-bg" />
        <div className="loading-screen">
          <div className="spinner" />
        </div>
      </>
    );
  }

  if (!me) {
    return (
      <>
        <div className="app-bg" />
        <div className="app-grain" />
        <Login />
        <Toaster />
        <SkinFilters />
        <GothicDefs />
        <HolidayDefs />
      </>
    );
  }

  return (
    <>
      <div className="app-bg" />
      <div className="app-grain" />
      <Nav />
      <Routes>
        <Route path="/" element={<Shop />} />
        <Route path="/collection" element={<Collection />} />
        <Route path="/collection/:playerId" element={<Collection />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/events" element={<Events />} />
        <Route path="/styles" element={<Styles />} />
        <Route path="/fil" element={<Feed />} />
        <Route path="/avis" element={<Ratings />} />
        <Route path="/profil" element={<Profile />} />
        <Route path="/profil/:playerId" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
      <Toaster />
      <SkinFilters />
      <GothicDefs />
      <HolidayDefs />
    </>
  );
}

function SoundToggle() {
  const [on, setOn] = useState(soundOn());
  useEffect(() => onSoundChange(setOn), []);
  return (
    <button className="sound-toggle" onClick={() => setSoundOn(!on)} title={on ? "Couper le son" : "Activer le son"} aria-pressed={on}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
        {on ? <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /> : <path d="M17 9l5 6M22 9l-5 6" />}
      </svg>
    </button>
  );
}

function Nav() {
  const { rules, quizToday } = useStore();
  const me = useLiveMe();
  const { data } = useEvents();
  const evPacks = data?.events.reduce((s, e) => s + e.available, 0) ?? 0;
  const quizPending = !quizToday || quizToday.status === "none" || quizToday.status === "playing";
  if (!me) return null;
  const packs = rules ? Math.floor(me.points / rules.packCost) : 0;
  const mins = Math.ceil(me.nextPointInMs / 60000);
  return (
    <nav className="nav">
      <Link to="/" className="logo">
        <span className="logo-seal">ラ</span>
        <span className="logo-word">RAKAMA</span>
      </Link>
      <div className="nav-links">
        <NavLink to="/" end>
          Packs
        </NavLink>
        <NavLink to="/collection">Collection</NavLink>
        <NavLink to="/quiz">
          Quiz du jour
          {quizPending && <span className="dot" title="Quiz pas encore fait aujourd'hui" />}
        </NavLink>
        <NavLink to="/events">
          Événements
          {evPacks > 0 && <span className="dot" />}
        </NavLink>
        <NavLink to="/fil">Le fil</NavLink>
        <NavLink to="/avis">Avis</NavLink>
        <NavLink to="/profil">Profil</NavLink>
      </div>
      <div className="nav-spacer" />
      <SoundToggle />
      <Link to="/profil" className="nav-user">
        {me.name}
      </Link>
      <div className="points-pill" title={`+1 point dans ${mins} min`}>
        <span className="coin">✦</span>
        <span>
          <AnimatedNumber value={me.points} />
        </span>
        <small>
          {packs} pack{packs > 1 ? "s" : ""}
        </small>
      </div>
    </nav>
  );
}
