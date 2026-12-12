import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';
import { COLORS } from '../../theme/colors';

export interface OutlinedTextProps {
  text: string;
  fontSize?: number;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  shadowColor?: string;
  shadowOffsetY?: number;
  fontWeight?: '700' | '800' | '900' | 'bold';
  align?: 'left' | 'center' | 'right';
  width?: number;
  height?: number;
  letterSpacing?: number;
  style?: StyleProp<ViewStyle>;
}

export const OutlinedText: React.FC<OutlinedTextProps> = ({
  text,
  fontSize = 22,
  fillColor = COLORS.textWhite,
  strokeColor = COLORS.textStrokeDark,
  strokeWidth = 4.5,
  shadowColor = COLORS.textShadowDark,
  shadowOffsetY = 2.5,
  fontWeight = '900',
  align = 'center',
  width,
  height,
  letterSpacing = 0.4,
  style,
}) => {
  const paddingX = strokeWidth + 4;
  const computedWidth =
    width ?? Math.max(40, Math.ceil(text.length * (fontSize * 0.68 + letterSpacing) + paddingX * 2));
  const computedHeight =
    height ?? Math.ceil(fontSize * 1.32 + strokeWidth * 2 + shadowOffsetY);

  const baselineY = Math.ceil(fontSize * 1.02 + strokeWidth);

  let xPos: string | number = computedWidth / 2;
  let textAnchor: 'start' | 'middle' | 'end' = 'middle';

  if (align === 'left') {
    xPos = paddingX;
    textAnchor = 'start';
  } else if (align === 'right') {
    xPos = computedWidth - paddingX;
    textAnchor = 'end';
  }

  return (
    <View style={[{ width: computedWidth, height: computedHeight, justifyContent: 'center' }, style]}>
      <Svg width={computedWidth} height={computedHeight}>
        {/* Drop shadow layer */}
        <SvgText
          x={xPos}
          y={baselineY + shadowOffsetY}
          fill={shadowColor}
          stroke={shadowColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          strokeLinecap="round"
          fontSize={fontSize}
          fontWeight={fontWeight}
          letterSpacing={letterSpacing}
          textAnchor={textAnchor}
        >
          {text}
        </SvgText>

        {/* Outer stroke layer */}
        <SvgText
          x={xPos}
          y={baselineY}
          fill={strokeColor}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          strokeLinecap="round"
          fontSize={fontSize}
          fontWeight={fontWeight}
          letterSpacing={letterSpacing}
          textAnchor={textAnchor}
        >
          {text}
        </SvgText>

        {/* Crisp inner fill layer */}
        <SvgText
          x={xPos}
          y={baselineY}
          fill={fillColor}
          fontSize={fontSize}
          fontWeight={fontWeight}
          letterSpacing={letterSpacing}
          textAnchor={textAnchor}
        >
          {text}
        </SvgText>
      </Svg>
    </View>
  );
};
