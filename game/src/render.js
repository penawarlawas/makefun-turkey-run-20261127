import { FONT, GROUND_Y, HEIGHT, PALETTE, STAGE_LENGTH, WIDTH } from './config.js';
import { FARMER_CHASE, FARMER_SEARCH } from './farmer.js';
import { drawEndScreen, drawPauseScreen, drawStageBanner, drawTitleScreen } from './screens.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

function rounded(ctx, x, y, w, h, r, fill, stroke = null, line = 0) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}
function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.stroke();
}

function drawSky(ctx, stage, camera) {
  if (stage === 1) {
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#82402e'); sky.addColorStop(0.55, PALETTE.sky); sky.addColorStop(1, '#f4d58f');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, WIDTH, GROUND_Y);
    ellipse(ctx, 1030, 112, 58, 58, '#ffd879');
    ctx.globalAlpha = 0.23;
    for (let i = 0; i < 9; i += 1) {
      const x = ((i * 211 - camera * 0.14) % 1500) - 80;
      ellipse(ctx, x, 245 + (i % 3) * 22, 145, 95, i % 2 ? PALETTE.rust : PALETTE.ochre);
    }
    ctx.globalAlpha = 1;
    // Distant barn and silo.
    const barnX = 650 - camera * 0.28;
    ctx.fillStyle = '#773421'; ctx.fillRect(barnX, 255, 350, 265);
    ctx.beginPath(); ctx.moveTo(barnX - 35, 270); ctx.lineTo(barnX + 175, 140); ctx.lineTo(barnX + 385, 270); ctx.closePath(); ctx.fillStyle = PALETTE.deep; ctx.fill();
    ctx.fillStyle = PALETTE.cream; ctx.fillRect(barnX + 132, 354, 86, 166);
    line(ctx, barnX + 132, 354, barnX + 218, 520, PALETTE.rust, 8);
    line(ctx, barnX + 218, 354, barnX + 132, 520, PALETTE.rust, 8);
    const siloX = 1080 - camera * 0.28;
    ctx.fillStyle = '#b88b69'; ctx.fillRect(siloX, 250, 112, 270);
    ellipse(ctx, siloX + 56, 251, 56, 34, '#8b6450');
    // Fence parallax.
    ctx.fillStyle = PALETTE.cream;
    for (let i = -1; i < 12; i += 1) {
      const x = i * 145 - (camera * 0.48 % 145);
      ctx.fillRect(x, 455, 15, 100); ctx.beginPath(); ctx.moveTo(x, 455); ctx.lineTo(x + 7, 437); ctx.lineTo(x + 15, 455); ctx.fill();
    }
    ctx.fillRect(0, 479, WIDTH, 13); ctx.fillRect(0, 524, WIDTH, 13);
  } else if (stage === 2) {
    ctx.fillStyle = '#6f3d27'; ctx.fillRect(0, 0, WIDTH, GROUND_Y);
    const glow = ctx.createLinearGradient(0, 60, 0, 560);
    glow.addColorStop(0, '#d98745'); glow.addColorStop(1, '#8b4929');
    ctx.fillStyle = glow; ctx.fillRect(0, 58, WIDTH, 500);
    ctx.fillStyle = PALETTE.deep;
    for (let x = -(camera * 0.22 % 250); x < WIDTH + 250; x += 250) {
      ctx.fillRect(x, 0, 28, 560);
      ctx.beginPath(); ctx.moveTo(x, 75); ctx.lineTo(x + 170, 0); ctx.lineTo(x + 203, 0); ctx.lineTo(x + 28, 101); ctx.fill();
    }
    // Hanging bulbs.
    for (let i = 0; i < 6; i += 1) {
      const x = ((i * 310 - camera * 0.35) % 1700) - 100;
      line(ctx, x, 0, x, 124, PALETTE.ink, 5);
      ellipse(ctx, x, 137, 17, 22, '#ffe49c');
      ctx.save(); ctx.globalAlpha = 0.12; ellipse(ctx, x, 151, 70, 90, '#ffe49c'); ctx.restore();
    }
    // Shelves and preserves.
    ctx.fillStyle = PALETTE.deep;
    for (let i = 0; i < 4; i += 1) {
      const x = i * 430 - (camera * 0.18 % 430);
      ctx.fillRect(x, 260, 255, 18); ctx.fillRect(x, 383, 255, 18);
      for (let j = 0; j < 5; j += 1) {
        rounded(ctx, x + 12 + j * 46, 220, 30, 40, 6, j % 2 ? PALETTE.rust : PALETTE.gold, PALETTE.cream, 2);
        rounded(ctx, x + 12 + j * 46, 343, 30, 40, 6, j % 2 ? PALETTE.green : PALETTE.orange, PALETTE.cream, 2);
      }
    }
  } else {
    const wall = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    wall.addColorStop(0, '#f4dfb2'); wall.addColorStop(1, '#d9b66e');
    ctx.fillStyle = wall; ctx.fillRect(0, 0, WIDTH, GROUND_Y);
    ctx.strokeStyle = 'rgba(74,33,23,.16)'; ctx.lineWidth = 3;
    const tileOffset = -(camera * 0.12 % 90);
    for (let x = tileOffset; x < WIDTH + 90; x += 90) line(ctx, x, 0, x, 430, 'rgba(74,33,23,.15)', 3);
    for (let y = 0; y < 450; y += 72) line(ctx, 0, y, WIDTH, y, 'rgba(74,33,23,.15)', 3);
    // Copper cookware silhouettes.
    for (let i = 0; i < 7; i += 1) {
      const x = i * 250 - (camera * 0.16 % 250);
      line(ctx, x + 55, 0, x + 55, 88, PALETTE.deep, 5);
      ellipse(ctx, x + 55, 132, 48, 42, i % 2 ? PALETTE.rust : PALETTE.orange);
      ellipse(ctx, x + 55, 132, 31, 27, '#b85b2b');
    }
    // Kitchen counter, leaving gameplay silhouettes visible below.
    ctx.fillStyle = PALETTE.teal; ctx.fillRect(0, 405, WIDTH, 76);
    ctx.fillStyle = PALETTE.cream; ctx.fillRect(0, 395, WIDTH, 18);
    for (let x = -(camera * 0.34 % 240); x < WIDTH; x += 240) {
      ctx.fillStyle = x % 480 ? '#294d4c' : '#3c6d67'; ctx.fillRect(x + 12, 481, 214, 80);
      line(ctx, x + 119, 491, x + 119, 553, PALETTE.ink, 3);
    }
  }
  ctx.fillStyle = stage === 1 ? '#76502b' : stage === 2 ? '#5a3323' : '#70422c';
  ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
  ctx.fillStyle = stage === 3 ? '#c48f59' : '#94683a'; ctx.fillRect(0, GROUND_Y, WIDTH, 14);
  ctx.globalAlpha = 0.18;
  for (let x = -(camera % 84); x < WIDTH; x += 84) ctx.fillRect(x, GROUND_Y + 44, 48, 5);
  ctx.globalAlpha = 1;
}

