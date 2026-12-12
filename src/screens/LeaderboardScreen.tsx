import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path, Polygon } from 'react-native-svg';
import { CheckCircle2, Crown, Sparkles, Trophy } from 'lucide-react-native';
import { BackgroundPattern, BottomNavBar, NavTabId } from '../components/home';
import { OutlinedText, PlayerAvatar, TopResourceBar } from '../components/ui';
import { useTranslation } from '../i18n/useTranslation';
import { AvatarId } from '../data/cosmetics';
import {
  loadLeaderboardFromGameCenter,
  submitScoreToGameCenter,
} from '../services/gameCenterService';
import {
  computeTotalStars,
  getLeagueForStars,
  useGameStore,
} from '../store/useGameStore';

export interface LeaderboardScreenProps {
  onSelectTab: (tab: NavTabId) => void;
}

interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: AvatarId;
  stars: number;
  level: number;
  isPlayer: boolean;
}

interface RivalTemplate {
  id: string;
  name: string;
  level: number;
  offsetRatio: number; // 0..1 position within league band
}

const RIVAL_TEMPLATES: RivalTemplate[] = [
  { id: 'r1', name: 'Emre_TR', level: 8, offsetRatio: 0.96 },
  { id: 'r2', name: 'ZeynepK', level: 7, offsetRatio: 0.9 },
  { id: 'r3', name: 'MertSatranc', level: 7, offsetRatio: 0.84 },
  { id: 'r4', name: 'Can_Chess', level: 6, offsetRatio: 0.77 },
  { id: 'r5', name: 'Deniz_01', level: 5, offsetRatio: 0.68 },
  { id: 'r6', name: 'Selin_Satranc', level: 5, offsetRatio: 0.61 },
  { id: 'r7', name: 'Kaan_GM', level: 5, offsetRatio: 0.54 },
  { id: 'r8', name: 'Ece_Vezir', level: 4, offsetRatio: 0.47 },
  { id: 'r9', name: 'BurakMat', level: 4, offsetRatio: 0.4 },
  { id: 'r10', name: 'Ayse_Kale', level: 4, offsetRatio: 0.33 },
  { id: 'r11', name: 'Tarik_At', level: 3, offsetRatio: 0.26 },
  { id: 'r12', name: 'Melis_TR', level: 3, offsetRatio: 0.19 },
  { id: 'r13', name: 'Ozan_06', level: 2, offsetRatio: 0.12 },
  { id: 'r14', name: 'Derya_34', level: 2, offsetRatio: 0.05 },
];

const SAFE_RIVAL_AVATARS: AvatarId[] = [
  'knight',
  'queen',
  'rook',
  'king',
  'knight_gold',
  'queen_golden',
  'rook_crystal',
  'king_emperor',
];

function getLeagueRange(totalStars: number): { min: number; max: number } {
  if (totalStars >= 350) {
    const top = Math.max(480, totalStars + 35);
    return { min: 350, max: top };
  }
  if (totalStars >= 150) return { min: 150, max: 349 };
  if (totalStars >= 50) return { min: 50, max: 149 };
  return { min: 2, max: 49 };
}

function formatWeeklyCountdown(now: number): string {
  const date = new Date(now);
  const day = date.getDay(); // 0=Sun, 1=Mon...
  const daysUntilMonday = day === 0 ? 1 : 8 - day;
  const nextMonday = new Date(date);
  nextMonday.setDate(date.getDate() + daysUntilMonday);
  nextMonday.setHours(0, 0, 0, 0);

  const diffMs = Math.max(0, nextMonday.getTime() - now);
  const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return `${days}g ${hours}s`;
}

const StarIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Polygon
      points="12,2 14.9,8.3 21.8,9.1 16.7,13.9 18.1,20.7 12,17.3 5.9,20.7 7.3,13.9 2.2,9.1 9.1,8.3"
      fill="#FFD52E"
      stroke="#9E5B00"
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
  </Svg>
);

