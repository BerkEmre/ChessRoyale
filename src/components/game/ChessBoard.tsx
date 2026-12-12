import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Line, Polygon } from 'react-native-svg';
import {
  BoardThemeId,
  PieceSetId,
  getBoardThemeById,
} from '../../data/cosmetics';
import { ChessPiece, PieceColor, PieceType } from './ChessPiece';

const FRAME_PADDING = 10;

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

export interface BoardPiece {
  type: PieceType;
  color: PieceColor;
}

export interface ChessBoardProps {
  board: (BoardPiece | null)[][];
  selectedSquare: string | null;
  validMoves: string[];
  lastMove: { from: string; to: string } | null;
  hintMove: { from: string; to: string } | null;
  shakeTrigger: number;
  disabled?: boolean;
  pieceSetId?: PieceSetId;
  boardThemeId?: BoardThemeId;
  playerColor?: PieceColor;
  flipped?: boolean;
  onPressSquare: (square: string) => void;
}

function squareToCoords(
  square: string,
  flipped = false
): { row: number; col: number } {
  const rawCol = FILES.indexOf(square[0] as (typeof FILES)[number]);
  const rawRow = RANKS.indexOf(square[1] as (typeof RANKS)[number]);
  return flipped
    ? { row: 7 - rawRow, col: 7 - rawCol }
    : { row: rawRow, col: rawCol };
}

const CornerBracket: React.FC<{
  position: 'tl' | 'tr' | 'bl' | 'br';
}> = ({ position }) => {
  const posStyle = {
    tl: { top: -2, left: -2, borderTopLeftRadius: 16 },
    tr: { top: -2, right: -2, borderTopRightRadius: 16 },
    bl: { bottom: -2, left: -2, borderBottomLeftRadius: 16 },
    br: { bottom: -2, right: -2, borderBottomRightRadius: 16 },
  }[position];

  return (
    <View style={[styles.cornerBracket, posStyle]}>
      <Svg width={14} height={14} viewBox="0 0 24 24">
        <Polygon
          points="12,2 15,8.5 22,9.3 16.8,14 18.2,21 12,17.5 5.8,21 7.2,14 2,9.3 9,8.5"
          fill="#FFF3B0"
          stroke="#9E5E00"
          strokeWidth={1.6}
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
};

const AnimatedPieceCell: React.FC<{
  piece: BoardPiece;
  square: string;
  isJustMoved: boolean;
  fromSquare: string | null;
  isSelected: boolean;
  isHappy: boolean;
  pieceSetId: PieceSetId;
  flipped: boolean;
  squareSize: number;
}> = ({
  piece,
  square,
  isJustMoved,
  fromSquare,
  isSelected,
  isHappy,
  pieceSetId,
  flipped,
  squareSize,
}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  useEffect(() => {
    if (isJustMoved && fromSquare) {
      const from = squareToCoords(fromSquare, flipped);
      const to = squareToCoords(square, flipped);
      translateX.value = (from.col - to.col) * squareSize;
      translateY.value = (from.row - to.row) * squareSize;
      translateX.value = withTiming(0, {
        duration: 210,
        easing: Easing.out(Easing.cubic),
      });
      translateY.value = withTiming(0, {
        duration: 210,
        easing: Easing.out(Easing.cubic),
      });
    } else {
      translateX.value = 0;
      translateY.value = 0;
    }
  }, [isJustMoved, fromSquare, square, flipped, squareSize, translateX, translateY]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[styles.pieceAnimWrap, animStyle]} pointerEvents="none">
      <ChessPiece
        type={piece.type}
        color={piece.color}
        size={squareSize * 0.9}
        isSelected={isSelected}
        isHappy={isHappy}
        pieceSetId={pieceSetId}
      />
    </Animated.View>
  );
};

