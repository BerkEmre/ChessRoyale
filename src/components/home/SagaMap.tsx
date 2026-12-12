import React, { memo, useCallback, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Polygon, Rect } from 'react-native-svg';
import { ArrowDown, ArrowUp, Crown, Lock, Skull, Sparkles } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { PuzzleLevel } from '../../data/levels';
import {
  localizeLevelDescription,
  localizeLevelTitle,
  localizeWorldName,
} from '../../i18n/dataLocalization';
import { SupportedLanguage } from '../../i18n';
import { useTranslation } from '../../i18n/useTranslation';
import { COLORS } from '../../theme/colors';
import { getWorldForLevel } from '../../theme/worlds';
import { OutlinedText } from '../ui';

const ROW_HEIGHT = 152;

export interface SagaMapProps {
  levels: PuzzleLevel[];
  unlockedLevel: number;
  levelStars: Record<number, number>;
  onSelectLevel: (level: PuzzleLevel) => void;
  onVisibleLevelChange?: (levelId: number) => void;
}

function getNodeCenterX(index: number, screenWidth: number): number {
  const effectiveWidth = Math.min(screenWidth, 540);
  const sideOffset = (screenWidth - effectiveWidth) / 2;
  const isLeft = index % 2 === 0;
  return isLeft
    ? sideOffset + effectiveWidth * 0.11 + 34
    : sideOffset + effectiveWidth * 0.89 - 34;
}

const MiniBoardThumbnail = memo<{
  isBoss: boolean;
  isLocked: boolean;
  isActive: boolean;
}>(({ isBoss, isLocked, isActive }) => {
  const light = isLocked ? '#90A4AE' : '#F4E6C8';
  const dark = isLocked ? '#546E7A' : isBoss ? '#5E35B1' : '#B97A45';

  return (
    <View
      style={[
        styles.boardThumb,
        isActive && styles.boardThumbActive,
        isBoss && isLocked && styles.boardThumbBossLocked,
      ]}
    >
      <Svg width={58} height={58} viewBox="0 0 40 40" style={styles.boardSvg}>
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3].map((col) => (
            <Rect
              key={`${row}-${col}`}
              x={col * 10}
              y={row * 10}
              width={10}
              height={10}
              fill={(row + col) % 2 === 0 ? light : dark}
            />
          ))
        )}
      </Svg>

      <View style={styles.boardPieceOverlay}>
        {isBoss ? (
          <Crown
            size={24}
            color={isLocked ? '#CFD8DC' : '#FFD52E'}
            fill={isLocked ? '#90A4AE' : '#FFB41F'}
            strokeWidth={2}
          />
        ) : (
          <Svg width={26} height={26} viewBox="0 0 28 28">
            <Path
              d="M9 24 L9 20 C9 16 11 13 12 11 C10 11 8 10 8 7 C8 5 10 3 13 2 L14 0 L17 2 C20 3 22 6 22 11 C22 15 20 18 20 24 Z"
              fill={isLocked ? '#CFD8DC' : isActive ? '#FFD52E' : '#FFFDF6'}
              stroke={isLocked ? '#37474F' : '#5C340E'}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
          </Svg>
        )}
      </View>
    </View>
  );
});

const StarRow = memo<{ count: number }>(({ count }) => (
  <View style={styles.starsRow}>
    {[1, 2, 3].map((idx) => {
      const earned = idx <= count;
      return (
        <View key={idx} style={idx === 2 ? styles.middleStar : undefined}>
          <Svg width={20} height={20} viewBox="0 0 24 24">
            <Polygon
              points="12,2 15,8.5 22,9.3 16.8,14 18.2,21 12,17.5 5.8,21 7.2,14 2,9.3 9,8.5"
              fill={earned ? COLORS.goldMain : '#455A64'}
              stroke={earned ? '#8F4E00' : '#263238'}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      );
    })}
  </View>
));

interface SagaNodeRowProps {
  level: PuzzleLevel;
  index: number;
  totalCount: number;
  screenWidth: number;
  lang: SupportedLanguage;
  levelPrefix: string;
  worldGateTemplate: string;
  isLocked: boolean;
  isActive: boolean;
  stars: number;
  onSelect: (level: PuzzleLevel) => void;
}

