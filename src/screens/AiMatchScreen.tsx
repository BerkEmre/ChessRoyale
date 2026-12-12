import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Chess, Square } from 'chess.js';
import { Home, Pause, RotateCcw, Trophy, Undo2 } from 'lucide-react-native';
import { BackgroundPattern } from '../components/home';
import {
  BoardPiece,
  ChessBoard,
  OpponentBanner,
  OpponentMood,
} from '../components/game';
import { PauseModal } from '../components/modals';
import { GameButton, OutlinedText } from '../components/ui';
import { useTranslation } from '../i18n/useTranslation';
import {
  AiDifficulty,
  AiPlayerColor,
  chooseAiMove,
} from '../services/chessAi';
import { feedbackService } from '../services/feedbackService';
import { useGameStore } from '../store/useGameStore';

export interface AiMatchScreenProps {
  playerColor: AiPlayerColor;
  difficulty: AiDifficulty;
  onBack: () => void;
}

type MatchOutcome = 'win' | 'loss' | 'draw';

const DIFFICULTY_LABELS: Record<AiDifficulty, string> = {
  easy: 'Kolay',
  medium: 'Orta',
  hard: 'Zor',
};

function getBoardMatrix(chess: Chess): (BoardPiece | null)[][] {
  return chess.board().map((row) =>
    row.map((cell) => (cell ? { type: cell.type, color: cell.color } : null))
  );
}

