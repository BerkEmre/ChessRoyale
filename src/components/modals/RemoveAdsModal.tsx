import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { ShieldCheck, Sparkles, X } from 'lucide-react-native';
import { useTranslation } from '../../i18n/useTranslation';
import {
  fetchRemoveAdsProduct,
  purchaseRemoveAds,
  restoreRemoveAdsPurchase,
} from '../../services/purchaseService';
import { useGameStore } from '../../store/useGameStore';
import { GameButton } from '../ui/GameButton';
import { OutlinedText } from '../ui/OutlinedText';

export interface RemoveAdsModalProps {
  visible: boolean;
  onClose: () => void;
}

export const RemoveAdsModal: React.FC<RemoveAdsModalProps> = ({
  visible,
  onClose,
}) => {
  const { t } = useTranslation();
  const adsRemoved = useGameStore((s) => s.adsRemoved);

  const [displayPrice, setDisplayPrice] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<'buy' | 'restore' | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    if (!visible) {
      setStatusMessage(null);
      setIsError(false);
      return;
    }

    let cancelled = false;
    fetchRemoveAdsProduct().then((product) => {
      if (!cancelled && product?.displayPrice) {
        setDisplayPrice(product.displayPrice);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [visible]);

  const handleBuy = async () => {
    if (busyAction || adsRemoved) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setBusyAction('buy');
    setStatusMessage(null);
    setIsError(false);

    const result = await purchaseRemoveAds();
    setBusyAction(null);

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      setStatusMessage(t.purchaseSuccess);
      setIsError(false);
    } else if (!result.cancelled) {
      setStatusMessage(t.purchaseFailed);
      setIsError(true);
    }
  };

  const handleRestore = async () => {
    if (busyAction) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setBusyAction('restore');
    setStatusMessage(null);
    setIsError(false);

    const result = await restoreRemoveAdsPurchase();
    setBusyAction(null);

    if (result.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      setStatusMessage(t.restoreSuccess);
      setIsError(false);
    } else if (result.error === 'nothing_to_restore') {
      setStatusMessage(t.nothingToRestore);
      setIsError(false);
    } else {
      setStatusMessage(t.purchaseFailed);
      setIsError(true);
    }
  };

  const buyButtonTitle = adsRemoved
    ? t.adsRemovedActive
    : displayPrice
      ? `${t.removeAdsBtn} • ${displayPrice}`
      : t.removeAdsBtn;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={styles.cardWrapper}
          onPress={(e) => e.stopPropagation()}
        >
          <LinearGradient
            colors={['#1E74E0', '#0D47A1']}
            style={styles.card}
          >
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
              hitSlop={10}
            >
              <X size={18} color="#FFFFFF" strokeWidth={3} />
            </Pressable>

            <View style={styles.iconWrap}>
              {adsRemoved ? (
                <ShieldCheck size={34} color="#FFFFFF" strokeWidth={2.4} />
              ) : (
                <Sparkles size={34} color="#FFD52E" strokeWidth={2.4} />
              )}
            </View>

            <OutlinedText
              text={t.noAdsTitle}
              fontSize={20}
              strokeWidth={4}
              width={270}
              height={30}
            />

            <View style={styles.badge}>
              <Text style={styles.badgeText}>{t.vipPack}</Text>
            </View>

            <Text style={styles.desc}>{t.noAdsDesc}</Text>

            {statusMessage ? (
              <Text
                style={[styles.statusText, isError && styles.statusTextError]}
              >
                {statusMessage}
              </Text>
            ) : null}

            {busyAction !== null ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color="#FFD52E" size="small" />
              </View>
            ) : (
              <View style={styles.actions}>
                <GameButton
                  title={buyButtonTitle}
                  variant={adsRemoved ? 'blue' : 'green'}
                  size="md"
                  fontSize={16}
                  disabled={adsRemoved}
                  onPress={handleBuy}
                  style={styles.buyBtn}
                />

                {!adsRemoved && (
                  <Pressable
                    onPress={handleRestore}
                    style={styles.restoreBtn}
                    hitSlop={8}
                  >
                    <Text style={styles.restoreText}>
                      {t.restorePurchasesBtn}
                    </Text>
                  </Pressable>
                )}
              </View>
            )}
          </LinearGradient>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 48, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 340,
  },
  card: {
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#7CC7FF',
    padding: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 12,
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 2,
    borderColor: '#7CC7FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badge: {
    marginTop: 8,
    backgroundColor: '#FFB41F',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1.5,
    borderColor: '#8F4E00',
  },
  badgeText: {
    color: '#4A2400',
    fontSize: 12,
    fontWeight: '900',
  },
  desc: {
    marginTop: 14,
    marginBottom: 16,
    color: '#EAF4FF',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 22,
  },
  statusText: {
    marginBottom: 12,
    color: '#A7F3D0',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  statusTextError: {
    color: '#FCA5A5',
  },
  loadingRow: {
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actions: {
    width: '100%',
    alignItems: 'center',
    gap: 12,
  },
  buyBtn: {
    width: '100%',
  },
  restoreBtn: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  restoreText: {
    color: '#BAE6FD',
    fontSize: 13,
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
});
