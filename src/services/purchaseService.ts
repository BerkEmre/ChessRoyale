import { Platform } from 'react-native';
import { useGameStore } from '../store/useGameStore';

export const REMOVE_ADS_PRODUCT_ID = 'com.nichure.chessroyale.remove_ads';

type ExpoIapModule = typeof import('expo-iap');

let cachedIapModule: ExpoIapModule | null | undefined;
let isConnected = false;
let purchaseUpdateSub: { remove: () => void } | null = null;
let purchaseErrorSub: { remove: () => void } | null = null;

type PendingAction = {
  resolve: (result: PurchaseResult) => void;
};

let pendingPurchase: PendingAction | null = null;

export interface RemoveAdsProductInfo {
  id: string;
  title: string;
  description: string;
  displayPrice: string;
}

export interface PurchaseResult {
  success: boolean;
  cancelled?: boolean;
  error?: string;
}

function getIapModule(): ExpoIapModule | null {
  if (Platform.OS === 'web') {
    return null;
  }
  if (cachedIapModule !== undefined) {
    return cachedIapModule;
  }
  try {
    // Dynamic require prevents crashes in Expo Go or environments without native IAP linked
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cachedIapModule = require('expo-iap') as ExpoIapModule;
  } catch {
    cachedIapModule = null;
  }
  return cachedIapModule;
}

function settlePendingPurchase(result: PurchaseResult): void {
  if (!pendingPurchase) return;
  const current = pendingPurchase;
  pendingPurchase = null;
  current.resolve(result);
}

/**
 * Initializes the store connection, registers transaction listeners,
 * and checks whether the user already owns the Remove Ads product.
 */
export async function initializePurchases(): Promise<void> {
  const iap = getIapModule();
  if (!iap) return;

  try {
    if (!isConnected) {
      await iap.initConnection();
      isConnected = true;
    }

    if (!purchaseUpdateSub) {
      purchaseUpdateSub = iap.purchaseUpdatedListener(async (purchase) => {
        if (purchase.productId === REMOVE_ADS_PRODUCT_ID) {
          try {
            await iap.finishTransaction({ purchase, isConsumable: false });
          } catch {
            // Even if finishTransaction throws, grant entitlement locally if StoreKit returned the purchase
          }
          useGameStore.getState().setAdsRemoved(true);
          settlePendingPurchase({ success: true });
        }
      });
    }

    if (!purchaseErrorSub) {
      purchaseErrorSub = iap.purchaseErrorListener((error) => {
        const cancelled =
          error.code === iap.ErrorCode?.UserCancelled ||
          String(error.code).toLowerCase().includes('cancel');
        settlePendingPurchase({
          success: false,
          cancelled,
          error: error.message || 'purchase_failed',
        });
      });
    }

    const existing = await iap.getAvailablePurchases();
    if (existing.some((p) => p.productId === REMOVE_ADS_PRODUCT_ID)) {
      useGameStore.getState().setAdsRemoved(true);
    }
  } catch {
    // Ignore init errors in unsupported environments (e.g., Expo Go)
  }
}

export function cleanupPurchases(): void {
  purchaseUpdateSub?.remove();
  purchaseUpdateSub = null;
  purchaseErrorSub?.remove();
  purchaseErrorSub = null;
  const iap = getIapModule();
  if (iap && isConnected) {
    iap.endConnection().catch(() => {});
  }
  isConnected = false;
}

/**
 * Fetches localized store metadata (price, title, description) for Remove Ads.
 */
export async function fetchRemoveAdsProduct(): Promise<RemoveAdsProductInfo | null> {
  const iap = getIapModule();
  if (!iap) return null;

  try {
    await initializePurchases();
    const products = await iap.fetchProducts({
      skus: [REMOVE_ADS_PRODUCT_ID],
      type: 'in-app',
    });
    const product = products?.find((p) => p.id === REMOVE_ADS_PRODUCT_ID);
    if (!product) return null;
    return {
      id: product.id,
      title: product.title,
      description: product.description,
      displayPrice: product.displayPrice,
    };
  } catch {
    return null;
  }
}

/**
 * Triggers the native store purchase sheet for Remove Ads.
 */
export async function purchaseRemoveAds(): Promise<PurchaseResult> {
  const iap = getIapModule();
  if (!iap) {
    return { success: false, error: 'unavailable' };
  }

  try {
    await initializePurchases();
    if (!isConnected) {
      return { success: false, error: 'not_connected' };
    }

    // Ensure product is loaded in StoreKit before requesting purchase
    await iap.fetchProducts({
      skus: [REMOVE_ADS_PRODUCT_ID],
      type: 'in-app',
    });

    return await new Promise<PurchaseResult>((resolve) => {
      pendingPurchase = { resolve };
      iap
        .requestPurchase({
          request: {
            apple: { sku: REMOVE_ADS_PRODUCT_ID },
            google: { skus: [REMOVE_ADS_PRODUCT_ID] },
          },
          type: 'in-app',
        })
        .catch((err: unknown) => {
          const message =
            err instanceof Error ? err.message : 'request_purchase_failed';
          settlePendingPurchase({ success: false, error: message });
        });
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'purchase_failed';
    return { success: false, error: message };
  }
}

/**
 * Restores previous non-consumable purchases (required by Apple App Review).
 */
export async function restoreRemoveAdsPurchase(): Promise<PurchaseResult> {
  const iap = getIapModule();
  if (!iap) {
    return { success: false, error: 'unavailable' };
  }

  try {
    await initializePurchases();
    if (!isConnected) {
      return { success: false, error: 'not_connected' };
    }

    const purchases = await iap.getAvailablePurchases();
    const hasRemoveAds = purchases.some(
      (p) => p.productId === REMOVE_ADS_PRODUCT_ID
    );
    if (hasRemoveAds) {
      useGameStore.getState().setAdsRemoved(true);
      return { success: true };
    }
    return { success: false, error: 'nothing_to_restore' };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'restore_failed';
    return { success: false, error: message };
  }
}
