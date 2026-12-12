import { SupportedLanguage } from './translations';

type LangRecord = Record<SupportedLanguage, string>;

const WORLD_NAMES: Record<number, LangRecord> = {
  1: { en: 'Wooden Village', tr: 'Ahşap Köyü', es: 'Aldea de Madera', de: 'Holzdorf' },
  2: { en: 'Iron Fortress', tr: 'Demir Kale', es: 'Fortaleza de Hierro', de: 'Eisenfestung' },
  3: { en: 'Emerald Forest', tr: 'Zümrüt Orman', es: 'Bosque Esmeralda', de: 'Smaragdwald' },
  4: { en: 'Crystal Palace', tr: 'Kristal Saray', es: 'Palacio de Cristal', de: 'Kristallpalast' },
  5: { en: 'Volcano Valley', tr: 'Volkan Vadisi', es: 'Valle Volcánico', de: 'Vulkantal' },
  6: { en: 'Golden Desert', tr: 'Altın Çöl', es: 'Desierto Dorado', de: 'Goldene Wüste' },
  7: { en: 'Glacier Peak', tr: 'Buzul Zirvesi', es: 'Pico Glaciar', de: 'Gletschergipfel' },
  8: { en: 'Shadow Swamp', tr: 'Gölge Bataklığı', es: 'Pantano Sombrío', de: 'Schattensumpf' },
  9: { en: 'Coral Reef', tr: 'Mercan Resifi', es: 'Arrecife de Coral', de: 'Korallenriff' },
  10: { en: 'Ruby Temple', tr: 'Yakut Tapınağı', es: 'Templo Rubí', de: 'Rubintempel' },
  11: { en: 'Storm Tower', tr: 'Fırtına Kulesi', es: 'Torre Tormenta', de: 'Sturmturm' },
  12: { en: 'Amber Canyon', tr: 'Kehribar Kanyonu', es: 'Cañón Ámbar', de: 'Bernsteincanyon' },
  13: { en: 'Star Observatory', tr: 'Yıldız Gözlemevi', es: 'Observatorio Estelar', de: 'Sternwarte' },
  14: { en: 'Sapphire Lake', tr: 'Safir Gölü', es: 'Lago Zafiro', de: 'Saphirsee' },
  15: { en: 'Dragon Nest', tr: 'Ejderha Yuvası', es: 'Nido del Dragón', de: 'Drachennest' },
  16: { en: 'Cloud Kingdom', tr: 'Bulut Krallığı', es: 'Reino de las Nubes', de: 'Wolkenreich' },
  17: { en: 'Time Labyrinth', tr: 'Zaman Labirenti', es: 'Laberinto del Tiempo', de: 'Zeitlabyrinth' },
  18: { en: 'Moonlight Valley', tr: 'Ay Işığı Vadisi', es: 'Valle Lunar', de: 'Mondscheintal' },
  19: { en: 'Sun Empire', tr: 'Güneş İmparatorluğu', es: 'Imperio del Sol', de: 'Sonnenimperium' },
  20: { en: 'Grandmaster Peak', tr: 'Büyük Usta Zirvesi', es: 'Cima Gran Maestro', de: 'Großmeistergipfel' },
};

export function localizeWorldName(
  worldId: number,
  fallback: string,
  lang: SupportedLanguage
): string {
  return WORLD_NAMES[worldId]?.[lang] ?? fallback;
}

