import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Check, Pencil, Sparkles, X } from 'lucide-react-native';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';
import { GameButton } from '../components/ui/GameButton';
import { OutlinedText } from '../components/ui/OutlinedText';
import { PlayerAvatar } from '../components/ui/PlayerAvatar';
import { getAvatarById } from '../data/cosmetics';
import { localizeCosmeticName } from '../i18n/dataLocalization';
import { useTranslation } from '../i18n/useTranslation';
import {
  AvatarId,
  XP_PER_LEVEL,
  computeTotalStars,
  useGameStore,
} from '../store/useGameStore';
import { COLORS } from '../theme/colors';

export interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

const GameCenterIcon: React.FC = () => (
  <View style={styles.gcIconBox}>
    <Svg width={32} height={32} viewBox="0 0 32 32">
      <Circle cx={12} cy={12} r={6.5} fill="#FF3B7F" opacity={0.9} />
      <Circle cx={20.5} cy={12.5} r={5.5} fill="#32C5FF" opacity={0.9} />
      <Circle cx={13} cy={20.5} r={5.5} fill="#FFD426" opacity={0.9} />
      <Circle cx={20} cy={20} r={6.2} fill="#7B61FF" opacity={0.9} />
    </Svg>
  </View>
);

const MiniChessboardIcon: React.FC = () => (
  <Svg width={34} height={34} viewBox="0 0 36 36">
    <Polygon
      points="18,6 33,15 18,24 3,15"
      fill="#8D5524"
      stroke="#5C3310"
      strokeWidth={1.6}
      strokeLinejoin="round"
    />
    <Polygon
      points="3,15 18,24 18,28 3,19"
      fill="#6D3F18"
      stroke="#5C3310"
      strokeWidth={1.3}
      strokeLinejoin="round"
    />
    <Polygon
      points="33,15 18,24 18,28 33,19"
      fill="#522D0F"
      stroke="#5C3310"
      strokeWidth={1.3}
      strokeLinejoin="round"
    />
    <Polygon points="18,8 29,15 18,22 7,15" fill="#F4E3C1" />
    <Polygon points="18,8 23.5,11.5 18,15 12.5,11.5" fill="#8C582B" />
    <Polygon points="12.5,11.5 18,15 12.5,18.5 7,15" fill="#8C582B" opacity={0.35} />
    <Polygon points="23.5,11.5 29,15 23.5,18.5 18,15" fill="#8C582B" opacity={0.35} />
    <Polygon points="18,15 23.5,18.5 18,22 12.5,18.5" fill="#8C582B" />
  </Svg>
);

const GoldStarIcon: React.FC = () => (
  <Svg width={32} height={32} viewBox="0 0 32 32">
    <Polygon
      points="16,3 20,11 29,12.3 22.5,18.6 24,27.5 16,23.3 8,27.5 9.5,18.6 3,12.3 12,11"
      fill={COLORS.goldMain}
      stroke="#A86000"
      strokeWidth={1.8}
      strokeLinejoin="round"
    />
    <Polygon
      points="16,6 18.6,11.5 24.5,12.4 20.2,16.5 21.2,22.3 16,19.5"
      fill="#FFE875"
      opacity={0.7}
    />
  </Svg>
);

const FlawlessKnightIcon: React.FC = () => (
  <Svg width={34} height={34} viewBox="0 0 36 36">
    <Path
      d="M8 29 C8 24, 10 20, 11 18 C8.5 18, 6 17, 6 13.5 C6 10.5, 9 8, 12.5 7 L13.5 4.5 L17 6.5 C21 7.5, 23 11, 23 16.5 C23 21, 21.5 25, 21.5 29 Z"
      fill="#F7F8FA"
      stroke="#49505C"
      strokeWidth={1.8}
      strokeLinejoin="round"
    />
    <Circle cx={12.5} cy={12.5} r={1.4} fill="#49505C" />
    {/* Lightning bolt */}
    <Polygon
      points="26,5 20,16 25,16 22,27 32,14 26.5,14"
      fill="#FFD52E"
      stroke="#B56E00"
      strokeWidth={1.5}
      strokeLinejoin="round"
    />
  </Svg>
);

