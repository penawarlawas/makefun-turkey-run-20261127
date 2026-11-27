import { FONT, HEIGHT, PALETTE, STAGE_SUBTITLES, WIDTH } from './config.js';

function rounded(ctx, x, y, w, h, radius, fill, stroke = null, line = 0) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}
function centered(ctx, text, y, size, color = PALETTE.cream, weight = 800) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color;
  ctx.fillText(text, WIDTH / 2, y);
}
function key(ctx, label, x, y, width = 54) {
  rounded(ctx, x, y, width, 42, 9, PALETTE.cream, PALETTE.ink, 3);
  ctx.font = `900 19px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.ink;
  ctx.fillText(label, x + width / 2, y + 22);
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

export function drawTitleScreen(ctx) {
  ctx.fillStyle = 'rgba(43,23,18,.32)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  rounded(ctx, 158, 72, 964, 568, 34, 'rgba(43,23,18,.91)', PALETTE.gold, 6);
  // Opposing corner emblems make the premise legible before play begins.
  ellipse(ctx, 240, 183, 48, 48, PALETTE.rust);
  for (let i = -1; i <= 1; i += 1) {
    ctx.save(); ctx.translate(227, 184); ctx.rotate(i * 0.42 - 0.25); ellipse(ctx, 0, 0, 11, 30, i ? PALETTE.ochre : PALETTE.gold); ctx.restore();
  }
  ellipse(ctx, 254, 181, 16, 20, PALETTE.deep); ellipse(ctx, 262, 164, 11, 11, PALETTE.red);
  ctx.beginPath(); ctx.moveTo(271, 163); ctx.lineTo(285, 168); ctx.lineTo(271, 173); ctx.closePath(); ctx.fillStyle = PALETTE.gold; ctx.fill();
  ellipse(ctx, 1040, 183, 48, 48, PALETTE.teal);
  ctx.fillStyle = PALETTE.ochre; ctx.fillRect(1007, 164, 67, 10); ctx.fillRect(1022, 141, 38, 26);
  line(ctx, 1040, 178, 1040, 211, PALETTE.steel, 5);
  for (let i = -1; i <= 1; i += 1) line(ctx, 1031 + i * 9, 178, 1031 + i * 9, 166, PALETTE.steel, 3);
  centered(ctx, 'GIBLET', 150, 72, PALETTE.gold, 1000);
  centered(ctx, 'GETAWAY', 220, 72, PALETTE.cream, 1000);
  centered(ctx, 'A TURKEY ESCAPE IN THREE ACTS', 279, 22, PALETTE.orange, 900);
  centered(ctx, 'Farmer Grumble has set the table. You have other plans.', 324, 22, PALETTE.cream, 600);
  key(ctx, 'A', 225, 369); key(ctx, 'D', 287, 369);
  key(ctx, 'SPACE', 443, 369, 106); key(ctx, 'SHIFT', 684, 369, 100); key(ctx, 'S', 904, 369);
  ctx.fillStyle = PALETTE.cream; ctx.font = `700 18px ${FONT}`; ctx.textAlign = 'left';
  ctx.fillText('RUN', 354, 395); ctx.fillText('JUMP', 566, 395);
  ctx.fillText('FLAP', 802, 395); ctx.fillText('HIDE', 972, 395);
  ctx.font = `700 15px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.ochre;
  ctx.fillText('P / ESC  PAUSE     •     M  SOUND', WIDTH / 2, 443);
  rounded(ctx, 375, 477, 530, 78, 18, PALETTE.rust, PALETTE.gold, 4);
  centered(ctx, 'PRESS ENTER OR CLICK TO RUN', 517, 25, PALETTE.white, 900);
  centered(ctx, 'Break sight • Grab corn • Reach the open road', 592, 18, PALETTE.ochre, 700);
}

export function drawPauseScreen(ctx) {
  ctx.fillStyle = 'rgba(36,21,15,.72)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  rounded(ctx, 390, 214, 500, 292, 30, PALETTE.deep, PALETTE.gold, 5);
  centered(ctx, 'PAUSED', 285, 54, PALETTE.gold, 1000);
  centered(ctx, 'Catch your breath. Not literally.', 351, 22, PALETTE.cream, 600);
  centered(ctx, 'P / ESC / ENTER TO CONTINUE', 442, 21, PALETTE.white, 900);
}

export function drawEndScreen(ctx, outcome, state, best) {
  ctx.fillStyle = 'rgba(36,21,15,.62)'; ctx.fillRect(0, 0, WIDTH, HEIGHT);
  const escaped = outcome === 'escaped';
  rounded(ctx, 248, 105, 784, 514, 35, escaped ? 'rgba(51,94,93,.96)' : 'rgba(74,33,23,.97)', escaped ? PALETTE.gold : PALETTE.orange, 7);
  centered(ctx, escaped ? 'ESCAPED!' : 'CAUGHT!', 194, 72, escaped ? PALETTE.gold : PALETTE.orange, 1000);
  centered(ctx, escaped ? 'FREE AS A BIRD. TECHNICALLY.' : 'DINNER IS SERVED. AWKWARD.', 255, 23, PALETTE.cream, 900);
  if (!escaped) centered(ctx, 'Farmer Grumble: “Hold still, you drumstick!”', 296, 18, PALETTE.ochre, 600);
  else centered(ctx, 'The open road, one heroic gobble away.', 296, 18, PALETTE.cream, 600);
  rounded(ctx, 347, 336, 586, 118, 18, 'rgba(43,23,18,.55)');
  ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.cream; ctx.font = `800 19px ${FONT}`;
  ctx.fillText('FINAL SCORE', 490, 370); ctx.fillText('BEST ESCAPE', 786, 370);
  ctx.font = `1000 40px ${FONT}`; ctx.fillStyle = PALETTE.gold;
  ctx.fillText(String(state.score).padStart(6, '0'), 490, 420); ctx.fillText(String(Math.max(best, state.score)).padStart(6, '0'), 786, 420);
  centered(ctx, `CORN COMBO x${state.combo}   •   NEAR MISSES ${state.nearMiss}   •   PURSUIT +${state.pursuitBonus}`, 489, 17, PALETTE.cream, 700);
  rounded(ctx, 390, 527, 500, 58, 15, escaped ? PALETTE.orange : PALETTE.rust, PALETTE.gold, 3);
  centered(ctx, 'ENTER OR CLICK — RUN AGAIN', 557, 21, PALETTE.white, 900);
}

export function drawStageBanner(ctx, state) {
  if (state.banner <= 0) return;
  const alpha = Math.min(1, state.banner * 2);
  ctx.save(); ctx.globalAlpha = alpha;
  const important = state.bannerText.includes('SPOTTED') || state.bannerText.includes('SHAVER') || state.bannerText.includes('COMBO');
  if (important) {
    rounded(ctx, 380, 118, 520, 64, 15, state.bannerText.includes('SPOTTED') ? PALETTE.danger : PALETTE.deep, PALETTE.cream, 3);
    centered(ctx, state.bannerText, 151, 25, PALETTE.white, 1000);
  } else {
    rounded(ctx, 330, 176, 620, 126, 22, 'rgba(43,23,18,.88)', PALETTE.gold, 4);
    centered(ctx, `STAGE ${state.stage} — ${state.stageName}`, 218, 30, PALETTE.gold, 1000);
    centered(ctx, STAGE_SUBTITLES[state.stage - 1], 265, 18, PALETTE.cream, 700);
  }
  ctx.restore();
}