function drawExit(ctx, camera, stage) {
  if (stage !== 3) return;
  const x = STAGE_LENGTH - 236 - camera;
  // Giant oven reads as the final threat while the open window above promises freedom.
  rounded(ctx, x, 188, 235, 404, 18, '#303234', PALETTE.steel, 6);
  rounded(ctx, x + 25, 224, 185, 72, 10, '#1d1d1e', PALETTE.steel, 4);
  for (let i = 0; i < 4; i += 1) ellipse(ctx, x + 46 + i * 48, 325, 16, 16, i === 3 ? PALETTE.danger : '#171718');
  rounded(ctx, x + 28, 366, 180, 175, 12, '#141414', PALETTE.steel, 5);
  const fire = ctx.createLinearGradient(0, 386, 0, 530); fire.addColorStop(0, PALETTE.orange); fire.addColorStop(1, PALETTE.red);
  rounded(ctx, x + 46, 397, 144, 116, 8, fire);
  ctx.font = `1000 18px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.cream; ctx.fillText('THE OVEN', x + 118, 574);
  ctx.beginPath(); ctx.moveTo(x + 218, 175); ctx.lineTo(x + 305, 125); ctx.lineTo(x + 305, 225); ctx.closePath(); ctx.fillStyle = PALETTE.cool; ctx.fill();
  ctx.font = `900 16px ${FONT}`; ctx.fillStyle = PALETTE.deep; ctx.fillText('EXIT!', x + 273, 177);
}

function drawProp(ctx, box, camera) {
  const x = box.x - camera, y = box.y;
  if (x + box.w < -30 || x > WIDTH + 30) return;
  if (box.type === 'hay') {
    rounded(ctx, x, y, box.w, box.h, 14, PALETTE.ochre, PALETTE.deep, 4);
    line(ctx, x + 12, y + 24, x + box.w - 12, y + box.h - 18, PALETTE.gold, 4);
    line(ctx, x + box.w - 16, y + 20, x + 18, y + box.h - 16, '#b67729', 4);
    line(ctx, x + box.w * 0.52, y, x + box.w * 0.52, y + box.h, PALETTE.rust, 6);
  } else if (box.type === 'trough') {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + box.w, y); ctx.lineTo(x + box.w - 18, y + box.h); ctx.lineTo(x + 17, y + box.h); ctx.closePath(); ctx.fillStyle = PALETTE.teal; ctx.fill(); ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 4; ctx.stroke();
    ellipse(ctx, x + box.w / 2, y + 5, box.w / 2 - 5, 13, PALETTE.cool);
  } else if (box.type === 'crate' || box.type === 'shelf' || box.type === 'counter') {
    rounded(ctx, x, y, box.w, box.h, 5, box.type === 'counter' ? PALETTE.teal : '#9a5a2d', PALETTE.deep, 4);
    line(ctx, x + 10, y + 10, x + box.w - 10, y + box.h - 10, PALETTE.deep, 5);
    line(ctx, x + box.w - 10, y + 10, x + 10, y + box.h - 10, PALETTE.deep, 5);
  } else if (box.type === 'table') {
    rounded(ctx, x, y, box.w, 25, 5, PALETTE.cream, PALETTE.deep, 4);
    ctx.fillStyle = PALETTE.deep; ctx.fillRect(x + 15, y + 22, 14, box.h - 22); ctx.fillRect(x + box.w - 29, y + 22, 14, box.h - 22);
  } else if (box.type === 'sack') {
    ctx.beginPath(); ctx.moveTo(x + 15, y + box.h); ctx.quadraticCurveTo(x - 6, y + 40, x + 26, y + 12); ctx.lineTo(x + box.w - 28, y + 12); ctx.quadraticCurveTo(x + box.w + 9, y + 42, x + box.w - 12, y + box.h); ctx.closePath(); ctx.fillStyle = PALETTE.cream; ctx.fill(); ctx.strokeStyle = PALETTE.deep; ctx.lineWidth = 4; ctx.stroke();
    line(ctx, x + 26, y + 14, x + box.w - 28, y + 14, PALETTE.rust, 6);
  } else if (box.type === 'pot') {
    ellipse(ctx, x + box.w / 2, y + box.h - 10, box.w / 2, box.h * 0.54, PALETTE.rust);
    ellipse(ctx, x + box.w / 2, y + 17, box.w / 2 - 8, 18, PALETTE.deep);
    line(ctx, x - 8, y + 25, x + 8, y + 25, PALETTE.deep, 10); line(ctx, x + box.w - 8, y + 25, x + box.w + 8, y + 25, PALETTE.deep, 10);
  } else if (box.type === 'cart') {
    rounded(ctx, x, y, box.w, box.h - 22, 6, PALETTE.orange, PALETTE.deep, 4);
    ellipse(ctx, x + 24, y + box.h - 10, 17, 17, PALETTE.deep); ellipse(ctx, x + box.w - 24, y + box.h - 10, 17, 17, PALETTE.deep);
  }
}

function drawCorn(ctx, corn, camera) {
  if (corn.taken) return;
  const x = corn.x - camera, y = corn.y + Math.sin(corn.bob) * 5;
  if (x < -40 || x > WIDTH + 40) return;
  ctx.save(); ctx.translate(x + 14, y + 17); ctx.rotate(-0.13);
  ctx.beginPath(); ctx.moveTo(-7, 9); ctx.quadraticCurveTo(-24, 1, -20, -19); ctx.quadraticCurveTo(-5, -8, 0, 12); ctx.fillStyle = PALETTE.green; ctx.fill();
  ctx.beginPath(); ctx.moveTo(7, 9); ctx.quadraticCurveTo(24, 1, 20, -19); ctx.quadraticCurveTo(5, -8, 0, 12); ctx.fill();
  rounded(ctx, -8, -18, 16, 36, 8, PALETTE.gold, PALETTE.deep, 2);
  ctx.fillStyle = PALETTE.ochre;
  for (let yy = -12; yy < 13; yy += 9) { ellipse(ctx, -4, yy, 2.4, 3, PALETTE.ochre); ellipse(ctx, 4, yy + 3, 2.4, 3, PALETTE.orange); }
  ctx.restore();
}

function drawHazard(ctx, hazard, camera) {
  const x = hazard.x - camera;
  if (x < -180 || x > WIDTH + 180) return;
  if (hazard.type === 'knife') {
    if (hazard.phase === 'warn') {
      const pulse = 0.45 + Math.sin(hazard.timer * 22) * 0.16;
      ctx.save(); ctx.globalAlpha = pulse;
      ellipse(ctx, x + 12, GROUND_Y - 5, 28 + hazard.timer * 27, 10, PALETTE.danger);
      ctx.restore();
      ctx.font = `1000 25px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.danger; ctx.fillText('!', x + 12, GROUND_Y - 35);
    }
    if (hazard.phase === 'fall' || hazard.phase === 'stuck') {
      ctx.save(); ctx.translate(x + 12, hazard.y); ctx.rotate(0.06);
      ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(12, 0); ctx.lineTo(7, 86); ctx.lineTo(0, 112); ctx.lineTo(-7, 86); ctx.closePath();
      ctx.fillStyle = PALETTE.steel; ctx.fill(); ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3; ctx.stroke();
      rounded(ctx, -17, -30, 34, 38, 7, PALETTE.deep, PALETTE.ink, 3);
      ctx.fillStyle = PALETTE.cream; ctx.fillRect(-4, -23, 8, 23);
      ctx.restore();
    }
  } else if (hazard.type === 'door') {
    rounded(ctx, x, hazard.y, 112, 138, 9, PALETTE.deep, PALETTE.cream, 4);
    ctx.save(); ctx.translate(x + 8, hazard.y + 12); ctx.rotate(-hazard.swing * 1.18);
    rounded(ctx, 0, 0, 102, 118, 8, '#333536', PALETTE.steel, 5);
    rounded(ctx, 15, 20, 72, 62, 6, '#151515', PALETTE.orange, 3);
    ctx.restore();
    if (!hazard.active && hazard.timer % 3.2 > 0.85) {
      ctx.font = `900 16px ${FONT}`; ctx.fillStyle = PALETTE.danger; ctx.textAlign = 'center'; ctx.fillText('CLANG!', x + 56, hazard.y - 12);
    }
  } else if (hazard.type === 'jet') {
    rounded(ctx, x, GROUND_Y - 18, hazard.w, 18, 5, '#343638', PALETTE.steel, 3);
    if (hazard.active) {
      const height = 122 * hazard.power;
      const flame = ctx.createLinearGradient(0, GROUND_Y - height, 0, GROUND_Y);
      flame.addColorStop(0, '#ffe45f'); flame.addColorStop(0.48, PALETTE.orange); flame.addColorStop(1, PALETTE.red);
      ctx.beginPath(); ctx.moveTo(x + 6, GROUND_Y - 18); ctx.quadraticCurveTo(x + 10, GROUND_Y - height, x + 28, GROUND_Y - height * 0.7); ctx.quadraticCurveTo(x + 42, GROUND_Y - height - 28, x + 54, GROUND_Y - height * 0.62); ctx.quadraticCurveTo(x + 75, GROUND_Y - height, x + hazard.w - 5, GROUND_Y - 18); ctx.closePath(); ctx.fillStyle = flame; ctx.fill();
    } else {
      ctx.save(); ctx.globalAlpha = 0.5; ellipse(ctx, x + hazard.w / 2, GROUND_Y - 28, 30, 9, PALETTE.smoke); ctx.restore();
    }
  }
}