export const AiMatchScreen: React.FC<AiMatchScreenProps> = ({
  playerColor,
  difficulty,
  onBack,
}) => {
  const { t, format } = useTranslation();
  const selectedPieceSet = useGameStore((s) => s.selectedPieceSet);
  const selectedBoardTheme = useGameStore((s) => s.selectedBoardTheme);

  const difficultyLabel =
    difficulty === 'easy' ? t.easy : difficulty === 'medium' ? t.medium : t.hard;

  const chessRef = useRef<Chess>(new Chess());
  const botTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [board, setBoard] = useState<(BoardPiece | null)[][]>(() =>
    getBoardMatrix(chessRef.current)
  );
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [validMoves, setValidMoves] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null
  );
  const [turn, setTurn] = useState<AiPlayerColor>('w');
  const [moveCount, setMoveCount] = useState(0);
  const [inCheck, setInCheck] = useState(false);
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [opponentMood, setOpponentMood] = useState<OpponentMood>('idle');
  const [opponentMessage, setOpponentMessage] = useState(
    playerColor === 'w' ? t.aiStartWhite : t.aiStartBlack
  );
  const [isPaused, setIsPaused] = useState(false);
  const [outcome, setOutcome] = useState<MatchOutcome | null>(null);
  const [outcomeReason, setOutcomeReason] = useState('');

  const clearTimers = useCallback(() => {
    if (botTimerRef.current) {
      clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  }, []);

  const evaluateGameOver = useCallback(
    (chess: Chess): boolean => {
      if (!chess.isGameOver()) return false;

      if (chess.isCheckmate()) {
        const winnerIsPlayer = chess.turn() !== playerColor;
        if (winnerIsPlayer) {
          setOutcome('win');
          setOutcomeReason(t.winReason);
          setOpponentMood('worried');
          setOpponentMessage(t.aiMsgWin);
          feedbackService.playVictory();
        } else {
          setOutcome('loss');
          setOutcomeReason(t.lossReason);
          setOpponentMood('laughing');
          setOpponentMessage(t.aiMsgLoss);
          feedbackService.playWrongMove();
        }
      } else {
        setOutcome('draw');
        setOutcomeReason(
          chess.isStalemate() ? t.stalemateReason : t.drawReason
        );
        setOpponentMood('idle');
        setOpponentMessage(t.aiMsgDraw);
      }
      return true;
    },
    [playerColor, t]
  );

  const triggerAiTurn = useCallback(() => {
    const chess = chessRef.current;
    if (chess.isGameOver() || chess.turn() === playerColor) return;

    setIsBotThinking(true);
    setOpponentMessage(t.aiMsgThinking);

    clearTimers();
    botTimerRef.current = setTimeout(() => {
      const currentChess = chessRef.current;
      if (currentChess.isGameOver() || currentChess.turn() === playerColor) {
        setIsBotThinking(false);
        return;
      }

      const aiMove = chooseAiMove(currentChess, difficulty);
      if (!aiMove) {
        setIsBotThinking(false);
        evaluateGameOver(currentChess);
        return;
      }

      currentChess.move(aiMove);
      setBoard(getBoardMatrix(currentChess));
      setLastMove({ from: aiMove.from, to: aiMove.to });
      setTurn(currentChess.turn() as AiPlayerColor);
      setInCheck(currentChess.inCheck());
      setMoveCount((c) => c + 1);
      setIsBotThinking(false);

      if (Boolean(aiMove.captured) || currentChess.inCheck()) {
        feedbackService.playCaptureOrCheck();
      } else {
        feedbackService.playPieceMove();
      }

      if (!evaluateGameOver(currentChess)) {
        if (currentChess.inCheck()) {
          setOpponentMood('laughing');
          setOpponentMessage(t.aiMsgCheck);
        } else if (aiMove.captured) {
          setOpponentMood('laughing');
          setOpponentMessage(t.aiMsgCaptured);
        } else {
          setOpponentMood('idle');
          setOpponentMessage(t.aiMsgYourTurn);
        }
      }
    }, 380);
  }, [clearTimers, difficulty, evaluateGameOver, playerColor, t]);

  const resetMatch = useCallback(() => {
    clearTimers();
    const fresh = new Chess();
    chessRef.current = fresh;
    setBoard(getBoardMatrix(fresh));
    setSelectedSquare(null);
    setValidMoves([]);
    setLastMove(null);
    setTurn('w');
    setMoveCount(0);
    setInCheck(false);
    setIsBotThinking(false);
    setOpponentMood('idle');
    setOpponentMessage(
      playerColor === 'w' ? t.aiStartWhite : t.aiStartBlack
    );
    setIsPaused(false);
    setOutcome(null);
    setOutcomeReason('');

    if (playerColor === 'b') {
      triggerAiTurn();
    }
  }, [clearTimers, playerColor, triggerAiTurn]);

  useEffect(() => {
    resetMatch();
    return () => clearTimers();
  }, [resetMatch, clearTimers]);

  const handlePressSquare = (square: string) => {
    if (isBotThinking || isPaused || outcome !== null) return;

    const chess = chessRef.current;
    if (chess.turn() !== playerColor) return;

    const pieceAtSquare = chess.get(square as Square);

    if (pieceAtSquare && pieceAtSquare.color === playerColor) {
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

    if (!selectedSquare || !validMoves.includes(square)) {
      setSelectedSquare(null);
      setValidMoves([]);
      return;
    }

    const moveResult = chess.move({
      from: selectedSquare,
      to: square,
      promotion: 'q',
    });

    if (!moveResult) return;

    setBoard(getBoardMatrix(chess));
    setLastMove({ from: selectedSquare, to: square });
    setSelectedSquare(null);
    setValidMoves([]);
    setTurn(chess.turn() as AiPlayerColor);
    setInCheck(chess.inCheck());
    setMoveCount((c) => c + 1);

    if (Boolean(moveResult.captured) || chess.inCheck()) {
      feedbackService.playCaptureOrCheck();
    } else {
      feedbackService.playPieceMove();
    }

    if (evaluateGameOver(chess)) return;

    if (chess.inCheck()) {
      setOpponentMood('worried');
    } else if (moveResult.captured) {
      setOpponentMood('worried');
    } else {
      setOpponentMood('idle');
    }

    triggerAiTurn();
  };

  const handleUndo = () => {
    if (isBotThinking || outcome !== null) return;
    const chess = chessRef.current;
    const history = chess.history();
    if (history.length === 0) return;

    // Undo AI's move and player's move so it returns to player's turn
    if (chess.turn() === playerColor && history.length >= 2) {
      chess.undo();
      chess.undo();
      setMoveCount((c) => Math.max(0, c - 2));
    } else if (playerColor === 'w' && history.length === 1) {
      return;
    } else {
      chess.undo();
      setMoveCount((c) => Math.max(0, c - 1));
    }

    setBoard(getBoardMatrix(chess));
    setSelectedSquare(null);
    setValidMoves([]);
    setLastMove(null);
    setTurn(chess.turn() as AiPlayerColor);
    setInCheck(chess.inCheck());
    setOpponentMood('idle');
    setOpponentMessage(t.aiMsgUndone);
    feedbackService.playButtonPress();
  };

  const isPlayerTurn = turn === playerColor && !isBotThinking && outcome === null;
  const canUndo =
    !isBotThinking &&
    outcome === null &&
    chessRef.current.history().length >= (playerColor === 'b' ? 3 : 2);

  return (
    <BackgroundPattern topColor="#283593" bottomColor="#5C6BC0">
      <SafeAreaView style={styles.safeArea}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <GameButton
            variant="blue"
            size="sm"
            borderRadius={14}
            onPress={() => {
              feedbackService.playButtonPress();
              setIsPaused(true);
            }}
            contentStyle={styles.iconBtnContent}
          >
            <Pause size={20} color="#FFFFFF" fill="#FFFFFF" strokeWidth={2.5} />
          </GameButton>

          <LinearGradient
            colors={['#6D28D9', '#4C1D95']}
            style={styles.matchBanner}
          >
            <OutlinedText
              text={t.aiTitle}
              fontSize={17}
              strokeWidth={3.6}
              width={150}
              height={26}
            />
            <Text style={styles.matchSubText}>
              {difficultyLabel} • {playerColor === 'w' ? t.white : t.black}
            </Text>
          </LinearGradient>

          <GameButton
            variant="yellow"
            size="sm"
            borderRadius={14}
            onPress={() => {
              feedbackService.playButtonPress();
              resetMatch();
            }}
            contentStyle={styles.iconBtnContent}
          >
            <RotateCcw size={20} color="#FFFFFF" strokeWidth={2.8} />
          </GameButton>
        </View>

        {/* Turn & Status Row */}
        <View style={styles.statusRow}>
          <View
            style={[
              styles.turnBadge,
              isPlayerTurn ? styles.turnBadgeActive : styles.turnBadgeAi,
            ]}
          >
            <View
              style={[
                styles.turnDot,
                turn === 'w' ? styles.turnDotWhite : styles.turnDotBlack,
              ]}
            />
            <Text style={styles.turnText}>
              {outcome !== null
                ? t.matchOver
                : isPlayerTurn
                ? t.yourTurn
                : t.aiThinking}
            </Text>
          </View>

          {inCheck && outcome === null && (
            <View style={styles.checkBadge}>
              <Text style={styles.checkBadgeText}>{t.checkShout}</Text>
            </View>
          )}

          <View style={styles.movesBadge}>
            <Text style={styles.movesText}>
              {format(t.moveCount, { count: moveCount })}
            </Text>
          </View>
        </View>

        {/* Opponent Banner */}
        <OpponentBanner mood={opponentMood} message={opponentMessage} />

        {/* Chess Board */}
        <View style={styles.boardSection}>
          <ChessBoard
            board={board}
            selectedSquare={selectedSquare}
            validMoves={validMoves}
            lastMove={lastMove}
            hintMove={null}
            shakeTrigger={0}
            disabled={!isPlayerTurn}
            pieceSetId={selectedPieceSet}
            boardThemeId={selectedBoardTheme}
            playerColor={playerColor}
            flipped={playerColor === 'b'}
            onPressSquare={handlePressSquare}
          />
        </View>

        {/* Bottom Controls */}
        <View style={styles.controlsRow}>
          <GameButton
            title={t.undo}
            variant="yellow"
            size="md"
            disabled={!canUndo}
            leftIcon={<Undo2 size={20} color="#FFFFFF" strokeWidth={3} />}
            onPress={handleUndo}
            style={styles.actionBtn}
          />
          <GameButton
            title={t.newMatch}
            variant="blue"
            size="md"
            leftIcon={<RotateCcw size={20} color="#FFFFFF" strokeWidth={2.8} />}
            onPress={() => {
              feedbackService.playButtonPress();
              resetMatch();
            }}
            style={styles.actionBtn}
          />
        </View>
      </SafeAreaView>

      {/* Pause Modal */}
      <PauseModal
        visible={isPaused}
        onResume={() => setIsPaused(false)}
        onRestart={() => {
          setIsPaused(false);
          resetMatch();
        }}
        onGoHome={() => {
          setIsPaused(false);
          clearTimers();
          onBack();
        }}
      />

      {/* Match Result Modal */}
      <Modal
        visible={outcome !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {}}
      >
        <View style={styles.resultBackdrop}>
          <LinearGradient
            colors={
              outcome === 'win'
                ? ['#1E88E5', '#0D47A1']
                : outcome === 'loss'
                ? ['#7F1D1D', '#450A0A']
                : ['#334155', '#1E293B']
            }
            style={styles.resultCard}
          >
            <View style={styles.resultIconCircle}>
              <Trophy
                size={34}
                color={
                  outcome === 'win'
                    ? '#FFD52E'
                    : outcome === 'loss'
                    ? '#FCA5A5'
                    : '#CBD5E1'
                }
                strokeWidth={2.4}
              />
            </View>

            <OutlinedText
              text={
                outcome === 'win'
                  ? t.youWon
                  : outcome === 'loss'
                  ? t.youLost
                  : t.draw
              }
              fontSize={26}
              strokeWidth={4.5}
              width={240}
              height={38}
            />

            <Text style={styles.resultDesc}>{outcomeReason}</Text>

            <View style={styles.resultButtons}>
              <GameButton
                title={t.playAgain}
                variant="green"
                size="md"
                leftIcon={<RotateCcw size={18} color="#FFFFFF" strokeWidth={2.8} />}
                onPress={() => {
                  feedbackService.playButtonPress();
                  resetMatch();
                }}
                style={styles.resultBtn}
              />
              <GameButton
                title={t.mainMenu}
                variant="blue"
                size="md"
                leftIcon={<Home size={18} color="#FFFFFF" strokeWidth={2.8} />}
                onPress={() => {
                  feedbackService.playButtonPress();
                  clearTimers();
                  onBack();
                }}
                style={styles.resultBtn}
              />
            </View>
          </LinearGradient>
        </View>
      </Modal>
    </BackgroundPattern>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  iconBtnContent: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  matchBanner: {
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: '#FFD52E',
    paddingHorizontal: 16,
    paddingVertical: 5,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
    elevation: 6,
  },
  matchSubText: {
    color: '#EDE9FE',
    fontSize: 11.5,
    fontWeight: '800',
    marginTop: -2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  turnBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1.5,
  },
  turnBadgeActive: {
    backgroundColor: 'rgba(22, 163, 74, 0.28)',
    borderColor: '#4ADE80',
  },
  turnBadgeAi: {
    backgroundColor: 'rgba(109, 40, 217, 0.35)',
    borderColor: '#C4B5FD',
  },
  turnDot: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    borderWidth: 1.5,
  },
  turnDotWhite: {
    backgroundColor: '#FFFFFF',
    borderColor: '#CBD5E1',
  },
  turnDotBlack: {
    backgroundColor: '#1E293B',
    borderColor: '#94A3B8',
  },
  turnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '800',
  },
  checkBadge: {
    backgroundColor: '#DC2626',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1.5,
    borderColor: '#FCA5A5',
  },
  checkBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  movesBadge: {
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1.5,
    borderColor: 'rgba(148, 163, 184, 0.45)',
  },
  movesText: {
    color: '#E2E8F0',
    fontSize: 12.5,
    fontWeight: '800',
  },
  boardSection: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 8,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  actionBtn: {
    flex: 1,
    maxWidth: 165,
  },
  resultBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 48, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  resultCard: {
    width: '100%',
    maxWidth: 330,
    borderRadius: 26,
    borderWidth: 3,
    borderColor: '#7CC7FF',
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 14,
  },
  resultIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  resultDesc: {
    color: '#EAF4FF',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  resultButtons: {
    width: '100%',
    gap: 10,
  },
  resultBtn: {
    width: '100%',
  },
});
