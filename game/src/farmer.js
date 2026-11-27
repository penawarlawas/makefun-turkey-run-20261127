import { GROUND_Y } from './config.js';

export const FARMER_PATROL = 'patrol';
export const FARMER_CHASE = 'chase';
export const FARMER_SEARCH = 'search';

// Farmer state starts ahead on patrol. Sight changes patrol into chase; broken sight becomes a committed search.
export function createFarmer(stage = 1) {
  const x = stage === 1 ? 720 : stage === 2 ? 840 : 650;
  return {
    x, y: GROUND_Y - 118, w: 68, h: 118, vx: 0, vy: 0,
    state: FARMER_PATROL, facing: -1, alert: 0, spottedPulse: 0,
    lastSeenX: x, searchTimer: 0, patrolLeft: x - 260, patrolRight: x + 330,
    blocked: 0, step: 0,
  };
}

function nearObstacle(farmer, solids, direction) {
  return solids.find((box) => box.y < GROUND_Y - 20 && box.y + box.h > farmer.y + 30 &&
    (direction > 0 ? box.x - (farmer.x + farmer.w) : farmer.x - (box.x + box.w)) > -4 &&
    (direction > 0 ? box.x - (farmer.x + farmer.w) : farmer.x - (box.x + box.w)) < 22);
}

export function updateFarmer(farmer, player, solids, canSee, stage, dt) {
  let spotted = false;
  const visible = canSee();
  const previous = farmer.state;
  if (visible) {
    farmer.state = FARMER_CHASE;
    farmer.lastSeenX = player.x;
    farmer.searchTimer = 2.6 + stage * 0.35;
    farmer.alert = Math.min(1, farmer.alert + dt * 4);
  } else if (farmer.state === FARMER_CHASE) {
    farmer.state = FARMER_SEARCH;
  }
  if (previous !== FARMER_CHASE && farmer.state === FARMER_CHASE) {
    spotted = true;
    farmer.spottedPulse = 1;
  }
  farmer.spottedPulse = Math.max(0, farmer.spottedPulse - dt * 1.7);

  let target = farmer.facing;
  let speed = 92 + stage * 12;
  if (farmer.state === FARMER_CHASE) {
    target = Math.sign(player.x - farmer.x) || farmer.facing;
    speed = 252 + stage * 14;
  } else if (farmer.state === FARMER_SEARCH) {
    farmer.searchTimer -= dt;
    target = Math.sign(farmer.lastSeenX - farmer.x) || farmer.facing;
    speed = 150 + stage * 10;
    farmer.alert = Math.max(0.32, farmer.alert - dt * 0.16);
    if (farmer.searchTimer <= 0) {
      farmer.state = FARMER_PATROL;
      farmer.patrolLeft = farmer.x - 220;
      farmer.patrolRight = farmer.x + 260;
    }
  } else {
    farmer.alert = Math.max(0, farmer.alert - dt * 0.7);
    if (farmer.x <= farmer.patrolLeft) target = 1;
    if (farmer.x >= farmer.patrolRight) target = -1;
  }

  farmer.facing = target || farmer.facing;
  const obstacle = nearObstacle(farmer, solids, farmer.facing);
  if (obstacle) {
    farmer.blocked += dt;
    if (farmer.blocked > 0.28 && farmer.y >= GROUND_Y - farmer.h - 1) farmer.vy = -470;
    speed *= 0.38;
  } else farmer.blocked = 0;

  farmer.vx += (farmer.facing * speed - farmer.vx) * Math.min(1, dt * 8);
  farmer.x += farmer.vx * dt;
  farmer.vy += 1720 * dt;
  farmer.y += farmer.vy * dt;
  if (farmer.y + farmer.h >= GROUND_Y) {
    farmer.y = GROUND_Y - farmer.h;
    farmer.vy = 0;
  }
  farmer.step += Math.abs(farmer.vx) * dt * 0.035;
  return { spotted, visible };
}

export function farmerTouchesTurkey(farmer, player) {
  const inset = 13;
  return farmer.x + farmer.w - inset > player.x && farmer.x + inset < player.x + player.w &&
    farmer.y + farmer.h > player.y + 12 && farmer.y + 12 < player.y + player.h;
}
