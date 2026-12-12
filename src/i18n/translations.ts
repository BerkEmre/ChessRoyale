export type SupportedLanguage = 'en' | 'tr' | 'es' | 'de';
export type LanguagePreference = 'auto' | SupportedLanguage;

export interface TranslationSchema {
  // Common
  ok: string;
  on: string;
  off: string;
  full: string;
  close: string;
  save: string;
  comingSoon: string;
  levelPrefix: string;
  white: string;
  black: string;
  random: string;
  home: string;

  // Bottom Nav
  navShop: string;
  navCollection: string;
  navHome: string;
  navLeaderboard: string;
  navQuests: string;

  // Home Screen
  worldBanner: string; // "REGION {id} • {name}"
  play: string;
  aiPlay: string;
  vsBot: string;
  opponent1v1: string;
  dailyQuestBadge: string;
  shopTitle: string;
  shopDesc: string;
  heartsInfoTitle: string;
  heartsInfoDesc: string;
  levelLockedTitle: string;
  levelLockedDesc: string;
  noAdsTitle: string;
  noAdsDesc: string;
  noAdsBadge: string;
  removeAdsBtn: string;
  restorePurchasesBtn: string;
  adsRemovedActive: string;
  purchaseSuccess: string;
  restoreSuccess: string;
  nothingToRestore: string;
  purchaseFailed: string;
  offerTitle: string;
  offerDesc: string;
  vipPack: string;
  collectionModalTitle: string;
  collectionModalDesc: string;
  leaderboardModalTitle: string;
  leaderboardModalDesc: string;
  questsModalTitle: string;
  questsModalDesc: string;

  // AI Setup Modal
  aiMatchBadge: string;
  matchSettings: string;
  chooseSide: string;
  difficultyLevel: string;
  easy: string;
  easySub: string;
  medium: string;
  mediumSub: string;
  hard: string;
  hardSub: string;
  startMatch: string;

  // AI Match Screen
  aiTitle: string;
  yourTurn: string;
  aiThinking: string;
  matchOver: string;
  checkShout: string;
  moveCount: string;
  undo: string;
  newMatch: string;
  youWon: string;
  youLost: string;
  draw: string;
  winReason: string;
  lossReason: string;
  stalemateReason: string;
  drawReason: string;
  playAgain: string;
  mainMenu: string;
  aiStartWhite: string;
  aiStartBlack: string;
  aiMsgThinking: string;
  aiMsgCheck: string;
  aiMsgCaptured: string;
  aiMsgYourTurn: string;
  aiMsgWin: string;
  aiMsgLoss: string;
  aiMsgDraw: string;
  aiMsgUndone: string;

  // Puzzle Game Screen
  whiteToPlay: string;
  blackToPlay: string;
  movesLeft: string;
  outOfMoves: string;
  retry: string;
  hint: string;
  notEnoughGoldTitle: string;
  notEnoughGoldDesc: string;
  watchAdHeart: string;
  watchAdHint: string;
  adLoading: string;
  adUnavailable: string;
  opponentDefault: string;
  opponentWorried: string;
  opponentContinue: string;
  opponentFailMoves: string;
  opponentFailStalemate: string;
  opponentHint: string;

  // Modals (Pause, NoHearts, Victory, Settings)
  paused: string;
  soundLabel: string;
  hapticsLabel: string;
  resume: string;
  restart: string;
  noHeartsTitle: string;
  noHeartsDesc: string;
  nextHeart: string;
  victoryTitle: string;
  levelCompleted: string;
  nextLevel: string;
  replay: string;
  settingsTitle: string;
  soundTitle: string;
  soundDesc: string;
  hapticsTitle: string;
  hapticsDesc: string;
  languageTitle: string;
  languageDesc: string;
  langAuto: string;
  langEn: string;
  langTr: string;
  langEs: string;
  langDe: string;
  gameCenterTitle: string;
  gameCenterConnected: string;
  gameCenterDisconnected: string;
  connect: string;

  // Quests / Collection / Leaderboard
  dailyQuestsTitle: string;
  dailyPoints: string;
  claim: string;
  claimed: string;
  heartUnit: string;
  goldUnit: string;
  playNextLevel: string;
  collectionTitle: string;
  leaderboardTitle: string;
  leagueBronze: string;
  leagueSilver: string;
  leagueGold: string;
  leagueDiamond: string;

  // Opponent & SagaMap
  opponentName: string;
  jumpToLevel: string;
  worldGateLabel: string;

  // Profile Modal
  profileTitle: string;
  playerNamePlaceholder: string;
  gcConnectedWith: string;
  gcConnectWith: string;
  gcTapSync: string;
  gcSaveCloud: string;
  gcSyncDone: string;
  gcConnectFail: string;
  statCompletedLevels: string;
  statTotalStars: string;
  statFlawlessMates: string;
  chooseAvatar: string;

  // Collection Screen
  previewPrefix: string;
  pieceSetsTab: string;
  boardsTab: string;
  avatarsTab: string;
  equipped: string;
  equip: string;
  levelBossUnlock: string;
  purchasedEquipped: string;
  needMoreGoldDesc: string;

  // Quests Screen
  questRewardToast: string;
  chestOpenedToast: string;
  chestAlreadyOpened: string;

  // Leaderboard Screen
  promoBadge: string;
  gcConnectShort: string;
  gcLiveShort: string;
  leagueTableRank: string;
  top3Promo: string;
}

