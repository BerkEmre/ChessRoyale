import * as Haptics from 'expo-haptics';
import { useGameStore } from '../store/useGameStore';

export type SoundEffectKey =
  | 'button_press'
  | 'piece_move'
  | 'capture_or_check'
  | 'wrong_move'
  | 'victory';

type ExpoAudioModule = typeof import('expo-audio');
type ExpoAudioPlayer = import('expo-audio').AudioPlayer;
type ExpoAudioSource = import('expo-audio').AudioSource;

/**
 * Local audio asset registry.
 */
const SOUND_SOURCES: Partial<Record<SoundEffectKey, ExpoAudioSource>> = {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  button_press: require('../../assets/sounds/button_press.wav'),
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  piece_move: require('../../assets/sounds/piece_move.wav'),
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  capture_or_check: require('../../assets/sounds/capture_or_check.wav'),
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  wrong_move: require('../../assets/sounds/wrong_move.wav'),
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  victory: require('../../assets/sounds/victory.wav'),
};

const soundCache: Partial<Record<SoundEffectKey, ExpoAudioPlayer>> = {};
let audioModeConfigured = false;
let cachedAudioModule: ExpoAudioModule | null | undefined;

function getAudioModule(): ExpoAudioModule | null {
  if (cachedAudioModule !== undefined) {
    return cachedAudioModule;
  }
  try {
    // Lazy require avoids crashing at startup when ExpoAudio native module is absent.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cachedAudioModule = require('expo-audio') as ExpoAudioModule;
    return cachedAudioModule;
  } catch {
    cachedAudioModule = null;
    return null;
  }
}

async function ensureAudioMode(audio: ExpoAudioModule): Promise<void> {
  if (audioModeConfigured) return;
  try {
    await audio.setAudioModeAsync({
      playsInSilentMode: false,
      interruptionMode: 'mixWithOthers',
      shouldPlayInBackground: false,
    });
    audioModeConfigured = true;
  } catch {
    // Silent fallback if audio session configuration fails
  }
}

async function playSoundEffect(key: SoundEffectKey): Promise<void> {
  if (!useGameStore.getState().soundEnabled) return;

  const source = SOUND_SOURCES[key];
  if (!source) return;

  const audio = getAudioModule();
  if (!audio) return;

  try {
    await ensureAudioMode(audio);

    let player = soundCache[key];
    if (!player) {
      player = audio.createAudioPlayer(source);
      player.volume = 0.85;
      soundCache[key] = player;
    } else {
      await player.seekTo(0);
    }

    player.play();
  } catch {
    // Silent fallback if sound asset is missing, unloaded, or fails playback
  }
}

function triggerImpact(style: Haptics.ImpactFeedbackStyle): void {
  if (!useGameStore.getState().hapticsEnabled) return;
  Haptics.impactAsync(style).catch(() => {});
}

function triggerNotification(type: Haptics.NotificationFeedbackType): void {
  if (!useGameStore.getState().hapticsEnabled) return;
  Haptics.notificationAsync(type).catch(() => {});
}

export const feedbackService = {
  /** Hafif buton tıklama sesi + ImpactFeedbackStyle.Light */
  playButtonPress(): void {
    void playSoundEffect('button_press');
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  /** Ahşap satranç taşı hamle sesi + ImpactFeedbackStyle.Light */
  playPieceMove(): void {
    void playSoundEffect('piece_move');
    triggerImpact(Haptics.ImpactFeedbackStyle.Light);
  },

  /** Taş yeme / şah çekme sesi + ImpactFeedbackStyle.Medium */
  playCaptureOrCheck(): void {
    void playSoundEffect('capture_or_check');
    triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
  },

  /** Hata sesi + NotificationFeedbackType.Error */
  playWrongMove(): void {
    void playSoundEffect('wrong_move');
    triggerNotification(Haptics.NotificationFeedbackType.Error);
  },

  /** Bölüm kazanma fanfar sesi + NotificationFeedbackType.Success */
  playVictory(): void {
    void playSoundEffect('victory');
    triggerNotification(Haptics.NotificationFeedbackType.Success);
  },

  /** Hafif seçim titreşimi (taş seçimi vb.) */
  playSelection(): void {
    if (!useGameStore.getState().hapticsEnabled) return;
    Haptics.selectionAsync().catch(() => {});
  },

  /** Önbelleğe alınmış ses kaynaklarını temizler */
  async unloadAll(): Promise<void> {
    const keys = Object.keys(soundCache) as SoundEffectKey[];
    for (const key of keys) {
      const player = soundCache[key];
      delete soundCache[key];
      if (player) {
        try {
          player.release();
        } catch {
          // Silent fallback
        }
      }
    }
  },
};
