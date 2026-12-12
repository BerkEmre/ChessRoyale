import { Platform } from 'react-native';
import { useGameStore } from '../store/useGameStore';

export const ADMOB_APP_ID = 'ca-app-pub-3539552494760504~5214296944';
export const ADMOB_REWARDED_AD_UNIT_ID =
  'ca-app-pub-3539552494760504/9037991884';
export const ADMOB_INTERSTITIAL_AD_UNIT_ID =
  'ca-app-pub-3539552494760504/3619637536';

export const INTERSTITIAL_LEVEL_INTERVAL = 5;

type GoogleMobileAdsModule = typeof import('react-native-google-mobile-ads');

let cachedAdsModule: GoogleMobileAdsModule | null | undefined;

function getAdsModule(): GoogleMobileAdsModule | null {
  if (Platform.OS === 'web') {
    return null;
  }
  if (cachedAdsModule !== undefined) {
    return cachedAdsModule;
  }
  try {
    // Dynamic require prevents crashes in Expo Go or environments without native AdMob linked
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cachedAdsModule = require('react-native-google-mobile-ads') as GoogleMobileAdsModule;
  } catch {
    cachedAdsModule = null;
  }
  return cachedAdsModule;
}

function getRewardedUnitId(ads: GoogleMobileAdsModule): string {
  return __DEV__ ? ads.TestIds.REWARDED : ADMOB_REWARDED_AD_UNIT_ID;
}

function getInterstitialUnitId(ads: GoogleMobileAdsModule): string {
  return __DEV__ ? ads.TestIds.INTERSTITIAL : ADMOB_INTERSTITIAL_AD_UNIT_ID;
}

export interface RewardedAdResult {
  earned: boolean;
  error?: string;
  errorMessage?: string;
}

let isInitialized = false;
let initPromise: Promise<void> | null = null;
let completedLevelsCount = 0;
let pendingInterstitial = false;

let preloadedInterstitial: ReturnType<
  GoogleMobileAdsModule['InterstitialAd']['createForAdRequest']
> | null = null;
let interstitialLoaded = false;

let preloadedRewarded: ReturnType<
  GoogleMobileAdsModule['RewardedAd']['createForAdRequest']
> | null = null;
let rewardedLoaded = false;

function preloadInterstitial(): void {
  const ads = getAdsModule();
  if (!ads) return;

  try {
    const ad = ads.InterstitialAd.createForAdRequest(
      getInterstitialUnitId(ads),
      { requestNonPersonalizedAdsOnly: true }
    );
    interstitialLoaded = false;

    const unsubLoaded = ad.addAdEventListener(ads.AdEventType.LOADED, () => {
      interstitialLoaded = true;
    });
    const unsubError = ad.addAdEventListener(ads.AdEventType.ERROR, () => {
      interstitialLoaded = false;
      unsubLoaded();
      unsubError();
    });

    preloadedInterstitial = ad;
    ad.load();
  } catch {
    interstitialLoaded = false;
    preloadedInterstitial = null;
  }
}

function preloadRewarded(): void {
  const ads = getAdsModule();
  if (!ads) return;

  try {
    const ad = ads.RewardedAd.createForAdRequest(getRewardedUnitId(ads), {
      requestNonPersonalizedAdsOnly: true,
    });
    rewardedLoaded = false;

    const unsubLoaded = ad.addAdEventListener(
      ads.RewardedAdEventType.LOADED,
      () => {
        rewardedLoaded = true;
      }
    );
    const unsubError = ad.addAdEventListener(ads.AdEventType.ERROR, () => {
      rewardedLoaded = false;
      unsubLoaded();
      unsubError();
    });

    preloadedRewarded = ad;
    ad.load();
  } catch {
    rewardedLoaded = false;
    preloadedRewarded = null;
  }
}

export async function initializeAdMob(): Promise<void> {
  if (isInitialized) return;
  if (initPromise) return initPromise;
  const ads = getAdsModule();
  if (!ads) return;

  initPromise = (async () => {
    try {
      await ads.default().initialize();
      isInitialized = true;
      preloadInterstitial();
      preloadRewarded();
    } catch (err) {
      console.warn('[AdMob] Initialize failed:', err);
      isInitialized = false;
    } finally {
      initPromise = null;
    }
  })();

  return initPromise;
}

/**
 * Call whenever a puzzle level is completed.
 * Schedules an interstitial ad every 5 completed levels.
 */
