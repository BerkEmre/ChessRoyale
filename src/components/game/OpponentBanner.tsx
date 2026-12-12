import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Polygon } from 'react-native-svg';
import { useTranslation } from '../../i18n/useTranslation';

export type OpponentMood = 'idle' | 'worried' | 'laughing';

export interface OpponentBannerProps {
  mood: OpponentMood;
  message: string;
}

export const OpponentBanner: React.FC<OpponentBannerProps> = ({
  mood,
  message,
}) => {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      {/* Kara Şah Avatar Box */}
      <View style={styles.avatarColumn}>
        <View style={styles.crownTop}>
          <Svg width={30} height={16} viewBox="0 0 30 16">
            <Polygon
              points="3,15 1,4 9,9 15,1 21,9 29,4 27,15"
              fill="#FFD52E"
              stroke="#6E3B00"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
          </Svg>
        </View>

        <View style={styles.avatarBox}>
          <Svg width={44} height={44} viewBox="0 0 44 44">
            {/* Dark cloak */}
            <Path
              d="M6 44 C8 32, 14 29, 22 29 C30 29, 36 32, 38 44 Z"
              fill="#332947"
              stroke="#140E21"
              strokeWidth={2}
            />
            {/* Face */}
            <Circle
              cx={22}
              cy={20}
              r={10.5}
              fill="#F3D2B3"
              stroke="#5E3A22"
              strokeWidth={1.8}
            />
            {/* Beard */}
            <Path
              d="M12 22 C12 31, 16 35, 22 36 C28 35, 32 31, 32 22 C29 25, 26 26, 22 26 C18 26, 15 25, 12 22 Z"
              fill="#2C2538"
              stroke="#140E21"
              strokeWidth={1.5}
            />
            {/* Eyebrows */}
            {mood === 'worried' ? (
              <>
                <Path d="M15 17 L19 15.5" stroke="#1E1729" strokeWidth={2} strokeLinecap="round" />
                <Path d="M29 17 L25 15.5" stroke="#1E1729" strokeWidth={2} strokeLinecap="round" />
              </>
            ) : (
              <>
                <Path d="M15 15.5 L19.5 17.5" stroke="#1E1729" strokeWidth={2.2} strokeLinecap="round" />
                <Path d="M29 15.5 L24.5 17.5" stroke="#1E1729" strokeWidth={2.2} strokeLinecap="round" />
              </>
            )}
            {/* Eyes */}
            <Circle cx={17.5} cy={19.5} r={1.6} fill="#1E1729" />
            <Circle cx={26.5} cy={19.5} r={1.6} fill="#1E1729" />
            {/* Mouth */}
            <Path
              d={
                mood === 'laughing'
                  ? 'M18.5 23.5 Q22 26.5 25.5 23.5'
                  : mood === 'worried'
                  ? 'M19 25 Q22 22.5 25 25'
                  : 'M19 24 L25 24'
              }
              fill="none"
              stroke="#5E3A22"
              strokeWidth={1.6}
              strokeLinecap="round"
            />
          </Svg>
        </View>

        <View style={styles.namePill}>
          <Text style={styles.nameText}>{t.opponentName}</Text>
        </View>
      </View>

      {/* Speech Bubble */}
      <View style={styles.bubbleWrap}>
        <View style={styles.bubbleTail} />
        <View style={styles.speechBubble}>
          <Text style={styles.speechText}>{message}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    marginBottom: 8,
    gap: 10,
  },
  avatarColumn: {
    alignItems: 'center',
    position: 'relative',
    paddingTop: 10,
  },
  crownTop: {
    position: 'absolute',
    top: 0,
    zIndex: 3,
  },
  avatarBox: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#5B6E94',
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  namePill: {
    marginTop: -6,
    backgroundColor: '#0D2C66',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#7CC7FF',
    paddingHorizontal: 7,
    paddingVertical: 1,
    zIndex: 3,
  },
  nameText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
  },
  bubbleWrap: {
    flex: 1,
    maxWidth: 245,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bubbleTail: {
    width: 12,
    height: 12,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '45deg' }],
    marginRight: -7,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderColor: '#0D2C66',
    zIndex: 1,
  },
  speechBubble: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#0D2C66',
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  speechText: {
    color: '#102448',
    fontSize: 14,
    fontWeight: '800',
  },
});
