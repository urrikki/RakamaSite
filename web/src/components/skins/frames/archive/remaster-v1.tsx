import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import type { Card as CardT } from "../../../../types";
import { Layer, Win, rankTxt, rng } from "../kit";
import "./remaster-v1.css";

// ─────────────────────────────────────────────────────────────
// Semaine « Remaster » (id radio), version 1 du 2026-12-19.
// Reprise d'Ecran titre (Urrikki 2, Sigeir 4 : « on voit pas la carte, pas
// grand-chose a se mettre sous la dent »). On garde l'ecran titre de jeu, et
// on y ajoute l'idee qui manquait : la comparaison avant / apres d'un
// remaster, que tout joueur reconnait en une seconde.
// Planche de tendance : le curseur vertical a poignee ronde, l'annee de
// chaque version en haut, les gros pixels trames d'une console 16 bits, la
// police en pixels a contour dur, les lignes de balayage, puis la version
// moderne : image nette, logo dore en relief, rayons, particules.
// Construction :
//   - dessous, la version 2027 : image nette, logo dore ;
//   - dessus, la version 1996, coupee au curseur : la meme image redessinee
//     sur 74 x 103 pixels, tramee et reduite a peu de couleurs, le meme logo
//     en pixels, exactement a la meme place et a la meme largeur ;
//   - le curseur blanc et sa poignee, sous le visage.
// Animations :
//   - entree : la carte demarre en 1996, le curseur la remasterise ;
//   - boucle de 12 s : le curseur balaie toute la carte puis revient ;
//   - survol : le curseur suit la souris.
// ─────────────────────────────────────────────────────────────

type P = { card: CardT; day: number; seed: number };

const PW = 74;
const PH = 103;

export function RemasterDefs() {
  return (
    <>
      <filter id="rm-post" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues="0.05 0.18 0.32 0.46 0.6 0.74 0.88 1" />
          <feFuncG type="discrete" tableValues="0.05 0.18 0.32 0.46 0.6 0.74 0.88 1" />
          <feFuncB type="discrete" tableValues="0.14 0.26 0.38 0.5 0.63 0.76 0.89 1" />
        </feComponentTransfer>
      </filter>
      <linearGradient id="rm-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#fffbe6" />
        <stop offset="0.36" stopColor="#ffe08a" />
        <stop offset="0.54" stopColor="#dd941c" />
        <stop offset="0.6" stopColor="#fff2b8" />
        <stop offset="1" stopColor="#c47e10" />
      </linearGradient>
      <linearGradient id="rm-pix" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.3" stopColor="#ffffff" />
        <stop offset="0.3" stopColor="#ffe23a" />
        <stop offset="0.62" stopColor="#ffe23a" />
        <stop offset="0.62" stopColor="#ff8a1a" />
        <stop offset="1" stopColor="#ff8a1a" />
      </linearGradient>
    </>
  );
}

/** L'image redessinee en gros pixels, avec une trame en damier 2 x 2 avant la reduction des couleurs */
function Pixels({ src }: { src: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let off = false;
    const im = new Image();
    im.onload = () => {
      const g = ref.current?.getContext("2d");
      if (off || !g) return;
      // meme cadrage que .fr-win > img : cover, centre, 18 % du haut
      const k = Math.max(PW / im.naturalWidth, PH / im.naturalHeight);
      const w = im.naturalWidth * k;
      const h = im.naturalHeight * k;
      g.imageSmoothingQuality = "high";
      g.drawImage(im, (PW - w) / 2, (PH - h) * 0.18, w, h);
      for (let y = 0; y < PH; y++)
        for (let x = 0; x < PW; x++) {
          const b = [0, 2, 3, 1][(x % 2) + (y % 2) * 2];
          g.fillStyle = b > 1 ? `rgba(255,255,255,${(b - 1) * 0.022})` : `rgba(0,0,0,${(2 - b) * 0.022})`;
          g.fillRect(x, y, 1, 1);
        }
    };
    im.src = src;
    return () => {
      off = true;
    };
  }, [src]);
  return <canvas ref={ref} width={PW} height={PH} />;
}

const R = rng(96);
const MOTES = Array.from({ length: 18 }, () => ({ x: R() * 100, s: 0.18 + R() * 0.34, d: 5 + R() * 6, w: -R() * 12 }));

