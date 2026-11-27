import { GROUND_Y, PLAYER } from './config.js';

// Player state and responsive platform movement: buffered jump, coyote time, crouch slide, and flap burst.
export function createTurkey(x = 120) {
  return {
    x, y: GROUND_Y - PLAYER.height, prevX: x, prevY: GROUND_Y - PLAYER.height,
    w: PLAYER.width, h: PLAYER.height, vx: 0, vy: 0, facing: 1,
    grounded: true, crouching: false, coyote: PLAYER.coyote, jumpBuffer: 0,
    flap: 100, invulnerable: 0, hurt: 0, runCycle: 0,
  };
}

function overlapsX(player, box) {
  return player.x + player.w > box.x && player.x < box.x + box.w;
}
function overlapsY(player, box) {
  return player.y + player.h > box.y && player.y < box.y + box.h;
}

export function updateTurkey(player, controls, solids, dt) {
  player.prevX = player.x;
  player.prevY = player.y;
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  player.hurt = Math.max(0, player.hurt - dt);
  player.jumpBuffer = controls.jumpPressed ? PLAYER.jumpBuffer : Math.max(0, player.jumpBuffer - dt);
  player.coyote = player.grounded ? PLAYER.coyote : Math.max(0, player.coyote - dt);

  const targetHeight = controls.crouch && player.grounded ? PLAYER.crouchHeight : PLAYER.height;
  if (targetHeight !== player.h) {
    const feet = player.y + player.h;
    player.h = targetHeight;
    player.y = feet - player.h;
  }
  player.crouching = player.h === PLAYER.crouchHeight;

  const accel = player.grounded ? PLAYER.acceleration : PLAYER.airAcceleration;
  player.vx += controls.axis * accel * dt;
  if (!controls.axis) player.vx *= player.grounded ? PLAYER.friction : 0.985;
  const speedLimit = PLAYER.maxSpeed * (player.crouching ? 0.58 : 1);
  player.vx = Math.max(-speedLimit, Math.min(speedLimit, player.vx));
  if (controls.axis) player.facing = controls.axis;

  if (player.jumpBuffer > 0 && player.coyote > 0 && !player.crouching) {
    player.vy = -PLAYER.jumpSpeed;
    player.grounded = false;
    player.coyote = 0;
    player.jumpBuffer = 0;
  }
  if (!controls.jumpHeld && player.vy < -250) player.vy += 1450 * dt;
  if (controls.flapPressed && !player.grounded && player.flap >= PLAYER.flapCost) {
    player.vy = Math.min(player.vy, -PLAYER.flapLift);
    player.flap -= PLAYER.flapCost;
  }
  player.flap = Math.min(100, player.flap + (player.grounded ? PLAYER.flapRecharge : PLAYER.flapRecharge * 0.42) * dt);
  player.vy += PLAYER.gravity * dt;

  player.x += player.vx * dt;
  for (const box of solids) {
    if (!overlapsY(player, box) || !overlapsX(player, box)) continue;
    if (player.vx > 0 && player.prevX + player.w <= box.x + 8) player.x = box.x - player.w;
    else if (player.vx < 0 && player.prevX >= box.x + box.w - 8) player.x = box.x + box.w;
    player.vx *= -0.08;
  }

  player.y += player.vy * dt;
  player.grounded = false;
  for (const box of solids) {
    if (!overlapsX(player, box) || !overlapsY(player, box)) continue;
    const oldBottom = player.prevY + player.h;
    if (player.vy >= 0 && oldBottom <= box.y + 12) {
      player.y = box.y - player.h;
      player.vy = 0;
      player.grounded = true;
    } else if (player.vy < 0 && player.prevY >= box.y + box.h - 8) {
      player.y = box.y + box.h;
      player.vy = 40;
    }
  }
  if (player.y + player.h >= GROUND_Y) {
    player.y = GROUND_Y - player.h;
    player.vy = 0;
    player.grounded = true;
  }
  player.x = Math.max(20, player.x);
  player.runCycle += Math.abs(player.vx) * dt * 0.028;
}

export function hurtTurkey(player, direction) {
  player.invulnerable = PLAYER.invulnerability;
  player.hurt = 0.42;
  player.vx = direction * 350;
  player.vy = -410;
  player.grounded = false;
}
