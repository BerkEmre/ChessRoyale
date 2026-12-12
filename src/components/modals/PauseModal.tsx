import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Home,
  Play,
  RotateCcw,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react-native';
import { GameButton, OutlinedText } from '../ui';
import { useTranslation } from '../../i18n/useTranslation';
import { feedbackService } from '../../services/feedbackService';
import { useGameStore } from '../../store/useGameStore';
import { COLORS } from '../../theme/colors';

export interface PauseModalProps {
  visible: boolean;
  onResume: () => void;
  onRestart: () => void;
  onGoHome: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  visible,
  onResume,
  onRestart,
  onGoHome,
}) => {
  const { t } = useTranslation();
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const hapticsEnabled = useGameStore((s) => s.hapticsEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const toggleHaptics = useGameStore((s) => s.toggleHaptics);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onResume}
    >
      <Pressable style={styles.backdrop} onPress={onResume}>
        <Pressable
          style={styles.cardWrap}
          onPress={(e) => e.stopPropagation()}
        >
          <LinearGradient
            colors={['#2585F5', '#0D47A1']}
            style={styles.card}
          >
            <OutlinedText
              text={t.paused}
              fontSize={24}
              strokeWidth={4.5}
              width={220}
              height={34}
            />

            {/* Quick Sound & Haptics Toggles */}
            <View style={styles.quickTogglesRow}>
              <Pressable
                onPress={() => {
                  toggleSound();
                  feedbackService.playButtonPress();
                }}
                style={[
                  styles.quickToggleBtn,
                  soundEnabled
                    ? styles.quickToggleOn
                    : styles.quickToggleOff,
                ]}
              >
                {soundEnabled ? (
                  <Volume2 size={20} color="#FFFFFF" strokeWidth={2.6} />
                ) : (
                  <VolumeX size={20} color="#CBD5E1" strokeWidth={2.6} />
                )}
                <Text style={styles.quickToggleText}>
                  {t.soundLabel}: {soundEnabled ? t.on : t.off}
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  toggleHaptics();
                  feedbackService.playButtonPress();
                }}
                style={[
                  styles.quickToggleBtn,
                  hapticsEnabled
                    ? styles.quickToggleOn
                    : styles.quickToggleOff,
                ]}
              >
                <Smartphone
                  size={20}
                  color={hapticsEnabled ? '#FFFFFF' : '#CBD5E1'}
                  strokeWidth={2.6}
                />
                <Text style={styles.quickToggleText}>
                  {t.hapticsLabel}: {hapticsEnabled ? t.on : t.off}
                </Text>
              </Pressable>
            </View>

            {/* 3 Action GameButtons */}
            <View style={styles.buttonsCol}>
              <GameButton
                title={t.resume}
                variant="green"
                size="lg"
                fontSize={20}
                leftIcon={<Play size={22} color="#FFFFFF" fill="#FFFFFF" />}
                onPress={onResume}
                style={styles.fullBtn}
              />
              <GameButton
                title={t.restart}
                variant="yellow"
                size="md"
                fontSize={18}
                leftIcon={
                  <RotateCcw size={20} color="#FFFFFF" strokeWidth={2.8} />
                }
                onPress={onRestart}
                style={styles.fullBtn}
              />
              <GameButton
                title={t.mainMenu}
                variant="red"
                size="md"
                fontSize={18}
                leftIcon={<Home size={20} color="#FFFFFF" strokeWidth={2.8} />}
                onPress={onGoHome}
                style={styles.fullBtn}
              />
            </View>
          </LinearGradient>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 18, 48, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  cardWrap: {
    width: '100%',
    maxWidth: 330,
  },
  card: {
    borderRadius: 26,
    borderWidth: 3.5,
    borderColor: COLORS.goldMain,
    padding: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 14,
  },
  quickTogglesRow: {
    flexDirection: 'row',
    width: '100%',
    gap: 10,
    marginTop: 16,
  },
  quickToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 14,
    borderWidth: 2,
  },
  quickToggleOn: {
    backgroundColor: 'rgba(54, 209, 31, 0.3)',
    borderColor: '#43E82B',
  },
  quickToggleOff: {
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    borderColor: 'rgba(148, 163, 184, 0.5)',
  },
  quickToggleText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  buttonsCol: {
    width: '100%',
    gap: 12,
    marginTop: 18,
  },
  fullBtn: {
    width: '100%',
  },
});
