import React from 'react';
import { Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BUTTON_THEMES, ButtonVariant } from '../../theme/colors';
import { feedbackService } from '../../services/feedbackService';
import { OutlinedText } from './OutlinedText';

const BEVEL_DEPTH = 5;
const PRESS_OFFSET = 4;

export interface GameButtonProps {
  title?: string;
  subtitle?: string;
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  onPress?: () => void;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fontSize?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

const SIZE_CONFIG = {
  sm: { paddingVertical: 8, paddingHorizontal: 14, fontSize: 16, radius: 14 },
  md: { paddingVertical: 12, paddingHorizontal: 20, fontSize: 20, radius: 18 },
  lg: { paddingVertical: 14, paddingHorizontal: 28, fontSize: 28, radius: 22 },
};

export const GameButton: React.FC<GameButtonProps> = ({
  title,
  subtitle,
  variant = 'green',
  size = 'md',
  onPress,
  disabled = false,
  leftIcon,
  rightIcon,
  fontSize,
  borderRadius,
  style,
  contentStyle,
  children,
}) => {
  const theme = BUTTON_THEMES[variant];
  const sizePreset = SIZE_CONFIG[size];
  const radius = borderRadius ?? sizePreset.radius;
  const resolvedFontSize = fontSize ?? sizePreset.fontSize;

  const translateY = useSharedValue(0);

  const animatedFaceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handlePressIn = () => {
    if (disabled) return;
    translateY.value = withTiming(PRESS_OFFSET, { duration: 60 });
    feedbackService.playButtonPress();
  };

  const handlePressOut = () => {
    if (disabled) return;
    translateY.value = withSpring(0, { damping: 14, stiffness: 320 });
  };

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      style={[
        styles.wrapper,
        { paddingBottom: BEVEL_DEPTH, opacity: disabled ? 0.55 : 1 },
        style,
      ]}
    >
      {/* Physical 5px dark bevel base */}
      <View
        style={[
          styles.bevelBase,
          {
            backgroundColor: theme.bevel,
            borderColor: theme.border,
            borderRadius: radius,
          },
        ]}
      />

      {/* Pressable top face */}
      <Animated.View
        style={[
          styles.faceContainer,
          {
            borderRadius: radius,
            borderColor: theme.border,
          },
          animatedFaceStyle,
        ]}
      >
        <LinearGradient
          colors={[theme.gradientTop, theme.gradientBottom]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[
            styles.gradientFace,
            {
              borderRadius: radius - 2,
              paddingVertical: sizePreset.paddingVertical,
              paddingHorizontal: sizePreset.paddingHorizontal,
            },
            contentStyle,
          ]}
        >
          {/* Top-half glossy highlight */}
          <View
            pointerEvents="none"
            style={[
              styles.glossOverlay,
              {
                backgroundColor: theme.gloss,
                borderTopLeftRadius: radius - 3,
                borderTopRightRadius: radius - 3,
              },
            ]}
          />

          {/* Subtle top inner rim */}
          <View
            pointerEvents="none"
            style={[
              styles.innerRim,
              { borderRadius: radius - 3 },
            ]}
          />

          {children ? (
            children
          ) : (
            <View style={styles.contentRow}>
              {leftIcon ? <View style={styles.iconLeft}>{leftIcon}</View> : null}
              <View style={styles.textGroup}>
                {title ? (
                  <OutlinedText
                    text={title}
                    fontSize={resolvedFontSize}
                    strokeColor={theme.textStroke}
                    strokeWidth={size === 'lg' ? 5 : 4}
                    shadowOffsetY={2}
                  />
                ) : null}
                {subtitle ? (
                  <OutlinedText
                    text={subtitle}
                    fontSize={Math.max(12, Math.round(resolvedFontSize * 0.5))}
                    strokeColor={theme.textStroke}
                    strokeWidth={3}
                    shadowOffsetY={1.5}
                    style={styles.subtitleOffset}
                  />
                ) : null}
              </View>
              {rightIcon ? <View style={styles.iconRight}>{rightIcon}</View> : null}
            </View>
          )}
        </LinearGradient>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  bevelBase: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: BEVEL_DEPTH,
    bottom: 0,
    borderWidth: 2,
  },
  faceContainer: {
    borderWidth: 2,
    overflow: 'hidden',
  },
  gradientFace: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  glossOverlay: {
    position: 'absolute',
    top: 2,
    left: 4,
    right: 4,
    height: '46%',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  innerRim: {
    position: 'absolute',
    top: 1,
    left: 1,
    right: 1,
    bottom: 1,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  textGroup: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitleOffset: {
    marginTop: -4,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});
