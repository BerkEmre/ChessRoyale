import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeModules, Platform } from 'react-native';
import { AvatarId, BoardThemeId, PieceSetId } from '../data/cosmetics';
import {
  ExpoGameCenter,
  NativeLeaderboardEntry,
} from '../../modules/expo-game-center/src';

const MOCK_CLOUD_STORAGE_KEY = 'chess-royale-gamecenter-cloud-v1';
const LEADERBOARD_TOTAL_STARS_ID = 'com.chessroyale.leaderboard.totalstars';

export interface GameCenterAuthResult {
  isAuthenticated: boolean;
  playerId: string | null;
  displayName: string | null;
  isMock: boolean;
  error?: string;
}

export interface GameCenterScoreResult {
  success: boolean;
  submittedStars: number;
  leaderboardId: string;
  isMock: boolean;
  error?: string;
}

export interface CloudProgressSnapshot {
  unlockedLevel: number;
  levelStars: Record<number, number>;
  flawlessWins: number;
  playerLevel?: number;
  playerXp?: number;
  gold?: number;
  playerName?: string;
  selectedAvatar?: AvatarId;
  ownedPieceSets?: PieceSetId[];
  selectedPieceSet?: PieceSetId;
  ownedBoardThemes?: BoardThemeId[];
  selectedBoardTheme?: BoardThemeId;
  ownedAvatars?: AvatarId[];
  updatedAt?: number;
}

export interface CloudSyncResult {
  unlockedLevel: number;
  levelStars: Record<number, number>;
  flawlessWins: number;
  playerLevel: number;
  playerXp: number;
  gold: number;
  playerName: string;
  selectedAvatar: AvatarId;
  ownedPieceSets: PieceSetId[];
  selectedPieceSet: PieceSetId;
  ownedBoardThemes: BoardThemeId[];
  selectedBoardTheme: BoardThemeId;
  ownedAvatars: AvatarId[];
  syncedAt: number;
  isMock: boolean;
}

interface NativeGameCenterModule {
  authenticate?: () => Promise<{
    isAuthenticated?: boolean;
    playerID?: string | null;
    playerId?: string | null;
    displayName?: string | null;
    alias?: string | null;
  }>;
  authenticatePlayer?: () => Promise<{
    authenticated?: boolean;
    playerID?: string;
    playerId?: string;
    alias?: string;
    displayName?: string;
  }>;
  submitScore?: (score: number, leaderboardId: string) => Promise<boolean | void>;
  loadGameData?: (key: string) => Promise<string | null>;
  saveGameData?: (key: string, data: string) => Promise<boolean | void>;
  loadLeaderboardEntries?: (leaderboardId: string) => Promise<NativeLeaderboardEntry[]>;
}

export interface GameCenterLeaderboardResult {
  entries: NativeLeaderboardEntry[];
  isMock: boolean;
  error?: string;
}

/**
 * Resolves the local ExpoGameCenter module or a linked native GameKit module if present.
 * Returns null in Expo Go or non-iOS environments so callers fall back gracefully.
 */
function getNativeGameCenter(): NativeGameCenterModule | null {
  if (Platform.OS !== 'ios') {
    return null;
  }

  if (ExpoGameCenter) {
    return ExpoGameCenter;
  }

  const candidates = [
    NativeModules.ExpoGameCenter,
    NativeModules.RNGameCenter,
    NativeModules.GameCenterManager,
    NativeModules.GameCenter,
  ];

  for (const mod of candidates) {
    if (mod && typeof mod === 'object') {
      return mod as NativeGameCenterModule;
    }
  }

  return null;
}

export function hasNativeGameCenter(): boolean {
  return getNativeGameCenter() !== null;
}

function mergeLevelStars(
  localStars: Record<number, number>,
  cloudStars: Record<number, number>
): Record<number, number> {
  const merged: Record<number, number> = { ...cloudStars };

  for (const [key, value] of Object.entries(localStars)) {
    const levelId = Number(key);
    if (!Number.isFinite(levelId)) continue;
    const currentCloud = merged[levelId] ?? 0;
    merged[levelId] = Math.max(currentCloud, Math.max(0, Math.min(3, value)));
  }

  return merged;
}

/**
 * Initiates Apple Game Center authentication on iOS.
 * Falls back to a safe mock session when running in Expo Go or without native GameKit.
 */
