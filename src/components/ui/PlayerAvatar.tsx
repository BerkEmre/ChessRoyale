import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Polygon, Rect } from 'react-native-svg';
import {
  AVATAR_CATALOG,
  AvatarCatalogItem,
  AvatarId,
  getAvatarById,
} from '../../data/cosmetics';
import { COLORS } from '../../theme/colors';

export interface AvatarMeta {
  id: AvatarId;
  label: string;
  bgColor: string;
  borderColor: string;
}

export const AVATAR_OPTIONS: AvatarMeta[] = AVATAR_CATALOG.slice(0, 4).map(
  (item) => ({
    id: item.id,
    label: item.name,
    bgColor: item.palette.bgColor,
    borderColor: item.palette.borderColor,
  })
);

export function getAvatarMeta(id: AvatarId): AvatarMeta {
  const item = getAvatarById(id);
  return {
    id: item.id,
    label: item.name,
    bgColor: item.palette.bgColor,
    borderColor: item.palette.borderColor,
  };
}

export interface PlayerAvatarProps {
  avatar: AvatarId;
  size?: number;
  showCrown?: boolean;
  borderColorOverride?: string;
}

const AvatarArtwork: React.FC<{ item: AvatarCatalogItem; iconSize: number }> = ({
  item,
  iconSize,
}) => {
  const { baseType, accessory = 'none', palette } = item;

  const renderAccessory = () => {
    switch (accessory) {
      case 'halo':
        return (
          <Ellipse
            cx={20}
            cy={4.5}
            rx={8.5}
            ry={2.2}
            fill="none"
            stroke="#FFE047"
            strokeWidth={2}
          />
        );
      case 'horns':
        return (
          <>
            <Path
              d="M12 10 L7 3 L14 8 Z"
              fill={palette.accent}
              stroke={palette.stroke}
              strokeWidth={1.3}
              strokeLinejoin="round"
            />
            <Path
              d="M25 10 L30 3 L23 8 Z"
              fill={palette.accent}
              stroke={palette.stroke}
              strokeWidth={1.3}
              strokeLinejoin="round"
            />
          </>
        );
      case 'visor':
        return (
          <Rect
            x={11.5}
            y={12.5}
            width={15}
            height={5}
            rx={2.5}
            fill={palette.accent}
            stroke={palette.stroke}
            strokeWidth={1.4}
            opacity={0.92}
          />
        );
      case 'headband':
        return (
          <Path
            d="M11 14 H29 L33 11 L30 16 L29 17 H11 Z"
            fill={palette.accent}
            stroke={palette.stroke}
            strokeWidth={1.3}
            strokeLinejoin="round"
          />
        );
      case 'patch':
        return (
          <>
            <Path
              d="M12 14 L28 19"
              stroke={palette.stroke}
              strokeWidth={1.5}
            />
            <Circle cx={16.5} cy={16} r={2.8} fill="#1A1A1A" />
          </>
        );
      default:
        return null;
    }
  };

  const renderBase = () => {
    switch (baseType) {
      case 'queen':
        return (
          <>
            <Path
              d="M10 22 C9 13, 14 9, 20 9 C26 9, 31 13, 30 22 L31 33 L9 33 Z"
              fill={palette.secondary}
              stroke={palette.stroke}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <Path
              d="M11 35 C12 30, 15 28, 20 28 C25 28, 28 30, 29 35 Z"
              fill={palette.accent}
              stroke={palette.stroke}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <Circle
              cx={20}
              cy={21}
              r={8.2}
              fill={palette.primary}
              stroke={palette.stroke}
              strokeWidth={1.8}
            />
            <Path
              d="M12 18 C15 14, 25 14, 28 18 C25 16, 15 16, 12 18 Z"
              fill={palette.secondary}
            />
            <Circle cx={17} cy={21} r={1.3} fill={palette.eye} />
            <Circle cx={23} cy={21} r={1.3} fill={palette.eye} />
            <Circle cx={14.8} cy={23.2} r={1.4} fill="#FF9EB5" opacity={0.7} />
            <Circle cx={25.2} cy={23.2} r={1.4} fill="#FF9EB5" opacity={0.7} />
            <Path
              d="M18 24.5 Q20 26.2 22 24.5"
              fill="none"
              stroke={palette.stroke}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
            <Polygon
              points="12,14 11,7 16,10 20,5 24,10 29,7 28,14"
              fill="#F3F7FF"
              stroke={palette.stroke}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            <Circle cx={20} cy={10} r={1.7} fill={palette.accent} />
          </>
        );

      case 'rook':
        return (
          <>
            <Rect
              x={9}
              y={30}
              width={22}
              height={5}
              rx={2}
              fill={palette.secondary}
              stroke={palette.stroke}
              strokeWidth={1.8}
            />
            <Path
              d="M12 30 L13 15 L27 15 L28 30 Z"
              fill={palette.primary}
              stroke={palette.stroke}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <Path
              d="M10 15 L10 8 L14 8 L14 11 L18 11 L18 8 L22 8 L22 11 L26 11 L26 8 L30 8 L30 15 Z"
              fill={palette.primary}
              stroke={palette.stroke}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <Circle cx={16.5} cy={21} r={1.7} fill={palette.eye} />
            <Circle cx={23.5} cy={21} r={1.7} fill={palette.eye} />
            <Circle cx={16.8} cy={21.2} r={0.85} fill={palette.stroke} />
            <Circle cx={23.8} cy={21.2} r={0.85} fill={palette.stroke} />
            <Path
              d="M14.5 18 L18.5 19.5 M25.5 18 L21.5 19.5"
              stroke={palette.stroke}
              strokeWidth={1.6}
              strokeLinecap="round"
            />
            <Path
              d="M17 25.5 Q20 24 23 25.5"
              fill="none"
              stroke={palette.stroke}
              strokeWidth={1.5}
              strokeLinecap="round"
            />
          </>
        );

      case 'king':
        return (
          <>
            <Path
              d="M9 36 C10 30, 14 28, 20 28 C26 28, 30 30, 31 36 Z"
              fill={palette.secondary}
              stroke={palette.stroke}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <Circle
              cx={20}
              cy={20}
              r={8}
              fill={palette.primary}
              stroke={palette.stroke}
              strokeWidth={1.8}
            />
            <Path
              d="M12 21 C12 28, 16 32, 20 32 C24 32, 28 28, 28 21 C25 23, 22 23, 20 22 C18 23, 15 23, 12 21 Z"
              fill="#FFFFFF"
              stroke={palette.stroke}
              strokeWidth={1.6}
              strokeLinejoin="round"
            />
            <Circle cx={17} cy={18.5} r={1.3} fill={palette.eye} />
            <Circle cx={23} cy={18.5} r={1.3} fill={palette.eye} />
            <Ellipse cx={15} cy={20.5} rx={1.5} ry={1} fill="#FF9E9E" opacity={0.75} />
            <Ellipse cx={25} cy={20.5} rx={1.5} ry={1} fill="#FF9E9E" opacity={0.75} />
            <Polygon
              points="11,14 10,6 15.5,10 20,4.5 24.5,10 30,6 29,14"
              fill={palette.accent}
              stroke={palette.stroke}
              strokeWidth={1.7}
              strokeLinejoin="round"
            />
            <Circle cx={20} cy={10} r={1.8} fill="#E5253B" />
            <Circle cx={14.5} cy={11.5} r={1.2} fill="#2589FF" />
            <Circle cx={25.5} cy={11.5} r={1.2} fill="#2589FF" />
          </>
        );

      case 'bishop':
        return (
          <>
            <Rect
              x={10}
              y={31}
              width={20}
              height={4.5}
              rx={2}
              fill={palette.secondary}
              stroke={palette.stroke}
              strokeWidth={1.7}
            />
            <Path
              d="M13 31 C13 24, 15 20, 15 17 C15 11, 20 7, 20 7 C20 7, 25 11, 25 17 C25 20, 27 24, 27 31 Z"
              fill={palette.primary}
              stroke={palette.stroke}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <Circle
              cx={20}
              cy={5.5}
              r={2.2}
              fill={palette.accent}
              stroke={palette.stroke}
              strokeWidth={1.5}
            />
            <Path
              d="M17 12 L23 16"
              stroke={palette.accent}
              strokeWidth={2}
              strokeLinecap="round"
            />
            <Circle cx={17.5} cy={20} r={1.3} fill={palette.eye} />
            <Circle cx={22.5} cy={20} r={1.3} fill={palette.eye} />
            <Path
              d="M18 23.5 Q20 25 22 23.5"
              fill="none"
              stroke={palette.stroke}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
          </>
        );

      case 'pawn':
        return (
          <>
            <Rect
              x={10}
              y={31}
              width={20}
              height={4.5}
              rx={2}
              fill={palette.secondary}
              stroke={palette.stroke}
              strokeWidth={1.7}
            />
            <Path
              d="M13 31 L16 21 H24 L27 31 Z"
              fill={palette.secondary}
              stroke={palette.stroke}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <Circle
              cx={20}
              cy={15.5}
              r={7.5}
              fill={palette.primary}
              stroke={palette.stroke}
              strokeWidth={1.8}
            />
            <Circle cx={17} cy={15.5} r={1.4} fill={palette.eye} />
            <Circle cx={23} cy={15.5} r={1.4} fill={palette.eye} />
            <Path
              d="M18 19 Q20 20.5 22 19"
              fill="none"
              stroke={palette.stroke}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
          </>
        );

      case 'knight':
      default:
        return (
          <>
            <Path
              d="M11 34 C11 27, 13 23, 14 21 C11 21, 8 19.5, 8 15.5 C8 12, 11 9, 15 8 L16 4.5 L20.5 6.8 C26 8, 29.5 12, 29.5 18.5 C29.5 24, 27.5 28.5, 27.5 34 Z"
              fill={palette.primary}
              stroke={palette.stroke}
              strokeWidth={1.9}
              strokeLinejoin="round"
            />
            <Path
              d="M22 9 C25.5 11, 27.5 15.5, 26.5 22"
              fill="none"
              stroke={palette.secondary}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <Circle cx={15.5} cy={14} r={1.8} fill={palette.eye} />
          </>
        );
    }
  };

  return (
    <Svg width={iconSize} height={iconSize} viewBox="0 0 40 40">
      {renderBase()}
      {renderAccessory()}
    </Svg>
  );
};

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  avatar,
  size = 48,
  showCrown = false,
  borderColorOverride,
}) => {
  const item = getAvatarById(avatar);
  const borderRadius = Math.round(size * 0.28);
  const iconSize = Math.round(size * 0.8);
  const crownWidth = Math.round(size * 0.5);
  const crownHeight = Math.round(crownWidth * 0.58);

  return (
    <View style={styles.root}>
      {showCrown ? (
        <View style={[styles.crownWrap, { top: -Math.round(crownHeight * 0.62) }]}>
          <Svg width={crownWidth} height={crownHeight} viewBox="0 0 24 14">
            <Polygon
              points="2,13 0,4 7,8 12,1 17,8 24,4 22,13"
              fill={COLORS.goldMain}
              stroke={COLORS.avatarOutline}
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
          </Svg>
        </View>
      ) : null}

      <View
        style={[
          styles.frame,
          {
            width: size,
            height: size,
            borderRadius,
            backgroundColor: item.palette.bgColor,
            borderColor: borderColorOverride ?? item.palette.borderColor,
          },
        ]}
      >
        <AvatarArtwork item={item} iconSize={iconSize} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  crownWrap: {
    position: 'absolute',
    zIndex: 3,
  },
  frame: {
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
});
