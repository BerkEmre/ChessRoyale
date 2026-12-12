export type PieceSetId =
  | 'classic'
  | 'golden'
  | 'emerald'
  | 'crystal'
  | 'crimson'
  | 'ocean'
  | 'pastel'
  | 'bronze'
  | 'cyber'
  | 'royal_purple'
  | 'sakura'
  | 'obsidian'
  | 'cosmic'
  | 'diamond'
  | 'shadow'
  | 'dragon';

export type BoardThemeId =
  | 'sky'
  | 'marble'
  | 'forest'
  | 'oak'
  | 'ice'
  | 'sand'
  | 'sakura_board'
  | 'midnight'
  | 'ocean_board'
  | 'amethyst'
  | 'cyber_grid'
  | 'jade'
  | 'sunset'
  | 'cosmic_board'
  | 'diamond_board'
  | 'volcano';
export type AvatarId =
  | 'knight'
  | 'queen'
  | 'rook'
  | 'king'
  | 'knight_gold'
  | 'knight_shadow'
  | 'knight_emerald'
  | 'knight_cyber'
  | 'knight_dragon'
  | 'knight_cosmic'
  | 'queen_crimson'
  | 'queen_ice'
  | 'queen_starlight'
  | 'queen_emerald'
  | 'queen_violet'
  | 'queen_golden'
  | 'rook_gold'
  | 'rook_lava'
  | 'rook_crystal'
  | 'rook_obsidian'
  | 'rook_diamond'
  | 'king_emperor'
  | 'king_frost'
  | 'king_phantom'
  | 'king_sun'
  | 'king_royal_gold'
  | 'bishop_sage'
  | 'bishop_arcane'
  | 'bishop_ruby'
  | 'pawn_ninja'
  | 'pawn_robot'
  | 'pawn_pirate';

export type AvatarBaseType = 'knight' | 'queen' | 'rook' | 'king' | 'bishop' | 'pawn';
export type AvatarAccessory = 'none' | 'visor' | 'patch' | 'headband' | 'halo' | 'horns';

export interface AvatarPalette {
  bgColor: string;
  borderColor: string;
  primary: string;
  secondary: string;
  accent: string;
  stroke: string;
  eye: string;
}

export interface AvatarCatalogItem {
  id: AvatarId;
  name: string;
  price: number;
  baseType: AvatarBaseType;
  accessory?: AvatarAccessory;
  palette: AvatarPalette;
  cardGradient: readonly [string, string];
}

export interface PiecePalette {
  whiteFill: string;
  whiteShade: string;
  whiteStroke: string;
  whiteEye: string;
  whiteCheek: string;
  blackFill: string;
  blackShade: string;
  blackStroke: string;
  blackEye: string;
  blackCheek: string;
  accent: string;
}

export interface PieceSetItem {
  id: PieceSetId;
  name: string;
  price: number;
  unlockLevel?: number;
  palette: PiecePalette;
  cardGradient: readonly [string, string];
  glowColor: string;
}

export interface BoardThemeItem {
  id: BoardThemeId;
  name: string;
  price: number;
  unlockLevel?: number;
  lightSquare: string;
  darkSquare: string;
  frameGradient: readonly [string, string];
  frameBevel: string;
  frameBorder: string;
  cardGradient: readonly [string, string];
}

