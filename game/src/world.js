import { GROUND_Y, LIVES, STAGE_LENGTH, STAGE_NAMES } from './config.js';
import { createTurkey, hurtTurkey, updateTurkey } from './turkey.js';
import { createFarmer, farmerTouchesTurkey, FARMER_CHASE, updateFarmer } from './farmer.js';
import { createHazards, hazardBoxes, updateHazards } from './hazards.js';

export const EVENT_SPOTTED = 'spotted';
export const EVENT_HIT = 'hit';
export const EVENT_CORN = 'corn';
export const EVENT_NEAR_MISS = 'near-miss';
export const EVENT_STAGE = 'stage';
export const EVENT_CAUGHT = 'caught';
export const EVENT_ESCAPED = 'escaped';

function prop(x, w, h, type, cover = false) {
  return { x, y: GROUND_Y - h, w, h, type, cover };
}

// Hand-authored routes make each stage play differently: farm cover, tight pantry vaults, and kitchen timing.
export function buildStage(stage) {
  if (stage === 1) return {
    props: [
      prop(430, 150, 92, 'hay', true), prop(930, 132, 55, 'trough', true),
      prop(1490, 92, 78, 'crate'), prop(1880, 170, 104, 'hay', true),
      prop(2450, 145, 58, 'trough', true), prop(2890, 96, 96, 'crate'),
    ],
    corn: [310, 520, 760, 1120, 1420, 1690, 2140, 2380, 2700, 3070],
  };
  if (stage === 2) return {
    props: [
      prop(360, 100, 92, 'sack', true), prop(760, 128, 120, 'crate', true),
      prop(1260, 170, 70, 'table', true), prop(1710, 92, 145, 'shelf', true),
      prop(2050, 145, 88, 'sack', true), prop(2830, 150, 72, 'table', true),
    ],
    corn: [250, 520, 970, 1190, 1510, 1850, 2200, 2500, 2760, 3160],
  };
  return {
    props: [
      prop(410, 130, 74, 'pot', true), prop(980, 100, 126, 'counter', true),
      prop(1350, 145, 65, 'cart', true), prop(1900, 110, 145, 'counter', true),
      prop(2330, 145, 86, 'pot', true), prop(2960, 92, 118, 'counter', true),
    ],
    corn: [220, 610, 920, 1230, 1450, 1730, 2070, 2400, 2640, 3050],
  };
}

function overlaps(a, b) {
  return a.x + a.w > b.x && a.x < b.x + b.w && a.y + a.h > b.y && a.y < b.y + b.h;
}

function makeCorn(stage) {
  return buildStage(stage).corn.map((x, index) => ({ x, y: GROUND_Y - 54 - (index % 3 === 1 ? 72 : 0), w: 28, h: 34, taken: false, bob: index * 0.7 }));
}

function hiddenByCover(player, farmer, props) {
  if (!player.crouching) return false;
  const center = player.x + player.w / 2;
  return props.some((box) => box.cover && center > box.x - 18 && center < box.x + box.w + 18 &&
    ((farmer.x < player.x && box.x < player.x + player.w) || (farmer.x > player.x && box.x + box.w > player.x)));
}

function sightBlocked(player, farmer, props) {
  const left = Math.min(player.x + player.w / 2, farmer.x + farmer.w / 2);
  const right = Math.max(player.x + player.w / 2, farmer.x + farmer.w / 2);
  return props.some((box) => box.cover && box.x + box.w > left && box.x < right && box.y < GROUND_Y - 48);
}

function addBurst(state, x, y, color, count = 8) {
  for (let i = 0; i < count; i += 1) state.particles.push({
    x, y, vx: Math.cos(i * 2.4) * (55 + i * 9), vy: -80 - (i % 4) * 30,
    life: 0.65 + (i % 3) * 0.12, color, size: 4 + (i % 3) * 2,
  });
}

function addDust(state, x, amount = 3) {
  for (let i = 0; i < amount; i += 1) state.particles.push({
    x: x - i * 7, y: GROUND_Y - 7, vx: -45 - i * 18, vy: -35 - i * 13,
    life: 0.34 + i * 0.06, color: '#d8b478', size: 5 + i * 2,
  });
}

