import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Crown,
  Home,
  Lock,
  PackageOpen,
  ScrollText,
  ShoppingCart,
  Trophy,
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTranslation } from '../../i18n/useTranslation';

export type NavTabId = 'shop' | 'collection' | 'home' | 'leaderboard' | 'quests';

export interface BottomNavBarProps {
  activeTab?: NavTabId;
  onSelectTab?: (tab: NavTabId) => void;
  hasUnclaimedQuests?: boolean;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeTab = 'home',
  onSelectTab,
  hasUnclaimedQuests = false,
}) => {
  const { t } = useTranslation();
  const handlePress = (tab: NavTabId, disabled?: boolean) => {
    Haptics.impactAsync(
      disabled ? Haptics.ImpactFeedbackStyle.Light : Haptics.ImpactFeedbackStyle.Medium
    ).catch(() => {});
    onSelectTab?.(tab);
  };

  return (
    <LinearGradient
      colors={['#125EC2', '#0A3B85']}
      style={styles.bar}
    >
      <View style={styles.topBorder} />

      {/* 1. Mağaza (Passive + Locked) */}
      <Pressable
        onPress={() => handlePress('shop', true)}
        style={styles.tabItem}
      >
        <View style={styles.shopIconWrap}>
          <ShoppingCart size={24} color="#90A4AE" strokeWidth={2.2} />
          <View style={styles.smallLock}>
            <Lock size={10} color="#ECEFF1" strokeWidth={2.8} />
          </View>
        </View>
        <Text style={[styles.tabLabel, styles.tabLabelDisabled]}>{t.navShop}</Text>
      </Pressable>

      {/* 2. Koleksiyon */}
      <Pressable
        onPress={() => handlePress('collection')}
        style={[
          styles.tabItem,
          activeTab === 'collection' && styles.activeSideTab,
        ]}
      >
        <PackageOpen size={25} color="#FFD54F" strokeWidth={2.2} />
        <Text
          style={[
            styles.tabLabel,
            activeTab === 'collection' && styles.tabLabelActive,
          ]}
        >
          {t.navCollection}
        </Text>
      </Pressable>

      {/* 3. Ana Sayfa (Protruding Active Tab with Crowned House) */}
      <Pressable
        onPress={() => handlePress('home')}
        style={styles.centerTabWrapper}
      >
        <LinearGradient
          colors={
            activeTab === 'home'
              ? ['#39ADFF', '#0D6EFD']
              : ['#1E6BC9', '#0E4899']
          }
          style={styles.centerTabCard}
        >
          <View style={styles.centerCrown}>
            <Crown size={15} color="#FFD52E" fill="#FFD52E" strokeWidth={2} />
          </View>
          <Home size={28} color="#FFE066" fill="#FF6B6B" strokeWidth={2.2} />
          <Text style={styles.centerTabLabel}>{t.navHome}</Text>
        </LinearGradient>
      </Pressable>

      {/* 4. Sıralama */}
      <Pressable
        onPress={() => handlePress('leaderboard')}
        style={[
          styles.tabItem,
          activeTab === 'leaderboard' && styles.activeSideTab,
        ]}
      >
        <Trophy size={25} color="#FFD52E" strokeWidth={2.2} />
        <Text
          style={[
            styles.tabLabel,
            activeTab === 'leaderboard' && styles.tabLabelActive,
          ]}
        >
          {t.navLeaderboard}
        </Text>
      </Pressable>

      {/* 5. Görevler */}
      <Pressable
        onPress={() => handlePress('quests')}
        style={[
          styles.tabItem,
          activeTab === 'quests' && styles.activeSideTab,
        ]}
      >
        <View style={styles.shopIconWrap}>
          <ScrollText size={25} color="#F4E6C8" strokeWidth={2.2} />
          {hasUnclaimedQuests && (
            <View style={styles.questAlertDot}>
              <Text style={styles.questAlertText}>!</Text>
            </View>
          )}
        </View>
        <Text
          style={[
            styles.tabLabel,
            activeTab === 'quests' && styles.tabLabelActive,
          ]}
        >
          {t.navQuests}
        </Text>
      </Pressable>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: Platform.OS === 'ios' ? 92 : 76,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    paddingHorizontal: 6,
    position: 'relative',
  },
  topBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2.5,
    backgroundColor: '#47A8FF',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
    gap: 4,
  },
  shopIconWrap: {
    position: 'relative',
  },
  smallLock: {
    position: 'absolute',
    top: -5,
    right: -7,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#455A64',
    borderWidth: 1.5,
    borderColor: '#CFD8DC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questAlertDot: {
    position: 'absolute',
    top: -4,
    right: -6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FF2A3C',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  questAlertText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#DCEEFF',
  },
  tabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '900',
  },
  activeSideTab: {
    backgroundColor: 'rgba(69, 173, 255, 0.35)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#7CC7FF',
    paddingVertical: 6,
    marginHorizontal: 2,
  },
  tabLabelDisabled: {
    color: '#90A4AE',
  },
  centerTabWrapper: {
    flex: 1.25,
    alignItems: 'center',
    marginTop: -22,
  },
  centerTabCard: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 10,
    paddingBottom: 8,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    borderWidth: 2,
    borderColor: '#7CC7FF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  centerCrown: {
    position: 'absolute',
    top: 3,
    right: 16,
    transform: [{ rotate: '14deg' }],
  },
  centerTabLabel: {
    fontSize: 12,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 2,
  },
});