export async function authenticateGameCenter(): Promise<GameCenterAuthResult> {
  const nativeModule = getNativeGameCenter();

  if (nativeModule) {
    try {
      if (typeof nativeModule.authenticate === 'function') {
        const res = await nativeModule.authenticate();
        const playerId = res.playerId ?? res.playerID ?? null;
        const displayName = res.displayName ?? res.alias ?? null;
        return {
          isAuthenticated: Boolean(res.isAuthenticated ?? playerId),
          playerId,
          displayName,
          isMock: false,
        };
      }

      if (typeof nativeModule.authenticatePlayer === 'function') {
        const res = await nativeModule.authenticatePlayer();
        const playerId = res.playerId ?? res.playerID ?? null;
        const displayName = res.displayName ?? res.alias ?? null;
        return {
          isAuthenticated: Boolean(res.authenticated ?? playerId),
          playerId,
          displayName,
          isMock: false,
        };
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Game Center auth failed';
      return {
        isAuthenticated: false,
        playerId: null,
        displayName: null,
        isMock: false,
        error: message,
      };
    }
  }

  // Graceful Expo Go / simulator / non-native fallback
  await new Promise((resolve) => setTimeout(resolve, 350));

  return {
    isAuthenticated: true,
    playerId: 'gc_local_satranc_ustasi',
    displayName: 'SatrançUstası',
    isMock: true,
  };
}

/**
 * Submits the player's total earned stars to the Apple Game Center leaderboard.
 */
export async function submitScoreToGameCenter(
  totalStars: number
): Promise<GameCenterScoreResult> {
  const sanitizedStars = Math.max(0, Math.round(totalStars));
  const nativeModule = getNativeGameCenter();

  if (nativeModule && typeof nativeModule.submitScore === 'function') {
    try {
      await nativeModule.submitScore(sanitizedStars, LEADERBOARD_TOTAL_STARS_ID);
      return {
        success: true,
        submittedStars: sanitizedStars,
        leaderboardId: LEADERBOARD_TOTAL_STARS_ID,
        isMock: false,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Score submission failed';
      return {
        success: false,
        submittedStars: sanitizedStars,
        leaderboardId: LEADERBOARD_TOTAL_STARS_ID,
        isMock: false,
        error: message,
      };
    }
  }

  return {
    success: true,
    submittedStars: sanitizedStars,
    leaderboardId: LEADERBOARD_TOTAL_STARS_ID,
    isMock: true,
  };
}

/**
 * Compares local progress with Game Center / cloud snapshot and preserves
 * the highest unlocked level, per-level star ratings, and flawless checkmate count.
 */
export async function syncCloudProgress(
  localState: CloudProgressSnapshot
): Promise<CloudSyncResult> {
  const nativeModule = getNativeGameCenter();
  let cloudSnapshot: Partial<CloudProgressSnapshot> | null = null;
  let isMock = true;

  if (nativeModule && typeof nativeModule.loadGameData === 'function') {
    try {
      const raw = await nativeModule.loadGameData(MOCK_CLOUD_STORAGE_KEY);
      if (raw) {
        cloudSnapshot = JSON.parse(raw) as Partial<CloudProgressSnapshot>;
      }
      isMock = false;
    } catch {
      cloudSnapshot = null;
    }
  }

  if (!cloudSnapshot) {
    try {
      const rawLocalCloud = await AsyncStorage.getItem(MOCK_CLOUD_STORAGE_KEY);
      if (rawLocalCloud) {
        cloudSnapshot = JSON.parse(rawLocalCloud) as Partial<CloudProgressSnapshot>;
      }
    } catch {
      cloudSnapshot = null;
    }
  }

function mergeUniqueList<T extends string>(
  localList: T[] = [],
  cloudList: T[] = []
): T[] {
  return Array.from(new Set([...localList, ...cloudList]));
}

function isFreshLocalProfile(localState: CloudProgressSnapshot): boolean {
  return (
    localState.unlockedLevel <= 1 &&
    Object.keys(localState.levelStars).length === 0 &&
    localState.flawlessWins === 0
  );
}

  const mergedUnlockedLevel = Math.max(
    localState.unlockedLevel,
    cloudSnapshot?.unlockedLevel ?? 1
  );
  const mergedStars = mergeLevelStars(
    localState.levelStars,
    cloudSnapshot?.levelStars ?? {}
  );
  const mergedFlawlessWins = Math.max(
    localState.flawlessWins,
    cloudSnapshot?.flawlessWins ?? 0
  );

  const localLevel = localState.playerLevel ?? 4;
  const localXp = localState.playerXp ?? 0;
  const cloudLevel = cloudSnapshot?.playerLevel ?? 0;
  const cloudXp = cloudSnapshot?.playerXp ?? 0;
  const useCloudLevel =
    cloudLevel > localLevel || (cloudLevel === localLevel && cloudXp > localXp);
  const mergedPlayerLevel = useCloudLevel ? cloudLevel : localLevel;
  const mergedPlayerXp = useCloudLevel ? cloudXp : localXp;

  const mergedOwnedPieceSets = mergeUniqueList(
    localState.ownedPieceSets ?? ['classic'],
    cloudSnapshot?.ownedPieceSets ?? []
  );
  const mergedOwnedBoardThemes = mergeUniqueList(
    localState.ownedBoardThemes ?? ['sky'],
    cloudSnapshot?.ownedBoardThemes ?? []
  );
  const mergedOwnedAvatars = mergeUniqueList(
    localState.ownedAvatars ?? ['knight', 'queen', 'rook', 'king'],
    cloudSnapshot?.ownedAvatars ?? []
  );

  const preferCloudPreferences =
    Boolean(cloudSnapshot) && isFreshLocalProfile(localState);

  const mergedGold =
    preferCloudPreferences && typeof cloudSnapshot?.gold === 'number'
      ? cloudSnapshot.gold
      : localState.gold ?? cloudSnapshot?.gold ?? 1450;

  const isLocalGuest = /^Guest_[A-Z0-9]+$/i.test(localState.playerName ?? '');
  const mergedPlayerName =
    (preferCloudPreferences || isLocalGuest) && cloudSnapshot?.playerName
      ? cloudSnapshot.playerName
      : localState.playerName ?? cloudSnapshot?.playerName ?? 'Guest_000000';

  const mergedSelectedAvatar =
    preferCloudPreferences && cloudSnapshot?.selectedAvatar
      ? cloudSnapshot.selectedAvatar
      : localState.selectedAvatar ?? cloudSnapshot?.selectedAvatar ?? 'knight';

  const mergedSelectedPieceSet =
    preferCloudPreferences && cloudSnapshot?.selectedPieceSet
      ? cloudSnapshot.selectedPieceSet
      : localState.selectedPieceSet ?? cloudSnapshot?.selectedPieceSet ?? 'classic';

  const mergedSelectedBoardTheme =
    preferCloudPreferences && cloudSnapshot?.selectedBoardTheme
      ? cloudSnapshot.selectedBoardTheme
      : localState.selectedBoardTheme ?? cloudSnapshot?.selectedBoardTheme ?? 'sky';

  const syncedAt = Date.now();
  const payload: CloudProgressSnapshot = {
    unlockedLevel: mergedUnlockedLevel,
    levelStars: mergedStars,
    flawlessWins: mergedFlawlessWins,
    playerLevel: mergedPlayerLevel,
    playerXp: mergedPlayerXp,
    gold: mergedGold,
    playerName: mergedPlayerName,
    selectedAvatar: mergedSelectedAvatar,
    ownedPieceSets: mergedOwnedPieceSets,
    selectedPieceSet: mergedSelectedPieceSet,
    ownedBoardThemes: mergedOwnedBoardThemes,
    selectedBoardTheme: mergedSelectedBoardTheme,
    ownedAvatars: mergedOwnedAvatars,
    updatedAt: syncedAt,
  };

  if (!isMock && nativeModule && typeof nativeModule.saveGameData === 'function') {
    try {
      await nativeModule.saveGameData(MOCK_CLOUD_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Non-fatal: still persist local fallback snapshot
    }
  }

  try {
    await AsyncStorage.setItem(MOCK_CLOUD_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors in mock fallback
  }

  return {
    unlockedLevel: mergedUnlockedLevel,
    levelStars: mergedStars,
    flawlessWins: mergedFlawlessWins,
    playerLevel: mergedPlayerLevel,
    playerXp: mergedPlayerXp,
    gold: mergedGold,
    playerName: mergedPlayerName,
    selectedAvatar: mergedSelectedAvatar,
    ownedPieceSets: mergedOwnedPieceSets,
    selectedPieceSet: mergedSelectedPieceSet,
    ownedBoardThemes: mergedOwnedBoardThemes,
    selectedBoardTheme: mergedSelectedBoardTheme,
    ownedAvatars: mergedOwnedAvatars,
    syncedAt,
    isMock,
  };
}

/**
 * Loads global all-time leaderboard entries from Apple Game Center.
 * Returns isMock: true with an empty list in Expo Go / non-iOS environments.
 */
export async function loadLeaderboardFromGameCenter(): Promise<GameCenterLeaderboardResult> {
  const nativeModule = getNativeGameCenter();

  if (nativeModule && typeof nativeModule.loadLeaderboardEntries === 'function') {
    try {
      const entries = await nativeModule.loadLeaderboardEntries(
        LEADERBOARD_TOTAL_STARS_ID
      );
      return {
        entries,
        isMock: false,
      };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Leaderboard load failed';
      return {
        entries: [],
        isMock: false,
        error: message,
      };
    }
  }

  return {
    entries: [],
    isMock: true,
  };
}