// Owns progression, collisions, scoring, lives, feedback events, and deterministic stage setup.
export function createWorld(random, requestedStage = 1) {
  const state = {
    stage: 1, stageName: STAGE_NAMES[0], player: null, farmer: null, props: [], corn: [], hazards: [],
    score: 0, distance: 0, lives: LIVES, cameraX: 0, outcome: null,
    spottedFlash: 0, hitFlash: 0, banner: 2.4, bannerText: '', shake: 0,
    combo: 1, comboTimer: 0, nearMiss: 0, pursuitClock: 0, pursuitBonus: 0, dustClock: 0,
    particles: [], elapsed: 0,
  };

  function loadStage(stage, keepProgress = true) {
    state.stage = Math.max(1, Math.min(3, stage));
    state.stageName = STAGE_NAMES[state.stage - 1];
    const layout = buildStage(state.stage);
    state.props = layout.props;
    state.corn = makeCorn(state.stage);
    state.hazards = createHazards(state.stage, random);
    state.player = createTurkey(90);
    state.farmer = createFarmer(state.stage);
    state.cameraX = 0;
    state.banner = 2.45;
    state.bannerText = state.stageName;
    if (!keepProgress) {
      state.score = 0; state.distance = 0; state.lives = LIVES; state.outcome = null;
      state.combo = 1; state.nearMiss = 0; state.pursuitClock = 0; state.pursuitBonus = 0; state.dustClock = 0;
      state.elapsed = 0; state.particles = [];
    }
  }

  function reset(stage = requestedStage) {
    state.spottedFlash = 0; state.hitFlash = 0; state.shake = 0;
    loadStage(stage, false);
  }

  function canFarmerSee() {
    const player = state.player;
    const farmer = state.farmer;
    const dx = player.x + player.w / 2 - (farmer.x + farmer.w / 2);
    const range = 485 + state.stage * 45;
    if (Math.abs(dx) > range || Math.sign(dx) !== farmer.facing) return false;
    if (player.y + player.h < farmer.y + 20) return false;
    if (hiddenByCover(player, farmer, state.props)) return false;
    return !sightBlocked(player, farmer, state.props);
  }

  function registerHit(events, sourceX) {
    if (state.player.invulnerable > 0 || state.outcome) return;
    state.lives -= 1;
    state.combo = 1;
    state.hitFlash = 0.48;
    state.shake = 0.36;
    hurtTurkey(state.player, state.player.x < sourceX ? -1 : 1);
    addBurst(state, state.player.x + 35, state.player.y + 32, '#f5c95a', 12);
    events.push(EVENT_HIT);
    if (state.lives <= 0) {
      state.outcome = EVENT_CAUGHT;
      events.push(EVENT_CAUGHT);
    }
  }

  function step(controls, dt) {
    const events = [];
    if (state.outcome) return events;
    state.elapsed += dt;
    state.banner = Math.max(0, state.banner - dt);
    state.spottedFlash = Math.max(0, state.spottedFlash - dt);
    state.hitFlash = Math.max(0, state.hitFlash - dt);
    state.shake = Math.max(0, state.shake - dt);
    state.comboTimer = Math.max(0, state.comboTimer - dt);
    if (state.comboTimer === 0) state.combo = 1;

    const oldX = state.player.x;
    const wasGrounded = state.player.grounded;
    updateTurkey(state.player, controls, state.props, dt);
    if (!wasGrounded && state.player.grounded && state.player.prevY + state.player.h < GROUND_Y - 10) addDust(state, state.player.x + state.player.w / 2, 6);
    if (state.player.grounded && Math.abs(state.player.vx) > 190) {
      state.dustClock += dt;
      if (state.dustClock >= 0.12) {
        state.dustClock = 0;
        addDust(state, state.player.x + (state.player.facing < 0 ? state.player.w : 0), 2);
      }
    } else state.dustClock = 0;
    state.player.x = Math.min(STAGE_LENGTH - 36, state.player.x);
    const forward = Math.max(0, state.player.x - oldX);
    state.distance = Math.max(state.distance, (state.stage - 1) * STAGE_LENGTH + state.player.x);
    state.score += Math.floor(forward * 0.18);

    const near = updateHazards(state.hazards, state.player, state.stage, dt);
    if (near) {
      state.nearMiss += near;
      state.combo = Math.min(5, state.combo + near);
      state.comboTimer = 3;
      state.score += 125 * state.combo;
      state.bannerText = `FEATHER-SHAVER!  +${125 * state.combo}`;
      state.banner = 1.1;
      events.push(EVENT_NEAR_MISS);
    }

    const sight = updateFarmer(state.farmer, state.player, state.props, canFarmerSee, state.stage, dt);
    if (sight.spotted) {
      state.spottedFlash = 1.05;
      state.bannerText = 'SPOTTED!';
      state.banner = 1.0;
      events.push(EVENT_SPOTTED);
    }
    const chaseGap = state.player.x - state.farmer.x;
    if (state.farmer.state === FARMER_CHASE && chaseGap > 55 && chaseGap < 470) {
      state.pursuitClock += dt;
      if (state.pursuitClock >= 0.5) {
        state.pursuitClock -= 0.5;
        const dangerPay = 20 * state.combo;
        state.score += dangerPay;
        state.pursuitBonus += dangerPay;
      }
    } else state.pursuitClock = 0;

    if (farmerTouchesTurkey(state.farmer, state.player)) registerHit(events, state.farmer.x);
    for (const box of hazardBoxes(state.hazards)) if (overlaps(state.player, box)) registerHit(events, box.x + box.w / 2);

    for (const corn of state.corn) {
      corn.bob += dt * 3.2;
      if (!corn.taken && overlaps(state.player, corn)) {
        corn.taken = true;
        const value = 100 * state.combo;
        state.score += value;
        state.combo = Math.min(5, state.combo + 1);
        state.comboTimer = 3.4;
        state.bannerText = `CORN COMBO x${state.combo}`;
        state.banner = 0.72;
        addBurst(state, corn.x + 14, corn.y + 17, '#f5c95a', 7);
        events.push(EVENT_CORN);
      }
    }

    for (const particle of state.particles) {
      particle.x += particle.vx * dt; particle.y += particle.vy * dt;
      particle.vy += 520 * dt; particle.life -= dt;
    }
    state.particles = state.particles.filter((particle) => particle.life > 0);
    const targetCamera = Math.max(0, Math.min(STAGE_LENGTH - 1280, state.player.x - 390));
    state.cameraX += (targetCamera - state.cameraX) * Math.min(1, dt * 5.5);

    if (state.player.x >= STAGE_LENGTH - 80) {
      if (state.stage < 3) {
        state.score += 750 * state.stage;
        loadStage(state.stage + 1, true);
        events.push(EVENT_STAGE);
      } else {
        state.score += 3000 + state.lives * 500;
        state.outcome = EVENT_ESCAPED;
        state.bannerText = 'ESCAPED!';
        events.push(EVENT_ESCAPED);
      }
    }
    return events;
  }

  function stageShot(name, stage = requestedStage) {
    reset(stage);
    state.banner = 0;
    if (name === 'title') {
      state.player.x = 475; state.farmer.x = 925; state.farmer.facing = -1;
      state.cameraX = 110; state.hazards.forEach((h) => { if (h.type === 'knife') h.phase = 'warn'; });
    } else if (name === 'play') {
      state.player.x = 1780; state.player.y = GROUND_Y - state.player.h;
      state.player.vx = 270; state.farmer.x = 1430; state.farmer.facing = 1;
      state.farmer.state = FARMER_CHASE; state.farmer.alert = 1; state.farmer.spottedPulse = 0.7;
      state.cameraX = 1180; state.score = 3480; state.distance = (stage - 1) * STAGE_LENGTH + 1780;
      state.combo = 3; state.comboTimer = 2.4; state.pursuitBonus = 480; state.spottedFlash = 0.8;
      const knife = state.hazards.find((h) => h.type === 'knife' && h.x > 1780);
      if (knife) { knife.phase = 'fall'; knife.y = 205; }
      const jet = state.hazards.find((h) => h.type === 'jet');
      if (jet) { jet.active = true; jet.power = 0.86; }
      state.bannerText = 'SPOTTED!  BREAK LINE OF SIGHT'; state.banner = 1;
    } else if (name === 'caught') {
      state.player.x = 2300; state.farmer.x = 2260; state.cameraX = 1700;
      state.score = 4620; state.distance = (stage - 1) * STAGE_LENGTH + 2300;
      state.lives = 0; state.outcome = EVENT_CAUGHT;
    } else if (name === 'escaped') {
      state.player.x = 3170; state.farmer.x = 2650; state.cameraX = STAGE_LENGTH - 1280;
      state.score = 9875; state.distance = STAGE_LENGTH * 3; state.lives = 2;
      state.combo = 4; state.nearMiss = 5; state.pursuitBonus = 1860; state.outcome = EVENT_ESCAPED;
      addBurst(state, 3220, 430, '#f5c95a', 18);
    }
  }

  reset(requestedStage);
  return { state, reset, step, stageShot };
}
