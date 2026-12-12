import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Check, Crown, Lock, Skull, Sparkles, Star, X } from 'lucide-react-native';
import Svg, { Circle, Polygon } from 'react-native-svg';
import { ChessPiece } from '../components/game/ChessPiece';
import { BackgroundPattern, BottomNavBar, NavTabId } from '../components/home';
import { GameButton, OutlinedText, PlayerAvatar, TopResourceBar } from '../components/ui';
import {
  AVATAR_CATALOG,
  AvatarCatalogItem,
  AvatarId,
  BOARD_THEMES,
  BoardThemeId,
  BoardThemeItem,
  PIECE_SETS,
  PieceSetId,
  PieceSetItem,
  getAvatarById,
  getBoardThemeById,
  getPieceSetById,
} from '../data/cosmetics';
import { localizeCosmeticName } from '../i18n/dataLocalization';
import { useTranslation } from '../i18n/useTranslation';
import { CosmeticActionResult, useGameStore } from '../store/useGameStore';

export interface CollectionScreenProps {
  onSelectTab: (tab: NavTabId) => void;
}

type CollectionTab = 'pieces' | 'boards' | 'avatars';

interface InsufficientGoldInfo {
  itemName: string;
  price: number;
}

const MiniPreviewBoard: React.FC<{
  boardTheme: BoardThemeItem;
  pieceSetId: PieceSetId;
}> = ({ boardTheme, pieceSetId }) => {
  const rows = [0, 1, 2, 3];
  const cols = [0, 1, 2, 3];

  return (
    <View style={styles.miniBoardWrap}>
      <View
        style={[
          styles.miniBoardBevel,
          {
            backgroundColor: boardTheme.frameBevel,
            borderColor: boardTheme.frameBorder,
          },
        ]}
      />
      <LinearGradient
        colors={boardTheme.frameGradient}
        style={[styles.miniBoardFrame, { borderColor: boardTheme.frameBorder }]}
      >
        <View style={[styles.miniBoardInner, { borderColor: boardTheme.frameBevel }]}>
          {rows.map((r) => (
            <View key={r} style={styles.miniBoardRow}>
              {cols.map((c) => {
                const isLight = (r + c) % 2 === 0;
                return (
                  <View
                    key={c}
                    style={[
                      styles.miniSquare,
                      {
                        backgroundColor: isLight
                          ? boardTheme.lightSquare
                          : boardTheme.darkSquare,
                      },
                    ]}
                  />
                );
              })}
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Live Preview Pieces standing on the 4x4 board */}
      <View style={styles.previewPiecesLayer} pointerEvents="none">
        <View style={styles.previewPieceLeft}>
          <ChessPiece type="n" color="w" size={56} pieceSetId={pieceSetId} />
        </View>
        <View style={styles.previewPieceRight}>
          <ChessPiece type="k" color="w" size={62} pieceSetId={pieceSetId} />
        </View>
      </View>
    </View>
  );
};

const MiniCardBoardIcon: React.FC<{ theme: BoardThemeItem }> = ({ theme }) => {
  return (
    <View style={styles.cardBoardWrap}>
      <View
        style={[
          styles.cardBoardBevel,
          { backgroundColor: theme.frameBevel, borderColor: theme.frameBorder },
        ]}
      />
      <LinearGradient
        colors={theme.frameGradient}
        style={[styles.cardBoardFrame, { borderColor: theme.frameBorder }]}
      >
        <View style={styles.cardBoardGrid}>
          {[0, 1, 2, 3].map((r) => (
            <View key={r} style={styles.cardBoardRow}>
              {[0, 1, 2, 3].map((c) => (
                <View
                  key={c}
                  style={[
                    styles.cardBoardCell,
                    {
                      backgroundColor:
                        (r + c) % 2 === 0 ? theme.lightSquare : theme.darkSquare,
                    },
                  ]}
                />
              ))}
            </View>
          ))}
        </View>
      </LinearGradient>
    </View>
  );
};

export const CollectionScreen: React.FC<CollectionScreenProps> = ({
  onSelectTab,
}) => {
  const { t, lang, format } = useTranslation();
  const gold = useGameStore((s) => s.gold);
  const unlockedLevel = useGameStore((s) => s.unlockedLevel);
  const ownedPieceSets = useGameStore((s) => s.ownedPieceSets);
  const selectedPieceSet = useGameStore((s) => s.selectedPieceSet);
  const ownedBoardThemes = useGameStore((s) => s.ownedBoardThemes);
  const selectedBoardTheme = useGameStore((s) => s.selectedBoardTheme);
  const ownedAvatars = useGameStore((s) => s.ownedAvatars);
  const selectedAvatar = useGameStore((s) => s.selectedAvatar);
  const previewItem = useGameStore((s) => s.previewItem);
  const setPreviewItem = useGameStore((s) => s.setPreviewItem);
  const buyOrSelectPieceSet = useGameStore((s) => s.buyOrSelectPieceSet);
  const buyOrSelectBoardTheme = useGameStore((s) => s.buyOrSelectBoardTheme);
  const buyOrSelectAvatar = useGameStore((s) => s.buyOrSelectAvatar);

  const [activeSubTab, setActiveSubTab] = useState<CollectionTab>('pieces');
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  const [insufficientGoldPopup, setInsufficientGoldPopup] =
    useState<InsufficientGoldInfo | null>(null);
  const alertOpacity = useRef(new Animated.Value(0)).current;
  const alertTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setAlertMessage(msg);
    alertOpacity.setValue(1);
    if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
    alertTimerRef.current = setTimeout(() => {
      Animated.timing(alertOpacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }).start(() => setAlertMessage(null));
    }, 2400);
  };

  const activePreviewPieceId: PieceSetId =
    previewItem?.category === 'piece' ? previewItem.id : selectedPieceSet;
  const activePreviewBoardId: BoardThemeId =
    previewItem?.category === 'board' ? previewItem.id : selectedBoardTheme;
  const activePreviewAvatarId: AvatarId =
    previewItem?.category === 'avatar' ? previewItem.id : selectedAvatar;

  const previewPieceSet = getPieceSetById(activePreviewPieceId);
  const previewBoardTheme = getBoardThemeById(activePreviewBoardId);
  const previewAvatar = getAvatarById(activePreviewAvatarId);

  const previewTitle =
    previewItem?.category === 'avatar'
      ? localizeCosmeticName(previewAvatar.id, previewAvatar.name, lang)
      : previewItem?.category === 'board'
      ? localizeCosmeticName(previewBoardTheme.id, previewBoardTheme.name, lang)
      : previewItem?.category === 'piece'
      ? localizeCosmeticName(previewPieceSet.id, previewPieceSet.name, lang)
      : activeSubTab === 'avatars'
      ? localizeCosmeticName(previewAvatar.id, previewAvatar.name, lang)
      : activeSubTab === 'boards'
      ? localizeCosmeticName(previewBoardTheme.id, previewBoardTheme.name, lang)
      : localizeCosmeticName(previewPieceSet.id, previewPieceSet.name, lang);

  const handleSwitchSubTab = (tab: CollectionTab) => {
    Haptics.selectionAsync().catch(() => {});
    setActiveSubTab(tab);
    setPreviewItem(
      tab === 'pieces'
        ? { category: 'piece', id: selectedPieceSet }
        : tab === 'boards'
        ? { category: 'board', id: selectedBoardTheme }
        : { category: 'avatar', id: selectedAvatar }
    );
  };

  const handlePurchaseResult = (
    res: CosmeticActionResult,
    itemName: string,
    price: number
  ) => {
    if (res.status === 'purchased') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      showToast(format(t.purchasedEquipped, { name: itemName }));
    } else if (res.status === 'equipped') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    } else if (res.status === 'insufficient_gold') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
        () => {}
      );
      setInsufficientGoldPopup({ itemName, price });
    } else if (res.message) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
        () => {}
      );
      showToast(res.message);
    }
  };

  const handlePressPieceSet = (item: PieceSetItem) => {
    handlePurchaseResult(
      buyOrSelectPieceSet(item.id),
      localizeCosmeticName(item.id, item.name, lang),
      item.price
    );
  };

  const handlePressBoardTheme = (item: BoardThemeItem) => {
    handlePurchaseResult(
      buyOrSelectBoardTheme(item.id),
      localizeCosmeticName(item.id, item.name, lang),
      item.price
    );
  };

  const handlePressAvatar = (item: AvatarCatalogItem) => {
    handlePurchaseResult(
      buyOrSelectAvatar(item.id),
      localizeCosmeticName(item.id, item.name, lang),
      item.price
    );
  };

  return (
    <BackgroundPattern topColor="#1A96FF" bottomColor="#0955BE">
      <SafeAreaView style={styles.topSafe}>
        <TopResourceBar />
      </SafeAreaView>

      <View style={styles.fixedTopSection}>
        {/* KOLEKSİYON Ribbon Banner */}
        <View style={styles.ribbonContainer}>
          <LinearGradient
            colors={['#2B8CFF', '#0D54B5']}
            style={styles.ribbonBanner}
          >
            <Star size={16} color="#FFD52E" fill="#FFD52E" />
            <OutlinedText
              text={t.collectionTitle}
              fontSize={22}
              strokeWidth={4.5}
              width={185}
              height={32}
            />
            <Star size={16} color="#FFD52E" fill="#FFD52E" />
          </LinearGradient>
        </View>

        {/* Live 4x4 Showcase Preview */}
        <View style={styles.previewSection}>
          <View style={styles.previewTitlePill}>
            <Text style={styles.previewTitleText}>
              {format(t.previewPrefix, { name: previewTitle })}
            </Text>
          </View>

          <LinearGradient
            colors={['#F2D8A7', '#D6AE71']}
            style={styles.showcaseCard}
          >
            <View style={styles.showcaseInnerBorder}>
              <View style={styles.sparkleLeft}>
                <Sparkles size={16} color="#FFF8D6" />
              </View>
              <View style={styles.sparkleRight}>
                <Sparkles size={16} color="#FFF8D6" />
              </View>

              {activeSubTab === 'avatars' ? (
                <View style={styles.avatarShowcaseWrap}>
                  <PlayerAvatar
                    avatar={activePreviewAvatarId}
                    size={98}
                    showCrown
                  />
                </View>
              ) : (
                <MiniPreviewBoard
                  boardTheme={previewBoardTheme}
                  pieceSetId={activePreviewPieceId}
                />
              )}
            </View>
          </LinearGradient>
        </View>

        {/* Toast / Boss-lock / Insufficient Gold Alert */}
        {alertMessage && (
          <Animated.View style={[styles.toastBanner, { opacity: alertOpacity }]}>
            <Text style={styles.toastText}>{alertMessage}</Text>
          </Animated.View>
        )}

        {/* Sub-Tabs: Taş Setleri / Tahtalar */}
        <View style={styles.tabsRow}>
          <Pressable
            onPress={() => handleSwitchSubTab('pieces')}
            style={styles.tabPress}
          >
            {activeSubTab === 'pieces' && (
              <View style={styles.tabCrown}>
                <Crown size={18} color="#FFD52E" fill="#FFD52E" strokeWidth={2} />
              </View>
            )}
            <LinearGradient
              colors={
                activeSubTab === 'pieces'
                  ? ['#FFE566', '#FFB319']
                  : ['#2878D8', '#124FA3']
              }
              style={[
                styles.subTab,
                activeSubTab === 'pieces'
                  ? styles.subTabActive
                  : styles.subTabInactive,
              ]}
            >
              <Text
                style={[
                  styles.subTabText,
                  activeSubTab === 'pieces'
                    ? styles.subTabTextActive
                    : styles.subTabTextInactive,
                ]}
              >
                {t.pieceSetsTab}
              </Text>
            </LinearGradient>
          </Pressable>

          <Pressable
            onPress={() => handleSwitchSubTab('boards')}
            style={styles.tabPress}
          >
            {activeSubTab === 'boards' && (
              <View style={styles.tabCrown}>
                <Crown size={18} color="#FFD52E" fill="#FFD52E" strokeWidth={2} />
              </View>
            )}
            <LinearGradient
              colors={
                activeSubTab === 'boards'
                  ? ['#FFE566', '#FFB319']
                  : ['#2878D8', '#124FA3']
              }
              style={[
                styles.subTab,
                activeSubTab === 'boards'
                  ? styles.subTabActive
                  : styles.subTabInactive,
              ]}
            >
              <Text
                style={[
                  styles.subTabText,
                  activeSubTab === 'boards'
                    ? styles.subTabTextActive
                    : styles.subTabTextInactive,
                ]}
              >
                {t.boardsTab}
              </Text>
            </LinearGradient>
          </Pressable>

          <Pressable
            onPress={() => handleSwitchSubTab('avatars')}
            style={styles.tabPress}
          >
            {activeSubTab === 'avatars' && (
              <View style={styles.tabCrown}>
                <Crown size={18} color="#FFD52E" fill="#FFD52E" strokeWidth={2} />
              </View>
            )}
            <LinearGradient
              colors={
                activeSubTab === 'avatars'
                  ? ['#FFE566', '#FFB319']
                  : ['#2878D8', '#124FA3']
              }
              style={[
                styles.subTab,
                activeSubTab === 'avatars'
                  ? styles.subTabActive
                  : styles.subTabInactive,
              ]}
            >
              <Text
                style={[
                  styles.subTabText,
                  activeSubTab === 'avatars'
                    ? styles.subTabTextActive
                    : styles.subTabTextInactive,
                ]}
              >
                {t.avatarsTab}
              </Text>
            </LinearGradient>
          </Pressable>
        </View>
      </View>

      {/* Scrollable Cosmetic Grid below Tabs */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {activeSubTab === 'pieces'
            ? PIECE_SETS.map((item) => {
                const isOwned = ownedPieceSets.includes(item.id);
                const isEquipped = selectedPieceSet === item.id;
                const isBossLocked =
                  !isOwned &&
                  Boolean(item.unlockLevel && unlockedLevel <= item.unlockLevel);
                const isPreviewing =
                  previewItem?.category === 'piece' && previewItem.id === item.id;

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handlePressPieceSet(item)}
                    style={[
                      styles.cardWrapper,
                      isEquipped && styles.cardWrapperEquipped,
                      isPreviewing && !isEquipped && styles.cardWrapperPreview,
                    ]}
                  >
                    <LinearGradient
                      colors={item.cardGradient}
                      style={[
                        styles.cardBody,
                        isEquipped
                          ? styles.cardBorderEquipped
                          : isBossLocked
                          ? styles.cardBorderLocked
                          : styles.cardBorderDefault,
                      ]}
                    >
                      {isBossLocked && (
                        <View style={styles.lockCorner}>
                          <Lock size={14} color="#ECEFF1" strokeWidth={2.5} />
                        </View>
                      )}

                      <View style={styles.cardVisualWrap}>
                        <ChessPiece
                          type="n"
                          color="w"
                          size={86}
                          pieceSetId={item.id}
                        />
                      </View>

                      <Text style={styles.itemName} numberOfLines={1}>
                        {localizeCosmeticName(item.id, item.name, lang)}
                      </Text>
                    </LinearGradient>

                    {/* Bottom Status Pill */}
                    <View style={styles.statusPillDock}>
                      {isEquipped ? (
                        <LinearGradient
                          colors={['#5FE334', '#22AF12']}
                          style={[styles.statusPill, styles.statusGreen]}
                        >
                          <Check size={14} color="#FFFFFF" strokeWidth={3.5} />
                          <Text style={styles.statusText}>{t.equipped}</Text>
                        </LinearGradient>
                      ) : isOwned ? (
                        <LinearGradient
                          colors={['#38AEFF', '#1264D6']}
                          style={[styles.statusPill, styles.statusBlue]}
                        >
                          <Text style={styles.statusText}>{t.equip}</Text>
                        </LinearGradient>
                      ) : isBossLocked ? (
                        <LinearGradient
                          colors={['#9D4EDD', '#6A1B9A']}
                          style={[styles.statusPill, styles.statusPurple]}
                        >
                          <Text style={styles.statusText}>
                            {format(t.levelBossUnlock, {
                              level: item.unlockLevel ?? 0,
                            })}
                          </Text>
                          <Skull size={13} color="#FFFFFF" strokeWidth={2.5} />
                        </LinearGradient>
                      ) : (
                        <LinearGradient
                          colors={['#FFE047', '#F59B1A']}
                          style={[styles.statusPill, styles.statusYellow]}
                        >
                          <Svg width={15} height={15} viewBox="0 0 24 24">
                            <Circle
                              cx={12}
                              cy={12}
                              r={10}
                              fill="#FFD52E"
                              stroke="#8F4E00"
                              strokeWidth={2.2}
                            />
                            <Polygon
                              points="12,5 14,10 19,10 15,13 16.5,18 12,15 7.5,18 9,13 5,10 10,10"
                              fill="#FFF4B8"
                            />
                          </Svg>
                          <Text style={styles.statusTextDark}>
                            {item.price.toLocaleString('en-US')}
                          </Text>
                        </LinearGradient>
                      )}
                    </View>
                  </Pressable>
                );
              })
            : activeSubTab === 'boards'
            ? BOARD_THEMES.map((item) => {
                const isOwned = ownedBoardThemes.includes(item.id);
                const isEquipped = selectedBoardTheme === item.id;
                const isBossLocked =
                  !isOwned &&
                  Boolean(item.unlockLevel && unlockedLevel <= item.unlockLevel);
                const isPreviewing =
                  previewItem?.category === 'board' && previewItem.id === item.id;

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handlePressBoardTheme(item)}
                    style={[
                      styles.cardWrapper,
                      isEquipped && styles.cardWrapperEquipped,
                      isPreviewing && !isEquipped && styles.cardWrapperPreview,
                    ]}
                  >
                    <LinearGradient
                      colors={item.cardGradient}
                      style={[
                        styles.cardBody,
                        isEquipped
                          ? styles.cardBorderEquipped
                          : isBossLocked
                          ? styles.cardBorderLocked
                          : styles.cardBorderDefault,
                      ]}
                    >
                      {isBossLocked && (
                        <View style={styles.lockCorner}>
                          <Lock size={14} color="#ECEFF1" strokeWidth={2.5} />
                        </View>
                      )}

                      <View style={styles.cardVisualWrap}>
                        <MiniCardBoardIcon theme={item} />
                      </View>

                      <Text style={styles.itemName} numberOfLines={1}>
                        {localizeCosmeticName(item.id, item.name, lang)}
                      </Text>
                    </LinearGradient>

                    <View style={styles.statusPillDock}>
                      {isEquipped ? (
                        <LinearGradient
                          colors={['#5FE334', '#22AF12']}
                          style={[styles.statusPill, styles.statusGreen]}
                        >
                          <Check size={14} color="#FFFFFF" strokeWidth={3.5} />
                          <Text style={styles.statusText}>{t.equipped}</Text>
                        </LinearGradient>
                      ) : isOwned ? (
                        <LinearGradient
                          colors={['#38AEFF', '#1264D6']}
                          style={[styles.statusPill, styles.statusBlue]}
                        >
                          <Text style={styles.statusText}>{t.equip}</Text>
                        </LinearGradient>
                      ) : isBossLocked ? (
                        <LinearGradient
                          colors={['#9D4EDD', '#6A1B9A']}
                          style={[styles.statusPill, styles.statusPurple]}
                        >
                          <Text style={styles.statusText}>
                            {format(t.levelBossUnlock, {
                              level: item.unlockLevel ?? 0,
                            })}
                          </Text>
                          <Skull size={13} color="#FFFFFF" strokeWidth={2.5} />
                        </LinearGradient>
                      ) : (
                        <LinearGradient
                          colors={['#FFE047', '#F59B1A']}
                          style={[styles.statusPill, styles.statusYellow]}
                        >
                          <Svg width={15} height={15} viewBox="0 0 24 24">
                            <Circle
                              cx={12}
                              cy={12}
                              r={10}
                              fill="#FFD52E"
                              stroke="#8F4E00"
                              strokeWidth={2.2}
                            />
                            <Polygon
                              points="12,5 14,10 19,10 15,13 16.5,18 12,15 7.5,18 9,13 5,10 10,10"
                              fill="#FFF4B8"
                            />
                          </Svg>
                          <Text style={styles.statusTextDark}>
                            {item.price.toLocaleString('en-US')}
                          </Text>
                        </LinearGradient>
                      )}
                    </View>
                  </Pressable>
                );
              })
            : AVATAR_CATALOG.map((item) => {
                const isOwned = ownedAvatars.includes(item.id);
                const isEquipped = selectedAvatar === item.id;
                const isPreviewing =
                  previewItem?.category === 'avatar' && previewItem.id === item.id;

                return (
                  <Pressable
                    key={item.id}
                    onPress={() => handlePressAvatar(item)}
                    style={[
                      styles.cardWrapper,
                      isEquipped && styles.cardWrapperEquipped,
                      isPreviewing && !isEquipped && styles.cardWrapperPreview,
                    ]}
                  >
                    <LinearGradient
                      colors={item.cardGradient}
                      style={[
                        styles.cardBody,
                        isEquipped
                          ? styles.cardBorderEquipped
                          : styles.cardBorderDefault,
                      ]}
                    >
                      <View style={styles.cardVisualWrap}>
                        <PlayerAvatar avatar={item.id} size={76} />
                      </View>

                      <Text style={styles.itemName} numberOfLines={1}>
                        {localizeCosmeticName(item.id, item.name, lang)}
                      </Text>
                    </LinearGradient>

                    <View style={styles.statusPillDock}>
                      {isEquipped ? (
                        <LinearGradient
                          colors={['#5FE334', '#22AF12']}
                          style={[styles.statusPill, styles.statusGreen]}
                        >
                          <Check size={14} color="#FFFFFF" strokeWidth={3.5} />
                          <Text style={styles.statusText}>{t.equipped}</Text>
                        </LinearGradient>
                      ) : isOwned ? (
                        <LinearGradient
                          colors={['#38AEFF', '#1264D6']}
                          style={[styles.statusPill, styles.statusBlue]}
                        >
                          <Text style={styles.statusText}>{t.equip}</Text>
                        </LinearGradient>
                      ) : (
                        <LinearGradient
                          colors={['#FFE047', '#F59B1A']}
                          style={[styles.statusPill, styles.statusYellow]}
                        >
                          <Svg width={15} height={15} viewBox="0 0 24 24">
                            <Circle
                              cx={12}
                              cy={12}
                              r={10}
                              fill="#FFD52E"
                              stroke="#8F4E00"
                              strokeWidth={2.2}
                            />
                            <Polygon
                              points="12,5 14,10 19,10 15,13 16.5,18 12,15 7.5,18 9,13 5,10 10,10"
                              fill="#FFF4B8"
                            />
                          </Svg>
                          <Text style={styles.statusTextDark}>
                            {item.price.toLocaleString('en-US')}
                          </Text>
                        </LinearGradient>
                      )}
                    </View>
                  </Pressable>
                );
              })}
        </View>
      </ScrollView>

      <BottomNavBar activeTab="collection" onSelectTab={onSelectTab} />

      {/* Insufficient Gold Popup */}
      <Modal
        visible={insufficientGoldPopup !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setInsufficientGoldPopup(null)}
      >
        <Pressable
          style={styles.popupBackdrop}
          onPress={() => setInsufficientGoldPopup(null)}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={styles.popupCardWrap}
          >
            <LinearGradient
              colors={['#207CE5', '#0D4CA3']}
              style={styles.popupCard}
            >
              <Pressable
                onPress={() => setInsufficientGoldPopup(null)}
                style={styles.popupCloseBtn}
              >
                <X size={18} color="#FFFFFF" strokeWidth={3} />
              </Pressable>

              <View style={styles.popupCoinIcon}>
                <Svg width={44} height={44} viewBox="0 0 28 28">
                  <Circle
                    cx={14}
                    cy={14}
                    r={12}
                    fill="#FFD52E"
                    stroke="#8F4E00"
                    strokeWidth={2}
                  />
                  <Polygon
                    points="14,6 16.3,10.8 21.5,11.5 17.7,15.2 18.6,20.4 14,17.9 9.4,20.4 10.3,15.2 6.5,11.5 11.7,10.8"
                    fill="#FFF3B0"
                  />
                </Svg>
              </View>

              <OutlinedText
                text={t.notEnoughGoldTitle}
                fontSize={22}
                strokeWidth={4.2}
                width={230}
                height={32}
              />

              {insufficientGoldPopup && (
                <>
                  <View style={styles.popupPriceBadge}>
                    <Text style={styles.popupPriceText}>
                      {insufficientGoldPopup.itemName} •{' '}
                      {insufficientGoldPopup.price.toLocaleString('en-US')}{' '}
                      {t.goldUnit}
                    </Text>
                  </View>

                  <Text style={styles.popupDesc}>
                    {format(t.needMoreGoldDesc, {
                      missing: Math.max(
                        0,
                        insufficientGoldPopup.price - gold
                      ).toLocaleString('en-US'),
                    })}
                  </Text>
                </>
              )}

              <View style={styles.popupActions}>
                <GameButton
                  title={t.play}
                  variant="green"
                  size="sm"
                  fontSize={16}
                  onPress={() => {
                    setInsufficientGoldPopup(null);
                    onSelectTab('home');
                  }}
                  style={styles.popupPrimaryBtn}
                />
              </View>
            </LinearGradient>
          </Pressable>
        </Pressable>
      </Modal>
    </BackgroundPattern>
  );
};

