import React, { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';
import { Check, Clock, Gift } from 'lucide-react-native';
import { ChessPiece } from '../components/game/ChessPiece';
import { BackgroundPattern, BottomNavBar, NavTabId } from '../components/home';
import { GameButton, OutlinedText, TopResourceBar } from '../components/ui';
import { localizeQuestTitle } from '../i18n/dataLocalization';
import { useTranslation } from '../i18n/useTranslation';
import {
  DailyQuest,
  DailyQuestId,
  MAX_DAILY_POINTS,
  MILESTONE_REWARDS,
  MILESTONE_THRESHOLDS,
  useGameStore,
} from '../store/useGameStore';

export interface QuestsScreenProps {
  onSelectTab: (tab: NavTabId) => void;
  onPlayNextLevel: () => void;
}

export function formatMidnightCountdown(now = Date.now()): string {
  const date = new Date(now);
  const midnight = new Date(date);
  midnight.setHours(24, 0, 0, 0);
  const diffMs = Math.max(0, midnight.getTime() - now);
  const totalMinutes = Math.floor(diffMs / (1000 * 60));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours}s ${minutes}d`;
}

const CoinMiniIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Circle
      cx={12}
      cy={12}
      r={10}
      fill="#FFD52E"
      stroke="#B86B00"
      strokeWidth={2}
    />
    <Polygon
      points="12,5.5 14,9.6 18.5,10.2 15.2,13.4 16,17.8 12,15.7 8,17.8 8.8,13.4 5.5,10.2 10,9.6"
      fill="#FFF5B8"
    />
  </Svg>
);

const HeartMiniIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 22">
    <Path
      d="M12 20 C12 20, 2 13.5, 2 7.2 C2 3.8, 4.7 1.2, 8 1.2 C10 1.2, 11.4 2.3, 12 3.8 C12.6 2.3, 14 1.2, 16 1.2 C19.3 1.2, 22 3.8, 22 7.2 C22 13.5, 12 20, 12 20 Z"
      fill="#FF334B"
      stroke="#8F0B1E"
      strokeWidth={1.8}
    />
  </Svg>
);

const StarMiniIcon: React.FC<{ size?: number }> = ({ size = 16 }) => (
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

const QuestsRibbon: React.FC<{ title: string }> = ({ title }) => (
  <View style={styles.ribbonWrap}>
    <Svg width={316} height={58} viewBox="0 0 316 58" style={styles.ribbonSvg}>
      <Path
        d="M8 14 L42 14 L42 46 L8 46 L20 30 Z"
        fill="#0D47A1"
        stroke="#FFD54F"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M308 14 L274 14 L274 46 L308 46 L296 30 Z"
        fill="#0D47A1"
        stroke="#FFD54F"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <Path
        d="M32 8 Q158 0 284 8 L284 48 Q158 40 32 48 Z"
        fill="#1976D2"
        stroke="#FFD54F"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </Svg>
    <View style={styles.ribbonContent}>
      <StarMiniIcon size={16} />
      <OutlinedText
        text={title}
        fontSize={19}
        strokeWidth={4}
        strokeColor="#082454"
        width={215}
        height={30}
      />
      <StarMiniIcon size={16} />
    </View>
  </View>
);

const QuestArtIcon: React.FC<{ questId: DailyQuestId }> = ({ questId }) => {
  if (questId.startsWith('complete_')) {
    return (
      <Svg width={48} height={48} viewBox="0 0 48 48">
        <Circle
          cx={24}
          cy={14}
          r={8}
          fill="#FFD54F"
          stroke="#8D4E00"
          strokeWidth={2.2}
        />
        <Path
          d="M17 22 L31 22 L34 38 L14 38 Z"
          fill="#FFC107"
          stroke="#8D4E00"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
        <Rect
          x={11}
          y={38}
          width={26}
          height={6}
          rx={3}
          fill="#FFB300"
          stroke="#8D4E00"
          strokeWidth={2.2}
        />
      </Svg>
    );
  }

  if (questId.startsWith('flawless_')) {
    return <ChessPiece type="n" color="w" size={48} pieceSetId="classic" />;
  }

  return (
    <Svg width={48} height={48} viewBox="0 0 48 48">
      <Path
        d="M8 36 L6 16 L16 24 L24 11 L32 24 L42 16 L40 36 Z"
        fill="#FFD54F"
        stroke="#8D4E00"
        strokeWidth={2.2}
        strokeLinejoin="round"
      />
      <Rect
        x={9}
        y={35}
        width={30}
        height={6}
        rx={3}
        fill="#FFA000"
        stroke="#8D4E00"
        strokeWidth={2}
      />
      <Circle cx={19} cy={27} r={1.8} fill="#4E2A00" />
      <Circle cx={29} cy={27} r={1.8} fill="#4E2A00" />
      <Path
        d="M21 30 Q24 33 27 30"
        stroke="#4E2A00"
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
      />
    </Svg>
  );
};

export const QuestsScreen: React.FC<QuestsScreenProps> = ({
  onSelectTab,
  onPlayNextLevel,
}) => {
  const { t, lang, format } = useTranslation();
  const dailyQuests = useGameStore((s) => s.dailyQuests);
  const dailyPoints = useGameStore((s) => s.dailyPoints);
  const claimedMilestones = useGameStore((s) => s.claimedMilestones);
  const syncDailyQuests = useGameStore((s) => s.syncDailyQuests);
  const claimQuestReward = useGameStore((s) => s.claimQuestReward);
  const claimMilestoneReward = useGameStore((s) => s.claimMilestoneReward);

  const [now, setNow] = useState(() => Date.now());
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    syncDailyQuests();
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      syncDailyQuests(current);
    }, 30_000);
    return () => clearInterval(timer);
  }, [syncDailyQuests]);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => {
      setFeedback((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleClaimQuest = (quest: DailyQuest) => {
    const ok = claimQuestReward(quest.id);
    if (ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      const rewardLabel =
        quest.rewardType === 'gold'
          ? `+${quest.rewardAmount} ${t.goldUnit}`
          : `+${quest.rewardAmount} ${t.heartUnit}`;
      showFeedback(
        format(t.questRewardToast, {
          reward: rewardLabel,
          points: quest.points,
        })
      );
    }
  };

  const handlePressMilestone = (threshold: number) => {
    const reward = MILESTONE_REWARDS[threshold];
    const isClaimed = claimedMilestones.includes(threshold);
    if (isClaimed) {
      showFeedback(format(t.chestAlreadyOpened, { threshold }));
      return;
    }
    if (dailyPoints < threshold) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      showFeedback(`${threshold} Pts (${reward?.label ?? ''})`);
      return;
    }
    const ok = claimMilestoneReward(threshold);
    if (ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      showFeedback(
        format(t.chestOpenedToast, { reward: reward?.label ?? '' })
      );
    }
  };

  const progressRatio = Math.max(
    0,
    Math.min(1, dailyPoints / MAX_DAILY_POINTS)
  );

  return (
    <BackgroundPattern>
      <SafeAreaView style={styles.safeTop}>
        <TopResourceBar />
      </SafeAreaView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Ribbon + Midnight Countdown */}
        <View style={styles.headerSection}>
          <QuestsRibbon title={t.dailyQuestsTitle} />
          <View style={styles.countdownPill}>
            <Clock size={14} color="#BCE0FF" strokeWidth={2.5} />
            <Text style={styles.countdownText}>
              {formatMidnightCountdown(now)}
            </Text>
          </View>
        </View>

        {/* Daily Points Progress Bar Card */}
        <LinearGradient
          colors={['#F7E3B5', '#E5C382']}
          style={styles.pointsCard}
        >
          <View style={styles.pointsHeaderRow}>
            <Text style={styles.pointsTitle}>
              {format(t.dailyPoints, {
                points: dailyPoints,
                max: MAX_DAILY_POINTS,
              })}
            </Text>
          </View>

          <View style={styles.pointsBarTrack}>
            <LinearGradient
              colors={['#76F04A', '#26B517']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.pointsBarFill,
                { width: `${Math.max(progressRatio * 100, dailyPoints > 0 ? 8 : 0)}%` },
              ]}
            />
            <Text style={styles.pointsBarOverlayText}>
              {dailyPoints}/{MAX_DAILY_POINTS}
            </Text>
          </View>

          <View style={styles.milestonesRow}>
            {MILESTONE_THRESHOLDS.map((threshold, idx) => {
              const isClaimed = claimedMilestones.includes(threshold);
              const isReady = dailyPoints >= threshold && !isClaimed;
              const boxColor =
                idx === 0 ? '#9C27B0' : idx === 1 ? '#E53935' : '#D9821E';

              return (
                <Pressable
                  key={threshold}
                  onPress={() => handlePressMilestone(threshold)}
                  style={[
                    styles.milestoneItem,
                    isReady && styles.milestoneReady,
                  ]}
                >
                  <View
                    style={[
                      styles.chestBadge,
                      { backgroundColor: boxColor },
                      isClaimed && styles.chestClaimed,
                    ]}
                  >
                    <Gift size={20} color="#FFE066" strokeWidth={2.2} />
                    {isClaimed && (
                      <View style={styles.chestCheck}>
                        <Check size={10} color="#FFFFFF" strokeWidth={3.5} />
                      </View>
                    )}
                  </View>
                  <Text style={styles.milestoneLabel}>{threshold}</Text>
                </Pressable>
              );
            })}
          </View>
        </LinearGradient>

        {feedback && (
          <View style={styles.feedbackBanner}>
            <Text style={styles.feedbackText}>{feedback}</Text>
          </View>
        )}

        {/* 3 Daily Quest Cards */}
        <View style={styles.questsList}>
          {dailyQuests.map((quest) => {
            const isCompleted = quest.progress >= quest.target;
            const isReadyToClaim = isCompleted && !quest.claimed;
            const ratio = Math.max(
              0,
              Math.min(1, quest.progress / Math.max(1, quest.target))
            );

            const cardColors: [string, string] = isReadyToClaim
              ? ['#E6FBE0', '#CBEEC4']
              : quest.claimed
              ? ['#DCEAD8', '#C6DEC0']
              : ['#FFFFFF', '#EAF4FF'];

            return (
              <LinearGradient
                key={quest.id}
                colors={cardColors}
                style={[
                  styles.questCard,
                  isReadyToClaim && styles.questCardReady,
                ]}
              >
                {/* Left Icon */}
                <View style={styles.questIconWrap}>
                  <QuestArtIcon questId={quest.id} />
                  {isCompleted && (
                    <View style={styles.completedCheckBadge}>
                      <Check size={13} color="#FFFFFF" strokeWidth={3.5} />
                    </View>
                  )}
                </View>

                {/* Middle Title + Progress Bar */}
                <View style={styles.questMiddle}>
                  <Text style={styles.questTitle} numberOfLines={1}>
                    {localizeQuestTitle(quest.id, quest.target, quest.title, lang)}
                  </Text>
                  <View style={styles.questBarTrack}>
                    <LinearGradient
                      colors={
                        isCompleted
                          ? ['#6CE83B', '#23B512']
                          : ['#45C2FF', '#1976D2']
                      }
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[
                        styles.questBarFill,
                        {
                          width: `${Math.max(
                            ratio * 100,
                            quest.progress > 0 ? 10 : 0
                          )}%`,
                        },
                      ]}
                    />
                    <Text style={styles.questBarText}>
                      {quest.progress} / {quest.target}
                    </Text>
                  </View>
                </View>

                {/* Right Action / Reward */}
                <View style={styles.questRight}>
                  {isReadyToClaim ? (
                    <GameButton
                      variant="green"
                      size="sm"
                      borderRadius={12}
                      onPress={() => handleClaimQuest(quest)}
                      style={styles.claimBtn}
                    >
                      <View style={styles.claimBtnInner}>
                        <Text style={styles.claimBtnTitle}>{t.claim}</Text>
                        <View style={styles.claimRewardRow}>
                          {quest.rewardType === 'gold' ? (
                            <CoinMiniIcon size={14} />
                          ) : (
                            <HeartMiniIcon size={14} />
                          )}
                          <Text style={styles.claimRewardText}>
                            +{quest.rewardAmount}
                            {quest.rewardType === 'heart' ? ` ${t.heartUnit}` : ''}
                          </Text>
                        </View>
                      </View>
                    </GameButton>
                  ) : quest.claimed ? (
                    <View style={styles.claimedPill}>
                      <Check size={14} color="#1B5E20" strokeWidth={3} />
                      <Text style={styles.claimedText}>{t.claimed}</Text>
                    </View>
                  ) : (
                    <View style={styles.inProgressActions}>
                      <View style={styles.rewardPreviewPill}>
                        {quest.rewardType === 'gold' ? (
                          <CoinMiniIcon size={14} />
                        ) : (
                          <HeartMiniIcon size={14} />
                        )}
                        <Text style={styles.rewardPreviewText}>
                          +{quest.rewardAmount}
                          {quest.rewardType === 'heart' ? ` ${t.heartUnit}` : ''}
                        </Text>
                      </View>
                      <GameButton
                        title="Oyna"
                        variant="blue"
                        size="sm"
                        fontSize={14}
                        borderRadius={10}
                        onPress={onPlayNextLevel}
                        style={styles.playQuestBtn}
                      />
                    </View>
                  )}
                </View>
              </LinearGradient>
            );
          })}
        </View>
      </ScrollView>

      <BottomNavBar activeTab="quests" onSelectTab={onSelectTab} />
    </BackgroundPattern>
  );
};

const styles = StyleSheet.create({
  safeTop: {
    zIndex: 10,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 14,
    paddingBottom: 20,
    gap: 12,
  },
  headerSection: {
    alignItems: 'center',
  },
  ribbonWrap: {
    width: 316,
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
    gap: 5,
    marginTop: -4,
  },
  countdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(13, 38, 86, 0.85)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#5DAEFF',
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginTop: -2,
  },
  countdownText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  pointsCard: {
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: '#A66A14',
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  pointsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  pointsTitle: {
    color: '#4B2B05',
    fontSize: 14,
    fontWeight: '900',
  },
  pointsBarTrack: {
    height: 22,
    backgroundColor: '#4A3114',
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#8F5D1C',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  pointsBarFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 10,
  },
  pointsBarOverlayText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  milestonesRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  milestoneItem: {
    alignItems: 'center',
    gap: 3,
  },
  milestoneReady: {
    transform: [{ scale: 1.08 }],
  },
  chestBadge: {
    width: 38,
    height: 34,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FFF3B0',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  chestClaimed: {
    opacity: 0.6,
  },
  chestCheck: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#2E7D32',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  milestoneLabel: {
    color: '#4B2B05',
    fontSize: 12,
    fontWeight: '900',
  },
  feedbackBanner: {
    backgroundColor: 'rgba(11, 45, 99, 0.9)',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFD54F',
    paddingVertical: 7,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  feedbackText: {
    color: '#FFF9C4',
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  questsList: {
    gap: 10,
  },
  questCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#88C8FF',
    paddingHorizontal: 10,
    paddingVertical: 12,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  questCardReady: {
    borderColor: '#66E842',
  },
  questIconWrap: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  completedCheckBadge: {
    position: 'absolute',
    top: -2,
    left: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFA000',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questMiddle: {
    flex: 1,
    gap: 7,
  },
  questTitle: {
    color: '#102A4C',
    fontSize: 15,
    fontWeight: '900',
  },
  questBarTrack: {
    height: 20,
    backgroundColor: '#2B5384',
    borderRadius: 10,
    borderWidth: 1.2,
    borderColor: '#133259',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  questBarFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 9,
  },
  questBarText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '900',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  questRight: {
    width: 96,
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimBtn: {
    width: 94,
  },
  claimBtnInner: {
    alignItems: 'center',
    gap: 1,
  },
  claimBtnTitle: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    textShadowColor: '#0C4704',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  claimRewardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  claimRewardText: {
    color: '#FFF9C4',
    fontSize: 12,
    fontWeight: '900',
  },
  claimedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#A5D6A7',
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#43A047',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  claimedText: {
    color: '#1B5E20',
    fontSize: 12,
    fontWeight: '900',
  },
  inProgressActions: {
    width: '100%',
    alignItems: 'center',
    gap: 5,
  },
  rewardPreviewPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D6E8FF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#8FBFFF',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  rewardPreviewText: {
    color: '#123A6B',
    fontSize: 11.5,
    fontWeight: '900',
  },
  playQuestBtn: {
    width: 92,
  },
});