const LEVEL_BASE_TITLES: Record<string, LangRecord> = {
  '1 Hamlede Mat': {
    en: 'Mate in 1',
    tr: '1 Hamlede Mat',
    es: 'Mate en 1',
    de: 'Matt in 1',
  },
  '2 Hamlede Mat': {
    en: 'Mate in 2',
    tr: '2 Hamlede Mat',
    es: 'Mate en 2',
    de: 'Matt in 2',
  },
  '3 Hamlede Mat': {
    en: 'Mate in 3',
    tr: '3 Hamlede Mat',
    es: 'Mate en 3',
    de: 'Matt in 3',
  },
  '2 Hamlelik Taktik': {
    en: '2-Move Tactic',
    tr: '2 Hamlelik Taktik',
    es: 'Táctica en 2',
    de: '2-Züge-Taktik',
  },
  '3 Hamlelik Taktik': {
    en: '3-Move Tactic',
    tr: '3 Hamlelik Taktik',
    es: 'Táctica en 3',
    de: '3-Züge-Taktik',
  },
  '4 Hamlelik Taktik': {
    en: '4-Move Tactic',
    tr: '4 Hamlelik Taktik',
    es: 'Táctica en 4',
    de: '4-Züge-Taktik',
  },
  '5 Hamlelik Taktik': {
    en: '5-Move Tactic',
    tr: '5 Hamlelik Taktik',
    es: 'Táctica en 5',
    de: '5-Züge-Taktik',
  },
  'Çatal Taktiği': {
    en: 'Fork Tactic',
    tr: 'Çatal Taktiği',
    es: 'Táctica de Horquilla',
    de: 'Gabel-Taktik',
  },
  'Şiş Taktiği': {
    en: 'Skewer Tactic',
    tr: 'Şiş Taktiği',
    es: 'Táctica de Brocheta',
    de: 'Spieß-Taktik',
  },
  'Açmaz Taktiği': {
    en: 'Pin Tactic',
    tr: 'Açmaz Taktiği',
    es: 'Táctica de Clavada',
    de: 'Fesselungs-Taktik',
  },
  'Açarak Saldırı': {
    en: 'Discovered Attack',
    tr: 'Açarak Saldırı',
    es: 'Ataque Descubierto',
    de: 'Abzugsangriff',
  },
  'Arka Sıra Matı': {
    en: 'Back Rank Mate',
    tr: 'Arka Sıra Matı',
    es: 'Mate del Pasillo',
    de: 'Grundreihenmatt',
  },
  'Boştaki Taş': {
    en: 'Hanging Piece',
    tr: 'Boştaki Taş',
    es: 'Pieza Colgada',
    de: 'Hängende Figur',
  },
  'Ezici Üstünlük': {
    en: 'Crushing Advantage',
    tr: 'Ezici Üstünlük',
    es: 'Ventaja Decisiva',
    de: 'Erdrückender Vorteil',
  },
  'Feda Taktiği': {
    en: 'Sacrifice Tactic',
    tr: 'Feda Taktiği',
    es: 'Sacrificio Táctico',
    de: 'Opfer-Taktik',
  },
  'Oyun Sonu Ustası': {
    en: 'Endgame Master',
    tr: 'Oyun Sonu Ustası',
    es: 'Maestro del Final',
    de: 'Endspiel-Meister',
  },
  'Saptırma Taktiği': {
    en: 'Deflection Tactic',
    tr: 'Saptırma Taktiği',
    es: 'Desviación Táctica',
    de: 'Ablenkungs-Taktik',
  },
  'Taş Kapanı': {
    en: 'Trapped Piece',
    tr: 'Taş Kapanı',
    es: 'Pieza Atrapada',
    de: 'Gefangene Figur',
  },
  'Terfi Fırsatı': {
    en: 'Promotion Chance',
    tr: 'Terfi Fırsatı',
    es: 'Oportunidad de Coronación',
    de: 'Umwandlungschance',
  },
  'Çekme Taktiği': {
    en: 'Decoy Tactic',
    tr: 'Çekme Taktiği',
    es: 'Atracción Táctica',
    de: 'Hinlenkungs-Taktik',
  },
};

const MINI_BOSS_PREFIX: LangRecord = {
  en: 'Mini Boss: ',
  tr: 'Ara Boss: ',
  es: 'Mini Jefe: ',
  de: 'Zwischenboss: ',
};

const REGION_BOSS_PREFIX: LangRecord = {
  en: 'Region Boss: ',
  tr: "Bölge Boss'u: ",
  es: 'Jefe de Región: ',
  de: 'Regionsboss: ',
};

export function localizeLevelTitle(
  rawTitle: string,
  lang: SupportedLanguage
): string {
  if (lang === 'tr') return rawTitle;
  if (rawTitle.startsWith('Ara Boss: ')) {
    const base = rawTitle.slice('Ara Boss: '.length);
    return MINI_BOSS_PREFIX[lang] + (LEVEL_BASE_TITLES[base]?.[lang] ?? base);
  }
  if (rawTitle.startsWith("Bölge Boss'u: ")) {
    const base = rawTitle.slice("Bölge Boss'u: ".length);
    return REGION_BOSS_PREFIX[lang] + (LEVEL_BASE_TITLES[base]?.[lang] ?? base);
  }
  return LEVEL_BASE_TITLES[rawTitle]?.[lang] ?? rawTitle;
}