export const ChessBoard: React.FC<ChessBoardProps> = ({
  board,
  selectedSquare,
  validMoves,
  lastMove,
  hintMove,
  shakeTrigger,
  disabled = false,
  pieceSetId = 'classic',
  boardThemeId = 'sky',
  playerColor = 'w',
  flipped = false,
  onPressSquare,
}) => {
  const { width, height } = useWindowDimensions();
  const isTablet = width >= 600;
  const boardOuterSize = Math.floor(
    Math.min(
      width - (isTablet ? 64 : 24),
      height * (isTablet ? 0.52 : 0.46),
      isTablet ? 520 : 390
    )
  );
  const boardSize = boardOuterSize - FRAME_PADDING * 2;
  const squareSize = boardSize / 8;

  const boardTheme = getBoardThemeById(boardThemeId);
  const shakeX = useSharedValue(0);
  const errorGlow = useSharedValue(0);

  useEffect(() => {
    if (shakeTrigger === 0) return;
    shakeX.value = withSequence(
      withTiming(-9, { duration: 45 }),
      withTiming(9, { duration: 45 }),
      withTiming(-7, { duration: 45 }),
      withTiming(7, { duration: 45 }),
      withTiming(-4, { duration: 40 }),
      withTiming(0, { duration: 40 })
    );
    errorGlow.value = withSequence(
      withTiming(1, { duration: 90 }),
      withTiming(0, { duration: 380 })
    );
  }, [shakeTrigger, shakeX, errorGlow]);

  const boardShakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  const errorGlowStyle = useAnimatedStyle(() => ({
    opacity: errorGlow.value,
  }));

  let hintCoords: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    headPoints: string;
  } | null = null;

  if (hintMove) {
    const from = squareToCoords(hintMove.from, flipped);
    const to = squareToCoords(hintMove.to, flipped);
    const x1 = (from.col + 0.5) * squareSize;
    const y1 = (from.row + 0.5) * squareSize;
    const x2 = (to.col + 0.5) * squareSize;
    const y2 = (to.row + 0.5) * squareSize;

    const angle = Math.atan2(y2 - y1, x2 - x1);
    const headLen = 14;
    const tipX = x2 - Math.cos(angle) * 4;
    const tipY = y2 - Math.sin(angle) * 4;
    const leftX = tipX - headLen * Math.cos(angle - Math.PI / 6);
    const leftY = tipY - headLen * Math.sin(angle - Math.PI / 6);
    const rightX = tipX - headLen * Math.cos(angle + Math.PI / 6);
    const rightY = tipY - headLen * Math.sin(angle + Math.PI / 6);

    hintCoords = {
      x1,
      y1,
      x2: tipX - Math.cos(angle) * 6,
      y2: tipY - Math.sin(angle) * 6,
      headPoints: `${tipX},${tipY} ${leftX},${leftY} ${rightX},${rightY}`,
    };
  }

  return (
    <Animated.View
      style={[styles.outerWrapper, { width: boardOuterSize }, boardShakeStyle]}
    >
      {/* Wooden 3D bevel base */}
      <View
        style={[
          styles.woodBevel,
          {
            backgroundColor: boardTheme.frameBevel,
            borderColor: boardTheme.frameBorder,
          },
        ]}
      />

      <LinearGradient
        colors={boardTheme.frameGradient}
        style={[
          styles.woodFrame,
          {
            width: boardOuterSize,
            height: boardOuterSize,
            borderColor: boardTheme.frameBorder,
          },
        ]}
      >
        <CornerBracket position="tl" />
        <CornerBracket position="tr" />
        <CornerBracket position="bl" />
        <CornerBracket position="br" />

        <View
          style={[
            styles.boardInner,
            {
              width: boardSize,
              height: boardSize,
              borderColor: boardTheme.frameBevel,
            },
          ]}
        >
          {(flipped ? [...RANKS].reverse() : RANKS).map((rank, rowIdx) => {
            const boardRowIdx = flipped ? 7 - rowIdx : rowIdx;
            return (
              <View
                key={rank}
                style={[styles.row, { width: boardSize, height: squareSize }]}
              >
                {(flipped ? [...FILES].reverse() : FILES).map((file, colIdx) => {
                  const boardColIdx = flipped ? 7 - colIdx : colIdx;
                  const square = `${file}${rank}`;
                  const isLight = (rowIdx + colIdx) % 2 === 0;
                  const piece = board[boardRowIdx]?.[boardColIdx] ?? null;
                  const isSelected = selectedSquare === square;
                  const isValidTarget = validMoves.includes(square);
                  const isLastMoveSquare =
                    lastMove?.from === square || lastMove?.to === square;
                  const isJustMoved = lastMove?.to === square;

                  return (
                    <Pressable
                      key={square}
                      onPress={() => !disabled && onPressSquare(square)}
                      style={[
                        styles.square,
                        {
                          width: squareSize,
                          height: squareSize,
                          backgroundColor: isLight
                            ? boardTheme.lightSquare
                            : boardTheme.darkSquare,
                        },
                      ]}
                    >
                      {isLastMoveSquare && (
                        <View style={styles.lastMoveOverlay} pointerEvents="none" />
                      )}
                      {isSelected && (
                        <View style={styles.selectedOverlay} pointerEvents="none" />
                      )}

                      {piece && (
                        <AnimatedPieceCell
                          piece={piece}
                          square={square}
                          isJustMoved={isJustMoved}
                          fromSquare={lastMove?.from ?? null}
                          isSelected={isSelected}
                          isHappy={piece.color === playerColor}
                          pieceSetId={pieceSetId}
                          flipped={flipped}
                          squareSize={squareSize}
                        />
                      )}

                      {isValidTarget && (
                        <View
                          style={[
                            styles.validDot,
                            piece
                              ? {
                                  width: squareSize * 0.84,
                                  height: squareSize * 0.84,
                                  borderRadius: squareSize * 0.42,
                                  backgroundColor: 'rgba(54, 227, 43, 0.22)',
                                  borderWidth: 3.5,
                                  borderColor: '#36E32B',
                                }
                              : undefined,
                          ]}
                          pointerEvents="none"
                        />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            );
          })}

          {/* Green Hint Arrow Overlay */}
          {hintCoords && (
            <Svg
              width={boardSize}
              height={boardSize}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            >
              <Line
                x1={hintCoords.x1}
                y1={hintCoords.y1}
                x2={hintCoords.x2}
                y2={hintCoords.y2}
                stroke="#146B07"
                strokeWidth={9}
                strokeLinecap="round"
                opacity={0.9}
              />
              <Line
                x1={hintCoords.x1}
                y1={hintCoords.y1}
                x2={hintCoords.x2}
                y2={hintCoords.y2}
                stroke="#43E82B"
                strokeWidth={5.5}
                strokeLinecap="round"
              />
              <Polygon
                points={hintCoords.headPoints}
                fill="#43E82B"
                stroke="#146B07"
                strokeWidth={2}
                strokeLinejoin="round"
              />
            </Svg>
          )}
        </View>

        <Animated.View
          pointerEvents="none"
          style={[styles.errorGlowOverlay, errorGlowStyle]}
        />
      </LinearGradient>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  outerWrapper: {
    paddingBottom: 6,
    position: 'relative',
    alignSelf: 'center',
  },
  woodBevel: {
    position: 'absolute',
    top: 6,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 20,
    backgroundColor: '#7E4412',
    borderWidth: 2,
    borderColor: '#4F2807',
  },
  woodFrame: {
    borderRadius: 20,
    padding: FRAME_PADDING,
    borderWidth: 2.5,
    borderColor: '#69370B',
    position: 'relative',
    overflow: 'hidden',
  },
  cornerBracket: {
    position: 'absolute',
    width: 24,
    height: 24,
    backgroundColor: '#FFD52E',
    borderWidth: 2,
    borderColor: '#9E5E00',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
  },
  boardInner: {
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#7E4412',
  },
  row: {
    flexDirection: 'row',
  },
  square: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  lastMoveOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255, 224, 71, 0.35)',
  },
  selectedOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255, 193, 7, 0.5)',
  },
  pieceAnimWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  validDot: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#36E32B',
    borderWidth: 2,
    borderColor: '#127307',
    zIndex: 3,
  },
  errorGlowOverlay: {
    ...StyleSheet.absoluteFill,
    borderRadius: 20,
    borderWidth: 5,
    borderColor: '#FF3B4E',
    backgroundColor: 'rgba(255, 46, 67, 0.16)',
    shadowColor: '#FF2E43',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 12,
    zIndex: 10,
  },
});