export const PIECE_SETS: PieceSetItem[] = [
  {
    id: 'classic',
    name: 'Klasik Neşeli',
    price: 0,
    palette: {
      whiteFill: '#FFF5DC',
      whiteShade: '#EBD7AE',
      whiteStroke: '#6E4219',
      whiteEye: '#4A2B0F',
      whiteCheek: '#FF9AA2',
      blackFill: '#49415C',
      blackShade: '#312A40',
      blackStroke: '#181324',
      blackEye: '#15101F',
      blackCheek: '#7C5295',
      accent: '#FFD52E',
    },
    cardGradient: ['#A7F3A8', '#44B865'],
    glowColor: 'rgba(255, 255, 255, 0.55)',
  },
  {
    id: 'golden',
    name: 'Altın Şövalye',
    price: 500,
    palette: {
      whiteFill: '#FFE36E',
      whiteShade: '#F2AE1C',
      whiteStroke: '#7A4300',
      whiteEye: '#4E2600',
      whiteCheek: '#FF9F43',
      blackFill: '#9B6B16',
      blackShade: '#6B460B',
      blackStroke: '#382203',
      blackEye: '#241502',
      blackCheek: '#D68910',
      accent: '#FFF6B3',
    },
    cardGradient: ['#FFE270', '#F59B1A'],
    glowColor: 'rgba(255, 232, 120, 0.7)',
  },
  {
    id: 'emerald',
    name: 'Zümrüt Orman',
    price: 1250,
    palette: {
      whiteFill: '#7AF5A4',
      whiteShade: '#28B86A',
      whiteStroke: '#0A4D2A',
      whiteEye: '#07361C',
      whiteCheek: '#A8FFCA',
      blackFill: '#1B6644',
      blackShade: '#0E422A',
      blackStroke: '#052114',
      blackEye: '#03170E',
      blackCheek: '#2EA86F',
      accent: '#FFE066',
    },
    cardGradient: ['#58B5F7', '#1E70C9'],
    glowColor: 'rgba(122, 245, 164, 0.6)',
  },
  {
    id: 'shadow',
    name: 'Gölge Boss',
    price: 0,
    unlockLevel: 50,
    palette: {
      whiteFill: '#6A5B8E',
      whiteShade: '#423663',
      whiteStroke: '#1A132B',
      whiteEye: '#FF4D6D',
      whiteCheek: '#9D4EDD',
      blackFill: '#2B243B',
      blackShade: '#191424',
      blackStroke: '#09060E',
      blackEye: '#FF2A55',
      blackCheek: '#6D28D9',
      accent: '#C77DFF',
    },
    cardGradient: ['#68697C', '#3E3E4F'],
    glowColor: 'rgba(180, 120, 255, 0.5)',
  },
  {
    id: 'crystal',
    name: 'Kristal Buz',
    price: 650,
    palette: {
      whiteFill: '#E0FBFC',
      whiteShade: '#98F5E1',
      whiteStroke: '#0B4F6C',
      whiteEye: '#033F63',
      whiteCheek: '#72EFDD',
      blackFill: '#1B6CA8',
      blackShade: '#0F4C75',
      blackStroke: '#072448',
      blackEye: '#80FFDB',
      blackCheek: '#3282B8',
      accent: '#80FFDB',
    },
    cardGradient: ['#90E0EF', '#0077B6'],
    glowColor: 'rgba(144, 224, 239, 0.65)',
  },
  {
    id: 'crimson',
    name: 'Yakut Ateşi',
    price: 800,
    palette: {
      whiteFill: '#FFD6D6',
      whiteShade: '#FF8FA3',
      whiteStroke: '#7A091F',
      whiteEye: '#590D22',
      whiteCheek: '#FF4D6D',
      blackFill: '#9B112B',
      blackShade: '#66071A',
      blackStroke: '#38020D',
      blackEye: '#FFD166',
      blackCheek: '#C9184A',
      accent: '#FFD166',
    },
    cardGradient: ['#FF758F', '#C9184A'],
    glowColor: 'rgba(255, 117, 143, 0.6)',
  },
  {
    id: 'ocean',
    name: 'Okyanus Dalga',
    price: 700,
    palette: {
      whiteFill: '#CAF0F8',
      whiteShade: '#90E0EF',
      whiteStroke: '#023E8A',
      whiteEye: '#03045E',
      whiteCheek: '#48CAE4',
      blackFill: '#0077B6',
      blackShade: '#023E8A',
      blackStroke: '#03045E',
      blackEye: '#90E0EF',
      blackCheek: '#0096C7',
      accent: '#FFD166',
    },
    cardGradient: ['#48CAE4', '#023E8A'],
    glowColor: 'rgba(72, 202, 228, 0.6)',
  },
  {
    id: 'pastel',
    name: 'Şeker Pastel',
    price: 450,
    palette: {
      whiteFill: '#FFF0F5',
      whiteShade: '#FFD6E8',
      whiteStroke: '#8C3B68',
      whiteEye: '#5E2445',
      whiteCheek: '#FF9EBB',
      blackFill: '#9D75CB',
      blackShade: '#7551A3',
      blackStroke: '#46296E',
      blackEye: '#FFF0F5',
      blackCheek: '#B892FF',
      accent: '#FFE066',
    },
    cardGradient: ['#FFAFCC', '#CDB4DB'],
    glowColor: 'rgba(255, 175, 204, 0.65)',
  },
  {
    id: 'bronze',
    name: 'Antik Bronz',
    price: 550,
    palette: {
      whiteFill: '#F4D3A1',
      whiteShade: '#D69F58',
      whiteStroke: '#5C370B',
      whiteEye: '#3D2204',
      whiteCheek: '#E07A5F',
      blackFill: '#7F4F24',
      blackShade: '#582F0E',
      blackStroke: '#331B07',
      blackEye: '#FFE8B6',
      blackCheek: '#936639',
      accent: '#FFD166',
    },
    cardGradient: ['#DDA15E', '#9C6644'],
    glowColor: 'rgba(221, 161, 94, 0.6)',
  },
  {
    id: 'cyber',
    name: 'Siber Neon',
    price: 1100,
    palette: {
      whiteFill: '#E0F7FA',
      whiteShade: '#80DEEA',
      whiteStroke: '#004D61',
      whiteEye: '#00E5FF',
      whiteCheek: '#FF2A85',
      blackFill: '#1E1B3A',
      blackShade: '#110E24',
      blackStroke: '#05040D',
      blackEye: '#00FFCC',
      blackCheek: '#FF2A85',
      accent: '#00FFCC',
    },
    cardGradient: ['#00F5D4', '#3A0CA3'],
    glowColor: 'rgba(0, 245, 212, 0.65)',
  },
  {
    id: 'royal_purple',
    name: 'Kraliyet Moru',
    price: 950,
    palette: {
      whiteFill: '#F3E5F5',
      whiteShade: '#CE93D8',
      whiteStroke: '#4A148C',
      whiteEye: '#311B92',
      whiteCheek: '#F48FB1',
      blackFill: '#6A1B9A',
      blackShade: '#4A148C',
      blackStroke: '#26064A',
      blackEye: '#FFD54F',
      blackCheek: '#8E24AA',
      accent: '#FFD54F',
    },
    cardGradient: ['#B388FF', '#651FFF'],
    glowColor: 'rgba(179, 136, 255, 0.6)',
  },
  {
    id: 'sakura',
    name: 'Kiraz Çiçeği',
    price: 850,
    palette: {
      whiteFill: '#FFF5F8',
      whiteShade: '#FFC2D4',
      whiteStroke: '#802040',
      whiteEye: '#591229',
      whiteCheek: '#FF758F',
      blackFill: '#C94C74',
      blackShade: '#992D51',
      blackStroke: '#591229',
      blackEye: '#FFF5F8',
      blackCheek: '#FF85A1',
      accent: '#FFE5EC',
    },
    cardGradient: ['#FFB3C6', '#FB6F92'],
    glowColor: 'rgba(255, 179, 198, 0.65)',
  },
  {
    id: 'obsidian',
    name: 'Obsidyen Çelik',
    price: 1400,
    palette: {
      whiteFill: '#CFD8DC',
      whiteShade: '#90A4AE',
      whiteStroke: '#263238',
      whiteEye: '#102027',
      whiteCheek: '#FF8A65',
      blackFill: '#37474F',
      blackShade: '#263238',
      blackStroke: '#0D1317',
      blackEye: '#FF5252',
      blackCheek: '#546E7A',
      accent: '#FF5252',
    },
    cardGradient: ['#90A4AE', '#37474F'],
    glowColor: 'rgba(144, 164, 174, 0.55)',
  },
  {
    id: 'cosmic',
    name: 'Kozmik Galaksi',
    price: 1750,
    palette: {
      whiteFill: '#E8EAF6',
      whiteShade: '#9FA8DA',
      whiteStroke: '#1A237E',
      whiteEye: '#00E5FF',
      whiteCheek: '#EA80FC',
      blackFill: '#283593',
      blackShade: '#1A237E',
      blackStroke: '#090D38',
      blackEye: '#FFD740',
      blackCheek: '#7C4DFF',
      accent: '#FFD740',
    },
    cardGradient: ['#7C4DFF', '#1A237E'],
    glowColor: 'rgba(124, 77, 255, 0.65)',
  },
  {
    id: 'diamond',
    name: 'Elmas Işıltı',
    price: 2200,
    palette: {
      whiteFill: '#FFFFFF',
      whiteShade: '#B2EBF2',
      whiteStroke: '#006064',
      whiteEye: '#00838F',
      whiteCheek: '#80DEEA',
      blackFill: '#00ACC1',
      blackShade: '#00838F',
      blackStroke: '#004D54',
      blackEye: '#FFFFFF',
      blackCheek: '#4DD0E1',
      accent: '#FFF9C4',
    },
    cardGradient: ['#E0F7FA', '#00BCD4'],
    glowColor: 'rgba(224, 247, 250, 0.75)',
  },
  {
    id: 'dragon',
    name: 'Ejderha İmparator',
    price: 0,
    unlockLevel: 100,
    palette: {
      whiteFill: '#FFE082',
      whiteShade: '#FF8F00',
      whiteStroke: '#5C1900',
      whiteEye: '#D50000',
      whiteCheek: '#FF5722',
      blackFill: '#8E1600',
      blackShade: '#540B00',
      blackStroke: '#290400',
      blackEye: '#FFD600',
      blackCheek: '#BF360C',
      accent: '#FFD600',
    },
    cardGradient: ['#FF7043', '#B71C1C'],
    glowColor: 'rgba(255, 112, 67, 0.65)',
  },
];

