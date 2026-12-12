import React, { useEffect } from 'react';
import { Modal, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Polygon } from 'react-native-svg';
import { ArrowRight, Home, RotateCcw } from 'lucide-react-native';
import { GameButton, OutlinedText } from '../ui';
import { useTranslation } from '../../i18n/useTranslation';
import { COLORS } from '../../theme/colors';

const CONFETTI_COLORS = ['#FFD52E', '#43E82B', '#FF4D6D', '#47BFFF', '#B964FF'];

const ConfettiPiece: React.FC<{ index: number }> = ({ index }) => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const startX = (index * 37) % screenWidth;
  const delay = (index % 6) * 140;
  const fallY = useSharedValue(-30);
  const rotate = useSharedValue(0);

  useEffect(() => {
    fallY.value = withDelay(
      delay,
      withRepeat(withTiming(screenHeight * 0.78, { duration: 2200 + (index % 4) * 350 }), -1, false)
    );
    rotate.value = withRepeat(withTiming(360, { duration: 1100 }), -1, false);
  }, [delay, fallY, rotate, index, screenHeight]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: fallY.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.confettiDot,
        {
          left: startX,
          backgroundColor: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
          width: index % 2 === 0 ? 10 : 7,
          height: index % 2 === 0 ? 14 : 10,
        },
        animStyle,
      ]}
      pointerEvents="none"
    />
  );
};

interface AnimatedStarProps {
  index: number;
  active: boolean;
  visible: boolean;
  isCenter: boolean;
}

const AnimatedStar: React.FC<AnimatedStarProps> = ({
  index,
  active,
  visible,
  isCenter,
}) => {
  const starScale = useSharedValue(active ? 0.2 : 0.9);
  const starOpacity = useSharedValue(active ? 0 : 0.75);

  useEffect(() => {
    if (!visible) {
      starScale.value = active ? 0.2 : 0.9;
      starOpacity.value = active ? 0 : 0.75;
      return;
    }

    if (active) {
      const delayMs = 180 + (index - 1) * 210;
      starScale.value = withDelay(
        delayMs,
        withSequence(
          withSpring(1.26, { damping: 9, stiffness: 260 }),
          withSpring(1, { damping: 12, stiffness: 220 })
        )
      );
      starOpacity.value = withDelay(delayMs, withTiming(1, { duration: 140 }));
    } else {
      starScale.value = 0.9;
      starOpacity.value = 0.75;
    }
  }, [visible, active, index, starScale, starOpacity]);

  const starAnimStyle = useAnimatedStyle(() => ({
    opacity: starOpacity.value,
    transform: [{ scale: starScale.value }],
  }));

  return (
    <View style={isCenter ? styles.centerStar : undefined}>
      <Animated.View style={starAnimStyle}>
        <Svg width={48} height={48} viewBox="0 0 24 24">
          <Polygon
            points="12,2 15,8.5 22,9.3 16.8,14 18.2,21 12,17.5 5.8,21 7.2,14 2,9.3 9,8.5"
            fill={active ? COLORS.goldMain : '#455A64'}
            stroke={active ? '#8F4E00' : '#263238'}
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
        </Svg>
      </Animated.View>
    </View>
  );
};

export interface VictoryModalProps {
  visible: boolean;
  levelId: number;
  stars: number;
  rewardGold: number;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onReplay: () => void;
  onGoHome: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  visible,
  levelId,
  stars,
  rewardGold,
  hasNextLevel,
  onNextLevel,
  onReplay,
  onGoHome,
}) => {
  const { t, format } = useTranslation();
  const scale = useSharedValue(0.75);

  useEffect(() => {
    if (visible) {
      scale.value = withSequence(
        withTiming(0.75, { duration: 0 }),
        withSpring(1, { damping: 12, stiffness: 200 })
      );
    }
  }, [visible, scale]);

  const cardAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        {visible &&
          Array.from({ length: 18 }).map((_, idx) => (
            <ConfettiPiece key={idx} index={idx} />
          ))}

        <Animated.View style={[styles.cardWrap, cardAnimStyle]}>
          <LinearGradient
            colors={['#2585F5', '#0D47A1']}
            style={styles.card}
          >
            <OutlinedText
              text={t.victoryTitle}
              fontSize={28}
              strokeWidth={5}
              width={240}
              height={38}
            />
            <Text style={styles.subText}>
              {format(t.levelCompleted, { id: levelId })}
            </Text>

            {/* 3 Gold Stars */}
            <View style={styles.starsRow}>
              {[1, 2, 3].map((idx) => (
                <AnimatedStar
                  key={idx}
                  index={idx}
                  active={idx <= stars}
                  visible={visible}
                  isCenter={idx === 2}
                />
              ))}
            </View>

            {/* Reward Gold Pill */}
            <View style={styles.rewardPill}>
              <Svg width={24} height={24} viewBox="0 0 28 28">
                <Circle
                  cx={14}
                  cy={14}
                  r={12}
                  fill={COLORS.goldMain}
                  stroke={COLORS.goldDark}
                  strokeWidth={2}
                />
                <Polygon
                  points="14,6 16.3,10.8 21.5,11.5 17.7,15.2 18.6,20.4 14,17.9 9.4,20.4 10.3,15.2 6.5,11.5 11.7,10.8"
                  fill="#FFF3B0"
                />
              </Svg>
              <OutlinedText
                text={`+${rewardGold} Altın`}
                fontSize={18}
                strokeWidth={3.5}
                width={120}
                height={26}
              />
            </View>

            <View style={styles.buttonsCol}>
              <GameButton
                title={t.replay}
                variant="yellow"
                size="sm"
                leftIcon={<RotateCcw size={18} color="#FFFFFF" strokeWidth={2.8} />}
                onPress={onReplay}
                style={styles.fullBtn}
              />
              <GameButton
                title={t.mainMenu}
                variant="blue"
                size="sm"
                leftIcon={<Home size={18} color="#FFFFFF" strokeWidth={2.8} />}
                onPress={onGoHome}
                style={styles.fullBtn}
              />
              {hasNextLevel && (
                <GameButton
                  title={t.nextLevel}
                  variant="green"
                  size="lg"
                  fontSize={20}
                  rightIcon={<ArrowRight size={22} color="#FFFFFF" strokeWidth={3} />}
                  onPress={onNextLevel}
                  style={styles.fullBtn}
                />
              )}
            </View>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 48, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  confettiDot: {
    position: 'absolute',
    top: 0,
    borderRadius: 3,
  },
  cardWrap: {
    width: '100%',
    maxWidth: 330,
  },
  card: {
    borderRadius: 26,
    borderWidth: 3.5,
    borderColor: '#FFD52E',
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 14,
  },
  subText: {
    color: '#D6EBFF',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
    marginBottom: 14,
  },
  centerStar: {
    transform: [{ translateY: -8 }, { scale: 1.18 }],
  },
  rewardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(6, 32, 84, 0.72)',
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: 'rgba(130, 200, 255, 0.5)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    gap: 6,
    marginBottom: 20,
  },
  buttonsCol: {
    width: '100%',
    gap: 10,
  },
  fullBtn: {
    width: '100%',
  },
});
