import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path, Polygon } from 'react-native-svg';
import { Chess, Square } from 'chess.js';
import {
  Lightbulb,
  Pause,
  PlayCircle,
  RotateCcw,
  Undo2,
} from 'lucide-react-native';
import { BackgroundPattern } from '../components/home';
import {
  BoardPiece,
  ChessBoard,
  OpponentBanner,
  OpponentMood,
  VictoryModal,
} from '../components/game';
import { NoHeartsModal, PauseModal } from '../components/modals';
import { GameButton, OutlinedText } from '../components/ui';
import {
  localizeLevelDescription,
  localizeLevelTitle,
} from '../i18n/dataLocalization';
import { useTranslation } from '../i18n/useTranslation';
import {
  recordLevelCompletionForInterstitial,
  showPendingInterstitialIfReady,
  showRewardedAd,
} from '../services/adMobService';
import { feedbackService } from '../services/feedbackService';
import { LEVELS } from '../data/levels';
import { getWorldForLevel } from '../theme/worlds';
import {
  HEART_REGEN_INTERVAL_MS,
  MAX_HEARTS,
  useGameStore,
} from '../store/useGameStore';
import { COLORS } from '../theme/colors';

export interface GameScreenProps {
  levelId: number;
  onBack: () => void;
  onSelectLevel?: (nextLevelId: number) => void;
}

const HINT_COST = 250;

