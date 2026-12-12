import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon, Rect } from 'react-native-svg';
import { getPieceSetById, PiecePalette, PieceSetId } from '../../data/cosmetics';

export type PieceType = 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
export type PieceColor = 'w' | 'b';

export interface ChessPieceProps {
  type: PieceType;
  color: PieceColor;
  size: number;
  isSelected?: boolean;
  isHappy?: boolean;
  pieceSetId?: PieceSetId;
}

const PieceFace: React.FC<{
  color: PieceColor;
  isHappy: boolean;
  palette: PiecePalette;
  yOffset?: number;
}> = ({ color, isHappy, palette, yOffset = 0 }) => {
  const isWhite = color === 'w';
  const eyeColor = isWhite ? palette.whiteEye : palette.blackEye;
  const cheekColor = isWhite ? palette.whiteCheek : palette.blackCheek;
  const strokeColor = isWhite ? palette.whiteStroke : palette.blackStroke;

  if (isHappy) {
    return (
      <>
        {/* Happy cheeks */}
        <Circle cx={17.5} cy={26 + yOffset} r={1.8} fill={cheekColor} opacity={0.65} />
        <Circle cx={30.5} cy={26 + yOffset} r={1.8} fill={cheekColor} opacity={0.65} />
        {/* Happy eyes */}
        <Circle cx={20} cy={23.5 + yOffset} r={1.7} fill={eyeColor} />
        <Circle cx={28} cy={23.5 + yOffset} r={1.7} fill={eyeColor} />
        <Circle cx={20.5} cy={23 + yOffset} r={0.55} fill="#FFFFFF" />
        <Circle cx={28.5} cy={23 + yOffset} r={0.55} fill="#FFFFFF" />
        {/* Cute smile */}
        <Path
          d={`M21.5 ${26.5 + yOffset} Q24 ${29.2 + yOffset} 26.5 ${26.5 + yOffset}`}
          fill="none"
          stroke={eyeColor}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      </>
    );
  }

  return (
    <>
      {/* Grumpy eyebrows */}
      <Path
        d={`M18 ${20.8 + yOffset} L22 ${22.4 + yOffset}`}
        stroke={strokeColor}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <Path
        d={`M30 ${20.8 + yOffset} L26 ${22.4 + yOffset}`}
        stroke={strokeColor}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      {/* Eyes */}
      <Circle cx={20} cy={23.8 + yOffset} r={1.6} fill="#FFFFFF" />
      <Circle cx={28} cy={23.8 + yOffset} r={1.6} fill="#FFFFFF" />
      <Circle cx={20} cy={24 + yOffset} r={0.9} fill={eyeColor} />
      <Circle cx={28} cy={24 + yOffset} r={0.9} fill={eyeColor} />
      {/* Grumpy frown */}
      <Path
        d={`M21.5 ${27.5 + yOffset} Q24 ${25.6 + yOffset} 26.5 ${27.5 + yOffset}`}
        fill="none"
        stroke={strokeColor}
        strokeWidth={1.6}
        strokeLinecap="round"
      />
    </>
  );
};