/** Rayons du logo moderne : eventail fin qui part de derriere le titre */
const RAYS = Array.from({ length: 41 }, (_, i) => {
  const a = Math.PI * (1.04 + (i / 40) * 0.92);
  const r1 = i % 4 === 0 ? 92 : i % 2 ? 64 : 76;
  const p = (ang: number, r: number) => `${(110 + r * 1.15 * Math.cos(ang)).toFixed(1)} ${(246 + r * 0.62 * Math.sin(ang)).toFixed(1)}`;
  return `M${p(a - 0.012, 20)} L${p(a, r1)} L${p(a + 0.012, 20)} Z`;
}).join(" ");

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trim()}…` : s);

export function Remaster({ card, day }: P) {
  const name = cut(card.name, 20).toUpperCase();
  const anime = cut(card.anime || "—", 30);
  const nw = Math.min(196, Math.max(84, name.length * 18));
  const ns = Math.min(25, (nw / name.length) * 1.5);
  const aw = Math.min(178, anime.length * 7.2);
  // memes places, memes largeurs dans les deux versions : le curseur coupe les lettres juste
  const same = (w: number) => ({ x: 110, textAnchor: "middle" as const, textLength: w, lengthAdjust: "spacingAndGlyphs" as const });
  return (
    <div className="sk sk-rm">
      {/* 2027 */}
      <Win x={0} y={0} w={220} h={307} className="rm-img">
        <img src={card.image} alt="" loading="lazy" decoding="async" draggable={false} />
      </Win>
      <i className="rm-foot" />
      <div className="rm-motes" aria-hidden>
        {MOTES.map((m, i) => (
          <i key={i} style={{ left: `${m.x.toFixed(1)}%`, width: `${m.s.toFixed(2)}em`, height: `${m.s.toFixed(2)}em`, animationDuration: `${m.d.toFixed(1)}s`, animationDelay: `${m.w.toFixed(1)}s` }} />
        ))}
      </div>
      <Layer className="rm-hd">
        <path className="rm-rays" d={RAYS} fill="#ffe9a8" />
        <g className="rm-logo">
          <text {...same(nw)} y="250" fontSize={ns} stroke="#2a1404" strokeWidth="4.5" strokeLinejoin="round" fill="#2a1404" transform="translate(0 1.8)">
            {name}
          </text>
          <text {...same(nw)} y="250" fontSize={ns} stroke="#4a2606" strokeWidth="2.2" strokeLinejoin="round" fill="url(#rm-gold)">
            {name}
          </text>
        </g>
        <text {...same(aw)} y="265" className="rm-anime">
          {anime}
        </text>
        <text {...same(84)} y="284" className="rm-start">
          PRESS START
        </text>
        <text {...same(106)} y="298" className="rm-copy">
          © RAKAMA · JOUR {day}
        </text>
      </Layer>
      <div className="rm-year rm-y27">
        <b>2027</b>
        <small>REMASTER</small>
      </div>

      {/* 1996, coupee au curseur */}
      <div className="rm-old">
        <div className="rm-pix">
          <Pixels src={card.image} />
        </div>
        <i className="rm-foot rm-foot96" />
        <Layer className="rm-sd">
          <text {...same(nw)} y="249" fontSize={ns * 0.78} fill="#10104a" stroke="#10104a" strokeWidth="5" transform="translate(1.6 2.4)">
            {name}
          </text>
          <text {...same(nw)} y="249" fontSize={ns * 0.78} fill="url(#rm-pix)" stroke="#2a1aa0" strokeWidth="3">
            {name}
          </text>
          <text {...same(aw)} y="265" className="rm-anime">
            {anime}
          </text>
          <text {...same(84)} y="284" className="rm-start">
            PRESS START
          </text>
          <text {...same(106)} y="298" className="rm-copy">
            © RAKAMA · JOUR {day}
          </text>
        </Layer>
        <i className="rm-lines" />
        <div className="rm-year rm-y96">
          <b>1996</b>
          <small>RANG {rankTxt(card.rank)}</small>
        </div>
      </div>

      <div className="rm-bar" style={{ "--n": day } as CSSProperties}>
        <i />
      </div>
    </div>
  );
}
