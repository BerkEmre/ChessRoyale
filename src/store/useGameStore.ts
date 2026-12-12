import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  AvatarId,
  BoardThemeId,
  PieceSetId,
  getAvatarById,
  getBoardThemeById,
  getPieceSetById,
} from '../data/cosmetics';
import { SupportedLanguage, detectDeviceLanguage, resolveLanguage } from '../i18n';
import {
  authenticateGameCenter,
  CloudProgressSnapshot,
  hasNativeGameCenter,
  submitScoreToGameCenter,
  syncCloudProgress,
} from '../services/gameCenterService';

export const MAX_HEARTS = 5;
export const HEART_REGEN_INTERVAL_MS = 30 * 60 * 1000; // 30 minutes
export const XP_PER_LEVEL = 500;

export type { AvatarId };

export function computeTotalStars(levelStars: Record<number, number>): number {
  return Object.values(levelStars).reduce((sum, s) => sum + s, 0);
}

export function getLeagueForStars(totalStars: number): string {
  if (totalStars >= 350) return 'Elmas Lig';
  if (totalStars >= 150) return 'Altın Lig';
  if (totalStars >= 50) return 'Gümüş Lig';
  return 'Bronz Lig';
}

export type DailyQuestId =
  | 'complete_3'
  | 'complete_10'
  | 'complete_25'
  | 'complete_50'
  | 'flawless_2'
  | 'flawless_4'
  | 'flawless_8'
  | 'flawless_15'
  | 'stars_5'
  | 'stars_10'
  | 'stars_25'
  | 'stars_50';
export type QuestRewardType = 'gold' | 'heart';
export const MAX_DAILY_POINTS = 300;

export interface DailyQuest {
  id: DailyQuestId;
  title: string;
  target: number;
  progress: number;
  rewardType: QuestRewardType;
  rewardAmount: number;
  points: number;
  claimed: boolean;
}

export const MILESTONE_THRESHOLDS = [50, 150, 300] as const;

export const MILESTONE_REWARDS: Record<
  number,
  { gold: number; hearts: number; label: string }
> = {
  50: { gold: 100, hearts: 0, label: '+100 Altın' },
  150: { gold: 250, hearts: 0, label: '+250 Altın' },
  300: { gold: 500, hearts: 1, label: '+500 Altın & +1 Can' },
};