function drawVision(ctx, farmer, camera) {
  if (farmer.state !== FARMER_CHASE && farmer.state !== FARMER_SEARCH && farmer.alert < 0.1) return;
  const x = farmer.x - camera + farmer.w / 2 + farmer.facing * 25;
  const y = farmer.y + 35;
  ctx.save(); ctx.globalAlpha = farmer.state === FARMER_CHASE ? 0.21 : 0.1;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.lineTo(x + farmer.facing * 540, y - 120); ctx.lineTo(x + farmer.facing * 540, y + 150); ctx.closePath();
  ctx.fillStyle = farmer.state === FARMER_CHASE ? PALETTE.danger : PALETTE.gold; ctx.fill(); ctx.restore();
}

function drawTurkey(ctx, bird, camera) {
  const x = bird.x - camera, y = bird.y;
  ctx.save(); ctx.translate(x + bird.w / 2, y + bird.h / 2);
  if (bird.facing < 0) ctx.scale(-1, 1);
  if (bird.invulnerable > 0 && Math.floor(bird.invulnerable * 14) % 2) ctx.globalAlpha = 0.38;
  ellipse(ctx, 0, bird.h / 2 - 2, 39, 9, 'rgba(43,23,18,.25)');
  // Layered tail fan keeps the turkey readable at contact-sheet size.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save(); ctx.rotate(i * 0.32 - 0.24); ellipse(ctx, -24, -5, 20, 42, i % 2 ? PALETTE.ochre : PALETTE.rust); ctx.restore();
  }
  ellipse(ctx, -2, 5, 31, bird.crouching ? 23 : 34, PALETTE.deep);
  ellipse(ctx, 5, 8, 21, bird.crouching ? 14 : 24, PALETTE.brown);
  // Running legs.
  const stride = Math.sin(bird.runCycle) * (bird.grounded ? 10 : 3);
  line(ctx, -5, 28, -10 + stride, bird.h / 2 - 4, PALETTE.orange, 6);
  line(ctx, 11, 27, 16 - stride, bird.h / 2 - 4, PALETTE.orange, 6);
  line(ctx, -18 + stride, bird.h / 2 - 4, -3 + stride, bird.h / 2 - 4, PALETTE.orange, 5);
  line(ctx, 8 - stride, bird.h / 2 - 4, 24 - stride, bird.h / 2 - 4, PALETTE.orange, 5);
  // Neck, head, eye, beak, and wobbling snood.
  ellipse(ctx, 20, -18, 15, 29, PALETTE.red);
  ellipse(ctx, 26, -34, 19, 18, PALETTE.rust);
  ellipse(ctx, 32, -38, 5, 6, PALETTE.white); ellipse(ctx, 34, -38, 2.4, 3.5, PALETTE.ink);
  ctx.beginPath(); ctx.moveTo(42, -35); ctx.lineTo(62, -29); ctx.lineTo(42, -24); ctx.closePath(); ctx.fillStyle = PALETTE.gold; ctx.fill();
  ctx.beginPath(); ctx.moveTo(37, -24); ctx.quadraticCurveTo(48, -8, 32, -7); ctx.quadraticCurveTo(30, -18, 37, -24); ctx.fillStyle = PALETTE.red; ctx.fill();
  // Wing pose shows flap state.
  ctx.save(); ctx.rotate(bird.vy < -300 ? -0.65 : Math.sin(bird.runCycle) * 0.1); ellipse(ctx, 4, 5, 13, 27, PALETTE.rust); ctx.restore();
  ctx.restore();
}

