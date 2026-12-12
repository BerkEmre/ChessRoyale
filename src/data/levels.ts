import levelsData from './levels.json';

export type LevelDifficulty = 'easy' | 'medium' | 'hard' | 'boss';

export interface PuzzleLevel {
  id: number;
  title: string;
  description: string;
  difficulty: LevelDifficulty;
  isBoss: boolean;
  rating: number;
  fen: string;
  solution: string[];
  rewardGold: number;
}

export const LEVELS: PuzzleLevel[] = levelsData as PuzzleLevel[];