export const BOARD_THEMES: BoardThemeItem[] = [
  {
    id: 'sky',
    name: 'Gökyüzü Ahşap',
    price: 0,
    lightSquare: '#FFF8E7',
    darkSquare: '#7CB9E8',
    frameGradient: ['#E39C54', '#C47731'],
    frameBevel: '#8C4E19',
    frameBorder: '#69360B',
    cardGradient: ['#A7F3A8', '#44B865'],
  },
  {
    id: 'marble',
    name: 'Kraliyet Mermeri',
    price: 750,
    lightSquare: '#F8F9FA',
    darkSquare: '#D4B475',
    frameGradient: ['#E8C97E', '#B88933'],
    frameBevel: '#7F5A16',
    frameBorder: '#573B0A',
    cardGradient: ['#FFE270', '#F59B1A'],
  },
  {
    id: 'forest',
    name: 'Zümrüt Çayır',
    price: 1500,
    lightSquare: '#DCEFD2',
    darkSquare: '#2F7D4A',
    frameGradient: ['#8BC34A', '#4A7D24'],
    frameBevel: '#2E5212',
    frameBorder: '#1C3608',
    cardGradient: ['#58B5F7', '#1E70C9'],
  },
  {
    id: 'volcano',
    name: 'Volkan & Obsidyen',
    price: 0,
    unlockLevel: 100,
    lightSquare: '#C5C8CE',
    darkSquare: '#9E2A2B',
    frameGradient: ['#5C3A47', '#2B1922'],
    frameBevel: '#1A0D13',
    frameBorder: '#0F060A',
    cardGradient: ['#68697C', '#3E3E4F'],
  },
  {
    id: 'oak',
    name: 'Sıcak Meşe',
    price: 400,
    lightSquare: '#F5E6CC',
    darkSquare: '#B57C4A',
    frameGradient: ['#9E6230', '#704019'],
    frameBevel: '#4A280D',
    frameBorder: '#2E1705',
    cardGradient: ['#E6BE8A', '#B57C4A'],
  },
  {
    id: 'ice',
    name: 'Buzul Sarayı',
    price: 650,
    lightSquare: '#F0FAFF',
    darkSquare: '#64B5F6',
    frameGradient: ['#81D4FA', '#29B6F6'],
    frameBevel: '#0288D1',
    frameBorder: '#01579B',
    cardGradient: ['#B3E5FC', '#29B6F6'],
  },
  {
    id: 'sand',
    name: 'Altın Çöl',
    price: 550,
    lightSquare: '#FFF3D6',
    darkSquare: '#D4A359',
    frameGradient: ['#E8B86B', '#B88135'],
    frameBevel: '#7D5318',
    frameBorder: '#4F330B',
    cardGradient: ['#FFE0A3', '#D4A359'],
  },
  {
    id: 'sakura_board',
    name: 'Sakura Bahçesi',
    price: 850,
    lightSquare: '#FFF0F5',
    darkSquare: '#EC8CA9',
    frameGradient: ['#F48FB1', '#C2185B'],
    frameBevel: '#880E4F',
    frameBorder: '#560027',
    cardGradient: ['#FFC2D4', '#EC407A'],
  },
  {
    id: 'midnight',
    name: 'Gece Yarısı',
    price: 950,
    lightSquare: '#CFD8DC',
    darkSquare: '#37474F',
    frameGradient: ['#455A64', '#263238'],
    frameBevel: '#141B1F',
    frameBorder: '#080C0E',
    cardGradient: ['#78909C', '#263238'],
  },
  {
    id: 'ocean_board',
    name: 'Derin Okyanus',
    price: 700,
    lightSquare: '#E0F7FA',
    darkSquare: '#00838F',
    frameGradient: ['#26C6DA', '#00838F'],
    frameBevel: '#005662',
    frameBorder: '#00363D',
    cardGradient: ['#80DEEA', '#00838F'],
  },
  {
    id: 'amethyst',
    name: 'Ametist Kristal',
    price: 1100,
    lightSquare: '#F3E5F5',
    darkSquare: '#8E24AA',
    frameGradient: ['#AB47BC', '#6A1B9A'],
    frameBevel: '#4A148C',
    frameBorder: '#2C0754',
    cardGradient: ['#CE93D8', '#7B1FA2'],
  },
  {
    id: 'cyber_grid',
    name: 'Siber Arena',
    price: 1350,
    lightSquare: '#B2EBF2',
    darkSquare: '#1A1B41',
    frameGradient: ['#00E5FF', '#3A0CA3'],
    frameBevel: '#1F065C',
    frameBorder: '#0D0229',
    cardGradient: ['#00E5FF', '#3A0CA3'],
  },
  {
    id: 'jade',
    name: 'Yeşim Tapınağı',
    price: 1200,
    lightSquare: '#E8F5E9',
    darkSquare: '#1B5E20',
    frameGradient: ['#66BB6A', '#2E7D32'],
    frameBevel: '#1B5E20',
    frameBorder: '#0D3811',
    cardGradient: ['#81C784', '#2E7D32'],
  },
  {
    id: 'sunset',
    name: 'Gün Batımı',
    price: 900,
    lightSquare: '#FFF3E0',
    darkSquare: '#E65100',
    frameGradient: ['#FFA726', '#E65100'],
    frameBevel: '#A63A00',
    frameBorder: '#662200',
    cardGradient: ['#FFCC80', '#EF6C00'],
  },
  {
    id: 'cosmic_board',
    name: 'Uzay Bulutsusu',
    price: 1800,
    lightSquare: '#D1C4E9',
    darkSquare: '#311B92',
    frameGradient: ['#7E57C2', '#311B92'],
    frameBevel: '#1A0E54',
    frameBorder: '#0C062E',
    cardGradient: ['#9575CD', '#311B92'],
  },
  {
    id: 'diamond_board',
    name: 'Elmas Taht',
    price: 2400,
    lightSquare: '#FFFFFF',
    darkSquare: '#4DD0E1',
    frameGradient: ['#E0F7FA', '#00ACC1'],
    frameBevel: '#007C91',
    frameBorder: '#004D5A',
    cardGradient: ['#B2EBF2', '#00ACC1'],
  },
];

