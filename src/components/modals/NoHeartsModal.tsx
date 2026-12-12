import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Clock, Home, PlayCircle } from 'lucide-react-native';
import { GameButton, OutlinedText } from '../ui';
import { useTranslation } from '../../i18n/useTranslation';
import { showRewardedAd } from '../../services/adMobService';
import {
  HEART_REGEN_INTERVAL_MS,
  MAX_HEARTS,
  useGameStore,
} from '../../store/useGameStore';
import { COLORS } from '../../theme/colors';

export interface NoHeartsModalProps {
  visible: boolean;
  onClose?: () => void;
  onGoHome?: () => void;
}

function formatCountdown(lastHeartLostAt: number | null, now: number): string {
  if (!lastHeartLostAt) return '30:00';
  const elapsed = Math.max(0, now - lastHeartLostAt);
  const remainingMs = Math.max(
    0,
    HEART_REGEN_INTERVAL_MS - (elapsed % HEART_REGEN_INTERVAL_MS)
  );
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export const NoHeartsModal: React.FC<NoHeartsModalProps> = ({
  visible,
  onClose,
  onGoHome,
}) => {
  const { t } = useTranslation();
  const hearts = useGameStore((s) => s.hearts);
  const lastHeartLostAt = useGameStore((s) => s.lastHeartLostAt);
  const syncHearts = useGameStore((s) => s.syncHearts);
  const addHeart = useGameStore((s) => s.addHeart);
  const [now, setNow] = useState(() => Date.now());
  const [isLoadingAd, setIsLoadingAd] = useState(false);
  const [adError, setAdError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) {
      setAdError(null);
      return;
    }
    syncHearts();
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      syncHearts(current);
    }, 1000);
    return () => clearInterval(timer);
  }, [visible, syncHearts]);

  const handleWatchAdForHeart = async () => {
    if (isLoadingAd) return;
    setAdError(null);
    setIsLoadingAd(true);
    try {
      const result = await showRewardedAd();
      if (result.earned) {
        addHeart(1);
        onClose?.();
      } else if (result.error) {
        setAdError(t.adUnavailable);
      }
    } finally {
      setIsLoadingAd(false);
    }
  };

  const countdown =
    hearts >= MAX_HEARTS ? t.full : formatCountdown(lastHeartLostAt, now);

  const handleDismiss = onGoHome ?? onClose;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleDismiss}
    >
      <Pressable
        style={styles.backdrop}
        onPress={onGoHome ? undefined : onClose}
      >
        <Pressable
          style={styles.cardWrap}
          onPress={(e) => e.stopPropagation()}
        >
          <LinearGradient
            colors={['#2585F5', '#0D47A1']}
            style={styles.card}
          >
            {/* Heart Icon */}
            <View style={styles.heartWrap}>
              <Svg width={68} height={62} viewBox="0 0 28 26">
                <Path
                  d="M14 24 C14 24, 2 16.2, 2 8.5 C2 4.5, 5.2 1.5, 9 1.5 C11.4 1.5, 13.2 2.8, 14 4.5 C14.8 2.8, 16.6 1.5, 19 1.5 C22.8 1.5, 26 4.5, 26 8.5 C26 16.2, 14 24, 14 24 Z"
                  fill={COLORS.heartRed}
                  stroke={COLORS.heartDark}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              </Svg>
              <View style={styles.heartOverlay}>
                <OutlinedText
                  text="0"
                  fontSize={22}
                  strokeWidth={3.5}
                  strokeColor={COLORS.heartDark}
                  width={30}
                  height={28}
                />
              </View>
            </View>

            <OutlinedText
              text={t.noHeartsTitle}
              fontSize={26}
              strokeWidth={4.5}
              width={230}
              height={36}
            />

            <Text style={styles.description}>{t.noHeartsDesc}</Text>

            <View style={styles.timerPill}>
              <Clock size={18} color="#FFD52E" strokeWidth={2.6} />
              <Text style={styles.timerLabel}>{t.nextHeart}</Text>
              <Text style={styles.timerValue}>{countdown}</Text>
            </View>

            {adError ? <Text style={styles.adErrorText}>{adError}</Text> : null}

            <GameButton
              title={isLoadingAd ? t.adLoading : t.watchAdHeart}
              variant="green"
              size="md"
              disabled={isLoadingAd}
              leftIcon={<PlayCircle size={18} color="#FFFFFF" strokeWidth={2.6} />}
              onPress={handleWatchAdForHeart}
              style={styles.watchAdBtn}
            />

            {onGoHome ? (
              <GameButton
                title={t.mainMenu}
                variant="red"
                size="md"
                leftIcon={<Home size={18} color="#FFFFFF" strokeWidth={2.8} />}
                onPress={onGoHome}
                style={styles.actionBtn}
              />
            ) : (
              <GameButton
                title={t.ok}
                variant="blue"
                size="md"
                onPress={onClose}
                style={styles.actionBtn}
              />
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
    backgroundColor: 'rgba(4, 18, 48, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  cardWrap: {
    width: '100%',
    maxWidth: 330,
  },
  card: {
    borderRadius: 26,
    borderWidth: 3.5,
    borderColor: COLORS.goldMain,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 14,
  },
  heartWrap: {
    position: 'relative',
    width: 68,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  heartOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  description: {
    marginTop: 10,
    color: '#EAF4FF',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 20,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 16,
    marginBottom: 20,
    backgroundColor: 'rgba(6, 32, 84, 0.72)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(130, 200, 255, 0.5)',
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  timerLabel: {
    color: '#D6EBFF',
    fontSize: 13,
    fontWeight: '800',
  },
  timerValue: {
    color: '#FFD52E',
    fontSize: 16,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  actionBtn: {
    width: '100%',
  },
  watchAdBtn: {
    width: '100%',
    marginBottom: 10,
  },
  adErrorText: {
    color: '#FFD52E',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
  },
});
