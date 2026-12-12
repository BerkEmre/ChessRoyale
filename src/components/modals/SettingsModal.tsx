import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import {
  CheckCircle2,
  Globe,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react-native';
import { GameButton, OutlinedText } from '../ui';
import { SupportedLanguage } from '../../i18n';
import { useTranslation } from '../../i18n/useTranslation';
import { feedbackService } from '../../services/feedbackService';
import { useGameStore } from '../../store/useGameStore';
import { COLORS } from '../../theme/colors';

export interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

interface CartoonToggleRowProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  value: boolean;
  onText: string;
  offText: string;
  onToggle: () => void;
}

const CartoonToggleRow: React.FC<CartoonToggleRowProps> = ({
  icon,
  label,
  description,
  value,
  onText,
  offText,
  onToggle,
}) => (
  <Pressable
    onPress={() => {
      onToggle();
      feedbackService.playButtonPress();
    }}
    style={styles.settingRow}
  >
    <View style={styles.settingLeft}>
      <View style={styles.iconBadge}>{icon}</View>
      <View style={styles.settingTextWrap}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingDesc}>{description}</Text>
      </View>
    </View>

    <View
      style={[
        styles.toggleTrack,
        value ? styles.toggleTrackOn : styles.toggleTrackOff,
      ]}
    >
      <Text style={styles.toggleStateText}>{value ? onText : offText}</Text>
      <View
        style={[
          styles.toggleThumb,
          value ? styles.toggleThumbOn : styles.toggleThumbOff,
        ]}
      />
    </View>
  </Pressable>
);