const LEVEL_DESCRIPTIONS: Record<string, LangRecord> = {
  'Tek hamlede rakip şahı mat et.': {
    en: 'Checkmate the enemy king in one move.',
    tr: 'Tek hamlede rakip şahı mat et.',
    es: 'Da jaque mate al rey rival en una jugada.',
    de: 'Setze den gegnerischen König in einem Zug matt.',
  },
  'İki hamlelik kombinasyonla şah mat yap.': {
    en: 'Deliver checkmate with a two-move combination.',
    tr: 'İki hamlelik kombinasyonla şah mat yap.',
    es: 'Da jaque mate con una combinación de dos jugadas.',
    de: 'Setze mit einer Zwei-Züge-Kombination schachmatt.',
  },
  'Üç hamlelik seriyle rakip şahı düşür.': {
    en: 'Take down the enemy king in a three-move sequence.',
    tr: 'Üç hamlelik seriyle rakip şahı düşür.',
    es: 'Derriba al rey rival en una serie de tres jugadas.',
    de: 'Besiege den gegnerischen König in drei Zügen.',
  },
  'Aynı anda iki değerli taşa birden saldır!': {
    en: 'Attack two valuable pieces at the same time!',
    tr: 'Aynı anda iki değerli taşa birden saldır!',
    es: '¡Ataca dos piezas valiosas al mismo tiempo!',
    de: 'Greife zwei wertvolle Figuren gleichzeitig an!',
  },
  'Pozisyondaki en güçlü kazanç devam yolunu bul.': {
    en: 'Find the strongest winning continuation.',
    tr: 'Pozisyondaki en güçlü kazanç devam yolunu bul.',
    es: 'Encuentra la continuación ganadora más fuerte.',
    de: 'Finde die stärkste Gewinnfortsetzung.',
  },
  'Oyun sonundaki en keskin hamleyi bul.': {
    en: 'Find the sharpest move in the endgame.',
    tr: 'Oyun sonundaki en keskin hamleyi bul.',
    es: 'Encuentra la jugada más precisa del final.',
    de: 'Finde den schärfsten Zug im Endspiel.',
  },
  'Rakibin savunmasını kıran en güçlü hamleyi yap.': {
    en: "Play the strongest move to break the opponent's defense.",
    tr: 'Rakibin savunmasını kıran en güçlü hamleyi yap.',
    es: 'Haz la jugada más fuerte para romper la defensa rival.',
    de: 'Spiele den stärksten Zug, um die Verteidigung zu brechen.',
  },
  'Önündeki taşı çekerek gizli saldırıyı açığa çıkar.': {
    en: 'Move the blocking piece to unleash a hidden attack.',
    tr: 'Önündeki taşı çekerek gizli saldırıyı açığa çıkar.',
    es: 'Mueve la pieza para revelar un ataque oculto.',
    de: 'Ziehe die Figur weg, um einen versteckten Angriff zu öffnen.',
  },
  'Öndeki değerli taşı kaçırıp arkasındakini avla.': {
    en: 'Drive away the front piece and capture the one behind.',
    tr: 'Öndeki değerli taşı kaçırıp arkasındakini avla.',
    es: 'Aparta la pieza delantera y captura la de atrás.',
    de: 'Vertreibe die vordere Figur und schlage die dahinter.',
  },
  'Piyonunu vezire terfi ettirerek üstünlük kur.': {
    en: 'Promote your pawn to a queen to gain the advantage.',
    tr: 'Piyonunu vezire terfi ettirerek üstünlük kur.',
    es: 'Corona tu peón a dama para tomar ventaja.',
    de: 'Wandle deinen Bauern in eine Dame um.',
  },
  'Arka sıradaki zayıflığı değerlendirip mat et.': {
    en: 'Exploit the back rank weakness to deliver checkmate.',
    tr: 'Arka sıradaki zayıflığı değerlendirip mat et.',
    es: 'Aprovecha la debilidad de la última fila para dar mate.',
    de: 'Nutze die Schwäche auf der Grundreihe zum Matt.',
  },
  'Cesur bir taş fedasıyla kazanan atağı başlat.': {
    en: 'Launch a winning attack with a bold piece sacrifice.',
    tr: 'Cesur bir taş fedasıyla kazanan atağı başlat.',
    es: 'Inicia un ataque ganador con un valiente sacrificio.',
    de: 'Starte einen Gewinnangriff mit einem mutigen Opfer.',
  },
  'Kaçış karesi kalmayan rakip taşı yakala.': {
    en: 'Trap the enemy piece that has no escape square.',
    tr: 'Kaçış karesi kalmayan rakip taşı yakala.',
    es: 'Atrapa la pieza rival sin casillas de escape.',
    de: 'Fange die gegnerische Figur ohne Fluchtfeld.',
  },
  'Korumasız kalan rakip taşı hemen değerlendir.': {
    en: 'Capture the undefended enemy piece immediately.',
    tr: 'Korumasız kalan rakip taşı hemen değerlendir.',
    es: 'Captura de inmediato la pieza rival indefensa.',
    de: 'Schlage sofort die ungedeckte gegnerische Figur.',
  },
  'Rakip taşı şah veya vezir hattında açmaza al.': {
    en: 'Pin the enemy piece along the king or queen line.',
    tr: 'Rakip taşı şah veya vezir hattında açmaza al.',
    es: 'Clava la pieza rival en la línea del rey o la dama.',
    de: 'Fessle die gegnerische Figur auf der Königs- oder Damenlinie.',
  },
  'Rakip şahı veya taşı tehlikeli kareye çek.': {
    en: 'Lure the enemy king or piece onto a dangerous square.',
    tr: 'Rakip şahı veya taşı tehlikeli kareye çek.',
    es: 'Atrae al rey o pieza rival a una casilla peligrosa.',
    de: 'Locke den gegnerischen König oder eine Figur auf ein gefährliches Feld.',
  },
  'Savunma taşını görevinden uzaklaştır.': {
    en: 'Deflect the defending piece away from its duty.',
    tr: 'Savunma taşını görevinden uzaklaştır.',
    es: 'Desvía la pieza defensora de su tarea.',
    de: 'Lenke die verteidigende Figur von ihrer Aufgabe ab.',
  },
};

