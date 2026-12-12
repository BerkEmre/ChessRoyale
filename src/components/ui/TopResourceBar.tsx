import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Polygon, Circle } from 'react-native-svg';
import { Menu, Plus } from 'lucide-react-native';
import { COLORS } from '../../theme/colors';
import { useTranslation } from '../../i18n/useTranslation';
import {
  HEART_REGEN_INTERVAL_MS,
  MAX_HEARTS,
  useGameStore,
} from '../../store/useGameStore';
import { ProfileModal } from '../../screens/ProfileModal';
import { SettingsModal } from '../modals/SettingsModal';
import { GameButton } from './GameButton';
import { OutlinedText } from './OutlinedText';
import { PlayerAvatar } from './PlayerAvatar';

export interface TopResourceBarProps {
  onPressMenu?: () => void;
  onPressGold?: () => void;
  onPressHearts?: () => void;
  onPressAvatar?: () => void;
}

function formatRegenCountdown(lastHeartLostAt: number | null, now: number): string {
  if (!lastHeartLostAt) return 'Dolu';
  const elapsed = Math.max(0, now - lastHeartLostAt);
  const remainingMs = Math.max(0, HEART_REGEN_INTERVAL_MS - (elapsed % HEART_REGEN_INTERVAL_MS));
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export const TopResourceBar: React.FC<TopResourceBarProps> = ({
  onPressMenu,
  onPressGold,
  onPressHearts,
  onPressAvatar,
}) => {
  const { t } = useTranslation();
  const gold = useGameStore((s) => s.gold);
  const hearts = useGameStore((s) => s.hearts);
  const lastHeartLostAt = useGameStore((s) => s.lastHeartLostAt);
  const playerLevel = useGameStore((s) => s.playerLevel);
  const playerName = useGameStore((s) => s.playerName);
  const selectedAvatar = useGameStore((s) => s.selectedAvatar);
  const syncHearts = useGameStore((s) => s.syncHearts);

  const [now, setNow] = useState(() => Date.now());
  const [profileOpen, setProfileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleOpenProfile = () => {
    setProfileOpen(true);
    onPressAvatar?.();
  };

  const handleOpenSettings = () => {
    setSettingsOpen(true);
    onPressMenu?.();
  };

  useEffect(() => {
    syncHearts();
    if (hearts >= MAX_HEARTS) return;

    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      syncHearts(current);
    }, 1000);

    return () => clearInterval(timer);
  }, [hearts, lastHeartLostAt, syncHearts]);

  const heartLabel =
    hearts >= MAX_HEARTS ? t.full : formatRegenCountdown(lastHeartLostAt, now);

  return (
    <View style={styles.container}>
      {/* Left: Selected Avatar + Crown + Level Badge + Player Name */}
      <Pressable onPress={handleOpenProfile} style={styles.avatarWrapper}>
        <PlayerAvatar avatar={selectedAvatar} size={48} showCrown />

        {/* Lv. X Badge */}
        <View style={styles.levelBadge}>
          <OutlinedText
            text={`Lv. ${playerLevel}`}
            fontSize={10}
            strokeWidth={2.4}
            strokeColor={COLORS.goldBadgeBorder}
            shadowOffsetY={1}
            width={38}
            height={17}
          />
        </View>

        <Text style={styles.playerNameLabel} numberOfLines={1}>
          {playerName}
        </Text>
      </Pressable>

      {/* Center: Gold & Hearts Capsules */}
      <View style={styles.capsulesRow}>
        {/* Gold Capsule */}
        <Pressable onPress={onPressGold} style={styles.capsule}>
          <View style={styles.coinIconWrap}>
            <Svg width={28} height={28} viewBox="0 0 28 28">
              <Circle
                cx={14}
                cy={14}
                r={12}
                fill={COLORS.goldMain}
                stroke={COLORS.goldDark}
                strokeWidth={2.2}
              />
              <Polygon
                points="14,6 16.3,10.8 21.5,11.5 17.7,15.2 18.6,20.4 14,17.9 9.4,20.4 10.3,15.2 6.5,11.5 11.7,10.8"
                fill="#FFF3B0"
              />
            </Svg>
            <View style={styles.plusBadge}>
              <Plus size={10} color="#FFFFFF" strokeWidth={3.5} />
            </View>
          </View>
          <OutlinedText
            text={gold.toLocaleString('en-US')}
            fontSize={14}
            strokeWidth={3.2}
            shadowOffsetY={1.5}
            align="left"
            width={54}
            height={22}
          />
        </Pressable>

        {/* Hearts Capsule */}
        <Pressable onPress={onPressHearts} style={styles.capsule}>
          <View style={styles.heartIconWrap}>
            <Svg width={34} height={31} viewBox="0 0 28 26">
              <Path
                d="M14 24 C14 24, 2 16.2, 2 8.5 C2 4.5, 5.2 1.5, 9 1.5 C11.4 1.5, 13.2 2.8, 14 4.5 C14.8 2.8, 16.6 1.5, 19 1.5 C22.8 1.5, 26 4.5, 26 8.5 C26 16.2, 14 24, 14 24 Z"
                fill={COLORS.heartRed}
                stroke={COLORS.heartDark}
                strokeWidth={2}
                strokeLinejoin="round"
              />
            </Svg>
            <View style={styles.heartNumberOverlay}>
              <OutlinedText
                text={String(hearts)}
                fontSize={13}
                strokeWidth={2.8}
                strokeColor={COLORS.heartDark}
                shadowOffsetY={1}
                width={20}
                height={18}
              />
            </View>
          </View>
          <OutlinedText
            text={heartLabel}
            fontSize={13}
            strokeWidth={3}
            shadowOffsetY={1.5}
            align="left"
            width={hearts >= MAX_HEARTS ? 42 : 56}
            height={20}
          />
        </Pressable>
      </View>

      {/* Right: Blue Menu Button */}
      <GameButton
        variant="blue"
        size="sm"
        borderRadius={14}
        onPress={handleOpenSettings}
        contentStyle={styles.menuButtonContent}
      >
        <Menu size={22} color="#FFFFFF" strokeWidth={3} />
      </GameButton>

      <ProfileModal
        visible={profileOpen}
        onClose={() => setProfileOpen(false)}
      />

      <SettingsModal
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 6,
    gap: 8,
  },
  avatarWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    paddingBottom: 2,
    maxWidth: 66,
  },
  levelBadge: {
    marginTop: -9,
    height: 20,
    backgroundColor: COLORS.goldBadgeBg,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.goldBadgeBorder,
    paddingHorizontal: 5,
    paddingTop: 1,
    paddingBottom: 3,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 3,
  },
  playerNameLabel: {
    marginTop: 2,
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '800',
    textShadowColor: '#051533',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    maxWidth: 66,
  },
  capsulesRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  capsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.capsuleBg,
    borderWidth: 1.5,
    borderColor: COLORS.capsuleBorder,
    borderRadius: 18,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: 8,
    gap: 3,
  },
  coinIconWrap: {
    position: 'relative',
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plusBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#36D11F',
    borderWidth: 1.5,
    borderColor: '#0C4704',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartIconWrap: {
    position: 'relative',
    width: 34,
    height: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartNumberOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 6,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuButtonContent: {
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
});
