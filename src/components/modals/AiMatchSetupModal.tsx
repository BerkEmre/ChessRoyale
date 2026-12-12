import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Shuffle, Swords, X } from 'lucide-react-native';
import { ChessPiece } from '../game/ChessPiece';
import { GameButton, OutlinedText } from '../ui';
import { useTranslation } from '../../i18n/useTranslation';
import { AiDifficulty, AiPlayerColor } from '../../services/chessAi';
import { feedbackService } from '../../services/feedbackService';

export type ColorChoice = AiPlayerColor | 'random';

export interface AiMatchConfig {
  playerColor: AiPlayerColor;
  difficulty: AiDifficulty;
}

export interface AiMatchSetupModalProps {
  visible: boolean;
  onClose: () => void;
  onStartMatch: (config: AiMatchConfig) => void;
}

const COLOR_OPTIONS: { id: ColorChoice; label: string }[] = [
  { id: 'w', label: 'Beyaz' },
  { id: 'random', label: 'Rastgele' },
  { id: 'b', label: 'Siyah' },
];

const DIFFICULTY_OPTIONS: {
  id: AiDifficulty;
  label: string;
  subtitle: string;
  accent: string;
}[] = [
  { id: 'easy', label: 'Kolay', subtitle: 'Rahat', accent: '#39D95A' },
  { id: 'medium', label: 'Orta', subtitle: 'Dengeli', accent: '#FFB41F' },
  { id: 'hard', label: 'Zor', subtitle: 'Usta', accent: '#FF4E5B' },
];

export const AiMatchSetupModal: React.FC<AiMatchSetupModalProps> = ({
  visible,
  onClose,
  onStartMatch,
}) => {
  const { t } = useTranslation();
  const [colorChoice, setColorChoice] = useState<ColorChoice>('w');
  const [difficulty, setDifficulty] = useState<AiDifficulty>('medium');

  const colorLabels: Record<ColorChoice, string> = {
    w: t.white,
    random: t.random,
    b: t.black,
  };

  const diffLabels: Record<AiDifficulty, { label: string; subtitle: string }> = {
    easy: { label: t.easy, subtitle: t.easySub },
    medium: { label: t.medium, subtitle: t.mediumSub },
    hard: { label: t.hard, subtitle: t.hardSub },
  };

  const handleStart = () => {
    feedbackService.playButtonPress();
    const resolvedColor: AiPlayerColor =
      colorChoice === 'random'
        ? Math.random() < 0.5
          ? 'w'
          : 'b'
        : colorChoice;
    onStartMatch({
      playerColor: resolvedColor,
      difficulty,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={styles.cardWrapper}
          onPress={(e) => e.stopPropagation()}
        >
          <LinearGradient
            colors={['#1E74E0', '#0D47A1']}
            style={styles.card}
          >
            <Pressable
              onPress={() => {
                feedbackService.playButtonPress();
                onClose();
              }}
              style={styles.closeBtn}
            >
              <X size={18} color="#FFFFFF" strokeWidth={3} />
            </Pressable>

            <View style={styles.headerBadge}>
              <Swords size={16} color="#4A2400" strokeWidth={2.6} />
              <Text style={styles.headerBadgeText}>{t.aiMatchBadge}</Text>
            </View>

            <OutlinedText
              text={t.matchSettings}
              fontSize={22}
              strokeWidth={4.2}
              width={240}
              height={32}
            />

            {/* Color Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t.chooseSide}</Text>
              <View style={styles.optionsRow}>
                {COLOR_OPTIONS.map((opt) => {
                  const selected = colorChoice === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => {
                        feedbackService.playSelection();
                        setColorChoice(opt.id);
                      }}
                      style={[
                        styles.colorCard,
                        selected && styles.optionCardSelected,
                      ]}
                    >
                      <View style={styles.colorIconWrap}>
                        {opt.id === 'random' ? (
                          <Shuffle
                            size={24}
                            color={selected ? '#FFD52E' : '#DCEEFF'}
                            strokeWidth={2.5}
                          />
                        ) : (
                          <ChessPiece
                            type="k"
                            color={opt.id}
                            size={30}
                            isSelected={selected}
                          />
                        )}
                      </View>
                      <Text
                        style={[
                          styles.optionTitle,
                          selected && styles.optionTitleSelected,
                        ]}
                      >
                        {colorLabels[opt.id]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Difficulty Selection */}
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>{t.difficultyLevel}</Text>
              <View style={styles.optionsRow}>
                {DIFFICULTY_OPTIONS.map((opt) => {
                  const selected = difficulty === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => {
                        feedbackService.playSelection();
                        setDifficulty(opt.id);
                      }}
                      style={[
                        styles.diffCard,
                        selected && styles.optionCardSelected,
                      ]}
                    >
                      <View
                        style={[
                          styles.diffDot,
                          { backgroundColor: opt.accent },
                        ]}
                      />
                      <Text
                        style={[
                          styles.optionTitle,
                          selected && styles.optionTitleSelected,
                        ]}
                      >
                        {diffLabels[opt.id].label}
                      </Text>
                      <Text style={styles.diffSubtitle}>
                        {diffLabels[opt.id].subtitle}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <GameButton
              title={t.startMatch}
              variant="green"
              size="md"
              borderRadius={20}
              onPress={handleStart}
              leftIcon={<Swords size={20} color="#FFFFFF" strokeWidth={2.8} />}
              style={styles.startBtn}
            />
          </LinearGradient>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 48, 0.74)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  cardWrapper: {
    width: '100%',
    maxWidth: 350,
  },
  card: {
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#7CC7FF',
    paddingHorizontal: 18,
    paddingVertical: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 12,
  },
  closeBtn: {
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
  headerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFB41F',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1.5,
    borderColor: '#8F4E00',
    marginBottom: 8,
  },
  headerBadgeText: {
    color: '#4A2400',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  section: {
    width: '100%',
    marginTop: 14,
  },
  sectionLabel: {
    color: '#B8DCFF',
    fontSize: 11.5,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginBottom: 8,
    textAlign: 'center',
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  colorCard: {
    flex: 1,
    backgroundColor: 'rgba(7, 29, 71, 0.55)',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(124, 199, 255, 0.35)',
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diffCard: {
    flex: 1,
    backgroundColor: 'rgba(7, 29, 71, 0.55)',
    borderRadius: 14,
    borderWidth: 2,
    borderColor: 'rgba(124, 199, 255, 0.35)',
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionCardSelected: {
    backgroundColor: 'rgba(15, 76, 158, 0.92)',
    borderColor: '#FFD52E',
    shadowColor: '#FFD52E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 4,
  },
  colorIconWrap: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  diffDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    marginBottom: 5,
  },
  optionTitle: {
    color: '#DCEEFF',
    fontSize: 13,
    fontWeight: '800',
  },
  optionTitleSelected: {
    color: '#FFD52E',
    fontWeight: '900',
  },
  diffSubtitle: {
    color: '#9EC8F5',
    fontSize: 10.5,
    fontWeight: '700',
    marginTop: 2,
  },
  startBtn: {
    width: '100%',
    marginTop: 18,
  },
});