export function localizeLevelDescription(
  rawDesc: string,
  lang: SupportedLanguage
): string {
  if (lang === 'tr') return rawDesc;
  return LEVEL_DESCRIPTIONS[rawDesc]?.[lang] ?? rawDesc;
}

const COSMETIC_NAMES: Record<string, LangRecord> = {
  // Piece sets
  classic: { en: 'Classic Cheerful', tr: 'Klasik Neşeli', es: 'Clásico Alegre', de: 'Klassisch Fröhlich' },
  golden: { en: 'Golden Knight', tr: 'Altın Şövalye', es: 'Caballero Dorado', de: 'Goldener Ritter' },
  emerald: { en: 'Emerald Forest', tr: 'Zümrüt Orman', es: 'Bosque Esmeralda', de: 'Smaragdwald' },
  shadow: { en: 'Shadow Boss', tr: 'Gölge Boss', es: 'Jefe Sombrío', de: 'Schattenboss' },
  crystal: { en: 'Crystal Ice', tr: 'Kristal Buz', es: 'Hielo Cristal', de: 'Kristalleis' },
  crimson: { en: 'Ruby Flame', tr: 'Yakut Ateşi', es: 'Llama Rubí', de: 'Rubinflamme' },
  ocean: { en: 'Ocean Wave', tr: 'Okyanus Dalga', es: 'Ola del Océano', de: 'Ozeanwelle' },
  pastel: { en: 'Candy Pastel', tr: 'Şeker Pastel', es: 'Pastel Dulce', de: 'Zuckerpastell' },
  bronze: { en: 'Ancient Bronze', tr: 'Antik Bronz', es: 'Bronce Antiguo', de: 'Antike Bronze' },
  cyber: { en: 'Cyber Neon', tr: 'Siber Neon', es: 'Neón Cibernético', de: 'Cyber-Neon' },
  royal_purple: { en: 'Royal Purple', tr: 'Kraliyet Moru', es: 'Púrpura Real', de: 'Königspurpur' },
  sakura: { en: 'Cherry Blossom', tr: 'Kiraz Çiçeği', es: 'Flor de Cerezo', de: 'Kirschblüte' },
  obsidian: { en: 'Obsidian Steel', tr: 'Obsidyen Çelik', es: 'Acero Obsidiana', de: 'Obsidianstahl' },
  cosmic: { en: 'Cosmic Galaxy', tr: 'Kozmik Galaksi', es: 'Galaxia Cósmica', de: 'Kosmische Galaxie' },
  diamond: { en: 'Diamond Sparkle', tr: 'Elmas Işıltı', es: 'Brillo Diamante', de: 'Diamantglanz' },
  dragon: { en: 'Dragon Emperor', tr: 'Ejderha İmparator', es: 'Emperador Dragón', de: 'Drachenkaiser' },

  // Board themes
  sky: { en: 'Sky Wood', tr: 'Gökyüzü Ahşap', es: 'Madera Celeste', de: 'Himmelsholz' },
  marble: { en: 'Royal Marble', tr: 'Kraliyet Mermeri', es: 'Mármol Real', de: 'Königsmarmor' },
  forest: { en: 'Emerald Meadow', tr: 'Zümrüt Çayır', es: 'Prado Esmeralda', de: 'Smaragdwiese' },
  volcano: { en: 'Volcano & Obsidian', tr: 'Volkan & Obsidyen', es: 'Volcán y Obsidiana', de: 'Vulkan & Obsidian' },
  oak: { en: 'Warm Oak', tr: 'Sıcak Meşe', es: 'Roble Cálido', de: 'Warme Eiche' },
  ice: { en: 'Glacier Palace', tr: 'Buzul Sarayı', es: 'Palacio Glaciar', de: 'Gletscherpalast' },
  sand: { en: 'Golden Desert', tr: 'Altın Çöl', es: 'Desierto Dorado', de: 'Goldene Wüste' },
  sakura_board: { en: 'Sakura Garden', tr: 'Sakura Bahçesi', es: 'Jardín Sakura', de: 'Sakura-Garten' },
  midnight: { en: 'Midnight', tr: 'Gece Yarısı', es: 'Medianoche', de: 'Mitternacht' },
  ocean_board: { en: 'Deep Ocean', tr: 'Derin Okyanus', es: 'Océano Profundo', de: 'Tiefer Ozean' },
  amethyst: { en: 'Amethyst Crystal', tr: 'Ametist Kristal', es: 'Cristal Amatista', de: 'Amethystkristall' },
  cyber_grid: { en: 'Cyber Arena', tr: 'Siber Arena', es: 'Arena Cibernética', de: 'Cyber-Arena' },
  jade: { en: 'Jade Temple', tr: 'Yeşim Tapınağı', es: 'Templo de Jade', de: 'Jadetempel' },
  sunset: { en: 'Sunset', tr: 'Gün Batımı', es: 'Atardecer', de: 'Sonnenuntergang' },
  cosmic_board: { en: 'Space Nebula', tr: 'Uzay Bulutsusu', es: 'Nebulosa Espacial', de: 'Weltraumnebel' },
  diamond_board: { en: 'Diamond Throne', tr: 'Elmas Taht', es: 'Trono Diamante', de: 'Diamantthron' },

  // Avatars
  knight: { en: 'Knight', tr: 'Şövalye', es: 'Caballero', de: 'Ritter' },
  queen: { en: 'Queen', tr: 'Vezir', es: 'Dama', de: 'Dame' },
  rook: { en: 'Rook', tr: 'Kale', es: 'Torre', de: 'Turm' },
  king: { en: 'King', tr: 'Şah', es: 'Rey', de: 'König' },
  knight_gold: { en: 'Golden Knight', tr: 'Altın Şövalye', es: 'Caballero Dorado', de: 'Goldener Ritter' },
  knight_shadow: { en: 'Shadow Knight', tr: 'Gölge Şövalye', es: 'Caballero Sombrío', de: 'Schattenritter' },
  knight_emerald: { en: 'Emerald Knight', tr: 'Zümrüt Şövalye', es: 'Caballero Esmeralda', de: 'Smaragdritter' },
  knight_cyber: { en: 'Cyber Knight', tr: 'Siber Şövalye', es: 'Caballero Cibernético', de: 'Cyber-Ritter' },
  knight_dragon: { en: 'Dragon Knight', tr: 'Ejder Şövalye', es: 'Caballero Dragón', de: 'Drachenritter' },
  queen_crimson: { en: 'Ruby Queen', tr: 'Yakut Vezir', es: 'Dama Rubí', de: 'Rubindame' },
  queen_ice: { en: 'Ice Queen', tr: 'Buz Kraliçesi', es: 'Reina de Hielo', de: 'Eiskönigin' },
  queen_starlight: { en: 'Starlight Queen', tr: 'Yıldız Veziri', es: 'Dama Estelar', de: 'Sternendame' },
  queen_emerald: { en: 'Emerald Queen', tr: 'Zümrüt Vezir', es: 'Dama Esmeralda', de: 'Smaragddame' },
  queen_violet: { en: 'Violet Princess', tr: 'Mor Prenses', es: 'Princesa Violeta', de: 'Violette Prinzessin' },
  rook_gold: { en: 'Golden Rook', tr: 'Altın Kale', es: 'Torre Dorada', de: 'Goldener Turm' },
  rook_lava: { en: 'Lava Rook', tr: 'Lav Kalesi', es: 'Torre de Lava', de: 'Lavaturm' },
  rook_crystal: { en: 'Crystal Rook', tr: 'Kristal Kale', es: 'Torre de Cristal', de: 'Kristallturm' },
  rook_obsidian: { en: 'Obsidian Rook', tr: 'Obsidyen Kale', es: 'Torre Obsidiana', de: 'Obsidianturm' },
  king_emperor: { en: 'Emperor King', tr: 'İmparator Şah', es: 'Rey Emperador', de: 'Kaiserkönig' },
  king_frost: { en: 'Frost King', tr: 'Buzul Şah', es: 'Rey Glacial', de: 'Frostkönig' },
  king_phantom: { en: 'Phantom King', tr: 'Fantom Şah', es: 'Rey Fantasma', de: 'Phantomkönig' },
  king_sun: { en: 'Sun King', tr: 'Güneş Şahı', es: 'Rey del Sol', de: 'Sonnenkönig' },
  bishop_sage: { en: 'Sage Bishop', tr: 'Bilge Fil', es: 'Alfil Sabio', de: 'Weiser Läufer' },
  bishop_arcane: { en: 'Arcane Bishop', tr: 'Mistik Fil', es: 'Alfil Arcano', de: 'Arkaner Läufer' },
  bishop_ruby: { en: 'Ruby Bishop', tr: 'Yakut Fil', es: 'Alfil Rubí', de: 'Rubinläufer' },
  pawn_ninja: { en: 'Ninja Pawn', tr: 'Piyon Ninja', es: 'Peón Ninja', de: 'Ninja-Bauer' },
  pawn_robot: { en: 'Robot Pawn', tr: 'Piyon Robot', es: 'Peón Robot', de: 'Roboter-Bauer' },
  pawn_pirate: { en: 'Pirate Pawn', tr: 'Piyon Korsan', es: 'Peón Pirata', de: 'Piraten-Bauer' },
  knight_cosmic: { en: 'Cosmic Knight', tr: 'Kozmik Şövalye', es: 'Caballero Cósmico', de: 'Kosmischer Ritter' },
  queen_golden: { en: 'Golden Queen', tr: 'Altın Kraliçe', es: 'Reina Dorada', de: 'Goldene Königin' },
  rook_diamond: { en: 'Diamond Rook', tr: 'Elmas Kale', es: 'Torre Diamante', de: 'Diamantturm' },
  king_royal_gold: { en: 'Legendary King', tr: 'Efsanevi Şah', es: 'Rey Legendario', de: 'Legendärer König' },
};

