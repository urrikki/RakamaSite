import { PerlesDefs } from "./frames/perles";
import { CelluloDefs } from "./frames/cellulo";
import { CoupureDefs } from "./frames/coupure";
import { GrattageDefs } from "./frames/grattage";
import { ChatNuageDefs } from "./frames/chatnuage";
import { TsukimiDefs } from "./frames/tsukimi";
import { EncreDefs } from "./frames/encre";
import { MiroirDeauDefs } from "./frames/miroirdeau";
import { TableauNoirDefs } from "./frames/tableaunoir";
import { FanzineDefs } from "./frames/fanzine";
import { KingyoDefs } from "./frames/kingyo";
import { LanternesDefs } from "./frames/lanternes";
import { VoeuDefs } from "./frames/voeu";
import { EclipseDefs } from "./frames/eclipse";
import { GeneriqueDefs } from "./frames/generique";
import { PostaleDefs } from "./frames/postale";
import { PasseportDefs } from "./frames/passeport";
import { FeuDefs } from "./frames/feu";
import { CelesteDefs } from "./frames/celeste";
import { TrainDefs } from "./frames/train";
import { VinyleDefs } from "./frames/vinyle";
import { AvantPremiereDefs } from "./frames/avantpremiere";
import { ContactDefs } from "./frames/contact";
import { ChampionDefs } from "./frames/champion";
import { AfficheDefs } from "./frames/affiche";
import { KintsugiDefs } from "./frames/kintsugi";
import { MagazineDefs } from "./frames/magazine";
import { HanamiDefs } from "./frames/hanami";
import { TopoDefs } from "./frames/topo";
import { AreneDefs } from "./frames/arene";
import { SerreDefs } from "./frames/serre";
import { PosteDefs } from "./frames/poste";
import { ArtNouveauDefs } from "./frames/artnouveau";
import { BougieDefs } from "./frames/bougie";
import { RisoDefs } from "./frames/riso";
import { FilmNoirDefs } from "./frames/filmnoir";
import { TomeDefs } from "./frames/tome";
import { PlancheDefs } from "./frames/planche";
import { VaporwaveDefs } from "./frames/vaporwave";
import { RarityDefs } from "../rarity/skins";
import { AutomneDefs } from "./frames/automne";
import { FullComboDefs } from "./frames/fullcombo";
import { ArtificeDefs } from "./frames/artifice";
import { GlaceDefs } from "./frames/glace";
import { LaqueDefs } from "./frames/laque";
import { GaletteDefs } from "./frames/galette";
import { AventDefs } from "./frames/avent";
import { TorcheDefs } from "./frames/torche";
import { DirectDefs } from "./frames/direct";
import { CathedraleDefs } from "./frames/cathedrale";
import { NouvelAnDefs } from "./frames/nouvelan";
import { KoiDefs } from "./frames/koi";
import { PysankaDefs } from "./frames/pysanka";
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
        <KoiDefs />
        <PysankaDefs />
        <FullComboDefs />
        <ArtificeDefs />
        <PerlesDefs />
        <CelluloDefs />
        <CoupureDefs />
        <GrattageDefs />
        <ChatNuageDefs />
        <TsukimiDefs />
        <EncreDefs />
        <MiroirDeauDefs />
        <TableauNoirDefs />
        <FanzineDefs />
        <KingyoDefs />
        <LanternesDefs />
        <VoeuDefs />
        <EclipseDefs />
        <GeneriqueDefs />
        <PostaleDefs />
        <PasseportDefs />
        <FeuDefs />
        <CelesteDefs />
        <TrainDefs />
        <VinyleDefs />
        <AvantPremiereDefs />
        <ContactDefs />
        <ChampionDefs />
        <AfficheDefs />
        <KintsugiDefs />
        <MagazineDefs />
        <HanamiDefs />
        <TopoDefs />
        <AreneDefs />
        <SerreDefs />
        <PosteDefs />
        <ArtNouveauDefs />
        <BougieDefs />
        <RisoDefs />
        <FilmNoirDefs />
        <TomeDefs />
        <PlancheDefs />
        <GlaceDefs />
        <LaqueDefs />
        <GaletteDefs />
        <AventDefs />
        <TorcheDefs />
        <CathedraleDefs />
        <DirectDefs />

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
