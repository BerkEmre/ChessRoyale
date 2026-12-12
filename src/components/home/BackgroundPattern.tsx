import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, G, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

export interface BackgroundPatternProps {
  topColor?: string;
  bottomColor?: string;
  children?: React.ReactNode;
}

export const BackgroundPattern: React.FC<BackgroundPatternProps> = ({
  topColor = '#1E88E5',
  bottomColor = '#42A5F5',
  children,
}) => {
  const prevTop = useSharedValue(topColor);
  const nextTop = useSharedValue(topColor);
  const prevBottom = useSharedValue(bottomColor);
  const nextBottom = useSharedValue(bottomColor);
  const progress = useSharedValue(1);

  useEffect(() => {
    prevTop.value = nextTop.value;
    nextTop.value = topColor;
    prevBottom.value = nextBottom.value;
    nextBottom.value = bottomColor;
    progress.value = 0;
    progress.value = withTiming(1, { duration: 480 });
  }, [topColor, bottomColor, prevTop, nextTop, prevBottom, nextBottom, progress]);

  const topAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [prevTop.value, nextTop.value]
    ),
  }));

  const bottomAnimatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.value,
      [0, 1],
      [prevBottom.value, nextBottom.value]
    ),
  }));

  return (
    <Animated.View style={[styles.root, topAnimatedStyle]}>
      <Animated.View
        style={[styles.bottomLayer, bottomAnimatedStyle]}
        pointerEvents="none"
      />
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'transparent', 'rgba(0,0,0,0.22)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {/* Subtle radial center highlight & low-opacity chess/crown watermark pattern */}
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 400 840"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        <Defs>
          <RadialGradient id="skyGlow" cx="50%" cy="42%" r="55%">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
            <Stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </RadialGradient>
        </Defs>

        <Rect x="0" y="0" width="400" height="840" fill="url(#skyGlow)" />

        <G opacity={0.08} fill="#FFFFFF">
          <Polygon points="36,115 28,92 48,103 60,84 72,103 92,92 84,115" transform="rotate(-14 60 100)" />
          <Path
            d="M325,130 L325,112 L332,112 L332,118 L339,118 L339,112 L347,112 L347,118 L354,118 L354,112 L361,112 L361,130 L356,136 L356,162 L363,170 L323,170 L330,162 L330,136 Z"
            transform="rotate(12 343 140)"
          />
          <Polygon
            points="58,280 65,296 82,298 69,310 72,327 58,318 44,327 47,310 34,298 51,296"
            transform="rotate(-10 58 304)"
          />
          <Path
            d="M326,385 C326,374 331,366 333,362 C328,362 322,360 322,353 C322,347 328,342 335,340 L337,334 L344,338 C353,340 359,348 359,359 C359,368 355,375 355,385 Z"
            transform="rotate(-12 340 360)"
          />
          <Polygon points="184,480 176,456 196,467 208,448 220,467 240,456 232,480" transform="rotate(8 208 464)" />
          <Path
            d="M42,585 L42,567 L49,567 L49,573 L56,573 L56,567 L64,567 L64,573 L71,573 L71,567 L78,567 L78,585 L73,591 L73,617 L80,625 L40,625 L47,617 L47,591 Z"
            transform="rotate(-15 60 596)"
          />
          <Polygon
            points="335,620 342,636 359,638 346,650 349,667 335,658 321,667 324,650 311,638 328,636"
            transform="rotate(16 335 644)"
          />
        </G>
      </Svg>

      <View style={styles.content}>{children}</View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
  },
  bottomLayer: {
    ...StyleSheet.absoluteFill,
    opacity: 0.5,
  },
  content: {
    flex: 1,
  },
});