const en: TranslationSchema = {
  ok: 'OK',
  on: 'ON',
  off: 'OFF',
  full: 'Full',
  close: 'Close',
  save: 'Save',
  comingSoon: 'COMING SOON',
  levelPrefix: 'LEVEL',
  white: 'White',
  black: 'Black',
  random: 'Random',
  home: 'Home',

  navShop: 'Shop',
  navCollection: 'Collection',
  navHome: 'Home',
  navLeaderboard: 'Ranks',
  navQuests: 'Quests',

  worldBanner: 'WORLD {id} • {name}',
  play: 'PLAY',
  aiPlay: 'PLAY VS AI',
  vsBot: 'VS Bot',
  opponent1v1: '1V1 RIVAL',
  dailyQuestBadge: 'Daily Quest',
  shopTitle: 'SHOP',
  shopDesc: 'The Shop will open very soon!',
  heartsInfoTitle: 'HEARTS STATUS',
  heartsInfoDesc:
    'You lose 1 heart on a wrong move. Missing hearts regenerate automatically every 30 minutes.',
  levelLockedTitle: 'LEVEL {id} LOCKED',
  levelLockedDesc: 'Complete Level {prev} first to unlock this puzzle.',
  noAdsTitle: 'AD-FREE EXPERIENCE',
  noAdsDesc: 'Remove all interstitial ads permanently and solve puzzles without interruption!',
  noAdsBadge: 'No Ads',
  removeAdsBtn: 'Remove Ads',
  restorePurchasesBtn: 'Restore Purchases',
  adsRemovedActive: 'Ad-Free Active',
  purchaseSuccess: 'Ads removed! Enjoy uninterrupted play.',
  restoreSuccess: 'Your purchase has been restored!',
  nothingToRestore: 'No previous purchase found to restore.',
  purchaseFailed: 'Purchase could not be completed. Please try again.',
  offerTitle: 'LIMITED OFFER',
  offerDesc: 'Starter Chest: 1,000 Gold + 5 Unlimited Hints at 70% off!',
  vipPack: 'VIP Pack',
  collectionModalTitle: 'COLLECTION',
  collectionModalDesc: 'Your unlocked chess pieces and board themes are shown here.',
  leaderboardModalTitle: 'LEADERBOARD',
  leaderboardModalDesc: 'Earn more stars to climb to the top of the weekly league!',
  questsModalTitle: 'QUESTS',
  questsModalDesc: 'Complete daily puzzles to earn bonus Gold and Hearts!',

  aiMatchBadge: 'AI CHESS MATCH',
  matchSettings: 'MATCH SETUP',
  chooseSide: 'CHOOSE YOUR SIDE',
  difficultyLevel: 'DIFFICULTY',
  easy: 'Easy',
  easySub: 'Casual',
  medium: 'Medium',
  mediumSub: 'Balanced',
  hard: 'Hard',
  hardSub: 'Master',
  startMatch: 'START MATCH',

  aiTitle: 'VS AI',
  yourTurn: 'Your Turn',
  aiThinking: 'AI Thinking...',
  matchOver: 'Game Over',
  checkShout: 'CHECK!',
  moveCount: 'Moves: {count}',
  undo: 'Undo',
  newMatch: 'New Match',
  youWon: 'YOU WON!',
  youLost: 'YOU LOST!',
  draw: 'DRAW!',
  winReason: 'Checkmate! You defeated the AI.',
  lossReason: 'Checkmate! The AI won this round.',
  stalemateReason: 'Stalemate! No legal moves remain.',
  drawReason: 'The game ended in a draw.',
  playAgain: 'PLAY AGAIN',
  mainMenu: 'MAIN MENU',
  aiStartWhite: 'You are White, make your first move!',
  aiStartBlack: 'I will make the opening move!',
  aiMsgThinking: 'Thinking of a move...',
  aiMsgCheck: 'Check! Be careful.',
  aiMsgCaptured: 'Nice capture for me!',
  aiMsgYourTurn: 'Your turn!',
  aiMsgWin: 'Well played, you got me!',
  aiMsgLoss: 'Victory is mine this time!',
  aiMsgDraw: 'Good game, it is a draw!',
  aiMsgUndone: 'Move undone, try again!',

  whiteToPlay: 'White to Play',
  blackToPlay: 'Black to Play',
  movesLeft: 'Moves Left: {count}',
  outOfMoves: 'Out of moves!',
  retry: 'Try Again',
  hint: 'Hint',
  notEnoughGoldTitle: 'NOT ENOUGH GOLD',
  notEnoughGoldDesc: 'You need {cost} Gold to use a hint.',
  watchAdHeart: 'WATCH AD (+1 HEART)',
  watchAdHint: 'WATCH AD (FREE HINT)',
  adLoading: 'LOADING AD...',
  adUnavailable: 'Ad is not ready right now. Please try again.',
  opponentDefault: 'Make your move!',
  opponentWorried: 'Whoa, I did not expect that!',
  opponentContinue: 'Keep going...',
  opponentFailMoves: 'No luck! Out of moves.',
  opponentFailStalemate: 'No luck! You missed checkmate.',
  opponentHint: 'A little help, huh?',

  paused: 'PAUSED',
  soundLabel: 'Sound',
  hapticsLabel: 'Haptics',
  resume: 'RESUME',
  restart: 'RESTART',
  noHeartsTitle: 'OUT OF HEARTS!',
  noHeartsDesc:
    'You cannot play until a heart regenerates. Hearts refill automatically every 30 minutes.',
  nextHeart: 'Next Heart:',
  victoryTitle: 'VICTORY!',
  levelCompleted: 'LEVEL {id} COMPLETED',
  nextLevel: 'NEXT LEVEL',
  replay: 'REPLAY',
  settingsTitle: 'SETTINGS',
  soundTitle: 'Sound Effects',
  soundDesc: 'Piece moves and victory sounds',
  hapticsTitle: 'Vibration',
  hapticsDesc: 'Tactile feedback on moves',
  languageTitle: 'Language',
  languageDesc: 'Auto-detected from device or choose manually',
  langAuto: 'Auto',
  langEn: 'EN',
  langTr: 'TR',
  langEs: 'ES',
  langDe: 'DE',
  gameCenterTitle: 'Game Center',
  gameCenterConnected: 'Connected',
  gameCenterDisconnected: 'Not connected',
  connect: 'Connect',

  dailyQuestsTitle: 'DAILY QUESTS',
  dailyPoints: 'Daily Points: {points} / {max}',
  claim: 'CLAIM',
  claimed: 'Claimed',
  heartUnit: 'Heart',
  goldUnit: 'Gold',
  playNextLevel: 'PLAY NEXT LEVEL',
  collectionTitle: 'COLLECTION',
  leaderboardTitle: 'LEADERBOARD',
  leagueBronze: 'Bronze League',
  leagueSilver: 'Silver League',
  leagueGold: 'Gold League',
  leagueDiamond: 'Diamond League',

  opponentName: 'Black King',
  jumpToLevel: 'Back to Lv. {level}',
  worldGateLabel: 'WORLD {id}: {name} ({start}-{end})',

  profileTitle: 'PLAYER PROFILE',
  playerNamePlaceholder: 'Player Name',
  gcConnectedWith: 'Connected with Game Center',
  gcConnectWith: 'Connect with Game Center',
  gcTapSync: 'Tap to synchronize',
  gcSaveCloud: 'Save progress and rank to cloud',
  gcSyncDone: 'Cloud and leaderboard synced',
  gcConnectFail: 'Could not connect',
  statCompletedLevels: 'Levels Done',
  statTotalStars: 'Total Stars',
  statFlawlessMates: 'Flawless',
  chooseAvatar: 'Choose Avatar',

  previewPrefix: 'Preview: {name}',
  pieceSetsTab: 'Piece Sets',
  boardsTab: 'Boards',
  avatarsTab: 'Avatars',
  equipped: 'Equipped',
  equip: 'Equip',
  levelBossUnlock: 'Lv. {level} Boss',
  purchasedEquipped: '{name} purchased and equipped!',
  needMoreGoldDesc: 'You need {missing} more Gold to unlock this item. Play puzzles to earn Gold!',

  questRewardToast: 'Reward claimed: {reward} and +{points} Daily Points!',
  chestOpenedToast: 'Chest opened: {reward}!',
  chestAlreadyOpened: '{threshold} Pts chest already opened!',

  promoBadge: 'PROMO',
  gcConnectShort: 'Connect GC',
  gcLiveShort: 'GC Live',
  leagueTableRank: 'LEAGUE TABLE • RANK #{rank}',
  top3Promo: 'Top 3 Promote',
};