function drawFarmer(ctx, farmer, camera) {
  const x = farmer.x - camera, y = farmer.y;
  ctx.save(); ctx.translate(x + farmer.w / 2, y + farmer.h / 2);
  if (farmer.facing < 0) ctx.scale(-1, 1);
  ellipse(ctx, 0, farmer.h / 2 - 2, 34, 8, 'rgba(43,23,18,.28)');
  const stride = Math.sin(farmer.step) * 12;
  line(ctx, -10, 30, -15 + stride, 58, PALETTE.deep, 12); line(ctx, 12, 30, 17 - stride, 58, PALETTE.deep, 12);
  line(ctx, -24 + stride, 57, -6 + stride, 57, PALETTE.ink, 9); line(ctx, 9 - stride, 57, 28 - stride, 57, PALETTE.ink, 9);
  rounded(ctx, -27, -18, 54, 65, 13, PALETTE.teal, PALETTE.ink, 3);
  ctx.fillStyle = PALETTE.cream; ctx.fillRect(-4, -12, 12, 56);
  // Arms and fork silhouette.
  const reach = farmer.state === FARMER_CHASE ? -0.35 : 0.2;
  ctx.save(); ctx.rotate(reach); line(ctx, 20, -2, 46, 25, PALETTE.cream, 11); ctx.restore();
  line(ctx, -21, -3, -39, 28, PALETTE.cream, 10);
  line(ctx, -39, 28, -51, -22, PALETTE.deep, 5); line(ctx, -62, -25, -40, -25, PALETTE.steel, 4);
  for (let i = -1; i <= 1; i += 1) line(ctx, -55 + i * 7, -25, -55 + i * 7, -43, PALETTE.steel, 3);
  // Head, moustache, hat.
  ellipse(ctx, 2, -37, 25, 25, PALETTE.cream);
  ellipse(ctx, 19, -34, 4, 5, PALETTE.ink);
  ctx.beginPath(); ctx.moveTo(4, -25); ctx.quadraticCurveTo(18, -15, 28, -27); ctx.quadraticCurveTo(14, -24, 4, -25); ctx.fillStyle = PALETTE.deep; ctx.fill();
  ctx.fillStyle = PALETTE.ochre; ctx.fillRect(-32, -67, 67, 13); ctx.fillRect(-18, -88, 39, 28);
  if (farmer.state === FARMER_CHASE) {
    ctx.font = `1000 32px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.danger; ctx.fillText('!', 0, -103);
  } else if (farmer.state === FARMER_SEARCH) {
    ctx.font = `1000 25px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.gold; ctx.fillText('?', 0, -100);
  }
  ctx.restore();
}