const SagaNodeRow = memo<SagaNodeRowProps>(
  ({
    level,
    index,
    totalCount,
    screenWidth,
    lang,
    levelPrefix,
    worldGateTemplate,
    isLocked,
    isActive,
    stars,
    onSelect,
  }) => {
    const isLeft = index % 2 === 0;
    const isCompleted = !isLocked && !isActive;
    const showWorldGate = level.id % 50 === 1;
    const world = getWorldForLevel(level.id);

    const effectiveWidth = Math.min(screenWidth, 540);
    const sideOffset = (screenWidth - effectiveWidth) / 2;
    const currX = getNodeCenterX(index, screenWidth);
    const nextX = getNodeCenterX(index + 1, screenWidth);
    const prevX = getNodeCenterX(Math.max(0, index - 1), screenWidth);
    const upperMidX = (currX + nextX) / 2;
    const lowerMidX = (currX + prevX) / 2;

    // Both halves enter/exit the row seam vertically at exact midpoint X so edges align pixel-for-pixel
    const upperPath =
      index < totalCount - 1
        ? `M ${upperMidX} 0 C ${upperMidX} ${ROW_HEIGHT * 0.26}, ${currX} ${ROW_HEIGHT * 0.22}, ${currX} ${ROW_HEIGHT * 0.5}`
        : '';
    const lowerPath =
      index > 0
        ? `M ${lowerMidX} ${ROW_HEIGHT} C ${lowerMidX} ${ROW_HEIGHT * 0.74}, ${currX} ${ROW_HEIGHT * 0.78}, ${currX} ${ROW_HEIGHT * 0.5}`
        : '';
    const roadD = `${upperPath} ${lowerPath}`.trim();

    const cardColors: [string, string] = isActive
      ? ['#FF7A18', '#FF4E1B']
      : isLocked
      ? level.isBoss
        ? ['#3E455C', '#262B3D']
        : ['#456990', '#2E4968']
      : ['#1E62B5', '#134280'];

    return (
      <View style={styles.rowContainer}>
        {/* Seamless SVG road segment */}
        {roadD.length > 0 && (
          <Svg
            width={screenWidth}
            height={ROW_HEIGHT}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          >
            <Path
              d={roadD}
              fill="none"
              stroke="rgba(10, 35, 85, 0.72)"
              strokeWidth={22}
              strokeLinecap="butt"
            />
            <Path
              d={roadD}
              fill="none"
              stroke={world.roadColor}
              strokeWidth={13}
              strokeLinecap="butt"
            />
            <Path
              d={roadD}
              fill="none"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth={3}
              strokeDasharray="10 10"
              strokeDashoffset={5}
              strokeLinecap="butt"
            />
          </Svg>
        )}

        {/* World Gate / Region Banner at every 50-level boundary */}
        {showWorldGate && (
          <View style={styles.worldGateWrap} pointerEvents="none">
            <LinearGradient
              colors={[world.gradientTop, world.gradientBottom]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.worldGateBanner}
            >
              <Sparkles size={14} color="#FFD52E" strokeWidth={2.5} />
              <Text style={styles.worldGateText}>
                {worldGateTemplate
                  .replace('{id}', String(world.id))
                  .replace(
                    '{name}',
                    localizeWorldName(world.id, world.name, lang).toUpperCase()
                  )
                  .replace('{start}', String(world.startLevel))
                  .replace('{end}', String(world.endLevel))}
              </Text>
              <Sparkles size={14} color="#FFD52E" strokeWidth={2.5} />
            </LinearGradient>
          </View>
        )}

        <View
          style={[
            styles.nodeAlign,
            {
              justifyContent: isLeft ? 'flex-start' : 'flex-end',
              paddingLeft: isLeft
                ? sideOffset + effectiveWidth * 0.11
                : 14,
              paddingRight: isLeft
                ? 14
                : sideOffset + effectiveWidth * 0.11,
            },
          ]}
        >
          <Pressable
            onPress={() => {
              Haptics.impactAsync(
                isLocked
                  ? Haptics.ImpactFeedbackStyle.Light
                  : Haptics.ImpactFeedbackStyle.Medium
              ).catch(() => {});
              onSelect(level);
            }}
            style={[
              styles.nodeTouchable,
              { flexDirection: isLeft ? 'row-reverse' : 'row' },
            ]}
          >
            <LinearGradient
              colors={cardColors}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.labelPill,
                isLeft ? styles.labelPillRight : styles.labelPillLeft,
                isActive && styles.labelPillActive,
              ]}
            >
              <Text
                style={[
                  styles.levelNumberText,
                  isLocked && styles.lockedSubText,
                ]}
              >
                {levelPrefix} {level.id} • {level.rating} ELO
              </Text>
              <Text
                style={[
                  styles.levelTitleText,
                  isLocked && styles.lockedTitleText,
                ]}
                numberOfLines={1}
              >
                {localizeLevelTitle(level.title, lang)}
              </Text>
              <Text
                style={[
                  styles.levelDescText,
                  { textAlign: isLeft ? 'left' : 'right' },
                  isLocked && styles.lockedSubText,
                ]}
                numberOfLines={2}
              >
                {localizeLevelDescription(level.description, lang)}
              </Text>
            </LinearGradient>

            <View style={styles.thumbWrapper}>
              {isActive && <View style={styles.activeGlow} />}

              {(level.difficulty === 'hard' || isActive) &&
                !level.isBoss &&
                !isLocked && (
                  <View style={styles.hardRibbon}>
                    <OutlinedText
                      text={level.difficulty === 'hard' ? 'ZOR' : 'AKTİF'}
                      fontSize={10}
                      strokeWidth={2.5}
                      strokeColor="#6E0712"
                      shadowOffsetY={1}
                      width={44}
                      height={16}
                    />
                  </View>
                )}

              <MiniBoardThumbnail
                isBoss={level.isBoss}
                isLocked={isLocked}
                isActive={isActive}
              />

              {level.isBoss && (
                <View style={styles.bossSkullBadge}>
                  <Skull size={14} color="#FFFFFF" strokeWidth={2.4} />
                </View>
              )}

              {isLocked && (
                <View style={styles.lockBadge}>
                  <Lock size={14} color="#FFFFFF" strokeWidth={2.6} />
                </View>
              )}

              {(isCompleted || stars > 0) && (
                <View style={styles.starsContainer}>
                  <StarRow count={stars > 0 ? stars : 3} />
                </View>
              )}
            </View>
          </Pressable>
        </View>
      </View>
    );
  }
);

