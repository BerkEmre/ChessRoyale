const fs = require('fs');
const path = require('path');
const { Chess } = require('chess.js');

const TARGET_COUNT = 1000;
const BATCH_SIZE = 100;
const MAX_BATCHES = 30;
const CONCURRENCY = 4;
const OUTPUT_PATH = path.join(__dirname, '..', 'src', 'data', 'levels.json');

const THEME_TITLES = [
  ['mateIn1', '1 Hamlede Mat', 'Tek hamlede rakip şahı mat et.'],
  ['mateIn2', '2 Hamlede Mat', 'İki hamlelik kombinasyonla şah mat yap.'],
  ['mateIn3', '3 Hamlede Mat', 'Üç hamlelik seriyle rakip şahı düşür.'],
  ['backRankMate', 'Arka Sıra Matı', 'Arka sıradaki zayıflığı değerlendirip mat et.'],
  ['smotheredMate', 'Boğmaca Matı', 'Taşlarıyla sıkışan şahı atla mat et.'],
  ['anastasiaMate', 'Anastasia Matı', 'At ve kale iş birliğiyle köşede mat yap.'],
  ['arabianMate', 'Arap Matı', 'Kale ve at uyumuyla şahı sıkıştır.'],
  ['bodenMate', 'Boden Matı', 'İki filin çapraz gücüyle mat et.'],
  ['fork', 'Çatal Taktiği', 'Aynı anda iki değerli taşa birden saldır!'],
  ['pin', 'Açmaz Taktiği', 'Rakip taşı şah veya vezir hattında açmaza al.'],
  ['skewer', 'Şiş Taktiği', 'Öndeki değerli taşı kaçırıp arkasındakini avla.'],
  ['discoveredAttack', 'Açarak Saldırı', 'Önündeki taşı çekerek gizli saldırıyı açığa çıkar.'],
  ['doubleCheck', 'Çifte Şah', 'İki taşla birden şah çekerek rakibi çaresiz bırak.'],
  ['sacrifice', 'Feda Taktiği', 'Cesur bir taş fedasıyla kazanan atağı başlat.'],
  ['deflection', 'Saptırma Taktiği', 'Savunma taşını görevinden uzaklaştır.'],
  ['attraction', 'Çekme Taktiği', 'Rakip şahı veya taşı tehlikeli kareye çek.'],
  ['trappedPiece', 'Taş Kapanı', 'Kaçış karesi kalmayan rakip taşı yakala.'],
  ['hangingPiece', 'Boştaki Taş', 'Korumasız kalan rakip taşı hemen değerlendir.'],
  ['promotion', 'Terfi Fırsatı', 'Piyonunu vezire terfi ettirerek üstünlük kur.'],
  ['endgame', 'Oyun Sonu Ustası', 'Oyun sonundaki en keskin hamleyi bul.'],
  ['crushing', 'Ezici Üstünlük', 'Rakibin savunmasını kıran en güçlü hamleyi yap.'],
];

function getTurkishMeta(themes, moveCount) {
  const themeSet = new Set(Array.isArray(themes) ? themes : []);
  for (const [key, title, desc] of THEME_TITLES) {
    if (themeSet.has(key)) {
      return { title, description: desc };
    }
  }
  const playerMoves = Math.ceil(moveCount / 2);
  return {
    title: playerMoves === 1 ? 'Keskin Hamle' : `${playerMoves} Hamlelik Taktik`,
    description: 'Pozisyondaki en güçlü kazanç devam yolunu bul.',
  };
}

async function fetchBatch(offset, attempt = 1) {
  const url = `https://datasets-server.huggingface.co/rows?dataset=Lichess%2Fchess-puzzles&config=default&split=train&offset=${offset}&length=${BATCH_SIZE}`;
  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    return (data.rows || []).map((r) => r.row);
  } catch (err) {
    if (attempt < 4) {
      await new Promise((r) => setTimeout(r, 600 * attempt));
      return fetchBatch(offset, attempt + 1);
    }
    throw err;
  }
}

