import { LaliqueDefs } from "./frames/lalique";
import { CroixDefs } from "./frames/croix";
import { BilletDefs } from "./frames/billet";
import { AmbreDefs } from "./frames/ambre";
import { ChatNuageDefs } from "./frames/chatnuage";
import { ImpressionDefs } from "./frames/impression";
import { EncreDefs } from "./frames/encre";
import { MiroirDeauDefs } from "./frames/miroirdeau";
import { TableauNoirDefs } from "./frames/tableaunoir";
import { FanzineDefs } from "./frames/fanzine";
import { MatsuriDefs } from "./frames/matsuri";
import { LuciolesDefs } from "./frames/lucioles";
import { FilantesDefs } from "./frames/filantes";
import { PochoirDefs } from "./frames/pochoir";
import { JetableDefs } from "./frames/jetable";
import { PlageDefs } from "./frames/plage";
import { DaguerreotypeDefs } from "./frames/daguerreotype";
import { OrageDefs } from "./frames/orage";
import { CelesteDefs } from "./frames/celeste";
import { DesertDefs } from "./frames/desert";
import { BullesDefs } from "./frames/bulles";
import { PiratesDefs } from "./frames/pirates";
import { IlesDefs } from "./frames/iles";
import { GrandBleuDefs } from "./frames/grandbleu";
import { PopArtDefs } from "./frames/popart";
import { HoliDefs } from "./frames/holi";
import { MagazineDefs } from "./frames/magazine";
import { DragonDefs } from "./frames/dragon";
import { TopoDefs } from "./frames/topo";
import { AreneDefs } from "./frames/arene";
import { SerreDefs } from "./frames/serre";
import { SteampunkDefs } from "./frames/steampunk";
import { ArtNouveauDefs } from "./frames/artnouveau";
import { ClairObscurDefs } from "./frames/clairobscur";
import { RisoDefs } from "./frames/riso";
import { FilmNoirDefs } from "./frames/filmnoir";
import { PlancheDefs } from "./frames/planche";
import { GrimoireDefs } from "./frames/grimoire";
import { VaporwaveDefs } from "./frames/vaporwave";
import { RarityDefs } from "../rarity/skins";
import { AutomneDefs } from "./frames/automne";
import { SceneDefs } from "./frames/scene";
import { PatrouilleDefs } from "./frames/patrouille";
import { GlaceDefs } from "./frames/glace";
import { LaqueDefs } from "./frames/laque";
import { MagesDefs } from "./frames/mages";
import { NoelDefs } from "./frames/noel";
import { TorcheDefs } from "./frames/torche";
import { NeonVilleDefs } from "./frames/neon";
import { GothiqueDefs } from "./frames/gothique";
import { NouvelAnDefs } from "./frames/nouvelan";
import { ValentinDefs } from "./frames/valentin";
import { EclosionDefs } from "./frames/eclosion";
// Filtres SVG partages par les skins de cartes (rendus une seule fois dans la page).
// Utilises en CSS : filter: url(#sk-thermal), etc.

const GRAY = "0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0";

export function SkinFilters() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        <VaporwaveDefs />
        <RarityDefs />
        <AutomneDefs />
        <NouvelAnDefs />
        <ValentinDefs />
        <EclosionDefs />
        <SceneDefs />
        <PatrouilleDefs />
        <LaliqueDefs />
        <CroixDefs />
        <BilletDefs />
        <AmbreDefs />
        <ChatNuageDefs />
        <ImpressionDefs />
        <EncreDefs />
        <MiroirDeauDefs />
        <TableauNoirDefs />
        <FanzineDefs />
        <MatsuriDefs />
        <LuciolesDefs />
        <FilantesDefs />
        <PochoirDefs />
        <JetableDefs />
        <PlageDefs />
        <DaguerreotypeDefs />
        <OrageDefs />
        <CelesteDefs />
        <DesertDefs />
        <BullesDefs />
        <PiratesDefs />
        <IlesDefs />
        <GrandBleuDefs />
        <PopArtDefs />
        <HoliDefs />
        <MagazineDefs />
        <DragonDefs />
        <TopoDefs />
        <AreneDefs />
        <SerreDefs />
        <SteampunkDefs />
        <ArtNouveauDefs />
        <ClairObscurDefs />
        <RisoDefs />
        <FilmNoirDefs />
        <PlancheDefs />
        <GrimoireDefs />
        <GlaceDefs />
        <LaqueDefs />
        <MagesDefs />
        <NoelDefs />
        <TorcheDefs />
        <GothiqueDefs />
        <NeonVilleDefs />

        {/* Kintsugi : or a 4 arrets des fissures */}
        <linearGradient id="sk-kin-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8a6114" />
          <stop offset="0.35" stopColor="#f6d77a" />
          <stop offset="0.6" stopColor="#fff3c4" />
          <stop offset="1" stopColor="#b8862a" />
        </linearGradient>


        {/* Camera thermique : luminance -> palette de chaleur */}
        <filter id="sk-thermal" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={GRAY} />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.04 0.2 0.62 0.95 1 1" />
            <feFuncG type="table" tableValues="0 0 0.04 0.3 0.72 1" />
            <feFuncB type="table" tableValues="0.22 0.62 0.6 0.1 0 0.75" />
          </feComponentTransfer>
        </filter>

        {/* Estampe : couleurs comptees (5 niveaux par canal) */}
        <filter id="sk-poster" colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="1.25" />
          <feComponentTransfer>
            <feFuncR type="discrete" tableValues="0.12 0.36 0.6 0.82 0.96" />
            <feFuncG type="discrete" tableValues="0.1 0.32 0.56 0.78 0.94" />
            <feFuncB type="discrete" tableValues="0.14 0.3 0.5 0.72 0.88" />
          </feComponentTransfer>
        </filter>

        {/* Cyanotype : sombre -> bleu de Prusse, clair -> blanc */}
        <filter id="sk-cyano" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={GRAY} />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.06 0.3 0.92" />
            <feFuncG type="table" tableValues="0.18 0.45 0.96" />
            <feFuncB type="table" tableValues="0.42 0.7 1" />
          </feComponentTransfer>
        </filter>

        {/* Pochoir : trois aplats seulement */}
        <filter id="sk-stencil" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={GRAY} />
          <feComponentTransfer>
            <feFuncR type="discrete" tableValues="0 0.5 1" />
            <feFuncG type="discrete" tableValues="0 0.5 1" />
            <feFuncB type="discrete" tableValues="0 0.5 1" />
          </feComponentTransfer>
        </filter>

        {/* Risographie : deux encres (rose fluo, bleu) sur papier blanc */}
        <filter id="sk-riso-pink" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={GRAY} />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="1 1" />
            <feFuncG type="table" tableValues="0.28 0.6 1" />
            <feFuncB type="table" tableValues="0.69 0.85 1" />
          </feComponentTransfer>
        </filter>
        <filter id="sk-riso-blue" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={GRAY} />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0 0.55 1 1" />
            <feFuncG type="table" tableValues="0.47 0.75 1 1" />
            <feFuncB type="table" tableValues="0.75 0.88 1 1" />
          </feComponentTransfer>
        </filter>

        {/* Billet : gravure monochrome verte */}
        <filter id="sk-engrave" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={GRAY} />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0.08 0.36 0.9" />
            <feFuncG type="table" tableValues="0.18 0.5 0.9" />
            <feFuncB type="table" tableValues="0.12 0.4 0.8" />
          </feComponentTransfer>
        </filter>

        {/* Peinture a l'eau / encre : contours qui ondulent */}
        <filter id="sk-wobble" x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  );
}