export function getLocalDateKey(now = Date.now()): string {
  const date = new Date(now);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialDailyQuests(): DailyQuest[] {
  return [
    {
      id: 'complete_3',
      title: '3 Bölüm Tamamla',
      target: 3,
      progress: 0,
      rewardType: 'gold',
      rewardAmount: 50,
      points: 15,
      claimed: false,
    },
    {
      id: 'complete_10',
      title: '10 Bölüm Tamamla',
      target: 10,
      progress: 0,
      rewardType: 'gold',
      rewardAmount: 120,
      points: 20,
      claimed: false,
    },
    {
      id: 'complete_25',
      title: '25 Bölüm Tamamla',
      target: 25,
      progress: 0,
      rewardType: 'gold',
      rewardAmount: 250,
      points: 30,
      claimed: false,
    },
    {
      id: 'complete_50',
      title: '50 Bölüm Tamamla',
      target: 50,
      progress: 0,
      rewardType: 'gold',
      rewardAmount: 500,
      points: 35,
      claimed: false,
    },
    {
      id: 'flawless_2',
      title: 'Hatasız 2 Mat Yap',
      target: 2,
      progress: 0,
      rewardType: 'gold',
      rewardAmount: 75,
      points: 15,
      claimed: false,
    },
    {
      id: 'flawless_4',
      title: 'Hatasız 4 Mat Yap',
      target: 4,
      progress: 0,
      rewardType: 'gold',
      rewardAmount: 150,
      points: 20,
      claimed: false,
    },
    {
      id: 'flawless_8',
      title: 'Hatasız 8 Mat Yap',
      target: 8,
      progress: 0,
      rewardType: 'gold',
      rewardAmount: 300,
      points: 30,
      claimed: false,
    },
    {
      id: 'flawless_15',
      title: 'Hatasız 15 Mat Yap',
      target: 15,
      progress: 0,
      rewardType: 'gold',
      rewardAmount: 600,
      points: 35,
      claimed: false,
    },
    {
      id: 'stars_5',
      title: '5 Yıldız Topla',
      target: 5,
      progress: 0,
      rewardType: 'heart',
      rewardAmount: 1,
      points: 15,
      claimed: false,
    },
    {
      id: 'stars_10',
      title: '10 Yıldız Topla',
      target: 10,
      progress: 0,
      rewardType: 'gold',
      rewardAmount: 100,
      points: 20,
      claimed: false,
    },
    {
      id: 'stars_25',
      title: '25 Yıldız Topla',
      target: 25,
      progress: 0,
      rewardType: 'heart',
      rewardAmount: 1,
      points: 30,
      claimed: false,
    },
    {
      id: 'stars_50',
      title: '50 Yıldız Topla',
      target: 50,
      progress: 0,
      rewardType: 'gold',
      rewardAmount: 450,
      points: 35,
      claimed: false,
    },
  ];
}

function getQuestCategory(id: string): 'complete' | 'flawless' | 'stars' {
  if (id.startsWith('flawless_')) return 'flawless';
  if (id.startsWith('stars_')) return 'stars';
  return 'complete';
}

function ensureAllDailyQuests(existing: DailyQuest[]): DailyQuest[] {
  const defaults = createInitialDailyQuests();
  if (
    existing.length === defaults.length &&
    defaults.every((d, idx) => existing[idx]?.id === d.id)
  ) {
    return existing;
  }

  const byId = new Map(existing.map((q) => [q.id, q]));
  const categoryMax: Record<'complete' | 'flawless' | 'stars', number> = {
    complete: 0,
    flawless: 0,
    stars: 0,
  };
  for (const q of existing) {
    const cat = getQuestCategory(q.id);
    if (q.progress > categoryMax[cat]) {
      categoryMax[cat] = q.progress;
    }
  }

  return defaults.map((def) => {
    const prev = byId.get(def.id);
    if (prev) {
      return {
        ...def,
        progress: Math.min(def.target, prev.progress),
        claimed: prev.claimed,
      };
    }
    const cat = getQuestCategory(def.id);
    return {
      ...def,
      progress: Math.min(def.target, categoryMax[cat]),
    };
  });
}

export type PreviewItem =
  | { category: 'piece'; id: PieceSetId }
  | { category: 'board'; id: BoardThemeId }
  | { category: 'avatar'; id: AvatarId }
  | null;

export interface CosmeticActionResult {
  status: 'equipped' | 'purchased' | 'insufficient_gold' | 'boss_locked';
  message?: string;
}

export interface GameState {
  gold: number;
  hearts: number;
  lastHeartLostAt: number | null;
  unlockedLevel: number;
  levelStars: Record<number, number>;
  playerLevel: number;
  playerXp: number;
  playerName: string;
  selectedAvatar: AvatarId;
  flawlessWins: number;
  gameCenterConnected: boolean;
  gameCenterPlayerId: string | null;
  soundEnabled: boolean;
  hapticsEnabled: boolean;

  ownedPieceSets: PieceSetId[];
  selectedPieceSet: PieceSetId;
  ownedBoardThemes: BoardThemeId[];
  selectedBoardTheme: BoardThemeId;
  ownedAvatars: AvatarId[];
  previewItem: PreviewItem;

  dailyQuests: DailyQuest[];
  lastQuestResetDate: string;
  dailyPoints: number;
  claimedMilestones: number[];

  completeLevel: (levelId: number, stars: number, earnedGold: number) => void;
  loseHeart: () => void;
  addHeart: (amount?: number) => void;
  syncHearts: (now?: number) => void;
  syncDailyQuests: (now?: number) => void;
  claimQuestReward: (questId: DailyQuestId) => boolean;
  claimMilestoneReward: (threshold: number) => boolean;
  spendGold: (amount: number) => boolean;
  setPreviewItem: (item: PreviewItem) => void;
  buyOrSelectPieceSet: (id: PieceSetId) => CosmeticActionResult;
  buyOrSelectBoardTheme: (id: BoardThemeId) => CosmeticActionResult;
  buyOrSelectAvatar: (id: AvatarId) => CosmeticActionResult;
  connectGameCenter: () => Promise<{ success: boolean; error?: string }>;
  updateProfile: (name: string, avatar: AvatarId) => void;
  toggleSound: () => void;
  toggleHaptics: () => void;
  language: SupportedLanguage;
  setLanguage: (language: SupportedLanguage) => void;
  adsRemoved: boolean;
  setAdsRemoved: (removed: boolean) => void;
  resetProgress: () => void;
}

export function createGuestName(): string {
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `Guest_${suffix}`;
}

export function isDefaultGuestName(name: string): boolean {
  return /^Guest_[A-Z0-9]+$/i.test(name) || name === 'SatrançUstası';
}

function buildCloudSnapshot(state: GameState): CloudProgressSnapshot {
  return {
    unlockedLevel: state.unlockedLevel,
    levelStars: state.levelStars,
    flawlessWins: state.flawlessWins,
    playerLevel: state.playerLevel,
    playerXp: state.playerXp,
    gold: state.gold,
    playerName: state.playerName,
    selectedAvatar: state.selectedAvatar,
    ownedPieceSets: state.ownedPieceSets,
    selectedPieceSet: state.selectedPieceSet,
    ownedBoardThemes: state.ownedBoardThemes,
    selectedBoardTheme: state.selectedBoardTheme,
    ownedAvatars: state.ownedAvatars,
  };
}

function syncIfConnected(state: GameState): void {
  if (!state.gameCenterConnected) return;
  syncCloudProgress(buildCloudSnapshot(state)).catch(() => {});
}

const INITIAL_STATE = {
  gold: 1450,
  hearts: MAX_HEARTS,
  lastHeartLostAt: null as number | null,
  unlockedLevel: 1,
  levelStars: {} as Record<number, number>,
  playerLevel: 4,
  playerXp: 340,
  playerName: createGuestName(),
  selectedAvatar: 'knight' as AvatarId,
  flawlessWins: 0,
  gameCenterConnected: false,
  gameCenterPlayerId: null as string | null,
  soundEnabled: true,
  hapticsEnabled: true,
  adsRemoved: false,
  language: detectDeviceLanguage(),
  ownedPieceSets: ['classic'] as PieceSetId[],
  selectedPieceSet: 'classic' as PieceSetId,
  ownedBoardThemes: ['sky'] as BoardThemeId[],
  selectedBoardTheme: 'sky' as BoardThemeId,
  ownedAvatars: ['knight', 'queen', 'rook', 'king'] as AvatarId[],
  previewItem: null as PreviewItem,
  dailyQuests: createInitialDailyQuests(),
  lastQuestResetDate: getLocalDateKey(),
  dailyPoints: 0,
  claimedMilestones: [] as number[],
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,

      completeLevel: (levelId, stars, earnedGold) => {
        const clampedStars = Math.max(0, Math.min(3, Math.round(stars)));
        const reward = Math.max(0, Math.round(earnedGold));
        const earnedXp = clampedStars * 40;
        const todayKey = getLocalDateKey();

        set((state) => {
          const previousStars = state.levelStars[levelId] ?? 0;
          const nextLevelStars = {
            ...state.levelStars,
            [levelId]: Math.max(previousStars, clampedStars),
          };

          const rawXp = state.playerXp + earnedXp;
          const gainedLevels = Math.floor(rawXp / XP_PER_LEVEL);
          const nextXp = rawXp % XP_PER_LEVEL;

          const baseQuests =
            state.lastQuestResetDate === todayKey
              ? ensureAllDailyQuests(state.dailyQuests)
              : createInitialDailyQuests();
          const baseDailyPoints =
            state.lastQuestResetDate === todayKey ? state.dailyPoints : 0;
          const baseClaimedMilestones =
            state.lastQuestResetDate === todayKey ? state.claimedMilestones : [];

          const nextQuests = baseQuests.map((quest) => {
            if (quest.id.startsWith('complete_')) {
              return {
                ...quest,
                progress: Math.min(quest.target, quest.progress + 1),
              };
            }
            if (quest.id.startsWith('flawless_') && clampedStars === 3) {
              return {
                ...quest,
                progress: Math.min(quest.target, quest.progress + 1),
              };
            }
            if (quest.id.startsWith('stars_')) {
              return {
                ...quest,
                progress: Math.min(quest.target, quest.progress + clampedStars),
              };
            }
            return quest;
          });

          const nextUnlocked =
            levelId >= state.unlockedLevel ? levelId + 1 : state.unlockedLevel;
          const nextFlawless =
            clampedStars === 3 ? state.flawlessWins + 1 : state.flawlessWins;
          const nextPlayerLevel = state.playerLevel + gainedLevels;

          if (state.gameCenterConnected) {
            submitScoreToGameCenter(computeTotalStars(nextLevelStars)).catch(
              () => {}
            );
            syncCloudProgress({
              ...buildCloudSnapshot(state),
              unlockedLevel: nextUnlocked,
              levelStars: nextLevelStars,
              flawlessWins: nextFlawless,
              playerLevel: nextPlayerLevel,
              playerXp: nextXp,
              gold: state.gold + reward,
            }).catch(() => {});
          }

          return {
            gold: state.gold + reward,
            unlockedLevel: nextUnlocked,
            levelStars: nextLevelStars,
            flawlessWins: nextFlawless,
            playerLevel: nextPlayerLevel,
            playerXp: nextXp,
            dailyQuests: nextQuests,
            lastQuestResetDate: todayKey,
            dailyPoints: baseDailyPoints,
            claimedMilestones: baseClaimedMilestones,
          };
        });
      },

      loseHeart: () => {
        const now = Date.now();
        get().syncHearts(now);

        set((state) => {
          if (state.hearts <= 0) {
            return state;
          }
          const nextHearts = state.hearts - 1;
          return {
            hearts: nextHearts,
            lastHeartLostAt:
              state.hearts === MAX_HEARTS
                ? now
                : state.lastHeartLostAt ?? now,
          };
        });
      },

      addHeart: (amount = 1) => {
        const added = Math.max(1, Math.round(amount));
        set((state) => {
          const nextHearts = Math.min(MAX_HEARTS, state.hearts + added);
          return {
            hearts: nextHearts,
            lastHeartLostAt:
              nextHearts >= MAX_HEARTS ? null : state.lastHeartLostAt,
          };
        });
      },

      syncHearts: (now = Date.now()) => {
        const { hearts, lastHeartLostAt } = get();
        if (hearts >= MAX_HEARTS || lastHeartLostAt === null) {
          if (lastHeartLostAt !== null && hearts >= MAX_HEARTS) {
            set({ lastHeartLostAt: null });
          }
          return;
        }

        const elapsed = Math.max(0, now - lastHeartLostAt);
        const regenerated = Math.floor(elapsed / HEART_REGEN_INTERVAL_MS);

        if (regenerated <= 0) {
          return;
        }

        const nextHearts = Math.min(MAX_HEARTS, hearts + regenerated);
        const nextTimestamp =
          nextHearts >= MAX_HEARTS
            ? null
            : lastHeartLostAt + regenerated * HEART_REGEN_INTERVAL_MS;

        set({
          hearts: nextHearts,
          lastHeartLostAt: nextTimestamp,
        });
      },

      syncDailyQuests: (now = Date.now()) => {
        const todayKey = getLocalDateKey(now);
        const { lastQuestResetDate, dailyQuests } = get();
        if (lastQuestResetDate !== todayKey) {
          set({
            dailyQuests: createInitialDailyQuests(),
            lastQuestResetDate: todayKey,
            dailyPoints: 0,
            claimedMilestones: [],
          });
          return;
        }
        const normalized = ensureAllDailyQuests(dailyQuests);
        if (normalized !== dailyQuests) {
          set({ dailyQuests: normalized });
        }
      },

      claimQuestReward: (questId) => {
        get().syncDailyQuests();
        const state = get();
        const quest = state.dailyQuests.find((q) => q.id === questId);
        if (!quest || quest.claimed || quest.progress < quest.target) {
          return false;
        }

        const nextQuests = state.dailyQuests.map((q) =>
          q.id === questId ? { ...q, claimed: true } : q
        );

        const addedGold = quest.rewardType === 'gold' ? quest.rewardAmount : 0;
        const addedHearts =
          quest.rewardType === 'heart' ? quest.rewardAmount : 0;
        const nextHearts = Math.min(MAX_HEARTS, state.hearts + addedHearts);

        set({
          dailyQuests: nextQuests,
          gold: state.gold + addedGold,
          hearts: nextHearts,
          lastHeartLostAt:
            nextHearts >= MAX_HEARTS ? null : state.lastHeartLostAt,
          dailyPoints: Math.min(MAX_DAILY_POINTS, state.dailyPoints + quest.points),
        });
        return true;
      },

      claimMilestoneReward: (threshold) => {
        get().syncDailyQuests();
        const state = get();
        const reward = MILESTONE_REWARDS[threshold];
        if (
          !reward ||
          state.dailyPoints < threshold ||
          state.claimedMilestones.includes(threshold)
        ) {
          return false;
        }

        const nextHearts = Math.min(MAX_HEARTS, state.hearts + reward.hearts);
        set({
          claimedMilestones: [...state.claimedMilestones, threshold],
          gold: state.gold + reward.gold,
          hearts: nextHearts,
          lastHeartLostAt:
            nextHearts >= MAX_HEARTS ? null : state.lastHeartLostAt,
        });
        return true;
      },

      spendGold: (amount) => {
        const cost = Math.max(0, Math.round(amount));
        const { gold } = get();
        if (gold < cost) {
          return false;
        }
        set({ gold: gold - cost });
        return true;
      },

      setPreviewItem: (item) => set({ previewItem: item }),

      buyOrSelectPieceSet: (id) => {
        const state = get();
        const item = getPieceSetById(id);

        if (state.ownedPieceSets.includes(id)) {
          set({
            selectedPieceSet: id,
            previewItem: { category: 'piece', id },
          });
          syncIfConnected(get());
          return { status: 'equipped' };
        }

        if (item.unlockLevel && state.unlockedLevel <= item.unlockLevel) {
          set({ previewItem: { category: 'piece', id } });
          return {
            status: 'boss_locked',
            message: `Bölüm ${item.unlockLevel} Boss'unu Yenmelisin!`,
          };
        }

        if (state.gold < item.price) {
          set({ previewItem: { category: 'piece', id } });
          return {
            status: 'insufficient_gold',
            message: `Bu taş seti için ${item.price} Altın gerekiyor!`,
          };
        }

        set({
          gold: state.gold - item.price,
          ownedPieceSets: [...state.ownedPieceSets, id],
          selectedPieceSet: id,
          previewItem: { category: 'piece', id },
        });
        syncIfConnected(get());
        return { status: 'purchased' };
      },

      buyOrSelectBoardTheme: (id) => {
        const state = get();
        const item = getBoardThemeById(id);

        if (state.ownedBoardThemes.includes(id)) {
          set({
            selectedBoardTheme: id,
            previewItem: { category: 'board', id },
          });
          syncIfConnected(get());
          return { status: 'equipped' };
        }

        if (item.unlockLevel && state.unlockedLevel <= item.unlockLevel) {
          set({ previewItem: { category: 'board', id } });
          return {
            status: 'boss_locked',
            message: `Bölüm ${item.unlockLevel} Boss'unu Yenmelisin!`,
          };
        }

        if (state.gold < item.price) {
          set({ previewItem: { category: 'board', id } });
          return {
            status: 'insufficient_gold',
            message: `Bu tahta teması için ${item.price} Altın gerekiyor!`,
          };
        }

        set({
          gold: state.gold - item.price,
          ownedBoardThemes: [...state.ownedBoardThemes, id],
          selectedBoardTheme: id,
          previewItem: { category: 'board', id },
        });
        syncIfConnected(get());
        return { status: 'purchased' };
      },

      buyOrSelectAvatar: (id) => {
        const state = get();
        const item = getAvatarById(id);

        if (state.ownedAvatars.includes(id)) {
          set({
            selectedAvatar: id,
            previewItem: { category: 'avatar', id },
          });
          syncIfConnected(get());
          return { status: 'equipped' };
        }

        if (state.gold < item.price) {
          set({ previewItem: { category: 'avatar', id } });
          return {
            status: 'insufficient_gold',
            message: `Bu profil resmi için ${item.price} Altın gerekiyor!`,
          };
        }

        set({
          gold: state.gold - item.price,
          ownedAvatars: [...state.ownedAvatars, id],
          selectedAvatar: id,
          previewItem: { category: 'avatar', id },
        });
        syncIfConnected(get());
        return { status: 'purchased' };
      },

      connectGameCenter: async () => {
        const auth = await authenticateGameCenter();
        if (!auth.isAuthenticated) {
          return { success: false, error: auth.error };
        }

        const current = get();
        const synced = await syncCloudProgress(buildCloudSnapshot(current));

        const nextName =
          auth.displayName &&
          auth.displayName.trim().length > 0 &&
          isDefaultGuestName(synced.playerName)
            ? auth.displayName.trim()
            : synced.playerName;

        set({
          gameCenterConnected: true,
          gameCenterPlayerId: auth.playerId,
          playerName: nextName,
          unlockedLevel: synced.unlockedLevel,
          levelStars: synced.levelStars,
          flawlessWins: synced.flawlessWins,
          playerLevel: synced.playerLevel,
          playerXp: synced.playerXp,
          gold: synced.gold,
          selectedAvatar: synced.selectedAvatar,
          ownedPieceSets: synced.ownedPieceSets,
          selectedPieceSet: synced.selectedPieceSet,
          ownedBoardThemes: synced.ownedBoardThemes,
          selectedBoardTheme: synced.selectedBoardTheme,
          ownedAvatars: synced.ownedAvatars,
        });

        await submitScoreToGameCenter(computeTotalStars(synced.levelStars));
        return { success: true };
      },

      updateProfile: (name, avatar) => {
        const trimmed = name.trim();
        set((state) => ({
          playerName:
            trimmed.length > 0
              ? trimmed
              : state.playerName || createGuestName(),
          selectedAvatar: avatar,
        }));
        syncIfConnected(get());
      },

      toggleSound: () =>
        set((state) => ({ soundEnabled: !state.soundEnabled })),

      toggleHaptics: () =>
        set((state) => ({ hapticsEnabled: !state.hapticsEnabled })),

      setLanguage: (language) => set({ language }),

      setAdsRemoved: (adsRemoved) => set({ adsRemoved }),

      resetProgress: () =>
        set((state) => ({
          ...INITIAL_STATE,
          adsRemoved: state.adsRemoved,
          playerName: createGuestName(),
        })),
    }),
    {
      name: 'chess-royale-game-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        gold: state.gold,
        hearts: state.hearts,
        lastHeartLostAt: state.lastHeartLostAt,
        unlockedLevel: state.unlockedLevel,
        levelStars: state.levelStars,
        playerLevel: state.playerLevel,
        playerXp: state.playerXp,
        playerName: state.playerName,
        selectedAvatar: state.selectedAvatar,
        flawlessWins: state.flawlessWins,
        gameCenterConnected: state.gameCenterConnected,
        gameCenterPlayerId: state.gameCenterPlayerId,
        soundEnabled: state.soundEnabled,
        hapticsEnabled: state.hapticsEnabled,
        language: state.language,
        ownedPieceSets: state.ownedPieceSets,
        selectedPieceSet: state.selectedPieceSet,
        ownedBoardThemes: state.ownedBoardThemes,
        selectedBoardTheme: state.selectedBoardTheme,
        ownedAvatars: state.ownedAvatars,
        dailyQuests: state.dailyQuests,
        lastQuestResetDate: state.lastQuestResetDate,
        dailyPoints: state.dailyPoints,
        claimedMilestones: state.claimedMilestones,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          const resolved = resolveLanguage(state.language);
          if (state.language !== resolved) {
            state.setLanguage(resolved);
          }
        }
        state?.syncHearts();
        state?.syncDailyQuests();
        if (state && (state.gameCenterConnected || hasNativeGameCenter())) {
          state.connectGameCenter().catch(() => {});
        }
      },
    }
  )
);