const LeagueRibbon: React.FC<{ title: string }> = ({ title }) => (
  <View style={styles.ribbonWrap}>
    <Svg width={310} height={58} viewBox="0 0 310 58" style={styles.ribbonSvg}>
      {/* Left ribbon tail */}
      <Path
        d="M8 14 L42 14 L42 46 L8 46 L20 30 Z"
        fill="#0D47A1"
        stroke="#FFD54F"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* Right ribbon tail */}
      <Path
        d="M302 14 L268 14 L268 46 L302 46 L290 30 Z"
        fill="#0D47A1"
        stroke="#FFD54F"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* Main curved banner */}
      <Path
        d="M34 8 Q155 0 276 8 L276 48 Q155 40 34 48 Z"
        fill="#1976D2"
        stroke="#FFD54F"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </Svg>
    <View style={styles.ribbonContent}>
      <StarIcon size={16} />
      <OutlinedText
        text={title}
        fontSize={20}
        strokeWidth={4}
        strokeColor="#082454"
        width={180}
        height={30}
      />
      <StarIcon size={16} />
    </View>
  </View>
);

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({
  onSelectTab,
}) => {
  const levelStars = useGameStore((s) => s.levelStars);
  const { t, format } = useTranslation();
  const playerName = useGameStore((s) => s.playerName);
  const selectedAvatar = useGameStore((s) => s.selectedAvatar);
  const playerLevel = useGameStore((s) => s.playerLevel);
  const gameCenterConnected = useGameStore((s) => s.gameCenterConnected);
  const connectGameCenter = useGameStore((s) => s.connectGameCenter);

  const [now, setNow] = useState(() => Date.now());
  const [gcEntries, setGcEntries] = useState<LeaderboardEntry[] | null>(null);
  const [isSyncingGc, setIsSyncingGc] = useState(false);
  const [isLiveGc, setIsLiveGc] = useState(false);

  const totalStars = useMemo(() => computeTotalStars(levelStars), [levelStars]);
  const leagueName = useMemo(() => getLeagueForStars(totalStars), [totalStars]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(timer);
  }, []);

  const syncLeaderboard = useCallback(async () => {
    setIsSyncingGc(true);
    try {
      const submitRes = await submitScoreToGameCenter(totalStars).catch(
        () => null
      );
      if (submitRes && !submitRes.success && submitRes.error) {
        await connectGameCenter().catch(() => null);
        await submitScoreToGameCenter(totalStars).catch(() => null);
      }

      let res = await loadLeaderboardFromGameCenter().catch(() => null);
      if (res && !res.isMock && res.error) {
        await connectGameCenter().catch(() => null);
        res = await loadLeaderboardFromGameCenter().catch(() => null);
      }

      if (!res || res.isMock || res.entries.length === 0) {
        setIsLiveGc(false);
        return;
      }

      const mapped: LeaderboardEntry[] = res.entries.map((entry, index) => ({
        id: entry.playerId || `gc_${index}`,
        name: entry.isLocalPlayer ? playerName : entry.displayName,
        avatar: entry.isLocalPlayer
          ? selectedAvatar
          : SAFE_RIVAL_AVATARS[index % SAFE_RIVAL_AVATARS.length],
        stars: entry.score,
        level: entry.isLocalPlayer
          ? playerLevel
          : Math.max(1, Math.floor(entry.score / 30) + 1),
        isPlayer: entry.isLocalPlayer,
      }));
      setGcEntries(mapped);
      setIsLiveGc(true);
    } finally {
      setIsSyncingGc(false);
    }
  }, [totalStars, playerName, selectedAvatar, playerLevel, connectGameCenter]);

  useEffect(() => {
    if (!gameCenterConnected) {
      setGcEntries(null);
      setIsLiveGc(false);
      return;
    }
    syncLeaderboard();
  }, [gameCenterConnected, syncLeaderboard]);

  const handlePressGcBadge = async () => {
    if (isSyncingGc) return;
    if (!gameCenterConnected) {
      setIsSyncingGc(true);
      try {
        await connectGameCenter();
      } finally {
        setIsSyncingGc(false);
      }
      return;
    }
    await syncLeaderboard();
  };

  const rankedEntries = useMemo(() => {
    if (gcEntries && gcEntries.length > 0) {
      return [...gcEntries].sort((a, b) => {
        if (b.stars !== a.stars) return b.stars - a.stars;
        return a.isPlayer ? -1 : 1;
      });
    }

    const { min, max } = getLeagueRange(totalStars);
    const span = Math.max(10, max - min);

    const rivals: LeaderboardEntry[] = RIVAL_TEMPLATES.map((tpl, index) => ({
      id: tpl.id,
      name: tpl.name,
      avatar: SAFE_RIVAL_AVATARS[index % SAFE_RIVAL_AVATARS.length],
      stars: Math.round(min + span * tpl.offsetRatio),
      level: tpl.level,
      isPlayer: false,
    }));

    const playerEntry: LeaderboardEntry = {
      id: 'player',
      name: playerName,
      avatar: selectedAvatar,
      stars: totalStars,
      level: playerLevel,
      isPlayer: true,
    };

    const all = [...rivals, playerEntry].sort((a, b) => {
      if (b.stars !== a.stars) return b.stars - a.stars;
      return a.isPlayer ? -1 : 1;
    });

    return all;
  }, [gcEntries, playerName, selectedAvatar, totalStars, playerLevel]);

  const playerRank = useMemo(
    () => rankedEntries.findIndex((e) => e.isPlayer) + 1,
    [rankedEntries]
  );

  const topThree = rankedEntries.slice(0, 3);
  const restList = rankedEntries.slice(3);

  const first = topThree[0];
  const second = topThree[1];
  const third = topThree[2];

  const renderPodiumSlot = (
    entry: LeaderboardEntry | undefined,
    rank: 1 | 2 | 3
  ) => {
    if (!entry) return null;

    const isFirst = rank === 1;
    const isSecond = rank === 2;
    const pedestalHeight = isFirst ? 82 : isSecond ? 62 : 50;
    const avatarSize = isFirst ? 58 : 48;
    const frameColors: [string, string] = isFirst
      ? ['#FFE259', '#FFA751']
      : isSecond
      ? ['#E0EAFC', '#9FB3CC']
      : ['#E6A57E', '#A86234'];
    const pedestalColors: [string, string] = isFirst
      ? ['#FFD54F', '#D98E04']
      : isSecond
      ? ['#CFD8DC', '#78909C']
      : ['#D7986E', '#8D4E2A'];

    return (
      <View
        style={[
          styles.podiumSlot,
          isFirst ? styles.podiumSlotFirst : styles.podiumSlotSide,
        ]}
      >
        {entry.isPlayer && (
          <View style={styles.podiumPromoBadge}>
            <Text style={styles.promoArrow}>▲</Text>
            <Text style={styles.podiumPromoText}>{t.promoBadge}</Text>
          </View>
        )}

        <View style={styles.podiumAvatarWrap}>
          {isFirst && (
            <View style={styles.podiumSparkleLeft}>
              <Sparkles size={14} color="#FFE066" />
            </View>
          )}
          <LinearGradient colors={frameColors} style={styles.podiumAvatarFrame}>
            <PlayerAvatar
              avatar={entry.avatar}
              size={avatarSize}
              showCrown={isFirst || isSecond}
              borderColorOverride={isFirst ? '#FFF59D' : '#FFFFFF'}
            />
          </LinearGradient>
        </View>

        <LinearGradient colors={frameColors} style={styles.podiumNameBanner}>
          <Text style={styles.podiumNameText} numberOfLines={1}>
            {entry.isPlayer ? `${entry.name}` : entry.name}
          </Text>
        </LinearGradient>

        <View style={styles.podiumStarsPill}>
          <Text style={styles.podiumStarsText}>{entry.stars}</Text>
          <StarIcon size={13} />
        </View>

        <LinearGradient
          colors={pedestalColors}
          style={[styles.pedestalBox, { height: pedestalHeight }]}
        >
          <View style={styles.pedestalTopLip} />
          <View style={styles.pedestalRankCircle}>
            <Text style={styles.pedestalRankText}>{rank}</Text>
          </View>
        </LinearGradient>
      </View>
    );
  };

  return (
    <BackgroundPattern>
      <SafeAreaView style={styles.safeTop}>
        <TopResourceBar />
      </SafeAreaView>

      <View style={styles.body}>
        {/* League Ribbon + Weekly Countdown + Game Center Status */}
        <View style={styles.headerSection}>
          <LeagueRibbon title={leagueName.toUpperCase()} />

          <View style={styles.subBadgesRow}>
            <LinearGradient
              colors={['#8E44AD', '#5B2C6F']}
              style={styles.countdownPill}
            >
              <Trophy size={14} color="#FFD52E" strokeWidth={2.4} />
              <Text style={styles.countdownText}>
                Kalan: {formatWeeklyCountdown(now)}
              </Text>
            </LinearGradient>

            <Pressable
              onPress={handlePressGcBadge}
              disabled={isSyncingGc}
              style={[
                styles.gcBadge,
                !gameCenterConnected && styles.gcBadgeDisconnected,
              ]}
            >
              {isSyncingGc ? (
                <ActivityIndicator size="small" color="#A5F3BC" />
              ) : (
                <CheckCircle2
                  size={13}
                  color={gameCenterConnected ? '#A5F3BC' : '#90CAF9'}
                  strokeWidth={2.6}
                />
              )}
              <Text style={styles.gcBadgeText}>
                {isSyncingGc
                  ? '...'
                  : !gameCenterConnected
                  ? t.gcConnectShort
                  : isLiveGc
                  ? t.gcLiveShort
                  : t.gcLiveShort}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Top 3 Podium */}
        <View style={styles.podiumRow}>
          {renderPodiumSlot(second, 2)}
          {renderPodiumSlot(first, 1)}
          {renderPodiumSlot(third, 3)}
        </View>

        {/* 15-Player League Table */}
        <View style={styles.tableFrame}>
          <View style={styles.tableHeaderBar}>
            <Text style={styles.tableHeaderText}>
              {format(t.leagueTableRank, { rank: playerRank })}
            </Text>
            <View style={styles.promoLegend}>
              <Text style={styles.promoArrow}>▲</Text>
              <Text style={styles.promoLegendText}>{t.top3Promo}</Text>
            </View>
          </View>

          <ScrollView
            style={styles.listScroll}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {restList.map((entry, idx) => {
              const rank = idx + 4;
              const isPromotionZone = rank <= 3;

              if (entry.isPlayer) {
                return (
                  <LinearGradient
                    key={entry.id}
                    colors={['#FFE054', '#C5E14B', '#7BC93B']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={[styles.rowCard, styles.playerRowCard]}
                  >
                    <View style={styles.rowLeft}>
                      {isPromotionZone && (
                        <Text style={styles.promoArrow}>▲</Text>
                      )}
                      <View style={[styles.rankCircle, styles.playerRankCircle]}>
                        <Text style={styles.playerRankText}>{rank}</Text>
                      </View>
                      <PlayerAvatar avatar={entry.avatar} size={38} />
                      <View style={styles.nameCol}>
                        <Text style={styles.playerRowName} numberOfLines={1}>
                          {entry.name} - Lv. {entry.level}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.rowRight}>
                      <Text style={styles.playerRowStars}>{entry.stars}</Text>
                      <StarIcon size={18} />
                    </View>
                  </LinearGradient>
                );
              }

              return (
                <LinearGradient
                  key={entry.id}
                  colors={['#256EC2', '#174C91']}
                  style={styles.rowCard}
                >
                  <View style={styles.rowLeft}>
                    <View
                      style={[
                        styles.rankCircle,
                        rank === 4 && styles.rankFourCircle,
                      ]}
                    >
                      <Text style={styles.rankText}>{rank}</Text>
                    </View>
                    <PlayerAvatar avatar={entry.avatar} size={38} />
                    <View style={styles.nameCol}>
                      <Text style={styles.rowName} numberOfLines={1}>
                        {entry.name}
                      </Text>
                      <Text style={styles.rowSub}>Seviye {entry.level}</Text>
                    </View>
                  </View>
                  <View style={styles.rowRight}>
                    <Text style={styles.rowStars}>{entry.stars}</Text>
                    <StarIcon size={18} />
                  </View>
                </LinearGradient>
              );
            })}
          </ScrollView>
        </View>
      </View>

      <BottomNavBar activeTab="leaderboard" onSelectTab={onSelectTab} />
    </BackgroundPattern>
  );
};