function processPuzzle(row) {
  if (!row || !row.FEN || !row.Moves) return null;
  const rating = Number(row.Rating);
  if (!Number.isFinite(rating) || rating < 600 || rating > 2200) return null;

  const rawMoves = String(row.Moves).trim().split(/\s+/);
  if (rawMoves.length < 2) return null;

  try {
    const chess = new Chess(row.FEN);
    const setupUci = rawMoves[0];
    const setupMove = chess.move({
      from: setupUci.slice(0, 2),
      to: setupUci.slice(2, 4),
      promotion: setupUci[4] || undefined,
    });
    if (!setupMove) return null;

    const puzzleFen = chess.fen();
    const solution = rawMoves.slice(1);

    // Validate every solution move is legal in sequence
    for (const uci of solution) {
      const m = chess.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci[4] || undefined,
      });
      if (!m) return null;
    }

    return {
      rating,
      fen: puzzleFen,
      solution,
      themes: row.Themes || [],
    };
  } catch {
    return null;
  }
}

async function main() {
  console.log('Lichess bulmaca veri seti çekiliyor...');
  const collected = [];
  let batchIdx = 0;

  while (collected.length < TARGET_COUNT + 300 && batchIdx < MAX_BATCHES) {
    const batchPromises = [];
    for (let c = 0; c < CONCURRENCY && batchIdx < MAX_BATCHES; c++) {
      const offset = batchIdx * BATCH_SIZE;
      batchIdx++;
      batchPromises.push(fetchBatch(offset));
    }
    const results = await Promise.all(batchPromises);
    for (const rows of results) {
      for (const row of rows) {
        const parsed = processPuzzle(row);
        if (parsed) {
          collected.push(parsed);
        }
      }
    }
    console.log(
      `İşlenen paket: ${batchIdx}/${MAX_BATCHES} | Geçerli bulmaca: ${collected.length}`
    );
  }

  if (collected.length < TARGET_COUNT) {
    throw new Error(
      `Yeterli bulmaca toplanamadı (${collected.length}/${TARGET_COUNT}).`
    );
  }

  // Sort by Rating ascending (600 -> 2200) and take 1000
  collected.sort((a, b) => a.rating - b.rating);
  const selected = collected.slice(0, TARGET_COUNT);

  const levels = selected.map((item, index) => {
    const id = index + 1;
    const isRegionBoss = id % 50 === 0;
    const isMiniBoss = !isRegionBoss && id % 10 === 0;
    const isBoss = isRegionBoss || isMiniBoss;

    let difficulty = 'easy';
    if (isRegionBoss) {
      difficulty = 'boss';
    } else if (isMiniBoss || item.rating >= 1550) {
      difficulty = 'hard';
    } else if (item.rating >= 1100) {
      difficulty = 'medium';
    }

    const meta = getTurkishMeta(item.themes, item.solution.length);
    const title = isRegionBoss
      ? `Bölge Boss'u: ${meta.title}`
      : isMiniBoss
      ? `Ara Boss: ${meta.title}`
      : meta.title;

    const rewardGold = 20;

    return {
      id,
      title,
      description: meta.description,
      difficulty,
      isBoss,
      rating: item.rating,
      fen: item.fen,
      solution: item.solution,
      rewardGold,
    };
  });

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(levels));
  const stats = fs.statSync(OUTPUT_PATH);
  console.log(
    `Başarılı! ${levels.length} bölüm ${OUTPUT_PATH} dosyasına yazıldı (${(
      stats.size / 1024
    ).toFixed(1)} KB).`
  );
  console.log(
    `Rating aralığı: ${levels[0].rating} - ${levels[levels.length - 1].rating}`
  );
  console.log(
    `Boss sayısı: ${levels.filter((l) => l.isBoss).length} (Bölge Boss: ${
      levels.filter((l) => l.id % 50 === 0).length
    })`
  );
}

main().catch((err) => {
  console.error('Hata:', err);
  process.exit(1);
});