const TrophyIcon: React.FC = () => (
  <Svg width={32} height={32} viewBox="0 0 32 32">
    <Path
      d="M9 6 H23 V14 C23 18.5, 19.8 21.5, 16 21.5 C12.2 21.5, 9 18.5, 9 14 Z"
      fill={COLORS.goldMain}
      stroke="#9E5800"
      strokeWidth={1.8}
      strokeLinejoin="round"
    />
    <Path
      d="M9 8 H5.5 C5.5 12.5, 7 14.5, 9 14.5"
      fill="none"
      stroke="#9E5800"
      strokeWidth={1.8}
      strokeLinecap="round"
    />
    <Path
      d="M23 8 H26.5 C26.5 12.5, 25 14.5, 23 14.5"
      fill="none"
      stroke="#9E5800"
      strokeWidth={1.8}
      strokeLinecap="round"
    />
    <Rect x={14} y={21.5} width={4} height={4} fill="#E08B00" />
    <Rect
      x={10}
      y={25.5}
      width={12}
      height={3.5}
      rx={1.5}
      fill="#9E5800"
    />
  </Svg>
);

export const ProfileModal: React.FC<ProfileModalProps> = ({
  visible,
  onClose,
}) => {
  const { t, lang } = useTranslation();
  const playerName = useGameStore((s) => s.playerName);
  const selectedAvatar = useGameStore((s) => s.selectedAvatar);
  const ownedAvatars = useGameStore((s) => s.ownedAvatars);
  const playerLevel = useGameStore((s) => s.playerLevel);
  const playerXp = useGameStore((s) => s.playerXp);
  const unlockedLevel = useGameStore((s) => s.unlockedLevel);
  const levelStars = useGameStore((s) => s.levelStars);
  const flawlessWins = useGameStore((s) => s.flawlessWins);
  const gameCenterConnected = useGameStore((s) => s.gameCenterConnected);
  const connectGameCenter = useGameStore((s) => s.connectGameCenter);
  const updateProfile = useGameStore((s) => s.updateProfile);

  const [draftName, setDraftName] = useState(playerName);
  const [draftAvatar, setDraftAvatar] = useState<AvatarId>(selectedAvatar);
  const [isEditingName, setIsEditingName] = useState(false);
  const [isConnectingGc, setIsConnectingGc] = useState(false);
  const [gcError, setGcError] = useState<string | null>(null);
  const [gcStatusMsg, setGcStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (visible) {
      setDraftName(playerName);
      setDraftAvatar(selectedAvatar);
      setIsEditingName(false);
      setGcError(null);
      setGcStatusMsg(null);
    }
  }, [visible, playerName, selectedAvatar]);

  const totalStars = computeTotalStars(levelStars);
  const completedLevels = Math.max(0, unlockedLevel - 1);
  const currentLeague =
    totalStars >= 350
      ? t.leagueDiamond
      : totalStars >= 150
      ? t.leagueGold
      : totalStars >= 50
      ? t.leagueSilver
      : t.leagueBronze;
  const xpProgressPct = Math.min(
    100,
    Math.max(4, Math.round((playerXp / XP_PER_LEVEL) * 100))
  );

  const handleConnectGameCenter = async () => {
    if (isConnectingGc) return;
    const wasConnected = gameCenterConnected;
    setIsConnectingGc(true);
    setGcError(null);
    setGcStatusMsg(null);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    try {
      const result = await connectGameCenter();
      if (!result.success) {
        setGcError(result.error ?? t.gcConnectFail);
      } else {
        const updatedName = useGameStore.getState().playerName;
        setDraftName(updatedName);
        if (wasConnected) {
          setGcStatusMsg(t.gcSyncDone);
        }
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          () => {}
        );
      }
    } finally {
      setIsConnectingGc(false);
    }
  };

  const handleSave = () => {
    updateProfile(draftName, draftAvatar);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {}
    );
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <Pressable style={styles.backdropPress} onPress={onClose}>
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={styles.modalOuterWrap}
          >
            {/* Top Ribbon Banner */}
            <View style={styles.ribbonContainer} pointerEvents="none">
              <LinearGradient
                colors={['#43B6FF', '#146CE0', '#0D4CA8']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={styles.ribbonPill}
              >
                <Sparkles size={14} color="#FFE047" style={styles.sparkleLeft} />
                <OutlinedText
                  text={t.profileTitle}
                  fontSize={20}
                  strokeWidth={4}
                  strokeColor="#082866"
                  shadowOffsetY={2}
                  width={210}
                  height={30}
                />
                <Sparkles size={14} color="#FFE047" style={styles.sparkleRight} />
              </LinearGradient>
            </View>

            {/* Top-Right Red Close Button */}
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <LinearGradient
                colors={['#FF646C', '#E01A3B']}
                style={styles.closeBtnGradient}
              >
                <X size={20} color="#FFFFFF" strokeWidth={3.5} />
              </LinearGradient>
            </Pressable>

            {/* Main Blue Framed Modal Card */}
            <View style={styles.goldOuterBorder}>
              <LinearGradient
                colors={['#1B7CE0', '#1260BE', '#0D4CA3']}
                style={styles.blueCardBody}
              >
                <ScrollView
                  bounces={false}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.scrollContent}
                >
                  {/* 1. Player Identity Card */}
                  <LinearGradient
                    colors={['#FFF9E8', '#F6E2B8']}
                    style={styles.identityCard}
                  >
                    <View style={styles.identityLeft}>
                      <PlayerAvatar avatar={draftAvatar} size={74} showCrown />
                    </View>

                    <View style={styles.identityRight}>
                      <View style={styles.nameRow}>
                        {isEditingName ? (
                          <TextInput
                            value={draftName}
                            onChangeText={setDraftName}
                            maxLength={18}
                            autoFocus
                            returnKeyType="done"
                            onSubmitEditing={() => setIsEditingName(false)}
                            onBlur={() => setIsEditingName(false)}
                            placeholder={t.playerNamePlaceholder}
                            placeholderTextColor="#8B7355"
                            style={styles.nameInput}
                          />
                        ) : (
                          <Text style={styles.playerNameText} numberOfLines={1}>
                            {draftName || playerName}
                          </Text>
                        )}

                        <Pressable
                          onPress={() => setIsEditingName((prev) => !prev)}
                          style={styles.nameEditBtn}
                        >
                          <Pencil size={13} color="#6D4B23" strokeWidth={2.5} />
                        </Pressable>
                      </View>

                      <View style={styles.levelPill}>
                        <Text style={styles.levelPillText}>
                          Seviye {playerLevel}
                        </Text>
                      </View>

                      {/* XP Bar */}
                      <View style={styles.xpRow}>
                        <View style={styles.xpStarBadge}>
                          <Svg width={24} height={24} viewBox="0 0 28 28">
                            <Polygon
                              points="14,2 17.5,9.5 25.8,10.7 19.8,16.5 21.2,24.8 14,20.9 6.8,24.8 8.2,16.5 2.2,10.7 10.5,9.5"
                              fill="#5CE1FF"
                              stroke="#0D4F8C"
                              strokeWidth={2}
                              strokeLinejoin="round"
                            />
                          </Svg>
                        </View>
                        <View style={styles.xpTrack}>
                          <LinearGradient
                            colors={['#6CE5FF', '#1D97F0']}
                            start={{ x: 0, y: 0.5 }}
                            end={{ x: 1, y: 0.5 }}
                            style={[
                              styles.xpFill,
                              { width: `${xpProgressPct}%` },
                            ]}
                          />
                          <View style={styles.xpTextOverlay}>
                            <OutlinedText
                              text={`${playerXp} / ${XP_PER_LEVEL} XP`}
                              fontSize={11}
                              strokeWidth={2.6}
                              strokeColor="#082854"
                              shadowOffsetY={1}
                              width={120}
                              height={18}
                            />
                          </View>
                        </View>
                      </View>
                    </View>
                  </LinearGradient>

                  {/* 2. Apple Game Center Card */}
                  <Pressable
                    onPress={handleConnectGameCenter}
                    disabled={isConnectingGc}
                  >
                    <LinearGradient
                      colors={['#2B436B', '#192B4A']}
                      style={styles.gcCard}
                    >
                      <GameCenterIcon />
                      <View style={styles.gcTextWrap}>
                        <Text style={styles.gcTitle}>
                          {gameCenterConnected
                            ? t.gcConnectedWith
                            : t.gcConnectWith}
                        </Text>
                        <Text style={styles.gcSubtitle}>
                          {gcError
                            ? gcError
                            : gcStatusMsg
                            ? gcStatusMsg
                            : gameCenterConnected
                            ? t.gcTapSync
                            : t.gcSaveCloud}
                        </Text>
                      </View>

                      {isConnectingGc ? (
                        <ActivityIndicator color="#4EE44E" size="small" />
                      ) : gameCenterConnected ? (
                        <View style={styles.gcConnectedBadge}>
                          <Check size={17} color="#FFFFFF" strokeWidth={3.5} />
                        </View>
                      ) : (
                        <View style={styles.gcConnectPill}>
                          <Text style={styles.gcConnectPillText}>
                            {t.connect.toUpperCase()}
                          </Text>
                        </View>
                      )}
                    </LinearGradient>
                  </Pressable>

                  {/* 3. 2x2 Stats Grid */}
                  <View style={styles.statsGrid}>
                    <LinearGradient
                      colors={['#FFF9E8', '#F6E2B8']}
                      style={styles.statCard}
                    >
                      <MiniChessboardIcon />
                      <View style={styles.statTextWrap}>
                        <Text style={styles.statLabel}>
                          {t.statCompletedLevels}
                        </Text>
                        <Text style={styles.statValue}>{completedLevels}</Text>
                      </View>
                    </LinearGradient>

                    <LinearGradient
                      colors={['#FFF9E8', '#F6E2B8']}
                      style={styles.statCard}
                    >
                      <GoldStarIcon />
                      <View style={styles.statTextWrap}>
                        <Text style={styles.statLabel}>{t.statTotalStars}</Text>
                        <Text style={styles.statValue}>{totalStars}</Text>
                      </View>
                    </LinearGradient>

                    <LinearGradient
                      colors={['#FFF9E8', '#F6E2B8']}
                      style={styles.statCard}
                    >
                      <FlawlessKnightIcon />
                      <View style={styles.statTextWrap}>
                        <Text style={styles.statLabel}>
                          {t.statFlawlessMates}
                        </Text>
                        <Text style={styles.statValue}>{flawlessWins}</Text>
                      </View>
                    </LinearGradient>

                    <LinearGradient
                      colors={['#FFF9E8', '#F6E2B8']}
                      style={styles.statCard}
                    >
                      <TrophyIcon />
                      <View style={styles.statTextWrap}>
                        <Text style={styles.statLabel}>{t.leaderboardTitle}</Text>
                        <Text style={styles.statValueLeague}>{currentLeague}</Text>
                      </View>
                    </LinearGradient>
                  </View>

                  {/* 4. Avatar Selector */}
                  <LinearGradient
                    colors={['#FFF9E8', '#F6E2B8']}
                    style={styles.avatarSection}
                  >
                    <View style={styles.sectionHeaderRow}>
                      <View style={styles.sectionLine} />
                      <Text style={styles.sectionHeaderText}>
                        {t.chooseAvatar}
                      </Text>
                      <View style={styles.sectionLine} />
                    </View>

                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={[
                        styles.avatarGrid,
                        ownedAvatars.length <= 4 && styles.avatarGridFour,
                      ]}
                    >
                      {ownedAvatars.map((avatarId) => {
                        const item = getAvatarById(avatarId);
                        const isSelected = draftAvatar === item.id;
                        return (
                          <Pressable
                            key={item.id}
                            onPress={() => {
                              setDraftAvatar(item.id);
                              Haptics.selectionAsync().catch(() => {});
                            }}
                            style={styles.avatarOptionWrap}
                          >
                            <View style={styles.avatarTileWrap}>
                              <PlayerAvatar
                                avatar={item.id}
                                size={56}
                                borderColorOverride={
                                  isSelected
                                    ? '#2FD130'
                                    : item.palette.borderColor
                                }
                              />
                              {isSelected ? (
                                <View style={styles.selectedCheck}>
                                  <Check
                                    size={12}
                                    color="#FFFFFF"
                                    strokeWidth={3.5}
                                  />
                                </View>
                              ) : null}
                            </View>
                            <Text
                              style={[
                                styles.avatarOptionLabel,
                                isSelected && styles.avatarOptionLabelSelected,
                              ]}
                              numberOfLines={1}
                            >
                              {localizeCosmeticName(item.id, item.name, lang)}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  </LinearGradient>
                </ScrollView>
              </LinearGradient>
            </View>

            {/* Bottom Overlapping Save Button */}
            <View style={styles.saveButtonDock}>
              <GameButton
                title={t.save.toUpperCase()}
                variant="green"
                size="md"
                fontSize={22}
                borderRadius={18}
                onPress={handleSave}
                style={styles.saveButton}
              />
            </View>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 14, 38, 0.72)',
  },
  backdropPress: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 28,
  },
  modalOuterWrap: {
    width: '100%',
    maxWidth: 360,
    position: 'relative',
    paddingTop: 18,
    paddingBottom: 24,
  },
  ribbonContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  ribbonPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 2.5,
    borderColor: '#FFD52E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 6,
  },
  sparkleLeft: {
    marginRight: 4,
  },
  sparkleRight: {
    marginLeft: 4,
  },
  closeBtn: {
    position: 'absolute',
    top: 8,
    right: -4,
    zIndex: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 3,
    elevation: 7,
  },
  closeBtnGradient: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2.5,
    borderColor: '#750618',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goldOuterBorder: {
    borderRadius: 24,
    borderWidth: 4,
    borderColor: '#D68E35',
    backgroundColor: '#7A420E',
    padding: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  blueCardBody: {
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#48A8FF',
    paddingTop: 26,
    paddingBottom: 34,
    paddingHorizontal: 12,
  },
  scrollContent: {
    gap: 10,
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#C99346',
    padding: 12,
    gap: 12,
  },
  identityLeft: {
    alignItems: 'center',
    paddingTop: 10,
  },
  identityRight: {
    flex: 1,
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  playerNameText: {
    flex: 1,
    color: '#1C2A3E',
    fontSize: 19,
    fontWeight: '900',
  },
  nameInput: {
    flex: 1,
    color: '#1C2A3E',
    fontSize: 17,
    fontWeight: '800',
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: '#C99346',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  nameEditBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#F2DFB5',
    borderWidth: 1.5,
    borderColor: '#C79B55',
    alignItems: 'center',
    justifyContent: 'center',
  },
  levelPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFD247',
    borderWidth: 1.5,
    borderColor: '#9E5D00',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  levelPillText: {
    color: '#4F2B00',
    fontSize: 12,
    fontWeight: '900',
  },
  xpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  xpStarBadge: {
    zIndex: 2,
    marginRight: -10,
  },
  xpTrack: {
    flex: 1,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1B3A6B',
    borderWidth: 1.5,
    borderColor: '#0E2447',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  xpFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 10,
  },
  xpTextOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gcCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#567AB0',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  gcIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gcTextWrap: {
    flex: 1,
  },
  gcTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  gcSubtitle: {
    color: '#B8D0F0',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  gcConnectedBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#2FD130',
    borderWidth: 2,
    borderColor: '#146E15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gcConnectPill: {
    backgroundColor: '#2FD130',
    borderWidth: 1.5,
    borderColor: '#146E15',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  gcConnectPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statCard: {
    width: '48.7%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#C99346',
    paddingHorizontal: 10,
    paddingVertical: 9,
    gap: 8,
  },
  statTextWrap: {
    flex: 1,
  },
  statLabel: {
    color: '#5B452A',
    fontSize: 11,
    fontWeight: '700',
  },
  statValue: {
    color: '#1C2A3E',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 1,
  },
  statValueLeague: {
    color: '#1C2A3E',
    fontSize: 15,
    fontWeight: '900',
    marginTop: 2,
  },
  avatarSection: {
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#C99346',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionLine: {
    flex: 1,
    height: 1.5,
    backgroundColor: '#D6B987',
  },
  sectionHeaderText: {
    color: '#3A2C1B',
    fontSize: 14,
    fontWeight: '900',
  },
  avatarGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 4,
    paddingTop: 4,
  },
  avatarGridFour: {
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  avatarOptionWrap: {
    alignItems: 'center',
    gap: 4,
    maxWidth: 66,
  },
  avatarTileWrap: {
    position: 'relative',
  },
  selectedCheck: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#2FD130',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  avatarOptionLabel: {
    color: '#6A5233',
    fontSize: 11,
    fontWeight: '800',
  },
  avatarOptionLabelSelected: {
    color: '#188519',
    fontWeight: '900',
  },
  saveButtonDock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 12,
  },
  saveButton: {
    width: 170,
  },
});