export function getPieceSetById(id: PieceSetId): PieceSetItem {
  return PIECE_SETS.find((item) => item.id === id) ?? PIECE_SETS[0];
}

export function getBoardThemeById(id: BoardThemeId): BoardThemeItem {
  return BOARD_THEMES.find((item) => item.id === id) ?? BOARD_THEMES[0];
}

export const AVATAR_CATALOG: AvatarCatalogItem[] = [
  // 4 Starter Avatars (Free)
  {
    id: 'knight',
    name: 'Şövalye',
    price: 0,
    baseType: 'knight',
    palette: {
      bgColor: '#FFF4D6',
      borderColor: '#E5A124',
      primary: '#FFFDF6',
      secondary: '#E6D5B8',
      accent: '#FFD52E',
      stroke: '#784412',
      eye: '#784412',
    },
    cardGradient: ['#FFEAA7', '#F7B731'],
  },
  {
    id: 'queen',
    name: 'Vezir',
    price: 0,
    baseType: 'queen',
    palette: {
      bgColor: '#FFE5EC',
      borderColor: '#EC7A9B',
      primary: '#FFE0C8',
      secondary: '#F6D365',
      accent: '#FF3B7F',
      stroke: '#784412',
      eye: '#784412',
    },
    cardGradient: ['#FFD1DF', '#F78FB3'],
  },
  {
    id: 'rook',
    name: 'Kale',
    price: 0,
    baseType: 'rook',
    palette: {
      bgColor: '#D6B8FF',
      borderColor: '#7B42BC',
      primary: '#6D768A',
      secondary: '#484E5C',
      accent: '#C77DFF',
      stroke: '#1F2430',
      eye: '#FFFFFF',
    },
    cardGradient: ['#C5A3FF', '#8854D0'],
  },
  {
    id: 'king',
    name: 'Şah',
    price: 0,
    baseType: 'king',
    palette: {
      bgColor: '#FFF0BF',
      borderColor: '#E09B14',
      primary: '#FFD7BA',
      secondary: '#D92638',
      accent: '#FFD52E',
      stroke: '#784412',
      eye: '#784412',
    },
    cardGradient: ['#FFE270', '#FA983A'],
  },

  // 24 Purchasable Collectible Avatars
  {
    id: 'knight_gold',
    name: 'Altın Şövalye',
    price: 250,
    baseType: 'knight',
    palette: {
      bgColor: '#FFF3B0',
      borderColor: '#D48806',
      primary: '#FFE066',
      secondary: '#F59F00',
      accent: '#FFF9DB',
      stroke: '#663C00',
      eye: '#4D2C00',
    },
    cardGradient: ['#FFE57F', '#FFB300'],
  },
  {
    id: 'knight_shadow',
    name: 'Gölge Şövalye',
    price: 350,
    baseType: 'knight',
    palette: {
      bgColor: '#D5C6FF',
      borderColor: '#4C2889',
      primary: '#3C3252',
      secondary: '#231C33',
      accent: '#B56BFF',
      stroke: '#120D1D',
      eye: '#FF3366',
    },
    cardGradient: ['#786FA6', '#403B66'],
  },
  {
    id: 'knight_emerald',
    name: 'Zümrüt Şövalye',
    price: 400,
    baseType: 'knight',
    palette: {
      bgColor: '#C9FFE2',
      borderColor: '#1B8A5A',
      primary: '#5CE6A0',
      secondary: '#1FA368',
      accent: '#FFE066',
      stroke: '#0B472B',
      eye: '#07331E',
    },
    cardGradient: ['#7BED9F', '#2ED573'],
  },
  {
    id: 'knight_cyber',
    name: 'Siber Şövalye',
    price: 600,
    baseType: 'knight',
    accessory: 'visor',
    palette: {
      bgColor: '#C2F4FF',
      borderColor: '#0097E6',
      primary: '#E0F7FA',
      secondary: '#00A8FF',
      accent: '#00FFCC',
      stroke: '#063B59',
      eye: '#00E5FF',
    },
    cardGradient: ['#67E6DC', '#1B9CFC'],
  },
  {
    id: 'knight_dragon',
    name: 'Ejder Şövalye',
    price: 900,
    baseType: 'knight',
    accessory: 'horns',
    palette: {
      bgColor: '#FFD1C1',
      borderColor: '#C0392B',
      primary: '#FF6B4A',
      secondary: '#C0392B',
      accent: '#FFD52E',
      stroke: '#59110A',
      eye: '#FFF200',
    },
    cardGradient: ['#FF7979', '#EB4D4B'],
  },
  {
    id: 'queen_crimson',
    name: 'Yakut Vezir',
    price: 300,
    baseType: 'queen',
    palette: {
      bgColor: '#FFD6DC',
      borderColor: '#C2185B',
      primary: '#FFE0C8',
      secondary: '#880E4F',
      accent: '#FF1744',
      stroke: '#59082A',
      eye: '#4A0622',
    },
    cardGradient: ['#FF9FF3', '#F368E0'],
  },
  {
    id: 'queen_ice',
    name: 'Buz Kraliçesi',
    price: 450,
    baseType: 'queen',
    palette: {
      bgColor: '#D6F5FF',
      borderColor: '#2980B9',
      primary: '#F2FBFF',
      secondary: '#74B9FF',
      accent: '#00E5FF',
      stroke: '#164266',
      eye: '#0984E3',
    },
    cardGradient: ['#A3E4FF', '#48DBFB'],
  },
  {
    id: 'queen_starlight',
    name: 'Yıldız Veziri',
    price: 650,
    baseType: 'queen',
    accessory: 'halo',
    palette: {
      bgColor: '#FFF3C4',
      borderColor: '#8E44AD',
      primary: '#FFE4D1',
      secondary: '#9B59B6',
      accent: '#FFD52E',
      stroke: '#4A235A',
      eye: '#4A235A',
    },
    cardGradient: ['#D980FA', '#9980FA'],
  },
  {
    id: 'queen_emerald',
    name: 'Zümrüt Vezir',
    price: 550,
    baseType: 'queen',
    palette: {
      bgColor: '#D4FCE8',
      borderColor: '#16A085',
      primary: '#FFE0C8',
      secondary: '#1ABC9C',
      accent: '#2ECC71',
      stroke: '#0E5244',
      eye: '#0E5244',
    },
    cardGradient: ['#55EFC4', '#00B894'],
  },
  {
    id: 'queen_violet',
    name: 'Mor Prenses',
    price: 500,
    baseType: 'queen',
    palette: {
      bgColor: '#EBD6FF',
      borderColor: '#6C5CE7',
      primary: '#FFE5D9',
      secondary: '#A29BFE',
      accent: '#FD79A8',
      stroke: '#341F97',
      eye: '#341F97',
    },
    cardGradient: ['#B8B5FF', '#7868E6'],
  },
  {
    id: 'rook_gold',
    name: 'Altın Kale',
    price: 400,
    baseType: 'rook',
    palette: {
      bgColor: '#FFF2B2',
      borderColor: '#CC8400',
      primary: '#FFD54F',
      secondary: '#E69900',
      accent: '#FFF8E1',
      stroke: '#663D00',
      eye: '#FFFFFF',
    },
    cardGradient: ['#FDCB6E', '#E17055'],
  },
  {
    id: 'rook_lava',
    name: 'Lav Kalesi',
    price: 600,
    baseType: 'rook',
    palette: {
      bgColor: '#FFD3C4',
      borderColor: '#B71C1C',
      primary: '#543838',
      secondary: '#362121',
      accent: '#FF5722',
      stroke: '#1F0D0D',
      eye: '#FFAB00',
    },
    cardGradient: ['#FF7675', '#D63031'],
  },
  {
    id: 'rook_crystal',
    name: 'Kristal Kale',
    price: 750,
    baseType: 'rook',
    palette: {
      bgColor: '#CCF9FF',
      borderColor: '#0097A7',
      primary: '#64DFDF',
      secondary: '#48BFE3',
      accent: '#E0FBFC',
      stroke: '#0B4F6C',
      eye: '#FFFFFF',
    },
    cardGradient: ['#81ECEC', '#00CEC9'],
  },
  {
    id: 'rook_obsidian',
    name: 'Obsidyen Kale',
    price: 950,
    baseType: 'rook',
    palette: {
      bgColor: '#CFD8DC',
      borderColor: '#37474F',
      primary: '#2E323D',
      secondary: '#1B1E26',
      accent: '#A855F7',
      stroke: '#0B0C10',
      eye: '#C084FC',
    },
    cardGradient: ['#636E72', '#2D3436'],
  },
  {
    id: 'king_emperor',
    name: 'İmparator Şah',
    price: 800,
    baseType: 'king',
    palette: {
      bgColor: '#FFE8B3',
      borderColor: '#B87300',
      primary: '#FFD7BA',
      secondary: '#8E24AA',
      accent: '#FFD52E',
      stroke: '#4A148C',
      eye: '#4A148C',
    },
    cardGradient: ['#F8EFBA', '#EAB543'],
  },
  {
    id: 'king_frost',
    name: 'Buzul Şah',
    price: 850,
    baseType: 'king',
    palette: {
      bgColor: '#D6F0FF',
      borderColor: '#1E88E5',
      primary: '#E3F2FD',
      secondary: '#1565C0',
      accent: '#80D8FF',
      stroke: '#0D47A1',
      eye: '#00B0FF',
    },
    cardGradient: ['#74B9FF', '#0984E3'],
  },
  {
    id: 'king_phantom',
    name: 'Fantom Şah',
    price: 1100,
    baseType: 'king',
    palette: {
      bgColor: '#DFD3FF',
      borderColor: '#5E35B1',
      primary: '#B39DDB',
      secondary: '#311B92',
      accent: '#00E676',
      stroke: '#1A0E4D',
      eye: '#00E676',
    },
    cardGradient: ['#A29BFE', '#6C5CE7'],
  },
  {
    id: 'king_sun',
    name: 'Güneş Şahı',
    price: 1200,
    baseType: 'king',
    accessory: 'halo',
    palette: {
      bgColor: '#FFF5BA',
      borderColor: '#E65100',
      primary: '#FFE0B2',
      secondary: '#FF6D00',
      accent: '#FFD600',
      stroke: '#662600',
      eye: '#662600',
    },
    cardGradient: ['#FFEAA7', '#F0932B'],
  },
  {
    id: 'bishop_sage',
    name: 'Bilge Fil',
    price: 300,
    baseType: 'bishop',
    palette: {
      bgColor: '#E3F2FD',
      borderColor: '#1976D2',
      primary: '#64B5F6',
      secondary: '#1E88E5',
      accent: '#FFD54F',
      stroke: '#0D47A1',
      eye: '#0D47A1',
    },
    cardGradient: ['#74B9FF', '#2E86DE'],
  },
  {
    id: 'bishop_arcane',
    name: 'Mistik Fil',
    price: 550,
    baseType: 'bishop',
    palette: {
      bgColor: '#F3E5F5',
      borderColor: '#7B1FA2',
      primary: '#BA68C8',
      secondary: '#6A1B9A',
      accent: '#64FFDA',
      stroke: '#38006B',
      eye: '#64FFDA',
    },
    cardGradient: ['#D6A2E8', '#82589F'],
  },
  {
    id: 'bishop_ruby',
    name: 'Yakut Fil',
    price: 700,
    baseType: 'bishop',
    palette: {
      bgColor: '#FFEBEE',
      borderColor: '#C62828',
      primary: '#EF5350',
      secondary: '#B71C1C',
      accent: '#FFD54F',
      stroke: '#5C0B0B',
      eye: '#FFF59D',
    },
    cardGradient: ['#FF7979', '#B33939'],
  },
  {
    id: 'pawn_ninja',
    name: 'Piyon Ninja',
    price: 500,
    baseType: 'pawn',
    accessory: 'headband',
    palette: {
      bgColor: '#CFD8DC',
      borderColor: '#263238',
      primary: '#455A64',
      secondary: '#263238',
      accent: '#FF1744',
      stroke: '#101619',
      eye: '#FFF59D',
    },
    cardGradient: ['#778CA3', '#4B6584'],
  },
  {
    id: 'pawn_robot',
    name: 'Piyon Robot',
    price: 650,
    baseType: 'pawn',
    accessory: 'visor',
    palette: {
      bgColor: '#E0F7FA',
      borderColor: '#00838F',
      primary: '#B0BEC5',
      secondary: '#607D8B',
      accent: '#00E5FF',
      stroke: '#263238',
      eye: '#00E5FF',
    },
    cardGradient: ['#82CCDD', '#3C6382'],
  },
  {
    id: 'pawn_pirate',
    name: 'Piyon Korsan',
    price: 750,
    baseType: 'pawn',
    accessory: 'patch',
    palette: {
      bgColor: '#FFE0B2',
      borderColor: '#8D6E63',
      primary: '#FFE0C8',
      secondary: '#6D4C41',
      accent: '#D32F2F',
      stroke: '#3E2723',
      eye: '#3E2723',
    },
    cardGradient: ['#F8C291', '#E55039'],
  },
  {
    id: 'knight_cosmic',
    name: 'Kozmik Şövalye',
    price: 1500,
    baseType: 'knight',
    accessory: 'halo',
    palette: {
      bgColor: '#D1C4E9',
      borderColor: '#4527A0',
      primary: '#5E35B1',
      secondary: '#311B92',
      accent: '#FFD740',
      stroke: '#1A0E4D',
      eye: '#64FFDA',
    },
    cardGradient: ['#706FD3', '#474787'],
  },
  {
    id: 'queen_golden',
    name: 'Altın Kraliçe',
    price: 1600,
    baseType: 'queen',
    accessory: 'halo',
    palette: {
      bgColor: '#FFF8D6',
      borderColor: '#D48806',
      primary: '#FFE0C8',
      secondary: '#FFC107',
      accent: '#FF4081',
      stroke: '#663C00',
      eye: '#663C00',
    },
    cardGradient: ['#FFE270', '#F59B1A'],
  },
  {
    id: 'rook_diamond',
    name: 'Elmas Kale',
    price: 1800,
    baseType: 'rook',
    palette: {
      bgColor: '#D4F8FF',
      borderColor: '#0288D1',
      primary: '#B2EBF2',
      secondary: '#26C6DA',
      accent: '#FFFFFF',
      stroke: '#01579B',
      eye: '#01579B',
    },
    cardGradient: ['#80DEEA', '#00ACC1'],
  },
  {
    id: 'king_royal_gold',
    name: 'Efsanevi Şah',
    price: 2200,
    baseType: 'king',
    accessory: 'halo',
    palette: {
      bgColor: '#FFF0B3',
      borderColor: '#C67C00',
      primary: '#FFE0B2',
      secondary: '#FFB300',
      accent: '#FF1744',
      stroke: '#5C3200',
      eye: '#5C3200',
    },
    cardGradient: ['#FFD32A', '#FFA801'],
  },
];

export function getAvatarById(id: AvatarId): AvatarCatalogItem {
  return AVATAR_CATALOG.find((item) => item.id === id) ?? AVATAR_CATALOG[0];
}