export const SagaMap: React.FC<SagaMapProps> = ({
  levels,
  unlockedLevel,
  levelStars,
  onSelectLevel,
  onVisibleLevelChange,
}) => {
  const { t, lang, format } = useTranslation();
  const { width: screenWidth } = useWindowDimensions();
  const flatListRef = useRef<FlatList<PuzzleLevel>>(null);
  const [currentVisibleId, setCurrentVisibleId] = useState(unlockedLevel);

  const initialIndex = useMemo(
    () => Math.max(0, Math.min(levels.length - 1, unlockedLevel - 1)),
    [levels.length, unlockedLevel]
  );

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 35,
  }).current;

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: Array<{ item?: unknown }> }) => {
      if (viewableItems.length === 0) return;
      const midItem = viewableItems[Math.floor(viewableItems.length / 2)];
      const item = midItem?.item as PuzzleLevel | undefined;
      if (item?.id) {
        setCurrentVisibleId(item.id);
        onVisibleLevelChange?.(item.id);
      }
    }
  ).current;

  const showJumpBack = Math.abs(currentVisibleId - unlockedLevel) > 4;
  const isAboveActive = currentVisibleId > unlockedLevel;

  const handleJumpToActive = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    flatListRef.current?.scrollToIndex({
      index: Math.max(0, Math.min(levels.length - 1, unlockedLevel - 1)),
      animated: true,
      viewPosition: 0.35,
    });
  };

  const getItemLayout = useCallback(
    (_: ArrayLike<PuzzleLevel> | null | undefined, index: number) => ({
      length: ROW_HEIGHT,
      offset: ROW_HEIGHT * index,
      index,
    }),
    []
  );

  const renderItem = useCallback(
    ({ item, index }: ListRenderItemInfo<PuzzleLevel>) => (
      <SagaNodeRow
        level={item}
        index={index}
        totalCount={levels.length}
        isLocked={item.id > unlockedLevel}
        isActive={item.id === unlockedLevel}
        screenWidth={screenWidth}
        lang={lang}
        levelPrefix={t.levelPrefix}
        worldGateTemplate={t.worldGateLabel}
        stars={levelStars[item.id] ?? 0}
        onSelect={onSelectLevel}
      />
    ),
    [
      levels.length,
      unlockedLevel,
      levelStars,
      onSelectLevel,
      screenWidth,
      lang,
      t.levelPrefix,
      t.worldGateLabel,
    ]
  );

  return (
    <View style={styles.mapWrapper}>
      <FlatList
        ref={flatListRef}
        data={levels}
        inverted
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        initialScrollIndex={initialIndex}
        initialNumToRender={10}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        showsVerticalScrollIndicator={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        ListHeaderComponent={<View style={styles.bottomSpacer} />}
        ListFooterComponent={<View style={styles.topSpacer} />}
      />

      {showJumpBack && (
        <Pressable onPress={handleJumpToActive} style={styles.jumpBackButton}>
          <LinearGradient
            colors={['#FFB830', '#FF7A18']}
            style={styles.jumpBackGradient}
          >
            {isAboveActive ? (
              <ArrowDown size={16} color="#FFFFFF" strokeWidth={3} />
            ) : (
              <ArrowUp size={16} color="#FFFFFF" strokeWidth={3} />
            )}
            <Text style={styles.jumpBackText}>
              {format(t.jumpToLevel, { level: unlockedLevel })}
            </Text>
          </LinearGradient>
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  mapWrapper: {
    flex: 1,
    position: 'relative',
  },
  jumpBackButton: {
    position: 'absolute',
    bottom: 108,
    alignSelf: 'center',
    zIndex: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 7,
  },
  jumpBackGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#FFF3B0',
  },
  jumpBackText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  rowContainer: {
    height: ROW_HEIGHT,
    justifyContent: 'center',
    position: 'relative',
  },
  bottomSpacer: {
    height: 168,
  },
  topSpacer: {
    height: 110,
  },
  worldGateWrap: {
    position: 'absolute',
    bottom: 4,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 6,
  },
  worldGateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFD52E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 5,
  },
  worldGateText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  nodeAlign: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nodeTouchable: {
    alignItems: 'center',
  },
  thumbWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  activeGlow: {
    position: 'absolute',
    width: 82,
    height: 82,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 200, 60, 0.45)',
    shadowColor: '#FFD52E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.95,
    shadowRadius: 14,
    elevation: 8,
  },
  boardThumb: {
    width: 68,
    height: 68,
    borderRadius: 16,
    backgroundColor: '#D98C45',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 4,
    elevation: 6,
  },
  boardThumbActive: {
    borderColor: '#FFD52E',
    borderWidth: 3.5,
  },
  boardThumbBossLocked: {
    backgroundColor: '#2E3448',
    borderColor: '#78909C',
  },
  boardSvg: {
    borderRadius: 10,
  },
  boardPieceOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelPill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
    minWidth: 152,
    maxWidth: 190,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  labelPillRight: {
    marginLeft: -12,
    paddingLeft: 20,
  },
  labelPillLeft: {
    marginRight: -12,
    paddingRight: 20,
    alignItems: 'flex-end',
  },
  labelPillActive: {
    borderColor: '#FFE066',
  },
  levelNumberText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.4,
  },
  levelTitleText: {
    fontSize: 14.5,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 1,
  },
  levelDescText: {
    fontSize: 10.5,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.86)',
    marginTop: 2,
    lineHeight: 13.5,
  },
  lockedSubText: {
    color: 'rgba(220,230,240,0.65)',
  },
  lockedTitleText: {
    color: 'rgba(235,242,248,0.8)',
  },
  hardRibbon: {
    position: 'absolute',
    top: -10,
    zIndex: 4,
    backgroundColor: '#E51A2E',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#FFD52E',
    paddingHorizontal: 6,
  },
  bossSkullBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#1E2433',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  lockBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#37474F',
    borderWidth: 2,
    borderColor: '#CFD8DC',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  starsContainer: {
    position: 'absolute',
    bottom: -10,
    zIndex: 4,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
  },
  middleStar: {
    transform: [{ translateY: 2 }, { scale: 1.12 }],
  },
});