function formatRegenCountdown(lastHeartLostAt: number | null, now: number): string {
  if (!lastHeartLostAt) return 'Dolu';
  const elapsed = Math.max(0, now - lastHeartLostAt);
  const remainingMs = Math.max(
    0,
    HEART_REGEN_INTERVAL_MS - (elapsed % HEART_REGEN_INTERVAL_MS)
  );
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function getBoardMatrix(chess: Chess): (BoardPiece | null)[][] {
  return chess.board().map((row) =>
    row.map((cell) => (cell ? { type: cell.type, color: cell.color } : null))
  );
}

export const GameScreen: React.FC<GameScreenProps> = ({
  levelId,
  onBack,
  onSelectLevel,
}) => {
  const { t, lang, format } = useTranslation();
  const level = useMemo(
    () => LEVELS.find((l) => l.id === levelId) ?? LEVELS[0],
    [levelId]
  );
  const hasNextLevel = level.id < LEVELS.length;

  const gold = useGameStore((s) => s.gold);
  const hearts = useGameStore((s) => s.hearts);
  const lastHeartLostAt = useGameStore((s) => s.lastHeartLostAt);
  const syncHearts = useGameStore((s) => s.syncHearts);
  const loseHeart = useGameStore((s) => s.loseHeart);
  const spendGold = useGameStore((s) => s.spendGold);
  const completeLevel = useGameStore((s) => s.completeLevel);
  const selectedPieceSet = useGameStore((s) => s.selectedPieceSet);
  const selectedBoardTheme = useGameStore((s) => s.selectedBoardTheme);

  const chessRef = useRef<Chess>(new Chess(level.fen));
  const botTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const winTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [board, setBoard] = useState<(BoardPiece | null)[][]>(() =>
    getBoardMatrix(chessRef.current)
  );
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [validMoves, setValidMoves] = useState<string[]>([]);
  const [solutionStep, setSolutionStep] = useState(0);
  const [playerMovesUsed, setPlayerMovesUsed] = useState(0);
  const [isOnSolutionPath, setIsOnSolutionPath] = useState(true);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [hintMove, setHintMove] = useState<{ from: string; to: string } | null>(null);
  const [shakeTrigger, setShakeTrigger] = useState(0);
  const [mistakes, setMistakes] = useState(0);

  const [opponentMood, setOpponentMood] = useState<OpponentMood>('idle');
  const [opponentMessage, setOpponentMessage] = useState('Hamleni yap bakalım!');
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [showRetryPrompt, setShowRetryPrompt] = useState(false);
  const [isVictory, setIsVictory] = useState(false);
  const [earnedStars, setEarnedStars] = useState(3);
  const [isPaused, setIsPaused] = useState(false);
  const [goldAlertVisible, setGoldAlertVisible] = useState(false);
  const [isLoadingHintAd, setIsLoadingHintAd] = useState(false);
  const [hintAdError, setHintAdError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const clearTimers = useCallback(() => {
    if (botTimerRef.current) {
      clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
    if (winTimerRef.current) {
      clearTimeout(winTimerRef.current);
      winTimerRef.current = null;
    }
  }, []);

  const resetPuzzle = useCallback(() => {
    clearTimers();
    const fresh = new Chess(level.fen);
    chessRef.current = fresh;
    setBoard(getBoardMatrix(fresh));
    setSelectedSquare(null);
    setValidMoves([]);
    setSolutionStep(0);
    setPlayerMovesUsed(0);
    setIsOnSolutionPath(true);
    setLastMove(null);
    setHintMove(null);
    setMistakes(0);
    setOpponentMood('idle');
    setOpponentMessage('Hamleni yap bakalım!');
    setIsBotThinking(false);
    setShowRetryPrompt(false);
    setIsVictory(false);
    setIsPaused(false);
  }, [clearTimers, level.fen]);

  useEffect(() => {
    resetPuzzle();
    return () => clearTimers();
  }, [level.id, resetPuzzle, clearTimers]);

  useEffect(() => {
    syncHearts();
    if (hearts >= MAX_HEARTS) return;
    const interval = setInterval(() => {
      const current = Date.now();
      setNow(current);
      syncHearts(current);
    }, 1000);
    return () => clearInterval(interval);
  }, [hearts, lastHeartLostAt, syncHearts]);

  const heartLabel =
    hearts >= MAX_HEARTS ? t.full : formatRegenCountdown(lastHeartLostAt, now);
  const isOutOfHearts = hearts <= 0 && !isVictory;

  const maxPlayerMoves = Math.ceil(level.solution.length / 2);
  const remainingPlayerMoves = isVictory
    ? 0
    : Math.max(0, maxPlayerMoves - playerMovesUsed);
  const playerColor = useMemo(
    () => new Chess(level.fen).turn(),
    [level.fen]
  );
  const isWhitePlayer = playerColor === 'w';

  const handlePressSquare = (square: string) => {
    if (
      isBotThinking ||
      isVictory ||
      isPaused ||
      showRetryPrompt ||
      isOutOfHearts
    ) {
      return;
    }

    const chess = chessRef.current;
    const pieceAtSquare = chess.get(square as Square);

    // Selecting a friendly White piece
    if (pieceAtSquare && pieceAtSquare.color === chess.turn()) {
      if (selectedSquare === square) {
        setSelectedSquare(null);
        setValidMoves([]);
        return;
      }
      const moves = chess.moves({ square: square as Square, verbose: true });
      setSelectedSquare(square);
      setValidMoves(moves.map((m) => m.to));
      feedbackService.playSelection();
      return;
    }

    // Attempting a move to target square
    if (!selectedSquare || !validMoves.includes(square)) {
      setSelectedSquare(null);
      setValidMoves([]);
      return;
    }

    const expectedUci = level.solution[solutionStep];

    const moveResult = chess.move({
      from: selectedSquare,
      to: square,
      promotion: 'q',
    });

    if (!moveResult) return;

    const playedUci = `${moveResult.from}${moveResult.to}${moveResult.promotion ?? ''}`;
    const nextMovesUsed = playerMovesUsed + 1;
    const stillOnPath = isOnSolutionPath && playedUci === expectedUci;
    const isSolved =
      chess.isCheckmate() ||
      (stillOnPath && solutionStep + 1 >= level.solution.length);

    setBoard(getBoardMatrix(chess));
    setLastMove({ from: selectedSquare, to: square });
    setSelectedSquare(null);
    setValidMoves([]);
    setHintMove(null);
    setPlayerMovesUsed(nextMovesUsed);
    setIsOnSolutionPath(stillOnPath);

    if (isSolved) {
      setOpponentMood('worried');
      setOpponentMessage('Eyvah, bunu beklemiyordum!');
      feedbackService.playVictory();

      const stars = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
      setEarnedStars(stars);
      completeLevel(level.id, stars, level.rewardGold);
      recordLevelCompletionForInterstitial();
      winTimerRef.current = setTimeout(() => {
        setIsVictory(true);
      }, 450);
      return;
    }

    // Move budget exhausted without solving the puzzle -> now show failure!
    if (nextMovesUsed >= maxPlayerMoves) {
      setShakeTrigger((n) => n + 1);
      setMistakes((m) => m + 1);
      loseHeart();
      setOpponentMood('laughing');
      setOpponentMessage('Olmadı! Hamle hakkın bitti.');
      setShowRetryPrompt(true);
      feedbackService.playWrongMove();
      return;
    }

    const isCaptureOrCheck = Boolean(moveResult.captured) || chess.inCheck();

    // Player still has moves left: let opponent respond after 400ms
    if (stillOnPath) {
      setOpponentMood('worried');
      setOpponentMessage('Eyvah, bunu beklemiyordum!');
    } else {
      setOpponentMood('idle');
      setOpponentMessage('Devam et bakalım...');
    }

    if (isCaptureOrCheck) {
      feedbackService.playCaptureOrCheck();
    } else {
      feedbackService.playPieceMove();
    }

    setIsBotThinking(true);
    botTimerRef.current = setTimeout(() => {
      if (stillOnPath && solutionStep + 1 < level.solution.length) {
        const replyUci = level.solution[solutionStep + 1];
        const from = replyUci.slice(0, 2);
        const to = replyUci.slice(2, 4);
        const promotion = replyUci[4] || 'q';
        const botMove = chess.move({ from, to, promotion });
        setBoard(getBoardMatrix(chess));
        setLastMove({ from, to });
        setSolutionStep(solutionStep + 2);
        setIsBotThinking(false);
        if (botMove && (Boolean(botMove.captured) || chess.inCheck())) {
          feedbackService.playCaptureOrCheck();
        } else {
          feedbackService.playPieceMove();
        }
        return;
      }

      // Off-solution path: pick a legal defensive reply for Black
      const legalReplies = chess.moves({ verbose: true });
      if (legalReplies.length === 0) {
        // Stalemate or no moves left without checkmate -> fail
        setShakeTrigger((n) => n + 1);
        setMistakes((m) => m + 1);
        loseHeart();
        setOpponentMood('laughing');
        setOpponentMessage('Olmadı! Şah mat yapamadın.');
        setShowRetryPrompt(true);
        setIsBotThinking(false);
        feedbackService.playWrongMove();
        return;
      }

      const captureReply = legalReplies.find((m) => Boolean(m.captured));
      const chosenReply = captureReply ?? legalReplies[0];
      chess.move(chosenReply);
      setBoard(getBoardMatrix(chess));
      setLastMove({ from: chosenReply.from, to: chosenReply.to });
      setIsBotThinking(false);
      if (Boolean(chosenReply.captured) || chess.inCheck()) {
        feedbackService.playCaptureOrCheck();
      } else {
        feedbackService.playPieceMove();
      }
    }, 400);
  };

  const handleRetryAfterMistake = () => {
    if (useGameStore.getState().hearts <= 0) return;
    clearTimers();
    const fresh = new Chess(level.fen);
    chessRef.current = fresh;
    setBoard(getBoardMatrix(fresh));
    setSelectedSquare(null);
    setValidMoves([]);
    setSolutionStep(0);
    setPlayerMovesUsed(0);
    setIsOnSolutionPath(true);
    setLastMove(null);
    setHintMove(null);
    setShowRetryPrompt(false);
    setIsBotThinking(false);
    setOpponentMood('idle');
    setOpponentMessage('Hamleni yap bakalım!');
  };

  const handleUndo = () => {
    if (isBotThinking || isVictory || isOutOfHearts) return;
    if (showRetryPrompt) {
      handleRetryAfterMistake();
      return;
    }
    resetPuzzle();
  };

  const applyHintMove = (expectedUci: string) => {
    if (!isOnSolutionPath) {
      handleRetryAfterMistake();
    }

    setHintMove({
      from: expectedUci.slice(0, 2),
      to: expectedUci.slice(2, 4),
    });
    feedbackService.playCaptureOrCheck();
  };

  const handleHint = () => {
    if (isBotThinking || isVictory || showRetryPrompt || isOutOfHearts) return;
    const targetStep = isOnSolutionPath ? solutionStep : 0;
    const expectedUci = level.solution[targetStep];
    if (!expectedUci) return;

    if (hintMove) return; // Already showing hint for current move

    if (!spendGold(HINT_COST)) {
      setHintAdError(null);
      setGoldAlertVisible(true);
      return;
    }

    applyHintMove(expectedUci);
  };

  const handleWatchAdForHint = async () => {
    if (isLoadingHintAd) return;
    const targetStep = isOnSolutionPath ? solutionStep : 0;
    const expectedUci = level.solution[targetStep];
    if (!expectedUci) return;

    setHintAdError(null);
    setIsLoadingHintAd(true);
    try {
      const result = await showRewardedAd();
      if (result.earned) {
        setGoldAlertVisible(false);
        applyHintMove(expectedUci);
      } else if (result.error) {
        setHintAdError(t.adUnavailable);
      }
    } finally {
      setIsLoadingHintAd(false);
    }
  };

  const handleNextLevel = async () => {
    setIsVictory(false);
    await showPendingInterstitialIfReady();
    if (hasNextLevel && onSelectLevel) {
      onSelectLevel(level.id + 1);
    } else {
      onBack();
    }
  };

  const handleVictoryReplay = async () => {
    setIsVictory(false);
    await showPendingInterstitialIfReady();
    resetPuzzle();
  };

  const handleVictoryGoHome = async () => {
    setIsVictory(false);
    await showPendingInterstitialIfReady();
    onBack();
  };

  const levelWorld = getWorldForLevel(level.id);

  return (
    <BackgroundPattern
      topColor={levelWorld.gradientTop}
      bottomColor={levelWorld.gradientBottom}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* 1. Top Bar: Pause + Gold-Framed Level Title + Hearts */}
        <View style={styles.topBar}>
          <GameButton
            variant="blue"
            size="sm"
            borderRadius={14}
            onPress={() => setIsPaused(true)}
            contentStyle={styles.pauseBtnContent}
          >
            <Pause size={20} color="#FFFFFF" fill="#FFFFFF" strokeWidth={2.5} />
          </GameButton>

          {/* Gold-framed Level Banner */}
          <LinearGradient
            colors={['#2585F5', '#0D47A1']}
            style={styles.levelBanner}
          >
            <OutlinedText
              text={`${t.levelPrefix} ${level.id}`}
              fontSize={18}
              strokeWidth={3.8}
              width={150}
              height={30}
            />
            <Text style={styles.levelGoalText} numberOfLines={1}>
              {localizeLevelTitle(level.title, lang)}
            </Text>
          </LinearGradient>

          {/* Hearts + Gold Column */}
          <View style={styles.rightResourceColumn}>
            <View style={styles.heartCapsule}>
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
                <View style={styles.heartCountOverlay}>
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
                fontSize={12.5}
                strokeWidth={2.8}
                shadowOffsetY={1}
                align="left"
                width={hearts >= MAX_HEARTS ? 40 : 54}
                height={20}
              />
            </View>

            <View style={styles.goldCapsule}>
              <Svg width={18} height={18} viewBox="0 0 28 28">
                <Circle
                  cx={14}
                  cy={14}
                  r={12}
                  fill={COLORS.goldMain}
                  stroke={COLORS.goldDark}
                  strokeWidth={2.4}
                />
                <Circle
                  cx={14}
                  cy={14}
                  r={8}
                  fill="none"
                  stroke="#FFF3B0"
                  strokeWidth={1.6}
                />
              </Svg>
              <OutlinedText
                text={gold.toLocaleString('tr-TR')}
                fontSize={12}
                strokeWidth={2.6}
                shadowOffsetY={1}
                align="left"
                width={52}
                height={18}
              />
            </View>
          </View>
        </View>

        {/* Level Description & Turn/Moves Status */}
        <View style={styles.descriptionPill}>
          <Text style={styles.descriptionText}>
            {localizeLevelDescription(level.description, lang)}
          </Text>
        </View>

        <View style={styles.statusRow}>
          <View
            style={[
              styles.turnBadge,
              isWhitePlayer ? styles.turnBadgeWhite : styles.turnBadgeBlack,
            ]}
          >
            <View
              style={[
                styles.turnDot,
                isWhitePlayer ? styles.turnDotWhite : styles.turnDotBlack,
              ]}
            />
            <Text
              style={[
                styles.turnBadgeText,
                isWhitePlayer
                  ? styles.turnBadgeTextWhite
                  : styles.turnBadgeTextBlack,
              ]}
            >
              {isWhitePlayer ? t.whiteToPlay : t.blackToPlay}
            </Text>
          </View>

          <View style={styles.movesBadge}>
            <Text style={styles.movesBadgeText}>
              {format(t.movesLeft, { count: remainingPlayerMoves })}
            </Text>
          </View>
        </View>

        {/* 2. Opponent Area ("Kara Şah") */}
        <OpponentBanner mood={opponentMood} message={opponentMessage} />

        {/* 3. 8x8 Cartoon Chess Board */}
        <View style={styles.boardSection}>
          <ChessBoard
            board={board}
            selectedSquare={selectedSquare}
            validMoves={validMoves}
            lastMove={lastMove}
            hintMove={hintMove}
            shakeTrigger={shakeTrigger}
            disabled={isBotThinking || isVictory || showRetryPrompt || isOutOfHearts}
            pieceSetId={selectedPieceSet}
            boardThemeId={selectedBoardTheme}
            playerColor={playerColor}
            onPressSquare={handlePressSquare}
          />

          {/* Retry Banner when move budget runs out without solving */}
          {showRetryPrompt && (
            <View style={styles.retryBanner}>
              <View style={styles.failWarningPill}>
                <Text style={styles.failWarningText}>{t.outOfMoves}</Text>
              </View>
              <GameButton
                title={t.retry}
                variant="red"
                size="sm"
                leftIcon={<RotateCcw size={17} color="#FFFFFF" strokeWidth={2.8} />}
                onPress={handleRetryAfterMistake}
              />
            </View>
          )}
        </View>

        {/* 5. Bottom Controls: Yellow Geri Al & Purple İpucu (50 Gold) */}
        <View style={styles.controlsRow}>
          <GameButton
            title={t.undo}
            variant="yellow"
            size="md"
            leftIcon={<Undo2 size={22} color="#FFFFFF" strokeWidth={3} />}
            onPress={handleUndo}
            style={styles.actionBtn}
          />

          <View style={styles.hintBtnWrap}>
            {/* 50 Gold Price Tag */}
            <View style={styles.priceBadge}>
              <Text style={styles.priceText}>{HINT_COST}</Text>
              <Svg width={15} height={15} viewBox="0 0 28 28">
                <Circle
                  cx={14}
                  cy={14}
                  r={12}
                  fill={COLORS.goldMain}
                  stroke={COLORS.goldDark}
                  strokeWidth={2.4}
                />
              </Svg>
            </View>

            <GameButton
              title={t.hint}
              variant="purple"
              size="md"
              leftIcon={<Lightbulb size={22} color="#FFF3B0" strokeWidth={2.8} />}
              onPress={handleHint}
              style={styles.fullWidth}
            />
          </View>
        </View>
      </SafeAreaView>

      {/* Victory Modal with Confetti & Stars */}
      <VictoryModal
        visible={isVictory}
        levelId={level.id}
        stars={earnedStars}
        rewardGold={level.rewardGold}
        hasNextLevel={hasNextLevel}
        onNextLevel={handleNextLevel}
        onReplay={handleVictoryReplay}
        onGoHome={handleVictoryGoHome}
      />

      {/* Pause Modal */}
      <PauseModal
        visible={isPaused && !isOutOfHearts}
        onResume={() => setIsPaused(false)}
        onRestart={() => {
          if (useGameStore.getState().hearts <= 0) {
            setIsPaused(false);
            return;
          }
          resetPuzzle();
        }}
        onGoHome={() => {
          setIsPaused(false);
          onBack();
        }}
      />

      {/* Out of Hearts Modal */}
      <NoHeartsModal
        visible={isOutOfHearts}
        onGoHome={() => {
          setIsPaused(false);
          onBack();
        }}
      />

      {/* Insufficient Gold Modal */}
      <Modal
        visible={goldAlertVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setGoldAlertVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setGoldAlertVisible(false)}
        >
          <Pressable
            style={styles.pauseCardWrap}
            onPress={(e) => e.stopPropagation()}
          >
            <LinearGradient
              colors={['#2585F5', '#0D47A1']}
              style={styles.pauseCard}
            >
              <OutlinedText
                text={t.notEnoughGoldTitle}
                fontSize={22}
                strokeWidth={4}
                width={240}
                height={32}
              />
              <Text style={styles.goldAlertDesc}>
                {format(t.notEnoughGoldDesc, { cost: HINT_COST })}
              </Text>
              {hintAdError ? (
                <Text style={styles.hintAdErrorText}>{hintAdError}</Text>
              ) : null}
              <View style={styles.goldModalBtns}>
                <GameButton
                  title={isLoadingHintAd ? t.adLoading : t.watchAdHint}
                  variant="green"
                  size="sm"
                  disabled={isLoadingHintAd}
                  leftIcon={
                    <PlayCircle size={17} color="#FFFFFF" strokeWidth={2.6} />
                  }
                  onPress={handleWatchAdForHint}
                />
                <GameButton
                  title={t.ok}
                  variant="blue"
                  size="sm"
                  onPress={() => setGoldAlertVisible(false)}
                  style={styles.okGoldBtn}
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
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 6,
    gap: 8,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  pauseBtnContent: {
    paddingHorizontal: 11,
    paddingVertical: 10,
  },
  levelBanner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 18,
    borderWidth: 2.5,
    borderColor: '#FFD52E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
  },
  levelGoalText: {
    color: '#FFF3B0',
    fontSize: 12,
    fontWeight: '900',
    marginTop: 3,
  },
  descriptionPill: {
    alignSelf: 'center',
    marginHorizontal: 16,
    marginBottom: 6,
    backgroundColor: 'rgba(6, 32, 84, 0.58)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(130, 200, 255, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  descriptionText: {
    color: '#EAF4FF',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    gap: 10,
  },
  turnBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 2,
    paddingHorizontal: 11,
    paddingVertical: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 3,
  },
  turnBadgeWhite: {
    backgroundColor: '#FFF5DC',
    borderColor: '#6E4219',
  },
  turnBadgeBlack: {
    backgroundColor: '#3D354F',
    borderColor: '#181324',
  },
  turnDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  turnDotWhite: {
    backgroundColor: '#FFFFFF',
    borderColor: '#6E4219',
  },
  turnDotBlack: {
    backgroundColor: '#1E182B',
    borderColor: '#D1C4E9',
  },
  turnBadgeText: {
    fontSize: 12,
    fontWeight: '900',
  },
  turnBadgeTextWhite: {
    color: '#4A2B0F',
  },
  turnBadgeTextBlack: {
    color: '#FFFFFF',
  },
  movesBadge: {
    backgroundColor: '#FFB41F',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#8F4E00',
    paddingHorizontal: 10,
    paddingVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 3,
  },
  movesBadgeText: {
    color: '#4A2400',
    fontSize: 12,
    fontWeight: '900',
  },
  rightResourceColumn: {
    alignItems: 'flex-end',
    gap: 4,
  },
  heartCapsule: {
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
  goldCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.capsuleBg,
    borderWidth: 1.5,
    borderColor: COLORS.capsuleBorder,
    borderRadius: 14,
    paddingVertical: 3,
    paddingLeft: 6,
    paddingRight: 8,
    gap: 5,
  },
  heartIconWrap: {
    position: 'relative',
    width: 34,
    height: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartCountOverlay: {
    position: 'absolute',
    top: 0,
    bottom: 6,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  retryBanner: {
    position: 'absolute',
    bottom: 8,
    zIndex: 10,
    alignItems: 'center',
    gap: 6,
  },
  failWarningPill: {
    backgroundColor: 'rgba(130, 12, 28, 0.92)',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FF8A95',
    paddingHorizontal: 14,
    paddingVertical: 5,
  },
  failWarningText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 18,
    paddingBottom: 20,
    paddingTop: 8,
    gap: 14,
  },
  actionBtn: {
    flex: 1,
  },
  hintBtnWrap: {
    flex: 1,
    position: 'relative',
  },
  fullWidth: {
    width: '100%',
  },
  priceBadge: {
    position: 'absolute',
    top: -12,
    right: 10,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFF3B0',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#9E5E00',
    paddingHorizontal: 7,
    paddingVertical: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 2,
    elevation: 4,
  },
  priceText: {
    color: '#5C3100',
    fontSize: 12,
    fontWeight: '900',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 48, 0.76)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  pauseCardWrap: {
    width: '100%',
    maxWidth: 320,
  },
  pauseCard: {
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
  pauseBtns: {
    width: '100%',
    gap: 10,
    marginTop: 18,
  },
  goldAlertDesc: {
    marginTop: 12,
    marginBottom: 16,
    color: '#EAF4FF',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },
  hintAdErrorText: {
    color: '#FFD52E',
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  goldModalBtns: {
    width: '100%',
    gap: 10,
  },
  okGoldBtn: {
    minWidth: 130,
  },
});