const GameCenterBadgeIcon: React.FC = () => (
  <View style={styles.gcIconWrap}>
    <Svg width={28} height={28} viewBox="0 0 32 32">
      <Circle cx={12} cy={12} r={6.5} fill="#FF3B7F" opacity={0.92} />
      <Circle cx={20.5} cy={12.5} r={5.5} fill="#32C5FF" opacity={0.92} />
      <Circle cx={13} cy={20.5} r={5.5} fill="#FFD426" opacity={0.92} />
      <Circle cx={20} cy={20} r={6.2} fill="#7B61FF" opacity={0.92} />
    </Svg>
  </View>
);

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  onClose,
}) => {
  const { t } = useTranslation();
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const hapticsEnabled = useGameStore((s) => s.hapticsEnabled);
  const language = useGameStore((s) => s.language);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const toggleHaptics = useGameStore((s) => s.toggleHaptics);
  const setLanguage = useGameStore((s) => s.setLanguage);
  const gameCenterConnected = useGameStore((s) => s.gameCenterConnected);
  const gameCenterPlayerId = useGameStore((s) => s.gameCenterPlayerId);
  const playerName = useGameStore((s) => s.playerName);
  const connectGameCenter = useGameStore((s) => s.connectGameCenter);

  const [connecting, setConnecting] = useState(false);

  const handleConnectGameCenter = async () => {
    if (connecting) return;
    setConnecting(true);
    try {
      await connectGameCenter();
    } finally {
      setConnecting(false);
    }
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
          style={styles.cardWrap}
          onPress={(e) => e.stopPropagation()}
        >
          <LinearGradient
            colors={['#2585F5', '#0D47A1']}
            style={styles.card}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerSpacer} />
              <OutlinedText
                text={t.settingsTitle}
                fontSize={24}
                strokeWidth={4.5}
                width={190}
                height={34}
              />
              <Pressable
                onPress={() => {
                  feedbackService.playButtonPress();
                  onClose();
                }}
                style={styles.closeBtn}
              >
                <X size={20} color="#FFFFFF" strokeWidth={3} />
              </Pressable>
            </View>

            {/* Sound & Haptics Toggles */}
            <View style={styles.section}>
              <CartoonToggleRow
                icon={
                  soundEnabled ? (
                    <Volume2 size={22} color="#FFF3B0" strokeWidth={2.6} />
                  ) : (
                    <VolumeX size={22} color="#B8D4F5" strokeWidth={2.6} />
                  )
                }
                label={t.soundTitle}
                description={t.soundDesc}
                value={soundEnabled}
                onText={t.on}
                offText={t.off}
                onToggle={toggleSound}
              />

              <CartoonToggleRow
                icon={
                  <Smartphone
                    size={22}
                    color={hapticsEnabled ? '#FFF3B0' : '#B8D4F5'}
                    strokeWidth={2.6}
                  />
                }
                label={t.hapticsTitle}
                description={t.hapticsDesc}
                value={hapticsEnabled}
                onText={t.on}
                offText={t.off}
                onToggle={toggleHaptics}
              />

              {/* Language Selector */}
              <View style={styles.langCard}>
                <View style={styles.langHeaderRow}>
                  <View style={styles.iconBadge}>
                    <Globe size={22} color="#FFF3B0" strokeWidth={2.5} />
                  </View>
                  <View style={styles.settingTextWrap}>
                    <Text style={styles.settingLabel}>{t.languageTitle}</Text>
                    <Text style={styles.settingDesc}>{t.languageDesc}</Text>
                  </View>
                </View>
                <View style={styles.langRow}>
                  {(
                    [
                      { id: 'en', label: t.langEn },
                      { id: 'tr', label: t.langTr },
                      { id: 'es', label: t.langEs },
                      { id: 'de', label: t.langDe },
                    ] as { id: SupportedLanguage; label: string }[]
                  ).map((opt) => {
                    const active = language === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        onPress={() => {
                          feedbackService.playButtonPress();
                          setLanguage(opt.id);
                        }}
                        style={[
                          styles.langChip,
                          active && styles.langChipActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.langChipText,
                            active && styles.langChipTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            </View>

            {/* Apple Game Center Status */}
            <View style={styles.gcCard}>
              <View style={styles.gcTopRow}>
                <GameCenterBadgeIcon />
                <View style={styles.gcInfo}>
                  <Text style={styles.gcTitle}>Apple Game Center</Text>
                  <View style={styles.gcStatusRow}>
                    <View
                      style={[
                        styles.statusDot,
                        gameCenterConnected
                          ? styles.statusDotConnected
                          : styles.statusDotDisconnected,
                      ]}
                    />
                    <Text style={styles.gcStatusText}>
                      {gameCenterConnected
                        ? `${t.gameCenterConnected} (${gameCenterPlayerId ?? playerName})`
                        : t.gameCenterDisconnected}
                    </Text>
                  </View>
                </View>

                {gameCenterConnected && (
                  <CheckCircle2 size={22} color="#43E82B" strokeWidth={2.8} />
                )}
              </View>

              {!gameCenterConnected && (
                <GameButton
                  title={connecting ? '...' : t.connect}
                  variant="yellow"
                  size="sm"
                  disabled={connecting}
                  onPress={handleConnectGameCenter}
                  leftIcon={
                    connecting ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : undefined
                  }
                  style={styles.gcBtn}
                />
              )}
            </View>

            {/* Footer Version */}
            <View style={styles.footer}>
              <Text style={styles.versionText}>Sürüm v1.0.0</Text>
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
    padding: 20,
  },
  cardWrap: {
    width: '100%',
    maxWidth: 350,
  },
  card: {
    borderRadius: 26,
    borderWidth: 3.5,
    borderColor: COLORS.goldMain,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerSpacer: {
    width: 34,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E52521',
    borderWidth: 2,
    borderColor: '#7A0B09',
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: 10,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(6, 32, 84, 0.68)',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(124, 199, 255, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 10,
  },
  settingLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#1967D2',
    borderWidth: 1.5,
    borderColor: '#7CC7FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTextWrap: {
    flex: 1,
  },
  settingLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
  settingDesc: {
    color: '#B8D4F5',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 1,
  },
  toggleTrack: {
    width: 78,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    justifyContent: 'center',
    paddingHorizontal: 4,
    position: 'relative',
  },
  toggleTrackOn: {
    backgroundColor: '#36D11F',
    borderColor: '#116305',
  },
  toggleTrackOff: {
    backgroundColor: '#455A64',
    borderColor: '#263238',
  },
  toggleStateText: {
    color: '#FFFFFF',
    fontSize: 9.5,
    fontWeight: '900',
    textAlign: 'center',
    paddingHorizontal: 14,
  },
  toggleThumb: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#FFD52E',
  },
  toggleThumbOn: {
    right: 3,
  },
  toggleThumbOff: {
    left: 3,
    borderColor: '#B0BEC5',
  },
  gcCard: {
    marginTop: 14,
    backgroundColor: 'rgba(6, 32, 84, 0.68)',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: 'rgba(255, 213, 46, 0.65)',
    padding: 12,
    gap: 10,
  },
  gcTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  gcIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gcInfo: {
    flex: 1,
  },
  gcTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  gcStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  statusDotConnected: {
    backgroundColor: '#43E82B',
  },
  statusDotDisconnected: {
    backgroundColor: '#FF6B6B',
  },
  gcStatusText: {
    color: '#D6EBFF',
    fontSize: 12,
    fontWeight: '700',
  },
  gcBtn: {
    width: '100%',
  },
  langCard: {
    backgroundColor: 'rgba(8, 34, 92, 0.55)',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(130, 200, 255, 0.3)',
    padding: 12,
    gap: 10,
  },
  langHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  langRow: {
    flexDirection: 'row',
    gap: 6,
    width: '100%',
  },
  langChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: 'rgba(13, 71, 161, 0.45)',
    borderWidth: 1.5,
    borderColor: 'rgba(130, 200, 255, 0.3)',
    alignItems: 'center',
  },
  langChipActive: {
    backgroundColor: '#FFB41F',
    borderColor: '#FFF3B0',
  },
  langChipText: {
    color: '#D6EBFF',
    fontSize: 12,
    fontWeight: '800',
  },
  langChipTextActive: {
    color: '#4A2400',
    fontWeight: '900',
  },
  footer: {
    marginTop: 16,
    alignItems: 'center',
  },
  versionText: {
    color: '#B8D4F5',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
});
