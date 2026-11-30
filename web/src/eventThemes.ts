// Habillage visuel de chaque evenement.
// Fetes populaires : cadre festif (motifs, particules). Autres semaines : un « skin » a concept.
// La cle est l'id de l'evenement sans l'annee (ex: "noel-2026" -> "noel").

export type Fx = "fall" | "rise" | "float" | "twinkle" | "burst";

export interface EventTheme {
  deep: string; // fond du cadre
  a: string; // couleur principale
  b: string; // couleur secondaire
  glow: string; // lueur
  motifs: string[]; // motifs de bordure (le 1er est le plus present)
  fx: Fx; // animation des particules
  showYear?: boolean; // affiche l'annee en gros (Nouvel An)
  /** Semaines a concept : carte structurellement differente (voir components/skins) */
  skin?: string;
}

const T: Record<string, EventTheme> = {
  thanksgiving: { skin: "thanksgiving", deep: "#2b1206", a: "#e0702a", b: "#c9421c", glow: "#ffb15e", motifs: ["maple", "leaf", "apple"], fx: "fall" },
  noel: { skin: "noel", deep: "#07200f", a: "#d6283a", b: "#1f8a4c", glow: "#fff2c2", motifs: ["snow", "pine", "gift", "bell"], fx: "fall" },
  "nouvel-an": { skin: "nouvel-an", deep: "#05041a", a: "#ffd36b", b: "#ff5ec8", glow: "#9ae6ff", motifs: ["firework", "sparkle", "star"], fx: "burst", showYear: true },
  epiphanie: { skin: "epiphanie", deep: "#1d1406", a: "#e7b440", b: "#8a5a19", glow: "#ffe08a", motifs: ["crown", "star", "sparkle"], fx: "twinkle" },
  chandeleur: { skin: "chandeleur", deep: "#211405", a: "#f0b75a", b: "#fff1cf", glow: "#ffd98a", motifs: ["candle", "moon", "sparkle"], fx: "rise" },
  "saint-valentin": { skin: "saint-valentin", deep: "#2a0614", a: "#ff3d7f", b: "#ffc2d6", glow: "#ff8fb4", motifs: ["heart", "sparkle", "ribbon"], fx: "rise" },
  paques: { skin: "paques", deep: "#161a2a", a: "#ffb3d1", b: "#9be7c4", glow: "#fff3b0", motifs: ["egg", "flower", "bell"], fx: "float" },
  "fete-de-la-musique": { skin: "fete-de-la-musique", deep: "#120820", a: "#ff5ce1", b: "#39e6ff", glow: "#f8a6ff", motifs: ["note", "star"], fx: "rise" },
  "14-juillet": { skin: "14-juillet", deep: "#060b24", a: "#2b54d6", b: "#e8333b", glow: "#ffffff", motifs: ["firework", "star", "sparkle"], fx: "burst" },
  halloween: { skin: "halloween", deep: "#140620", a: "#ff7a1a", b: "#8b3dff", glow: "#ffa24d", motifs: ["pumpkin", "ghost", "bat"], fx: "float" },

  // ── Semaines a concept (id de l'evenement = nom du skin)
  "polaroid": { skin: "polaroid", deep: "#2a2018", a: "#f2ead8", b: "#e86f4a", glow: "#ffd6a8", motifs: ["camera", "star"], fx: "twinkle" },
  "givre": { skin: "givre", deep: "#0c1a2b", a: "#dff3ff", b: "#8fc9ff", glow: "#bfe6ff", motifs: ["snow", "sparkle"], fx: "fall" },
  "pixel": { skin: "pixel", deep: "#0f2a12", a: "#9bbc0f", b: "#306230", glow: "#c5e86c", motifs: ["gamepad", "star"], fx: "twinkle" },
  "estampe": { skin: "estampe", deep: "#14213d", a: "#e94f37", b: "#f3e9d2", glow: "#ffb38a", motifs: ["wave", "sun"], fx: "float" },
  "ticket": { skin: "ticket", deep: "#2a0b0e", a: "#e23b3b", b: "#f3e7cf", glow: "#ff9a8a", motifs: ["ticket", "film"], fx: "float" },
  "neon": { skin: "neon", deep: "#10051e", a: "#ff2bd6", b: "#2ee8ff", glow: "#ff7cf0", motifs: ["bolt", "eye"], fx: "twinkle" },
  "manga": { skin: "manga", deep: "#111111", a: "#ffffff", b: "#bdbdbd", glow: "#ffffff", motifs: ["bolt", "star"], fx: "burst" },
  "pellicule": { skin: "pellicule", deep: "#1e140e", a: "#ff9b4a", b: "#f3e3c4", glow: "#ffb877", motifs: ["film", "camera"], fx: "float" },
  "tarot": { skin: "tarot", deep: "#1a1638", a: "#e2b553", b: "#c7b8ff", glow: "#f6d98c", motifs: ["moon", "sun", "star"], fx: "twinkle" },
  "blueprint": { skin: "blueprint", deep: "#12335f", a: "#e8f4ff", b: "#7fb6ff", glow: "#a9d1ff", motifs: ["compass", "pencil"], fx: "float" },
  "aquarelle": { skin: "aquarelle", deep: "#2a2440", a: "#ff8fab", b: "#7ec4ff", glow: "#ffd0dc", motifs: ["brush", "flower"], fx: "fall" },
  "versus": { skin: "versus", deep: "#1d0606", a: "#ffd23f", b: "#ff3b30", glow: "#ffb03b", motifs: ["bolt", "sword"], fx: "burst" },
  "timbre": { skin: "timbre", deep: "#22180c", a: "#c8392b", b: "#f2e6c9", glow: "#ffc9a0", motifs: ["stamp", "plane"], fx: "float" },
  "thermique": { skin: "thermique", deep: "#120428", a: "#ff3b1f", b: "#ffe14a", glow: "#ff7a2e", motifs: ["eye", "flame"], fx: "rise" },
  "journal": { skin: "journal", deep: "#1f1b16", a: "#ece4d2", b: "#8a8172", glow: "#fff3d6", motifs: ["paper", "star"], fx: "float" },
  "kintsugi": { skin: "kintsugi", deep: "#121722", a: "#e2b553", b: "#8fa3c4", glow: "#ffd889", motifs: ["sparkle", "star"], fx: "twinkle" },
  "comics": { skin: "comics", deep: "#1a0d26", a: "#ffde00", b: "#ff3c8e", glow: "#ffef8a", motifs: ["bolt", "star"], fx: "burst" },
  "hublot": { skin: "hublot", deep: "#031a26", a: "#2ad4c8", b: "#c8a03c", glow: "#7ff7ee", motifs: ["anchor", "drop"], fx: "rise" },
  "bureau": { skin: "bureau", deep: "#003f3f", a: "#c0c0c0", b: "#2a5bd7", glow: "#9fe7e7", motifs: ["window", "star"], fx: "twinkle" },
  "wanted": { skin: "wanted", deep: "#24170c", a: "#d9b98a", b: "#7a3b1d", glow: "#ffd39a", motifs: ["skull", "star"], fx: "fall" },
  "vinyle": { skin: "vinyle", deep: "#120d0d", a: "#f04e3e", b: "#f2e3c6", glow: "#ff9e8c", motifs: ["disc", "note"], fx: "float" },
  "atlas": { skin: "atlas", deep: "#070b1f", a: "#f6e7b0", b: "#7f9cff", glow: "#fff3cc", motifs: ["star", "moon", "sparkle"], fx: "twinkle" },
  "cahier": { skin: "cahier", deep: "#1a2140", a: "#5a6ee8", b: "#e8443a", glow: "#c7d0ff", motifs: ["pencil", "star"], fx: "float" },
  "synthwave": { skin: "synthwave", deep: "#1a0533", a: "#ff3fa4", b: "#ffb03b", glow: "#ff7fd0", motifs: ["sun", "star"], fx: "rise" },
  "passeport": { skin: "passeport", deep: "#3a0d1a", a: "#b02a45", b: "#e7d9b5", glow: "#ffb8c8", motifs: ["plane", "stamp"], fx: "float" },
  "carte-a-jouer": { skin: "carte-a-jouer", deep: "#1b0a0a", a: "#d42a2a", b: "#f5f1e8", glow: "#ff8f8f", motifs: ["heart", "spade"], fx: "float" },
  "radio": { skin: "radio", deep: "#050b16", a: "#9ecbff", b: "#e8f2ff", glow: "#bcdcff", motifs: ["bone", "eye"], fx: "twinkle" },
  "graffiti": { skin: "graffiti", deep: "#1c1513", a: "#ff3d9a", b: "#2ee8a6", glow: "#ff8ac4", motifs: ["spray", "star"], fx: "burst" },
  "photomaton": { skin: "photomaton", deep: "#2a0a12", a: "#f0e6d6", b: "#c22b4a", glow: "#ffc6d2", motifs: ["camera", "star"], fx: "twinkle" },
  "riso": { skin: "riso", deep: "#1a1430", a: "#ff48b0", b: "#0078bf", glow: "#ff9ad5", motifs: ["drop", "star"], fx: "float" },
  "rpg": { skin: "rpg", deep: "#0b1440", a: "#ffffff", b: "#4a7dff", glow: "#a8c1ff", motifs: ["sword", "star"], fx: "twinkle" },
  "cassette": { skin: "cassette", deep: "#1d1a16", a: "#f2b23d", b: "#e8e0d0", glow: "#ffd38a", motifs: ["tape", "note"], fx: "float" },
  "tableau": { skin: "tableau", deep: "#0f2a1f", a: "#f2f2ec", b: "#e8c76a", glow: "#d8f5e4", motifs: ["pencil", "star"], fx: "fall" },
  "metro": { skin: "metro", deep: "#0e1a10", a: "#80c241", b: "#f5f5f5", glow: "#c6f08a", motifs: ["train", "star"], fx: "float" },
  "encre": { skin: "encre", deep: "#151515", a: "#f1ebe0", b: "#c8102e", glow: "#ffffff", motifs: ["brush", "flower"], fx: "fall" },
  "fiche": { skin: "fiche", deep: "#1d1a14", a: "#e9dfc4", b: "#6a3fa0", glow: "#f5ecd4", motifs: ["book", "pencil"], fx: "float" },
  "vitrail": { skin: "vitrail", deep: "#110d1c", a: "#3a7bd5", b: "#e6b23a", glow: "#ffd77a", motifs: ["sun", "star"], fx: "rise" },
  "azulejo": { skin: "azulejo", deep: "#0b1f4d", a: "#1f4fb4", b: "#f4f7fb", glow: "#a9c4ff", motifs: ["flower", "star"], fx: "float" },
  "origami": { skin: "origami", deep: "#2b1e2e", a: "#ff9a8b", b: "#8bd3e6", glow: "#ffd0c7", motifs: ["crane", "petal"], fx: "fall" },
  "billet": { skin: "billet", deep: "#0f2218", a: "#5d8a6a", b: "#e8e0c8", glow: "#c8e6cf", motifs: ["coin", "star"], fx: "float" },
  "broderie": { skin: "broderie", deep: "#14213a", a: "#e8b04b", b: "#d94a4a", glow: "#ffd27f", motifs: ["crown", "star"], fx: "twinkle" },
  "annees-folles": { skin: "annees-folles", deep: "#1a140c", a: "#d9c08a", b: "#2b2015", glow: "#ffe7b0", motifs: ["film", "star"], fx: "twinkle" },
};

const FALLBACK: EventTheme = { deep: "#120b24", a: "#b388ff", b: "#ffd36b", glow: "#e0c8ff", motifs: ["sparkle", "star"], fx: "twinkle" };

export function themeKey(eventId: string | null | undefined): string {
  return (eventId ?? "").replace(/-\d{4}$/, "");
}

export function eventTheme(eventId: string | null | undefined): EventTheme {
  return T[themeKey(eventId)] ?? FALLBACK;
}

export function eventYear(eventId: string | null | undefined): string {
  return (eventId ?? "").match(/(\d{4})$/)?.[1] ?? "";
}