const tr: TranslationSchema = {
  ok: 'TAMAM',
  on: 'AÇIK',
  off: 'KAPALI',
  full: 'Dolu',
  close: 'Kapat',
  save: 'Kaydet',
  comingSoon: 'PEK YAKINDA',
  levelPrefix: 'BÖLÜM',
  white: 'Beyaz',
  black: 'Siyah',
  random: 'Rastgele',
  home: 'Ana Sayfa',

  navShop: 'Mağaza',
  navCollection: 'Koleksiyon',
  navHome: 'Ana Sayfa',
  navLeaderboard: 'Sıralama',
  navQuests: 'Görevler',

  worldBanner: 'BÖLGE {id} • {name}',
  play: 'OYNA',
  aiPlay: 'AI İLE OYNA',
  vsBot: 'VS Bot',
  opponent1v1: 'RAKİP 1V1',
  dailyQuestBadge: 'Günlük Görev',
  shopTitle: 'MAĞAZA',
  shopDesc: 'Mağaza bölümü pek yakında hizmete açılacak!',
  heartsInfoTitle: 'CAN DURUMU',
  heartsInfoDesc:
    'Hatalı hamlede 1 can kaybedersin. Eksilen canlar her 30 dakikada bir otomatik yenilenir.',
  levelLockedTitle: 'BÖLÜM {id} KİLİTLİ',
  levelLockedDesc: 'Bu bulmacayı açmak için önce Bölüm {prev} bulmacasını tamamlamalısın.',
  noAdsTitle: 'REKLAMSIZ DENEYİM',
  noAdsDesc:
    'Zorunlu reklamları kalıcı olarak kaldır, sınırsız odaklanma ile bulmacaları kesintisiz çöz!',
  noAdsBadge: 'Reklamsız',
  removeAdsBtn: 'Reklamları Kaldır',
  restorePurchasesBtn: 'Satın Alımları Geri Yükle',
  adsRemovedActive: 'Reklamsız Aktif',
  purchaseSuccess: 'Reklamlar kaldırıldı! Kesintisiz oyunun tadını çıkar.',
  restoreSuccess: 'Satın alımın geri yüklendi!',
  nothingToRestore: 'Geri yüklenecek önceki bir satın alım bulunamadı.',
  purchaseFailed: 'Satın alma tamamlanamadı. Lütfen tekrar dene.',
  offerTitle: 'SÜRELİ TEKLİF',
  offerDesc:
    'Özel Başlangıç Sandığı: 1.000 Altın + 5 Sınırsız İpucu paketi %70 indirimle!',
  vipPack: 'VIP Paket',
  collectionModalTitle: 'KOLEKSİYON',
  collectionModalDesc: 'Kazandığın özel satranç taşları ve tahta temaları burada sergilenecek.',
  leaderboardModalTitle: 'SIRALAMA',
  leaderboardModalDesc: 'Daha fazla yıldız toplayarak haftalık ligde zirveye çık!',
  questsModalTitle: 'GÖREVLER',
  questsModalDesc: 'Günlük bulmacaları çözerek ekstra Altın ve Can kazan!',

  aiMatchBadge: 'YAPAY ZEKA MAÇI',
  matchSettings: 'MAÇ AYARLARI',
  chooseSide: 'TARAFINI SEÇ',
  difficultyLevel: 'ZORLUK SEVİYESİ',
  easy: 'Kolay',
  easySub: 'Rahat',
  medium: 'Orta',
  mediumSub: 'Dengeli',
  hard: 'Zor',
  hardSub: 'Usta',
  startMatch: 'MAÇA BAŞLA',

  aiTitle: 'YAPAY ZEKA',
  yourTurn: 'Senin Sıran',
  aiThinking: 'Yapay Zeka...',
  matchOver: 'Maç Bitti',
  checkShout: 'ŞAH!',
  moveCount: 'Hamle: {count}',
  undo: 'Geri Al',
  newMatch: 'Yeni Maç',
  youWon: 'KAZANDIN!',
  youLost: 'KAYBETTİN!',
  draw: 'BERABERE!',
  winReason: 'Şah Mat! Rakibini mağlup ettin.',
  lossReason: 'Şah Mat! Yapay zeka kazandı.',
  stalemateReason: 'Pat! Yapılacak hamle kalmadı.',
  drawReason: 'Oyun berabere sonuçlandı.',
  playAgain: 'TEKRAR OYNA',
  mainMenu: 'ANA MENÜ',
  aiStartWhite: 'Beyaz sensin, ilk hamleni yap!',
  aiStartBlack: 'Ben başlıyorum!',
  aiMsgThinking: 'Hamlemi düşünüyorum...',
  aiMsgCheck: 'Şah! Dikkatli ol.',
  aiMsgCaptured: 'Güzel bir taş aldım!',
  aiMsgYourTurn: 'Sıra sende!',
  aiMsgWin: 'Tebrikler, çok iyi oynadın!',
  aiMsgLoss: 'Bu sefer ben kazandım!',
  aiMsgDraw: 'Güzel maçtı, berabere!',
  aiMsgUndone: 'Hamle geri alındı, tekrar dene!',

  whiteToPlay: 'Beyaz Oynar',
  blackToPlay: 'Siyah Oynar',
  movesLeft: 'Kalan Hamle: {count}',
  outOfMoves: 'Olmadı! Hamle hakkın bitti.',
  retry: 'Tekrar Dene',
  hint: 'İpucu',
  notEnoughGoldTitle: 'YETERSİZ ALTIN',
  notEnoughGoldDesc: 'İpucu için {cost} Altın gerekiyor.',
  watchAdHeart: 'REKLAM İZLE (+1 CAN)',
  watchAdHint: 'REKLAM İZLE (ÜCRETSİZ İPUCU)',
  adLoading: 'REKLAM YÜKLENİYOR...',
  adUnavailable: 'Reklam şu anda hazır değil. Lütfen tekrar dene.',
  opponentDefault: 'Hamleni yap bakalım!',
  opponentWorried: 'Eyvah, bunu beklemiyordum!',
  opponentContinue: 'Devam et bakalım...',
  opponentFailMoves: 'Olmadı! Hamle hakkın bitti.',
  opponentFailStalemate: 'Olmadı! Şah mat yapamadın.',
  opponentHint: 'Yardım mı lazım?',

  paused: 'DURAKLATILDI',
  soundLabel: 'Ses',
  hapticsLabel: 'Titreşim',
  resume: 'DEVAM ET',
  restart: 'YENİDEN BAŞLAT',
  noHeartsTitle: 'CANIN BİTTİ!',
  noHeartsDesc:
    'Yeni can gelene kadar oynayamazsın. Canlar her 30 dakikada bir otomatik yenilenir.',
  nextHeart: 'Sonraki Can:',
  victoryTitle: 'ZAFER!',
  levelCompleted: 'BÖLÜM {id} TAMAMLANDI',
  nextLevel: 'SONRAKİ BÖLÜM',
  replay: 'TEKRAR OYNA',
  settingsTitle: 'AYARLAR',
  soundTitle: 'Ses Efektleri',
  soundDesc: 'Taş hamleleri ve zafer sesleri',
  hapticsTitle: 'Titreşim',
  hapticsDesc: 'Hamlelerde dokunsal geri bildirim',
  languageTitle: 'Dil',
  languageDesc: 'Telefon diline göre otomatik veya manuel seç',
  langAuto: 'Oto',
  langEn: 'EN',
  langTr: 'TR',
  langEs: 'ES',
  langDe: 'DE',
  gameCenterTitle: 'Game Center',
  gameCenterConnected: 'Bağlı',
  gameCenterDisconnected: 'Bağlı değil',
  connect: 'Bağlan',

  dailyQuestsTitle: 'GÜNLÜK GÖREVLER',
  dailyPoints: 'Günlük Puan: {points} / {max}',
  claim: 'ÖDÜLÜ AL',
  claimed: 'Alındı',
  heartUnit: 'Can',
  goldUnit: 'Altın',
  playNextLevel: 'SONRAKİ BÖLÜMÜ OYNA',
  collectionTitle: 'KOLEKSİYON',
  leaderboardTitle: 'SIRALAMA',
  leagueBronze: 'Bronz Lig',
  leagueSilver: 'Gümüş Lig',
  leagueGold: 'Altın Lig',
  leagueDiamond: 'Elmas Lig',

  opponentName: 'Kara Şah',
  jumpToLevel: "Bölüm {level}'e Dön",
  worldGateLabel: 'BÖLGE {id}: {name} ({start}-{end})',

  profileTitle: 'OYUNCU PROFİLİ',
  playerNamePlaceholder: 'Oyuncu Adı',
  gcConnectedWith: 'Game Center ile Bağlı',
  gcConnectWith: 'Game Center ile Bağlan',
  gcTapSync: 'Senkronize etmek için dokun',
  gcSaveCloud: 'İlerleme ve sıralamanı buluta kaydet',
  gcSyncDone: 'Bulut ve sıralama senkronize edildi',
  gcConnectFail: 'Bağlantı kurulamadı',
  statCompletedLevels: 'Tamamlanan Bölüm',
  statTotalStars: 'Toplam Yıldız',
  statFlawlessMates: 'Hatasız Mat',
  chooseAvatar: 'Avatar Seç',

  previewPrefix: 'Önizleme: {name}',
  pieceSetsTab: 'Taş Setleri',
  boardsTab: 'Tahtalar',
  avatarsTab: 'Avatarlar',
  equipped: 'Kuşanıldı',
  equip: 'Kuşan',
  levelBossUnlock: 'Bölüm {level} Boss',
  purchasedEquipped: '{name} satın alındı ve kuşanıldı!',
  needMoreGoldDesc: 'Bu öğeyi almak için {missing} Altın daha gerekiyor. Bulmaca çözerek altın kazanabilirsin!',

  questRewardToast: 'Ödül alındı: {reward} ve +{points} Günlük Puan!',
  chestOpenedToast: 'Sandık açıldı: {reward}!',
  chestAlreadyOpened: '{threshold} Puan sandığı zaten açıldı!',

  promoBadge: 'TERFİ',
  gcConnectShort: 'Game Center Bağla',
  gcLiveShort: 'Game Center Canlı',
  leagueTableRank: 'LİG TABLOSU • SIRAN #{rank}',
  top3Promo: 'İlk 3 Terfi',
};

