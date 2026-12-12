import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Bot, Swords, X } from 'lucide-react-native';
import {
  BackgroundPattern,
  BottomNavBar,
  NavTabId,
  SagaMap,
  SideBadgeType,
  SideBadges,
} from '../components/home';
import {
  AiMatchConfig,
  AiMatchSetupModal,
  RemoveAdsModal,
} from '../components/modals';
import { GameButton, OutlinedText, TopResourceBar } from '../components/ui';
import { LEVELS, PuzzleLevel } from '../data/levels';
import { localizeWorldName } from '../i18n/dataLocalization';
import { useTranslation } from '../i18n/useTranslation';
import { useGameStore } from '../store/useGameStore';
import { getWorldForLevel } from '../theme/worlds';
import { formatMidnightCountdown } from './QuestsScreen';

export interface HomeScreenProps {
  onPlayLevel: (levelId: number) => void;
  onStartAiMatch?: (config: AiMatchConfig) => void;
  onOpenCollection?: () => void;
  onOpenLeaderboard?: () => void;
  onOpenQuests?: () => void;
}

interface ModalContent {
  title: string;
  description: string;
  badgeText?: string;
}

const BADGE_MODALS: Record<SideBadgeType, ModalContent> = {
  daily: {
    title: 'GÜNLÜK GÖREV',
    description:
      'Bugün 3 bulmaca çözerek +150 Altın ve ekstra 1 Can kazan! İlerleme: 1/3 tamamlandı.',
    badgeText: 'Kalan Süre: 4g 12s',
  },
  noAds: {
    title: 'REKLAMSIZ DENEYİM',
    description:
      'Tüm reklamları kalıcı olarak kaldır, sınırsız odaklanma ile bulmacaları kesintisiz çöz!',
    badgeText: 'VIP Paket',
  },
  offer: {
    title: 'SÜRELİ TEKLİF',
    description:
      'Özel Başlangıç Sandığı: 1,000 Altın + 5 Sınırsız İpucu paketi %70 indirimle!',
    badgeText: 'Kalan Süre: 4g 19s',
  },
};

