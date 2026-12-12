import { requireOptionalNativeModule } from 'expo-modules-core';

export interface NativeGameCenterAuthResult {
  isAuthenticated: boolean;
  playerId: string | null;
  displayName: string | null;
}

export interface NativeLeaderboardEntry {
  playerId: string;
  displayName: string;
  score: number;
  rank: number;
  isLocalPlayer: boolean;
}

export interface ExpoGameCenterNativeModule {
  authenticate(): Promise<NativeGameCenterAuthResult>;
  submitScore(score: number, leaderboardId: string): Promise<boolean>;
  loadLeaderboardEntries(leaderboardId: string): Promise<NativeLeaderboardEntry[]>;
  loadGameData(key: string): Promise<string | null>;
  saveGameData(key: string, dataString: string): Promise<boolean>;
}

export const ExpoGameCenter =
  requireOptionalNativeModule<ExpoGameCenterNativeModule>('ExpoGameCenter');