const styles = StyleSheet.create({
  safeTop: {
    zIndex: 10,
  },
  body: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 2,
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: 4,
  },
  ribbonWrap: {
    width: 310,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ribbonSvg: {
    position: 'absolute',
    top: 0,
  },
  ribbonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: -4,
  },
  subBadgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: -2,
  },
  countdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#D2B4DE',
  },
  countdownText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  gcBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(13, 75, 42, 0.88)',
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: '#69F0AE',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  gcBadgeDisconnected: {
    backgroundColor: 'rgba(17, 54, 112, 0.9)',
    borderColor: '#64B5F6',
  },
  gcBadgeText: {
    color: '#E8FFF1',
    fontSize: 11,
    fontWeight: '800',
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  podiumSlot: {
    alignItems: 'center',
  },
  podiumSlotFirst: {
    width: 116,
    zIndex: 3,
  },
  podiumSlotSide: {
    width: 100,
    zIndex: 2,
  },
  podiumPromoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#1B5E20',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#69F0AE',
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginBottom: 2,
  },
  podiumPromoText: {
    color: '#A5F3BC',
    fontSize: 9,
    fontWeight: '900',
  },
  podiumAvatarWrap: {
    position: 'relative',
    alignItems: 'center',
  },
  podiumSparkleLeft: {
    position: 'absolute',
    left: -14,
    top: 4,
    zIndex: 4,
  },
  podiumAvatarFrame: {
    padding: 3,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFF8DC',
  },
  podiumNameBanner: {
    marginTop: -6,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1.2,
    borderColor: '#5D3A00',
    minWidth: 84,
    alignItems: 'center',
  },
  podiumNameText: {
    color: '#1C1304',
    fontSize: 11,
    fontWeight: '900',
  },
  podiumStarsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(10, 28, 66, 0.86)',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 3,
    marginBottom: 4,
  },
  podiumStarsText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  pedestalBox: {
    width: '100%',
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pedestalTopLip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  pedestalRankCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.28)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pedestalRankText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  tableFrame: {
    flex: 1,
    backgroundColor: '#0E4899',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 2.5,
    borderBottomWidth: 0,
    borderColor: '#56B1FF',
    paddingHorizontal: 10,
    paddingTop: 8,
    marginTop: -2,
  },
  tableHeaderBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingBottom: 6,
  },
  tableHeaderText: {
    color: '#BCE0FF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  promoLegend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(7, 30, 74, 0.7)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  promoLegendText: {
    color: '#A5F3BC',
    fontSize: 10,
    fontWeight: '800',
  },
  promoArrow: {
    color: '#2EE64B',
    fontSize: 12,
    fontWeight: '900',
  },
  listScroll: {
    flex: 1,
  },
  listContent: {
    gap: 7,
    paddingBottom: 14,
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#4BA3FF',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  playerRowCard: {
    borderWidth: 2.2,
    borderColor: '#FFF59D',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  rankCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#546E7A',
    borderWidth: 1.5,
    borderColor: '#CFD8DC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankFourCircle: {
    backgroundColor: '#A85D2C',
    borderColor: '#F5B88E',
  },
  playerRankCircle: {
    backgroundColor: '#3E2723',
    borderColor: '#FFE082',
  },
  rankText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  playerRankText: {
    color: '#FFE082',
    fontSize: 13,
    fontWeight: '900',
  },
  nameCol: {
    flex: 1,
  },
  rowName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  rowSub: {
    color: '#A8D4FF',
    fontSize: 11,
    fontWeight: '700',
  },
  playerRowName: {
    color: '#1E2808',
    fontSize: 15,
    fontWeight: '900',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: 8,
  },
  rowStars: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  playerRowStars: {
    color: '#1E2808',
    fontSize: 16,
    fontWeight: '900',
  },
});
