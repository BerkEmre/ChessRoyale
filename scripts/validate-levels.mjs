import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chess.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const levelsPath = resolve(__dirname, '../src/data/levels.json');
const levels = JSON.parse(readFileSync(levelsPath, 'utf8'));

const errors = [];
const seenIds = new Set();

for (let index = 0; index < levels.length; index++) {
  const level = levels[index];

  if (seenIds.has(level.id)) {
    errors.push(`Level ${level.id}: duplicate id`);
  }
  seenIds.add(level.id);

  if (level.id !== index + 1) {
    errors.push(`Level ${level.id}: expected sequential id ${index + 1}`);
  }

  if (!Array.isArray(level.solution) || level.solution.length === 0) {
    errors.push(`Level ${level.id}: empty or missing solution`);
    continue;
  }

  if (level.solution.length % 2 === 0) {
    errors.push(
      `Level ${level.id}: solution length (${level.solution.length}) must be odd so it ends on the player's move`
    );
  }

  let chess;
  try {
    chess = new Chess(level.fen);
  } catch (err) {
    errors.push(`Level ${level.id}: invalid FEN (${err.message})`);
    continue;
  }

  // Simulate GameScreen.tsx move validation & bot reply logic
  const maxPlayerMoves = Math.ceil(level.solution.length / 2);
  let solutionStep = 0;
  let playerMovesUsed = 0;
  let isOnSolutionPath = true;
  let solved = false;

  for (let i = 0; i < level.solution.length; i++) {
    const uci = level.solution[i];
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promo = uci[4] || undefined;

    if (i % 2 === 0) {
      if (promo && promo !== 'q') {
        errors.push(
          `Level ${level.id} step ${i}: player underpromotion '${promo}' (${uci}) is not supported without promotion picker UI`
        );
      }

      const expectedUci = level.solution[solutionStep];
      const moveResult = chess.move({ from, to, promotion: 'q' });
      if (!moveResult) {
        errors.push(`Level ${level.id} step ${i}: illegal player move '${uci}'`);
        break;
      }

      const playedUci = `${moveResult.from}${moveResult.to}${moveResult.promotion ?? ''}`;
      playerMovesUsed += 1;
      isOnSolutionPath = isOnSolutionPath && playedUci === expectedUci;

      const isSolved =
        chess.isCheckmate() ||
        (isOnSolutionPath && solutionStep + 1 >= level.solution.length);

      if (isSolved) {
        solved = true;
        break;
      }

      if (playerMovesUsed >= maxPlayerMoves) {
        errors.push(
          `Level ${level.id}: player moves exhausted without solving (last played '${playedUci}', expected '${expectedUci}')`
        );
        break;
      }
    } else {
      const moveResult = chess.move({ from, to, promotion: promo || 'q' });
      if (!moveResult) {
        errors.push(`Level ${level.id} step ${i}: illegal bot reply '${uci}'`);
        break;
      }
      solutionStep += 2;
    }
  }

  if (!solved) {
    errors.push(`Level ${level.id}: failed GameScreen simulation`);
    continue;
  }

  if (chess.isStalemate()) {
    errors.push(`Level ${level.id}: solution ends in stalemate`);
  }

  if (level.title.includes('Hamlede Mat') && !chess.isCheckmate()) {
    errors.push(
      `Level ${level.id}: titled '${level.title}' but solution does not end in checkmate`
    );
  }
}

if (errors.length > 0) {
  console.error(`Level validation failed with ${errors.length} error(s):`);
  for (const err of errors.slice(0, 20)) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(`Validated ${levels.length} levels: all passed.`);