export const ChessPiece: React.FC<ChessPieceProps> = ({
  type,
  color,
  size,
  isSelected = false,
  isHappy,
  pieceSetId = 'classic',
}) => {
  const palette = getPieceSetById(pieceSetId).palette;
  const isWhite = color === 'w';
  const happy = isHappy ?? isWhite;
  const fill = isWhite ? palette.whiteFill : palette.blackFill;
  const shade = isWhite ? palette.whiteShade : palette.blackShade;
  const stroke = isWhite ? palette.whiteStroke : palette.blackStroke;
  const eyeColor = isWhite ? palette.whiteEye : palette.blackEye;
  const accent = palette.accent;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {isSelected && (
        <View
          style={[
            styles.selectedGlow,
            {
              width: size * 0.92,
              height: size * 0.92,
              borderRadius: size * 0.46,
            },
          ]}
        />
      )}

      <Svg width={size} height={size} viewBox="0 0 48 48">
        {/* Soft ground shadow */}
        <Ellipse cx={24} cy={43} rx={14} ry={3.2} fill="rgba(0,0,0,0.22)" />

        {type === 'p' && (
          <>
            {/* Base */}
            <Path
              d="M14 41 L34 41 L32 36 L16 36 Z"
              fill={shade}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            {/* Body */}
            <Path
              d="M17 36 C17 30, 19 26, 24 26 C29 26, 31 30, 31 36 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            {/* Head */}
            <Circle
              cx={24}
              cy={19}
              r={8.5}
              fill={fill}
              stroke={stroke}
              strokeWidth={2.2}
            />
            <PieceFace color={color} isHappy={happy} palette={palette} yOffset={-5} />
          </>
        )}

        {type === 'r' && (
          <>
            <Path
              d="M12 41 L36 41 L34 36 L14 36 Z"
              fill={shade}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <Path
              d="M15 36 L16 17 L13 14 L13 8 L19 8 L19 11 L22 11 L22 8 L26 8 L26 11 L29 11 L29 8 L35 8 L35 14 L32 17 L33 36 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <PieceFace color={color} isHappy={happy} palette={palette} yOffset={1} />
          </>
        )}

        {type === 'n' && (
          <>
            <Path
              d="M12 41 L36 41 L34 36 L14 36 Z"
              fill={shade}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <Path
              d="M15 36 C15 29, 17 25, 18 22 C14 22, 11 20, 11 16 C11 12, 15 9, 19 8 L21 4 L25 7 C31 8, 35 13, 35 21 C35 27, 33 31, 33 36 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            {/* Eye & smile/frown */}
            <Circle
              cx={18}
              cy={14.5}
              r={1.8}
              fill={happy ? eyeColor : '#FFFFFF'}
            />
            {!happy && <Circle cx={18} cy={14.7} r={0.9} fill={eyeColor} />}
            <Path
              d={happy ? 'M14 19 Q16.5 21 19 19' : 'M14 20 Q16.5 18.5 19 20'}
              fill="none"
              stroke={happy ? eyeColor : stroke}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </>
        )}

        {type === 'b' && (
          <>
            <Path
              d="M13 41 L35 41 L33 36 L15 36 Z"
              fill={shade}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <Path
              d="M16 36 C15 26, 17 17, 24 11 C31 17, 33 26, 32 36 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <Circle
              cx={24}
              cy={8.5}
              r={3}
              fill={accent}
              stroke={stroke}
              strokeWidth={1.8}
            />
            <PieceFace color={color} isHappy={happy} palette={palette} yOffset={2} />
          </>
        )}

        {type === 'q' && (
          <>
            <Path
              d="M12 41 L36 41 L34 36 L14 36 Z"
              fill={shade}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <Path
              d="M14 36 L13 18 L18 22 L24 14 L30 22 L35 18 L34 36 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            {/* Crown jewels */}
            <Polygon
              points="15,15 13,9 19,12 24,6 29,12 35,9 33,15"
              fill={accent}
              stroke={stroke}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <PieceFace color={color} isHappy={happy} palette={palette} yOffset={3} />
          </>
        )}

        {type === 'k' && (
          <>
            <Path
              d="M12 41 L36 41 L34 36 L14 36 Z"
              fill={shade}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            <Path
              d="M14 36 C13 26, 15 17, 24 15 C33 17, 35 26, 34 36 Z"
              fill={fill}
              stroke={stroke}
              strokeWidth={2.2}
              strokeLinejoin="round"
            />
            {/* Royal Crown & Cross */}
            <Rect
              x={22.2}
              y={3.5}
              width={3.6}
              height={8}
              rx={1}
              fill={accent}
              stroke={stroke}
              strokeWidth={1.5}
            />
            <Rect
              x={20}
              y={5.6}
              width={8}
              height={3.4}
              rx={1}
              fill={accent}
              stroke={stroke}
              strokeWidth={1.5}
            />
            <Polygon
              points="16,16 15,11 20,13 24,10 28,13 33,11 32,16"
              fill={accent}
              stroke={stroke}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            <PieceFace color={color} isHappy={happy} palette={palette} yOffset={3} />
          </>
        )}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  selectedGlow: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 213, 46, 0.55)',
    borderWidth: 2,
    borderColor: '#FFD52E',
  },
});
