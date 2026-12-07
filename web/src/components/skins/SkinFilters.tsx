import { OrientDefs } from "./frames/orient";
import { AztequeDefs } from "./frames/azteque";
import { VeniseDefs } from "./frames/venise";
import { FeesDefs } from "./frames/fees";
import { AuroreDefs } from "./frames/aurore";
import { TempleDefs } from "./frames/temple";
import { AlchimieDefs } from "./frames/alchimie";
import { ChineDefs } from "./frames/chine";
import { ArabesqueDefs } from "./frames/arabesque";
import { RucheDefs } from "./frames/ruche";
import { VikingDefs } from "./frames/viking";
import { EchiquierDefs } from "./frames/echiquier";
import { ByzanceDefs } from "./frames/byzance";
import { MiroirDefs } from "./frames/miroir";
import { ForgeDefs } from "./frames/forge";
import { HorlogerieDefs } from "./frames/horlogerie";
import { CasinoDefs } from "./frames/casino";
import { StationDefs } from "./frames/station";
import { TempeteDefs } from "./frames/tempete";
import { EgypteDefs } from "./frames/egypte";
import { PlanetariumDefs } from "./frames/planetarium";
import { MontgolfiereDefs } from "./frames/montgolfiere";
import { SablierDefs } from "./frames/sablier";
import { RobotDefs } from "./frames/robot";
import { NacreDefs } from "./frames/nacre";
import { JukeboxDefs } from "./frames/jukebox";
import { JoaillerieDefs } from "./frames/joaillerie";
import { EnluminureDefs } from "./frames/enluminure";
import { VolcanDefs } from "./frames/volcan";
import { TresorMapDefs } from "./frames/tresormap";
import { AreneDefs } from "./frames/arene";
import { SerreDefs } from "./frames/serre";
import { SteampunkDefs } from "./frames/steampunk";
import { ArtNouveauDefs } from "./frames/artnouveau";
import { PhareDefs } from "./frames/phare";
import { CirqueDefs } from "./frames/cirque";
import { SamouraiDefs } from "./frames/samourai";
import { MechaDefs } from "./frames/mecha";
import { TheatreDefs } from "./frames/theatre";
import { GrimoireDefs } from "./frames/grimoire";
import { ArcadeDefs } from "./frames/arcade";
import { RarityDefs } from "../rarity/skins";
import { AutomneDefs } from "./frames/automne";
import { LutherieDefs } from "./frames/lutherie";
import { MedailleDefs } from "./frames/medaille";
import { GlaceDefs } from "./frames/glace";
import { LaqueDefs } from "./frames/laque";
import { TresorDefs } from "./frames/tresor";
import { NoelDefs } from "./frames/noel";
import { HalloweenDefs } from "./frames/halloween";
// Filtres SVG partages par les skins de cartes (rendus une seule fois dans la page).
// Utilises en CSS : filter: url(#sk-thermal), etc.

const GRAY = "0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0";

export function SkinFilters() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden focusable="false">
      <defs>
        <ArcadeDefs />
        <RarityDefs />
        <AutomneDefs />
        <LutherieDefs />
        <MedailleDefs />
        <OrientDefs />
        <AztequeDefs />
        <VeniseDefs />
        <FeesDefs />
        <AuroreDefs />
        <TempleDefs />
        <AlchimieDefs />
        <ChineDefs />
        <ArabesqueDefs />
        <RucheDefs />
        <VikingDefs />
        <EchiquierDefs />
        <ByzanceDefs />
        <MiroirDefs />
        <ForgeDefs />
        <HorlogerieDefs />
        <CasinoDefs />
        <StationDefs />
        <TempeteDefs />
        <EgypteDefs />
        <PlanetariumDefs />
        <MontgolfiereDefs />
        <SablierDefs />
        <RobotDefs />
        <NacreDefs />
        <JukeboxDefs />
        <JoaillerieDefs />
        <EnluminureDefs />
        <VolcanDefs />
        <TresorMapDefs />
        <AreneDefs />
        <SerreDefs />
        <SteampunkDefs />
        <ArtNouveauDefs />
        <PhareDefs />
        <CirqueDefs />
        <SamouraiDefs />
        <MechaDefs />
        <TheatreDefs />
        <GrimoireDefs />
        <GlaceDefs />
        <LaqueDefs />
        <TresorDefs />
        <NoelDefs />
        <HalloweenDefs />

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