const es: TranslationSchema = {
  ok: 'ACEPTAR',
  on: 'SÍ',
  off: 'NO',
  full: 'Lleno',
  close: 'Cerrar',
  save: 'Guardar',
  comingSoon: 'PRÓXIMAMENTE',
  levelPrefix: 'NIVEL',
  white: 'Blancas',
  black: 'Negras',
  random: 'Aleatorio',
  home: 'Inicio',

  navShop: 'Tienda',
  navCollection: 'Colección',
  navHome: 'Inicio',
  navLeaderboard: 'Ranking',
  navQuests: 'Misiones',

  worldBanner: 'REGIÓN {id} • {name}',
  play: 'JUGAR',
  aiPlay: 'CONTRA IA',
  vsBot: 'VS Bot',
  opponent1v1: 'RIVAL 1V1',
  dailyQuestBadge: 'Misión Diaria',
  shopTitle: 'TIENDA',
  shopDesc: '¡La tienda abrirá muy pronto!',
  heartsInfoTitle: 'ESTADO DE VIDAS',
  heartsInfoDesc:
    'Pierdes 1 vida en un movimiento erróneo. Se regeneran automáticamente cada 30 minutos.',
  levelLockedTitle: 'NIVEL {id} BLOQUEADO',
  levelLockedDesc: 'Completa primero el Nivel {prev} para desbloquear este puzle.',
  noAdsTitle: 'SIN ANUNCIOS',
  noAdsDesc: '¡Elimina todos los anuncios y resuelve puzles sin interrupciones!',
  noAdsBadge: 'Sin Anuncios',
  removeAdsBtn: 'Quitar Anuncios',
  restorePurchasesBtn: 'Restaurar Compras',
  adsRemovedActive: 'Sin Anuncios Activo',
  purchaseSuccess: '¡Anuncios eliminados! Disfruta sin interrupciones.',
  restoreSuccess: '¡Tu compra ha sido restaurada!',
  nothingToRestore: 'No se encontró ninguna compra previa.',
  purchaseFailed: 'No se pudo completar la compra. Inténtalo de nuevo.',
  offerTitle: 'OFERTA LIMITADA',
  offerDesc: 'Cofre Inicial: ¡1.000 de Oro + 5 Pistas Ilimitadas con 70% de descuento!',
  vipPack: 'Paquete VIP',
  collectionModalTitle: 'COLECCIÓN',
  collectionModalDesc: 'Aquí verás tus piezas y tableros desbloqueados.',
  leaderboardModalTitle: 'CLASIFICACIÓN',
  leaderboardModalDesc: '¡Consigue más estrellas para subir a lo más alto de la liga!',
  questsModalTitle: 'MISIONES',
  questsModalDesc: '¡Completa puzles diarios para ganar Oro y Vidas extra!',

  aiMatchBadge: 'PARTIDA CONTRA IA',
  matchSettings: 'AJUSTES',
  chooseSide: 'ELIGE TU COLOR',
  difficultyLevel: 'DIFICULTAD',
  easy: 'Fácil',
  easySub: 'Relax',
  medium: 'Medio',
  mediumSub: 'Equilibrado',
  hard: 'Difícil',
  hardSub: 'Maestro',
  startMatch: 'EMPEZAR',

  aiTitle: 'CONTRA IA',
  yourTurn: 'Tu Turno',
  aiThinking: 'IA Pensando...',
  matchOver: 'Fin del Juego',
  checkShout: '¡JAQUE!',
  moveCount: 'Jugadas: {count}',
  undo: 'Deshacer',
  newMatch: 'Nueva',
  youWon: '¡GANASTE!',
  youLost: '¡PERDISTE!',
  draw: '¡EMPATE!',
  winReason: '¡Jaque mate! Derrotaste a la IA.',
  lossReason: '¡Jaque mate! La IA ganó esta vez.',
  stalemateReason: '¡Ahogado! No quedan movimientos legales.',
  drawReason: 'La partida terminó en empate.',
  playAgain: 'JUGAR DE NUEVO',
  mainMenu: 'MENÚ PRINCIPAL',
  aiStartWhite: 'Juegas con Blancas, ¡haz tu jugada!',
  aiStartBlack: '¡Yo hago la primera jugada!',
  aiMsgThinking: 'Pensando mi jugada...',
  aiMsgCheck: '¡Jaque! Ten cuidado.',
  aiMsgCaptured: '¡Buena captura para mí!',
  aiMsgYourTurn: '¡Tu turno!',
  aiMsgWin: '¡Bien jugado, me venciste!',
  aiMsgLoss: '¡Esta vez gané yo!',
  aiMsgDraw: '¡Buena partida, empate!',
  aiMsgUndone: 'Jugada deshecha, ¡inténtalo de nuevo!',

  whiteToPlay: 'Juegan Blancas',
  blackToPlay: 'Juegan Negras',
  movesLeft: 'Jugadas: {count}',
  outOfMoves: '¡Sin movimientos!',
  retry: 'Reintentar',
  hint: 'Pista',
  notEnoughGoldTitle: 'ORO INSUFICIENTE',
  notEnoughGoldDesc: 'Necesitas {cost} de Oro para usar una pista.',
  watchAdHeart: 'VER ANUNCIO (+1 VIDA)',
  watchAdHint: 'VER ANUNCIO (PISTA GRATIS)',
  adLoading: 'CARGANDO ANUNCIO...',
  adUnavailable: 'El anuncio no está listo ahora. Inténtalo de nuevo.',
  opponentDefault: '¡Haz tu jugada!',
  opponentWorried: '¡Vaya, no me esperaba eso!',
  opponentContinue: 'Sigue así...',
  opponentFailMoves: '¡Lástima! Sin jugadas.',
  opponentFailStalemate: '¡Lástima! No lograste jaque mate.',
  opponentHint: '¿Necesitas ayuda?',

  paused: 'PAUSA',
  soundLabel: 'Sonido',
  hapticsLabel: 'Vibración',
  resume: 'CONTINUAR',
  restart: 'REINICIAR',
  noHeartsTitle: '¡SIN VIDAS!',
  noHeartsDesc:
    'No puedes jugar hasta recuperar una vida. Se regeneran cada 30 minutos.',
  nextHeart: 'Siguiente Vida:',
  victoryTitle: '¡VICTORIA!',
  levelCompleted: 'NIVEL {id} COMPLETADO',
  nextLevel: 'SIGUIENTE NIVEL',
  replay: 'REPETIR',
  settingsTitle: 'AJUSTES',
  soundTitle: 'Efectos de Sonido',
  soundDesc: 'Sonidos de piezas y victoria',
  hapticsTitle: 'Vibración',
  hapticsDesc: 'Respuesta háptica en jugadas',
  languageTitle: 'Idioma',
  languageDesc: 'Automático del dispositivo o manual',
  langAuto: 'Auto',
  langEn: 'EN',
  langTr: 'TR',
  langEs: 'ES',
  langDe: 'DE',
  gameCenterTitle: 'Game Center',
  gameCenterConnected: 'Conectado',
  gameCenterDisconnected: 'Desconectado',
  connect: 'Conectar',

  dailyQuestsTitle: 'MISIONES DIARIAS',
  dailyPoints: 'Puntos Diarios: {points} / {max}',
  claim: 'RECLAMAR',
  claimed: 'Reclamado',
  heartUnit: 'Vida',
  goldUnit: 'Oro',
  playNextLevel: 'JUGAR SIGUIENTE NIVEL',
  collectionTitle: 'COLECCIÓN',
  leaderboardTitle: 'CLASIFICACIÓN',
  leagueBronze: 'Liga Bronce',
  leagueSilver: 'Liga Plata',
  leagueGold: 'Liga Oro',
  leagueDiamond: 'Liga Diamante',

  opponentName: 'Rey Negro',
  jumpToLevel: 'Volver al Nv. {level}',
  worldGateLabel: 'REGIÓN {id}: {name} ({start}-{end})',

  profileTitle: 'PERFIL DE JUGADOR',
  playerNamePlaceholder: 'Nombre',
  gcConnectedWith: 'Conectado con Game Center',
  gcConnectWith: 'Conectar con Game Center',
  gcTapSync: 'Toca para sincronizar',
  gcSaveCloud: 'Guarda tu progreso en la nube',
  gcSyncDone: 'Nube y ranking sincronizados',
  gcConnectFail: 'No se pudo conectar',
  statCompletedLevels: 'Niveles',
  statTotalStars: 'Estrellas',
  statFlawlessMates: 'Sin Fallos',
  chooseAvatar: 'Elegir Avatar',

  previewPrefix: 'Vista previa: {name}',
  pieceSetsTab: 'Piezas',
  boardsTab: 'Tableros',
  avatarsTab: 'Avatares',
  equipped: 'Equipado',
  equip: 'Equipar',
  levelBossUnlock: 'Jefe Nv. {level}',
  purchasedEquipped: '¡{name} comprado y equipado!',
  needMoreGoldDesc: 'Necesitas {missing} de Oro más para este artículo. ¡Resuelve puzles para ganar Oro!',

  questRewardToast: 'Recompensa: {reward} y +{points} Puntos!',
  chestOpenedToast: '¡Cofre abierto: {reward}!',
  chestAlreadyOpened: '¡El cofre de {threshold} Pts ya fue abierto!',

  promoBadge: 'ASCENSO',
  gcConnectShort: 'Conectar GC',
  gcLiveShort: 'GC Activo',
  leagueTableRank: 'TABLA DE LIGA • PUESTO #{rank}',
  top3Promo: 'Top 3 Ascienden',
};