const styles = StyleSheet.create({
  topSafe: {
    zIndex: 10,
  },
  fixedTopSection: {
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 28,
    alignItems: 'center',
  },
  ribbonContainer: {
    marginTop: 4,
    marginBottom: 8,
    alignItems: 'center',
  },
  ribbonBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 2.5,
    borderColor: '#FFD52E',
    gap: 8,
    shadowColor: '#041C47',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  previewSection: {
    width: '100%',
    alignItems: 'center',
    marginTop: 2,
  },
  previewTitlePill: {
    backgroundColor: '#5B3411',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#F5C451',
    zIndex: 5,
    marginBottom: -12,
  },
  previewTitleText: {
    color: '#FFF6D6',
    fontSize: 12,
    fontWeight: '900',
  },
  showcaseCard: {
    width: '100%',
    borderRadius: 18,
    padding: 5,
    borderWidth: 2.5,
    borderColor: '#8A5216',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 7,
    elevation: 6,
  },
  showcaseInnerBorder: {
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: '#FFF3C4',
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  sparkleLeft: {
    position: 'absolute',
    top: 10,
    left: 14,
    opacity: 0.8,
  },
  sparkleRight: {
    position: 'absolute',
    top: 10,
    right: 14,
    opacity: 0.8,
  },
  avatarShowcaseWrap: {
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
  },
  miniBoardWrap: {
    width: 148,
    height: 112,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  miniBoardBevel: {
    position: 'absolute',
    bottom: 0,
    width: 136,
    height: 82,
    borderRadius: 12,
    borderWidth: 2,
  },
  miniBoardFrame: {
    width: 136,
    height: 82,
    borderRadius: 12,
    padding: 6,
    borderWidth: 2,
    marginBottom: 5,
  },
  miniBoardInner: {
    flex: 1,
    borderRadius: 6,
    overflow: 'hidden',
    borderWidth: 1.5,
  },
  miniBoardRow: {
    flex: 1,
    flexDirection: 'row',
  },
  miniSquare: {
    flex: 1,
  },
  previewPiecesLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'flex-end',
    gap: 2,
  },
  previewPieceLeft: {
    marginBottom: 4,
  },
  previewPieceRight: {
    marginBottom: 6,
  },
  toastBanner: {
    marginTop: 10,
    backgroundColor: 'rgba(13, 27, 62, 0.92)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FFD52E',
  },
  toastText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  tabsRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    marginTop: 16,
    marginBottom: 14,
  },
  tabPress: {
    flex: 1,
    position: 'relative',
  },
  tabCrown: {
    position: 'absolute',
    top: -12,
    alignSelf: 'center',
    zIndex: 5,
  },
  subTab: {
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  subTabActive: {
    borderColor: '#8F4E00',
  },
  subTabInactive: {
    borderColor: '#0A3375',
  },
  subTabText: {
    fontSize: 13,
    fontWeight: '900',
  },
  subTabTextActive: {
    color: '#4E2600',
  },
  subTabTextInactive: {
    color: '#DCEEFF',
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 22,
  },
  cardWrapper: {
    width: '47.5%',
    position: 'relative',
    paddingBottom: 14,
  },
  cardWrapperEquipped: {
    transform: [{ scale: 1.01 }],
  },
  cardWrapperPreview: {
    transform: [{ scale: 1.01 }],
  },
  cardBody: {
    borderRadius: 18,
    paddingTop: 14,
    paddingBottom: 22,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 5,
    elevation: 5,
    position: 'relative',
  },
  cardBorderEquipped: {
    borderColor: '#72F754',
  },
  cardBorderLocked: {
    borderColor: '#3D3E4E',
  },
  cardBorderDefault: {
    borderColor: '#FFE270',
  },
  lockCorner: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: 'rgba(20, 24, 36, 0.72)',
    borderWidth: 1.5,
    borderColor: '#90A4AE',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
  },
  cardVisualWrap: {
    height: 92,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemName: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0,0,0,0.45)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 2,
  },
  statusPillDock: {
    position: 'absolute',
    bottom: 0,
    left: 10,
    right: 10,
    alignItems: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 2,
    minWidth: 118,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  statusGreen: {
    borderColor: '#0B4F03',
  },
  statusBlue: {
    borderColor: '#073B8C',
  },
  statusPurple: {
    borderColor: '#320663',
  },
  statusYellow: {
    borderColor: '#8A4400',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  statusTextDark: {
    color: '#4E2600',
    fontSize: 13,
    fontWeight: '900',
  },
  cardBoardWrap: {
    width: 78,
    height: 78,
    position: 'relative',
  },
  cardBoardBevel: {
    position: 'absolute',
    top: 4,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  cardBoardFrame: {
    width: 78,
    height: 74,
    borderRadius: 10,
    padding: 5,
    borderWidth: 1.5,
  },
  cardBoardGrid: {
    flex: 1,
    borderRadius: 5,
    overflow: 'hidden',
  },
  cardBoardRow: {
    flex: 1,
    flexDirection: 'row',
  },
  cardBoardCell: {
    flex: 1,
  },
  popupBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 14, 38, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  popupCardWrap: {
    width: '100%',
    maxWidth: 330,
  },
  popupCard: {
    borderRadius: 22,
    borderWidth: 3.5,
    borderColor: '#FFD52E',
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 20,
    alignItems: 'center',
    gap: 10,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 10,
  },
  popupCloseBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E01B3C',
    borderWidth: 2,
    borderColor: '#690516',
    alignItems: 'center',
    justifyContent: 'center',
  },
  popupCoinIcon: {
    marginBottom: 2,
  },
  popupPriceBadge: {
    backgroundColor: 'rgba(6, 28, 72, 0.65)',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#FFD52E',
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  popupPriceText: {
    color: '#FFE066',
    fontSize: 13,
    fontWeight: '900',
  },
  popupDesc: {
    color: '#EAF4FF',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 20,
  },
  popupHighlight: {
    color: '#FFD52E',
    fontWeight: '900',
  },
  popupActions: {
    marginTop: 6,
    width: '100%',
    alignItems: 'center',
  },
  popupPrimaryBtn: {
    width: 200,
  },
});