const TAB_MODALS: Record<Exclude<NavTabId, 'home'>, ModalContent> = {
  shop: {
    title: 'MAĞAZA',
    description: 'Mağaza bölümü pek yakında hizmete açılacak!',
    badgeText: 'PEK YAKINDA',
  },
  collection: {
    title: 'KOLEKSİYON',
    description:
      'Kazandığın özel satranç taşları ve tahta temaları burada sergilenecek.',
  },
  leaderboard: {
    title: 'SIRALAMA',
    description:
      'Haftalık ligdeki yerin: #12. Daha fazla yıldız toplayarak zirveye çık!',
  },
  quests: {
    title: 'GÖREVLER',
    description:
      '• İlk Matı Yap (Tamamlandı)\n• 5 Yıldız Topla (Devam Ediyor)\n• Boss Kara Şahı Yen',
  },
};

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onPlayLevel,
  onStartAiMatch,
  onOpenCollection,
  onOpenLeaderboard,
  onOpenQuests,
}) => {
  const { t, lang, format } = useTranslation();
  const unlockedLevel = useGameStore((s) => s.unlockedLevel);
  const levelStars = useGameStore((s) => s.levelStars);
  const dailyQuests = useGameStore((s) => s.dailyQuests);
  const syncDailyQuests = useGameStore((s) => s.syncDailyQuests);
  const adsRemoved = useGameStore((s) => s.adsRemoved);

  const hasUnclaimedQuests = dailyQuests.some(
    (q) => q.progress >= q.target && !q.claimed
  );

  const [now, setNow] = useState(() => Date.now());
  const [activeTab, setActiveTab] = useState<NavTabId>('home');
  const [visibleLevelId, setVisibleLevelId] = useState<number>(unlockedLevel);
  const [modalInfo, setModalInfo] = useState<ModalContent | null>(null);
  const [aiSetupVisible, setAiSetupVisible] = useState(false);
  const [removeAdsVisible, setRemoveAdsVisible] = useState(false);

  useEffect(() => {
    syncDailyQuests();
    const timer = setInterval(() => {
      const current = Date.now();
      setNow(current);
      syncDailyQuests(current);
    }, 30_000);
    return () => clearInterval(timer);
  }, [syncDailyQuests]);

  const dailyCountdown = formatMidnightCountdown(now);

  const activeWorld = getWorldForLevel(visibleLevelId);

  const handleSelectLevel = (level: PuzzleLevel) => {
    if (level.id > unlockedLevel) {
      setModalInfo({
        title: format(t.levelLockedTitle, { id: level.id }),
        description: format(t.levelLockedDesc, { prev: level.id - 1 }),
      });
      return;
    }
    onPlayLevel(level.id);
  };

  const handleSelectTab = (tab: NavTabId) => {
    if (tab === 'home') {
      setActiveTab('home');
      return;
    }
    if (tab === 'collection' && onOpenCollection) {
      onOpenCollection();
      return;
    }
    if (tab === 'leaderboard' && onOpenLeaderboard) {
      onOpenLeaderboard();
      return;
    }
    if (tab === 'quests' && onOpenQuests) {
      onOpenQuests();
      return;
    }
    if (tab === 'shop') {
      setModalInfo({
        title: t.shopTitle,
        description: t.shopDesc,
        badgeText: t.comingSoon,
      });
      return;
    }
    setModalInfo(TAB_MODALS[tab]);
  };

  return (
    <BackgroundPattern
      topColor={activeWorld.gradientTop}
      bottomColor={activeWorld.gradientBottom}
    >
      <SafeAreaView style={styles.topHeaderSafe}>
        {/* Top Resource Bar */}
        <TopResourceBar
          onPressHearts={() =>
            setModalInfo({
              title: t.heartsInfoTitle,
              description: t.heartsInfoDesc,
            })
          }
        />
      </SafeAreaView>

      {/* Middle Saga Map + Floating Side Badges */}
      <View style={styles.mapContainer}>
          {/* Dynamic World Title Pill */}
          <View style={styles.worldHeaderDock} pointerEvents="none">
            <View style={styles.worldHeaderPill}>
              <Text style={styles.worldHeaderText}>
                {format(t.worldBanner, {
                  id: activeWorld.id,
                  name: localizeWorldName(
                    activeWorld.id,
                    activeWorld.name,
                    lang
                  ).toUpperCase(),
                })}
              </Text>
            </View>
          </View>

          <SideBadges
            hasUnclaimedQuests={hasUnclaimedQuests}
            dailyCountdown={dailyCountdown}
            adsRemoved={adsRemoved}
            onPressBadge={(type) => {
              if (type === 'daily' && onOpenQuests) {
                onOpenQuests();
                return;
              }
              if (type === 'noAds') {
                setRemoveAdsVisible(true);
                return;
              }
              setModalInfo(BADGE_MODALS[type]);
            }}
          />

          <SagaMap
            levels={LEVELS}
            unlockedLevel={unlockedLevel}
            levelStars={levelStars}
            onSelectLevel={handleSelectLevel}
            onVisibleLevelChange={setVisibleLevelId}
          />

          {/* Bottom Dock: AI (Left, small) + OYNA/PLAY (Center, wide & large) + 1v1 (Right, small) */}
          <View style={styles.playButtonDock} pointerEvents="box-none">
            <View style={styles.playButtonRow} pointerEvents="box-none">
              <GameButton
                variant="purple"
                size="sm"
                borderRadius={16}
                onPress={() => setAiSetupVisible(true)}
                contentStyle={styles.dockSideContent}
                style={styles.sideActionButton}
              >
                <View style={styles.sideBtnInner}>
                  <Bot size={18} color="#FFFFFF" strokeWidth={2.5} />
                  <OutlinedText
                    text={t.aiPlay}
                    fontSize={10.5}
                    strokeColor="#2E0659"
                    strokeWidth={2.8}
                    shadowOffsetY={1}
                    width={76}
                    height={15}
                  />
                  <Text style={styles.sideBtnSubtext}>{t.vsBot}</Text>
                </View>
              </GameButton>

              <GameButton
                title={t.play}
                subtitle={`${t.levelPrefix} ${unlockedLevel}`}
                variant="green"
                size="lg"
                fontSize={24}
                borderRadius={22}
                onPress={() => onPlayLevel(unlockedLevel)}
                rightIcon={
                  <Svg width={26} height={26} viewBox="0 0 28 28">
                    <Path
                      d="M8 25 L8 21 C8 17 10 14 11 12 C9 12 7 10 7 7 C7 4.5 9.5 2.5 13 2 L14 0 L17 2 C20.5 3 23 6 23 11 C23 16 20 19 20 25 Z"
                      fill="#FFD52E"
                      stroke="#7A3B00"
                      strokeWidth={2}
                      strokeLinejoin="round"
                    />
                  </Svg>
                }
                contentStyle={styles.dockPlayContent}
                style={styles.playButton}
              />

              <GameButton
                variant="blue"
                size="sm"
                borderRadius={16}
                disabled
                contentStyle={styles.dockSideContent}
                style={styles.sideActionButton}
              >
                <View style={styles.sideBtnInner}>
                  <Swords size={18} color="#FFFFFF" strokeWidth={2.5} />
                  <OutlinedText
                    text={t.opponent1v1}
                    fontSize={10.5}
                    strokeColor="#06265C"
                    strokeWidth={2.8}
                    shadowOffsetY={1}
                    width={76}
                    height={15}
                  />
                  <View style={styles.comingSoonPill}>
                    <Text style={styles.comingSoonText} numberOfLines={1}>
                      {t.comingSoon}
                    </Text>
                  </View>
                </View>
              </GameButton>
            </View>
          </View>
        </View>

      {/* Bottom 5-Tab Navigation Bar anchored flush to screen bottom */}
      <BottomNavBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        hasUnclaimedQuests={hasUnclaimedQuests}
      />

      {/* Info Modal */}
      <Modal
        visible={modalInfo !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setModalInfo(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setModalInfo(null)}
        >
          <Pressable
            style={styles.modalCardWrapper}
            onPress={(e) => e.stopPropagation()}
          >
            <LinearGradient
              colors={['#1E74E0', '#0D47A1']}
              style={styles.modalCard}
            >
              <Pressable
                onPress={() => setModalInfo(null)}
                style={styles.modalCloseBtn}
              >
                <X size={18} color="#FFFFFF" strokeWidth={3} />
              </Pressable>

              {modalInfo && (
                <>
                  <OutlinedText
                    text={modalInfo.title}
                    fontSize={20}
                    strokeWidth={4}
                    width={260}
                    height={30}
                  />
                  {modalInfo.badgeText ? (
                    <View style={styles.modalBadge}>
                      <Text style={styles.modalBadgeText}>
                        {modalInfo.badgeText}
                      </Text>
                    </View>
                  ) : null}
                  <Text style={styles.modalDesc}>{modalInfo.description}</Text>

                  <GameButton
                    title={t.ok}
                    variant="green"
                    size="sm"
                    onPress={() => setModalInfo(null)}
                    style={styles.modalOkBtn}
                  />
                </>
              )}
            </LinearGradient>
          </Pressable>
        </Pressable>
      </Modal>
      {/* AI Match Setup Modal */}
      <AiMatchSetupModal
        visible={aiSetupVisible}
        onClose={() => setAiSetupVisible(false)}
        onStartMatch={(config) => {
          setAiSetupVisible(false);
          onStartAiMatch?.(config);
        }}
      />

      {/* Remove Ads IAP Modal */}
      <RemoveAdsModal
        visible={removeAdsVisible}
        onClose={() => setRemoveAdsVisible(false)}
      />
    </BackgroundPattern>
  );
};

const styles = StyleSheet.create({
  topHeaderSafe: {
    backgroundColor: 'rgba(6, 26, 70, 0.36)',
    borderBottomWidth: 1.5,
    borderBottomColor: 'rgba(130, 200, 255, 0.25)',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  worldHeaderDock: {
    position: 'absolute',
    top: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9,
  },
  worldHeaderPill: {
    backgroundColor: 'rgba(6, 28, 72, 0.78)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FFD52E',
    paddingHorizontal: 14,
    paddingVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  worldHeaderText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  playButtonDock: {
    position: 'absolute',
    bottom: 14,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  playButtonRow: {
    width: '100%',
    maxWidth: 520,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  playButton: {
    flex: 1.65,
  },
  dockPlayContent: {
    paddingVertical: 13,
    paddingHorizontal: 12,
  },
  sideActionButton: {
    flex: 0.85,
  },
  dockSideContent: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  sideBtnInner: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    zIndex: 2,
  },
  sideBtnSubtext: {
    color: '#EDE9FE',
    fontSize: 10,
    fontWeight: '800',
  },
  comingSoonPill: {
    backgroundColor: 'rgba(4, 24, 64, 0.78)',
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderWidth: 1,
    borderColor: 'rgba(147, 197, 253, 0.5)',
  },
  comingSoonText: {
    color: '#FFD52E',
    fontSize: 8.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 48, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  modalCardWrapper: {
    width: '100%',
    maxWidth: 330,
  },
  modalCard: {
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#7CC7FF',
    padding: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 12,
  },
  modalCloseBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBadge: {
    marginTop: 8,
    backgroundColor: '#FFB41F',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1.5,
    borderColor: '#8F4E00',
  },
  modalBadgeText: {
    color: '#4A2400',
    fontSize: 12,
    fontWeight: '900',
  },
  modalDesc: {
    marginTop: 14,
    marginBottom: 18,
    color: '#EAF4FF',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 22,
  },
  modalOkBtn: {
    minWidth: 140,
  },
});