const de: TranslationSchema = {
  ok: 'OK',
  on: 'EIN',
  off: 'AUS',
  full: 'Voll',
  close: 'Schließen',
  save: 'Speichern',
  comingSoon: 'BALD VERFÜGBAR',
  levelPrefix: 'LEVEL',
  white: 'Weiß',
  black: 'Schwarz',
  random: 'Zufall',
  home: 'Start',

  navShop: 'Shop',
  navCollection: 'Sammlung',
  navHome: 'Start',
  navLeaderboard: 'Rangliste',
  navQuests: 'Aufgaben',

  worldBanner: 'WELT {id} • {name}',
  play: 'SPIELEN',
  aiPlay: 'GEGEN KI',
  vsBot: 'VS Bot',
  opponent1v1: '1V1 DUELL',
  dailyQuestBadge: 'Tagesaufgabe',
  shopTitle: 'SHOP',
  shopDesc: 'Der Shop öffnet sehr bald!',
  heartsInfoTitle: 'HERZEN-STATUS',
  heartsInfoDesc:
    'Bei einem Fehlzug verlierst du 1 Herz. Herzen laden sich alle 30 Minuten automatisch auf.',
  levelLockedTitle: 'LEVEL {id} GESPERRT',
  levelLockedDesc: 'Schließe zuerst Level {prev} ab, um dieses Rätsel freizuschalten.',
  noAdsTitle: 'WERBEFREI',
  noAdsDesc: 'Entferne alle Werbeanzeigen dauerhaft und spiele ohne Unterbrechung!',
  noAdsBadge: 'Werbefrei',
  removeAdsBtn: 'Werbung entfernen',
  restorePurchasesBtn: 'Käufe wiederherstellen',
  adsRemovedActive: 'Werbefrei Aktiv',
  purchaseSuccess: 'Werbung entfernt! Viel Spaß ohne Unterbrechung.',
  restoreSuccess: 'Dein Kauf wurde wiederhergestellt!',
  nothingToRestore: 'Kein vorheriger Kauf gefunden.',
  purchaseFailed: 'Kauf fehlgeschlagen. Bitte versuche es erneut.',
  offerTitle: 'ZEITLICHES ANGEBOT',
  offerDesc: 'Starter-Truhe: 1.000 Gold + 5 Unbegrenzte Tipps mit 70% Rabatt!',
  vipPack: 'VIP-Paket',
  collectionModalTitle: 'SAMMLUNG',
  collectionModalDesc: 'Hier siehst du deine freigeschalteten Figuren und Bretter.',
  leaderboardModalTitle: 'RANGLISTE',
  leaderboardModalDesc: 'Sammle mehr Sterne, um an die Spitze der Liga zu klettern!',
  questsModalTitle: 'AUFGABEN',
  questsModalDesc: 'Löse tägliche Rätsel für extra Gold und Herzen!',

  aiMatchBadge: 'KI-SCHACHPARTIE',
  matchSettings: 'SPIELSETUP',
  chooseSide: 'FARBE WÄHLEN',
  difficultyLevel: 'SCHWIERIGKEIT',
  easy: 'Leicht',
  easySub: 'Locker',
  medium: 'Mittel',
  mediumSub: 'Ausgewogen',
  hard: 'Schwer',
  hardSub: 'Meister',
  startMatch: 'SPIEL STARTEN',

  aiTitle: 'GEGEN KI',
  yourTurn: 'Dein Zug',
  aiThinking: 'KI denkt...',
  matchOver: 'Spielende',
  checkShout: 'SCHACH!',
  moveCount: 'Züge: {count}',
  undo: 'Zurück',
  newMatch: 'Neu',
  youWon: 'GEWONNEN!',
  youLost: 'VERLOREN!',
  draw: 'REMIS!',
  winReason: 'Schachmatt! Du hast die KI besiegt.',
  lossReason: 'Schachmatt! Die KI hat gewonnen.',
  stalemateReason: 'Patt! Keine gültigen Züge mehr.',
  drawReason: 'Die Partie endete unentschieden.',
  playAgain: 'NOCHMAL',
  mainMenu: 'HAUPTMENÜ',
  aiStartWhite: 'Du bist Weiß, mach deinen Zug!',
  aiStartBlack: 'Ich mache den ersten Zug!',
  aiMsgThinking: 'Ich überlege...',
  aiMsgCheck: 'Schach! Pass auf.',
  aiMsgCaptured: 'Schöner Schlagzug!',
  aiMsgYourTurn: 'Du bist dran!',
  aiMsgWin: 'Stark gespielt, du hast gewonnen!',
  aiMsgLoss: 'Diesmal gewinne ich!',
  aiMsgDraw: 'Gutes Spiel, unentschieden!',
  aiMsgUndone: 'Zug zurückgenommen, versuch es nochmal!',

  whiteToPlay: 'Weiß am Zug',
  blackToPlay: 'Schwarz am Zug',
  movesLeft: 'Züge übrig: {count}',
  outOfMoves: 'Keine Züge mehr!',
  retry: 'Nochmal',
  hint: 'Tipp',
  notEnoughGoldTitle: 'NICHT GENUG GOLD',
  notEnoughGoldDesc: 'Für einen Tipp benötigst du {cost} Gold.',
  watchAdHeart: 'WERBUNG ANSEHEN (+1 HERZ)',
  watchAdHint: 'WERBUNG ANSEHEN (GRATIS-TIPP)',
  adLoading: 'WERBUNG LÄDT...',
  adUnavailable: 'Werbung ist gerade nicht bereit. Bitte versuche es erneut.',
  opponentDefault: 'Mach deinen Zug!',
  opponentWorried: 'Oh, das habe ich nicht erwartet!',
  opponentContinue: 'Mach weiter...',
  opponentFailMoves: 'Schade! Keine Züge mehr.',
  opponentFailStalemate: 'Schade! Kein Schachmatt.',
  opponentHint: 'Brauchst du Hilfe?',

  paused: 'PAUSIERT',
  soundLabel: 'Ton',
  hapticsLabel: 'Haptik',
  resume: 'WEITER',
  restart: 'NEUSTART',
  noHeartsTitle: 'KEINE HERZEN!',
  noHeartsDesc:
    'Du kannst nicht spielen, bis ein Herz regeneriert ist. Herzen laden alle 30 Minuten.',
  nextHeart: 'Nächstes Herz:',
  victoryTitle: 'SIEG!',
  levelCompleted: 'LEVEL {id} GESCHAFFT',
  nextLevel: 'NÄCHSTES LEVEL',
  replay: 'WIEDERHOLEN',
  settingsTitle: 'EINSTELLUNGEN',
  soundTitle: 'Soundeffekte',
  soundDesc: 'Zug- und Siegesgeräusche',
  hapticsTitle: 'Vibration',
  hapticsDesc: 'Haptisches Feedback bei Zügen',
  languageTitle: 'Sprache',
  languageDesc: 'Automatisch vom Gerät oder manuell',
  langAuto: 'Auto',
  langEn: 'EN',
  langTr: 'TR',
  langEs: 'ES',
  langDe: 'DE',
  gameCenterTitle: 'Game Center',
  gameCenterConnected: 'Verbunden',
  gameCenterDisconnected: 'Nicht verbunden',
  connect: 'Verbinden',

  dailyQuestsTitle: 'TAGESAUFGABEN',
  dailyPoints: 'Tagespunkte: {points} / {max}',
  claim: 'ABHOLEN',
  claimed: 'Erhalten',
  heartUnit: 'Herz',
  goldUnit: 'Gold',
  playNextLevel: 'NÄCHSTES LEVEL SPIELEN',
  collectionTitle: 'SAMMLUNG',
  leaderboardTitle: 'RANGLISTE',
  leagueBronze: 'Bronze-Liga',
  leagueSilver: 'Silber-Liga',
  leagueGold: 'Gold-Liga',
  leagueDiamond: 'Diamant-Liga',

  opponentName: 'Schwarzer König',
  jumpToLevel: 'Zurück zu Lv. {level}',
  worldGateLabel: 'WELT {id}: {name} ({start}-{end})',

  profileTitle: 'SPIELERPROFIL',
  playerNamePlaceholder: 'Spielername',
  gcConnectedWith: 'Mit Game Center verbunden',
  gcConnectWith: 'Mit Game Center verbinden',
  gcTapSync: 'Zum Synchronisieren tippen',
  gcSaveCloud: 'Fortschritt in der Cloud speichern',
  gcSyncDone: 'Cloud & Rangliste synchronisiert',
  gcConnectFail: 'Verbindung fehlgeschlagen',
  statCompletedLevels: 'Level fertig',
  statTotalStars: 'Sterne',
  statFlawlessMates: 'Fehlerfrei',
  chooseAvatar: 'Avatar wählen',

  previewPrefix: 'Vorschau: {name}',
  pieceSetsTab: 'Figuren',
  boardsTab: 'Bretter',
  avatarsTab: 'Avatare',
  equipped: 'Ausgerüstet',
  equip: 'Ausrüsten',
  levelBossUnlock: 'Boss Lv. {level}',
  purchasedEquipped: '{name} gekauft und ausgerüstet!',
  needMoreGoldDesc: 'Du brauchst noch {missing} Gold für diesen Artikel. Löse Rätsel, um Gold zu verdienen!',

  questRewardToast: 'Belohnung: {reward} und +{points} Tagespunkte!',
  chestOpenedToast: 'Truhe geöffnet: {reward}!',
  chestAlreadyOpened: '{threshold}-Pkt-Truhe bereits geöffnet!',

  promoBadge: 'AUFSTIEG',
  gcConnectShort: 'GC verbinden',
  gcLiveShort: 'GC Live',
  leagueTableRank: 'LIGATABELLE • RANG #{rank}',
  top3Promo: 'Top 3 steigen auf',
};

export const TRANSLATIONS: Record<SupportedLanguage, TranslationSchema> = {
  en,
  tr,
  es,
  de,
};