function drawCoverHint(ctx, state) {
  if (state.farmer.state !== FARMER_CHASE) return;
  const nearby = state.props.find((box) => box.cover && Math.abs((box.x + box.w / 2) - (state.player.x + state.player.w / 2)) < 190);
  if (!nearby) return;
  const x = nearby.x + nearby.w / 2 - state.cameraX;
  rounded(ctx, x - 50, nearby.y - 54, 100, 34, 10, PALETTE.teal, PALETTE.cream, 2);
  ctx.font = `1000 15px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.white; ctx.fillText('S  HIDE', x, nearby.y - 36);
  ctx.beginPath(); ctx.moveTo(x - 8, nearby.y - 18); ctx.lineTo(x + 8, nearby.y - 18); ctx.lineTo(x, nearby.y - 7); ctx.closePath(); ctx.fillStyle = PALETTE.cream; ctx.fill();
}

function drawHUD(ctx, state) {
  rounded(ctx, 24, 21, 1232, 76, 18, 'rgba(43,23,18,.88)', PALETTE.cream, 3);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  ctx.font = `1000 15px ${FONT}`; ctx.fillStyle = PALETTE.ochre; ctx.fillText('SCORE', 48, 44);
  ctx.font = `1000 28px ${FONT}`; ctx.fillStyle = PALETTE.white; ctx.fillText(String(state.score).padStart(6, '0'), 48, 72);
  ctx.font = `1000 15px ${FONT}`; ctx.fillStyle = PALETTE.ochre; ctx.fillText(`STAGE ${state.stage} / 3`, 262, 44);
  ctx.font = `900 22px ${FONT}`; ctx.fillStyle = PALETTE.cream; ctx.fillText(state.stageName, 262, 72);
  const progress = Math.min(1, state.player.x / (STAGE_LENGTH - 80));
  rounded(ctx, 533, 42, 292, 26, 13, '#160d0a');
  rounded(ctx, 537, 46, Math.max(8, 284 * progress), 18, 9, state.farmer.state === FARMER_CHASE ? PALETTE.danger : PALETTE.orange);
  ctx.font = `900 13px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.white; ctx.fillText(`${Math.round(progress * 100)}% TO EXIT`, 679, 56);
  ctx.textAlign = 'left'; ctx.font = `1000 15px ${FONT}`; ctx.fillStyle = PALETTE.ochre; ctx.fillText('FLAP', 857, 44);
  rounded(ctx, 857, 58, 132, 16, 8, '#160d0a'); rounded(ctx, 860, 61, Math.max(4, 126 * state.player.flap / 100), 10, 5, PALETTE.cool);
  ctx.font = `1000 15px ${FONT}`; ctx.fillStyle = PALETTE.ochre; ctx.fillText('FEATHERS', 1026, 44);
  for (let i = 0; i < 3; i += 1) {
    ctx.save(); ctx.translate(1051 + i * 58, 69); ctx.rotate(-0.42);
    ellipse(ctx, 0, 0, 12, 24, i < state.lives ? PALETTE.gold : '#5f4b40');
    line(ctx, 0, 7, 0, 27, i < state.lives ? PALETTE.cream : '#5f4b40', 3); ctx.restore();
  }
  if (state.farmer.state === FARMER_CHASE) {
    rounded(ctx, 46, 108, 238, 38, 11, PALETTE.danger, PALETTE.cream, 2);
    ctx.font = `1000 16px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.white;
    ctx.fillText(`HOT PURSUIT  +${state.pursuitBonus}`, 165, 128);
  }
  if (state.combo > 1) {
    rounded(ctx, 1037, 108, 194, 38, 11, PALETTE.rust, PALETTE.gold, 2);
    ctx.font = `1000 17px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = PALETTE.white; ctx.fillText(`CORN COMBO  x${state.combo}`, 1134, 128);
  }
}

