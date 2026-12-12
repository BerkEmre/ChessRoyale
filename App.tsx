import React, { useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { NavTabId } from './src/components/home';
import { AiMatchConfig, NoHeartsModal } from './src/components/modals';
import { AiMatchScreen } from './src/screens/AiMatchScreen';
import { CollectionScreen } from './src/screens/CollectionScreen';
import { GameScreen } from './src/screens/GameScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { LeaderboardScreen } from './src/screens/LeaderboardScreen';
import { QuestsScreen } from './src/screens/QuestsScreen';
import { initializeAdMob } from './src/services/adMobService';
import {
  cleanupPurchases,
  initializePurchases,
} from './src/services/purchaseService';
import { feedbackService } from './src/services/feedbackService';
import { useGameStore } from './src/store/useGameStore';

type MainScreen = 'home' | 'collection' | 'leaderboard' | 'quests';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const unlockedLevel = useGameStore((s) => s.unlockedLevel);
  const [activeLevelId, setActiveLevelId] = useState<number | null>(null);
  const [aiMatchConfig, setAiMatchConfig] = useState<AiMatchConfig | null>(null);
  const [activeMainScreen, setActiveMainScreen] = useState<MainScreen>('home');
  const [noHeartsOpen, setNoHeartsOpen] = useState(false);

  useEffect(() => {
    initializeAdMob().catch(() => {});
    initializePurchases().catch(() => {});
    const timer = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
    }, 2000);
    return () => {
      clearTimeout(timer);
      cleanupPurchases();
    };
  }, []);

  const startLevel = (levelId: number) => {
    useGameStore.getState().syncHearts();
    if (useGameStore.getState().hearts <= 0) {
      feedbackService.playWrongMove();
      setNoHeartsOpen(true);
      return;
    }
    setActiveLevelId(levelId);
  };

  const handleSelectTab = (tab: NavTabId) => {
    if (tab === 'home') {
      setActiveMainScreen('home');
    } else if (tab === 'collection') {
      setActiveMainScreen('collection');
    } else if (tab === 'leaderboard') {
      setActiveMainScreen('leaderboard');
    } else if (tab === 'quests') {
      setActiveMainScreen('quests');
    } else {
      setActiveMainScreen('home');
    }
  };

  return (
    <>
      <StatusBar style="light" />
      {aiMatchConfig !== null ? (
        <AiMatchScreen
          playerColor={aiMatchConfig.playerColor}
          difficulty={aiMatchConfig.difficulty}
          onBack={() => setAiMatchConfig(null)}
        />
      ) : activeLevelId !== null ? (
        <GameScreen
          levelId={activeLevelId}
          onBack={() => setActiveLevelId(null)}
          onSelectLevel={startLevel}
        />
      ) : activeMainScreen === 'collection' ? (
        <CollectionScreen onSelectTab={handleSelectTab} />
      ) : activeMainScreen === 'leaderboard' ? (
        <LeaderboardScreen onSelectTab={handleSelectTab} />
      ) : activeMainScreen === 'quests' ? (
        <QuestsScreen
          onSelectTab={handleSelectTab}
          onPlayNextLevel={() => startLevel(unlockedLevel)}
        />
      ) : (
        <HomeScreen
          onPlayLevel={startLevel}
          onStartAiMatch={(config) => setAiMatchConfig(config)}
          onOpenCollection={() => setActiveMainScreen('collection')}
          onOpenLeaderboard={() => setActiveMainScreen('leaderboard')}
          onOpenQuests={() => setActiveMainScreen('quests')}
        />
      )}
      <NoHeartsModal
        visible={noHeartsOpen}
        onClose={() => setNoHeartsOpen(false)}
      />
    </>
  );
}
