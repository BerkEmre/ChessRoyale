export type ButtonVariant = 'green' | 'yellow' | 'purple' | 'red' | 'blue';

export interface ButtonColorScheme {
  gradientTop: string;
  gradientBottom: string;
  bevel: string;
  border: string;
  gloss: string;
  textStroke: string;
}

export const BUTTON_THEMES: Record<ButtonVariant, ButtonColorScheme> = {
  green: {
    gradientTop: '#64E838',
    gradientBottom: '#23B512',
    bevel: '#127307',
    border: '#0B4F03',
    gloss: 'rgba(255, 255, 255, 0.36)',
    textStroke: '#0C4704',
  },
  yellow: {
    gradientTop: '#FFE047',
    gradientBottom: '#FF9E0D',
    bevel: '#C46400',
    border: '#8A4400',
    gloss: 'rgba(255, 255, 255, 0.42)',
    textStroke: '#7A3B00',
  },
  purple: {
    gradientTop: '#B964FF',
    gradientBottom: '#7B24DC',
    bevel: '#4A0D8C',
    border: '#320663',
    gloss: 'rgba(255, 255, 255, 0.32)',
    textStroke: '#2E0659',
  },
  red: {
    gradientTop: '#FF636B',
    gradientBottom: '#E01B3C',
    bevel: '#990C24',
    border: '#690516',
    gloss: 'rgba(255, 255, 255, 0.34)',
    textStroke: '#5E0614',
  },
  blue: {
    gradientTop: '#47BFFF',
    gradientBottom: '#0E70F5',
    bevel: '#07439E',
    border: '#042A66',
    gloss: 'rgba(255, 255, 255, 0.36)',
    textStroke: '#06265C',
  },
};

export const COLORS = {
  backgroundTop: '#1A96FF',
  backgroundMid: '#127AE6',
  backgroundBottom: '#0955BE',

  textWhite: '#FFFFFF',
  textStrokeDark: '#0A224E',
  textShadowDark: '#051533',

  capsuleBg: 'rgba(6, 32, 84, 0.72)',
  capsuleBorder: 'rgba(130, 200, 255, 0.45)',
  capsuleHighlight: 'rgba(255, 255, 255, 0.16)',

  goldMain: '#FFD52E',
  goldDark: '#E08B00',
  goldBadgeBg: '#FFB41F',
  goldBadgeBorder: '#8F4E00',

  heartRed: '#FF334B',
  heartDark: '#A80D24',

  avatarBg: '#FFF4D6',
  avatarBorder: '#F7C948',
  avatarOutline: '#784412',

  navBarBg: '#0C4EA8',
  navBarBorder: '#3B97FF',

  boardLight: '#F4EDD6',
  boardDark: '#5995C7',
  boardFrame: '#D28A46',
};