export function recordLevelCompletionForInterstitial(): boolean {
  if (useGameStore.getState().adsRemoved) {
    pendingInterstitial = false;
    return false;
  }
  completedLevelsCount += 1;
  if (completedLevelsCount % INTERSTITIAL_LEVEL_INTERVAL === 0) {
    pendingInterstitial = true;
    return true;
  }
  return false;
}

/**
 * Shows the pending interstitial ad if 5 levels have been completed and the ad is ready.
 * Never blocks navigation if the ad is unavailable or fails.
 */
export async function showPendingInterstitialIfReady(): Promise<boolean> {
  if (useGameStore.getState().adsRemoved) {
    pendingInterstitial = false;
    return false;
  }
  if (!pendingInterstitial) {
    return false;
  }
  pendingInterstitial = false;

  const ads = getAdsModule();
  if (!ads) {
    return false;
  }

  if (!preloadedInterstitial || !interstitialLoaded) {
    preloadInterstitial();
    return false;
  }

  const adToShow = preloadedInterstitial;
  preloadedInterstitial = null;
  interstitialLoaded = false;

  return new Promise<boolean>((resolve) => {
    let settled = false;
    const finish = (shown: boolean) => {
      if (settled) return;
      settled = true;
      unsubClosed();
      unsubError();
      preloadInterstitial();
      resolve(shown);
    };

    const unsubClosed = adToShow.addAdEventListener(
      ads.AdEventType.CLOSED,
      () => finish(true)
    );
    const unsubError = adToShow.addAdEventListener(
      ads.AdEventType.ERROR,
      () => finish(false)
    );

    adToShow.show().catch(() => finish(false));
  });
}

/**
 * Shows a rewarded video ad for extra lives or free hints.
 * Loads on demand if not already preloaded.
 */
export async function showRewardedAd(): Promise<RewardedAdResult> {
  const ads = getAdsModule();
  if (!ads) {
    return { earned: false, error: 'unavailable' };
  }

  await initializeAdMob();

  return new Promise<RewardedAdResult>((resolve) => {
    let settled = false;
    let earnedReward = false;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const ad =
      preloadedRewarded && rewardedLoaded
        ? preloadedRewarded
        : ads.RewardedAd.createForAdRequest(getRewardedUnitId(ads), {
            requestNonPersonalizedAdsOnly: true,
          });

    const isUsingPreloaded = ad === preloadedRewarded;
    if (isUsingPreloaded) {
      preloadedRewarded = null;
      rewardedLoaded = false;
    }

    const cleanup = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      unsubLoaded();
      unsubEarned();
      unsubClosed();
      unsubError();
    };

    const finish = (result: RewardedAdResult) => {
      if (settled) return;
      settled = true;
      cleanup();
      preloadRewarded();
      resolve(result);
    };

    const unsubEarned = ad.addAdEventListener(
      ads.RewardedAdEventType.EARNED_REWARD,
      () => {
        earnedReward = true;
      }
    );

    const unsubClosed = ad.addAdEventListener(ads.AdEventType.CLOSED, () => {
      finish({ earned: earnedReward });
    });

    const unsubError = ad.addAdEventListener(
      ads.AdEventType.ERROR,
      (err: Error) => {
        console.warn('[AdMob] Rewarded ad error:', err?.message ?? err);
        finish({
          earned: false,
          error: 'load_failed',
          errorMessage: err?.message,
        });
      }
    );

    const unsubLoaded = ad.addAdEventListener(
      ads.RewardedAdEventType.LOADED,
      () => {
        if (timeoutId) {
          clearTimeout(timeoutId);
          timeoutId = null;
        }
        ad.show().catch((err: Error) => {
          console.warn('[AdMob] Rewarded show error:', err?.message ?? err);
          finish({
            earned: false,
            error: 'show_failed',
            errorMessage: err?.message,
          });
        });
      }
    );

    if (isUsingPreloaded) {
      ad.show().catch((err: Error) => {
        console.warn('[AdMob] Preloaded rewarded show error:', err?.message ?? err);
        finish({
          earned: false,
          error: 'show_failed',
          errorMessage: err?.message,
        });
      });
    } else {
      timeoutId = setTimeout(() => {
        finish({ earned: false, error: 'timeout' });
      }, 12000);
      ad.load();
    }
  });
}