function drawWorld(ctx, state) {
  const shakeX = state.shake > 0 ? Math.sin(state.elapsed * 90) * 10 * state.shake : 0;
  const shakeY = state.shake > 0 ? Math.cos(state.elapsed * 73) * 7 * state.shake : 0;
  ctx.save(); ctx.translate(shakeX, shakeY);
  drawSky(ctx, state.stage, state.cameraX);
  drawExit(ctx, state.cameraX, state.stage);
  drawVision(ctx, state.farmer, state.cameraX);
  for (const corn of state.corn) drawCorn(ctx, corn, state.cameraX);
  for (const hazard of state.hazards) drawHazard(ctx, hazard, state.cameraX);
  for (const box of state.props) drawProp(ctx, box, state.cameraX);
  drawCoverHint(ctx, state);
  drawFarmer(ctx, state.farmer, state.cameraX);
  drawTurkey(ctx, state.player, state.cameraX);
  for (const particle of state.particles) {
    ctx.save(); ctx.globalAlpha = Math.min(1, particle.life * 2); ellipse(ctx, particle.x - state.cameraX, particle.y, particle.size, particle.size * 0.65, particle.color); ctx.restore();
  }
  ctx.restore();
  drawHUD(ctx, state);
  drawStageBanner(ctx, state);
  if (state.spottedFlash > 0) {
    ctx.save(); ctx.globalAlpha = state.spottedFlash * 0.28; ctx.fillStyle = PALETTE.danger; ctx.fillRect(0, 0, WIDTH, HEIGHT); ctx.restore();
  }
  if (state.hitFlash > 0) {
    ctx.save(); ctx.globalAlpha = state.hitFlash * 0.85; ctx.fillStyle = PALETTE.cream; ctx.fillRect(0, 0, WIDTH, HEIGHT); ctx.restore();
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  return {
    draw(state, screen, best = 0) {
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      drawWorld(ctx, state);
      if (screen === SCREEN_TITLE) drawTitleScreen(ctx);
      else if (screen === SCREEN_PAUSED) drawPauseScreen(ctx);
      else if (screen === SCREEN_CAUGHT) drawEndScreen(ctx, 'caught', state, best);
      else if (screen === SCREEN_ESCAPED) drawEndScreen(ctx, 'escaped', state, best);
    },
  };
}