export function localizeCosmeticName(
  id: string,
  fallback: string,
  lang: SupportedLanguage
): string {
  return COSMETIC_NAMES[id]?.[lang] ?? fallback;
}

export function localizeQuestTitle(
  questId: string,
  target: number,
  fallback: string,
  lang: SupportedLanguage
): string {
  if (questId.startsWith('complete_')) {
    const map: LangRecord = {
      en: `Complete ${target} Levels`,
      tr: `${target} Bölüm Tamamla`,
      es: `Completa ${target} Niveles`,
      de: `Schließe ${target} Level ab`,
    };
    return map[lang];
  }
  if (questId.startsWith('flawless_')) {
    const map: LangRecord = {
      en: `Win ${target} Levels Flawlessly`,
      tr: `${target} Bölümü Hatasız Bitir`,
      es: `Gana ${target} Niveles Sin Errores`,
      de: `Gewinne ${target} Level fehlerfrei`,
    };
    return map[lang];
  }
  if (questId.startsWith('stars_')) {
    const map: LangRecord = {
      en: `Collect ${target} Stars`,
      tr: `${target} Yıldız Topla`,
      es: `Consigue ${target} Estrellas`,
      de: `Sammle ${target} Sterne`,
    };
    return map[lang];
  }
  return fallback;
}
