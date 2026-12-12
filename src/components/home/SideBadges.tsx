import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ban, ClipboardCheck } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTranslation } from '../../i18n/useTranslation';
import { OutlinedText } from '../ui';

export type SideBadgeType = 'daily' | 'noAds' | 'offer';

export interface SideBadgesProps {
  onPressBadge: (type: SideBadgeType) => void;
  hasUnclaimedQuests?: boolean;
  dailyCountdown?: string;
  adsRemoved?: boolean;
}

export const SideBadges: React.FC<SideBadgesProps> = ({
  onPressBadge,
  hasUnclaimedQuests = false,
  dailyCountdown = '18s 24d',
  adsRemoved = false,
}) => {
  const { t } = useTranslation();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!hasUnclaimedQuests) {
      pulseAnim.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.25,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [hasUnclaimedQuests, pulseAnim]);

  const press = (type: SideBadgeType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPressBadge(type);
  };

  return (
    <>
      <View style={styles.leftColumn} pointerEvents="box-none">
        <Pressable onPress={() => press('daily')} style={styles.badgeContainer}>
          <View style={styles.iconCircle}>
            <ClipboardCheck size={28} color="#8D4E1A" fill="#FFF3D1" strokeWidth={2.2} />
            {hasUnclaimedQuests && (
              <Animated.View
                style={[
                  styles.alertDot,
                  { transform: [{ scale: pulseAnim }] },
                ]}
              >
                <Text style={styles.alertDotText}>!</Text>
              </Animated.View>
            )}
          </View>
          <View style={styles.titlePill}>
            <OutlinedText
              text={t.dailyQuestBadge}
              fontSize={10.5}
              strokeWidth={2.5}
              shadowOffsetY={1}
              width={78}
              height={16}
            />
          </View>
          <View style={styles.timerPill}>
            <Text style={styles.timerText}>{dailyCountdown}</Text>
          </View>
        </Pressable>
      </View>

      {!adsRemoved && (
        <View style={styles.rightColumn} pointerEvents="box-none">
          <Pressable onPress={() => press('noAds')} style={styles.badgeContainer}>
            <View style={[styles.iconCircle, styles.noAdsIconCircle]}>
              <Ban size={26} color="#B91C1C" strokeWidth={2.6} />
            </View>
            <View style={[styles.titlePill, styles.noAdsTitlePill]}>
              <OutlinedText
                text={t.noAdsBadge}
                fontSize={10.5}
                strokeWidth={2.5}
                shadowOffsetY={1}
                width={74}
                height={16}
              />
            </View>
          </Pressable>
        </View>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  leftColumn: {
    position: 'absolute',
    left: 10,
    top: 12,
    zIndex: 10,
  },
  rightColumn: {
    position: 'absolute',
    right: 10,
    top: 12,
    zIndex: 10,
  },
  badgeContainer: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255, 248, 225, 0.94)',
    borderWidth: 2.5,
    borderColor: '#FF9F1C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  aiIconCircle: {
    backgroundColor: 'rgba(243, 238, 255, 0.96)',
    borderColor: '#A855F7',
  },
  noAdsIconCircle: {
    backgroundColor: 'rgba(254, 242, 242, 0.96)',
    borderColor: '#F59E0B',
  },
  alertDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF2A3C',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertDotText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  titlePill: {
    marginTop: -6,
    backgroundColor: '#0B3A7E',
    borderRadius: 8,
    borderWidth: 1.2,
    borderColor: '#66B8FF',
    paddingHorizontal: 4,
  },
  aiTitlePill: {
    backgroundColor: '#4C1D95',
    borderColor: '#C4B5FD',
  },
  noAdsTitlePill: {
    backgroundColor: '#991B1B',
    borderColor: '#FCA5A5',
  },
  timerPill: {
    marginTop: 2,
    backgroundColor: 'rgba(7, 29, 71, 0.8)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 1,
  },
  timerText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
  },
});
