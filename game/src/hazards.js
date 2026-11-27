import { GROUND_Y } from './config.js';

// Stage-specific hazard schedule. Every knife warns with a growing floor shadow before it drops.
export function createHazards(stage, random) {
  const hazards = [];
  const knifeXs = stage === 1 ? [1180, 2080, 2810] : stage === 2 ? [650, 1450, 2350, 3020] : [520, 1120, 1780, 2450, 2920];
  knifeXs.forEach((x, index) => hazards.push({
    type: 'knife', x, y: -150, w: 24, h: 116,
    timer: random.range(0.2, 1.8) + index * 0.38, phase: 'wait', cycle: 3.4 - stage * 0.22,
    warned: false, nearMissed: false,
  }));
  if (stage >= 2) {
    [1040, 2590].forEach((x, index) => hazards.push({ type: 'door', x, y: GROUND_Y - 138, w: 112, h: 138, timer: index * 1.9, active: false }));
  }
  if (stage === 3) {
    [820, 1530, 2200, 2760].forEach((x, index) => hazards.push({ type: 'jet', x, y: GROUND_Y - 26, w: 82, h: 26, timer: index * 0.73, active: false }));
  }
  return hazards;
}

export function updateHazards(hazards, player, stage, dt) {
  let nearMisses = 0;
  for (const hazard of hazards) {
    hazard.timer += dt;
    if (hazard.type === 'knife') {
      if (hazard.phase === 'wait' && hazard.timer >= hazard.cycle) {
        hazard.phase = 'warn'; hazard.timer = 0; hazard.nearMissed = false;
      } else if (hazard.phase === 'warn' && hazard.timer >= 0.78) {
        hazard.phase = 'fall'; hazard.timer = 0; hazard.y = -130;
      } else if (hazard.phase === 'fall') {
        hazard.y += (690 + stage * 95) * dt;
        if (hazard.y + hazard.h >= GROUND_Y) {
          hazard.y = GROUND_Y - hazard.h;
          hazard.phase = 'stuck'; hazard.timer = 0;
          const distance = Math.abs(player.x + player.w / 2 - (hazard.x + hazard.w / 2));
          if (distance < 126 && distance > 45 && !hazard.nearMissed) {
            hazard.nearMissed = true;
            nearMisses += 1;
          }
        }
      } else if (hazard.phase === 'stuck' && hazard.timer >= 0.46) {
        hazard.phase = 'wait'; hazard.timer = 0; hazard.y = -150;
      }
    } else if (hazard.type === 'door') {
      const phase = hazard.timer % 3.2;
      hazard.active = phase > 1.3 && phase < 2.38;
      hazard.swing = hazard.active ? Math.sin(((phase - 1.3) / 1.08) * Math.PI) : 0;
    } else if (hazard.type === 'jet') {
      const phase = hazard.timer % 2.65;
      hazard.active = phase > 1.18 && phase < 1.95;
      hazard.power = hazard.active ? Math.sin(((phase - 1.18) / 0.77) * Math.PI) : 0;
    }
  }
  return nearMisses;
}

export function hazardBoxes(hazards) {
  const boxes = [];
  for (const hazard of hazards) {
    if (hazard.type === 'knife' && (hazard.phase === 'fall' || hazard.phase === 'stuck')) boxes.push({ x: hazard.x - 4, y: hazard.y + 12, w: hazard.w + 8, h: hazard.h - 12, source: hazard });
    if (hazard.type === 'door' && hazard.active && hazard.swing > 0.48) boxes.push({ x: hazard.x - 12, y: hazard.y + 42, w: 130, h: 94, source: hazard });
    if (hazard.type === 'jet' && hazard.active) boxes.push({ x: hazard.x - 4, y: GROUND_Y - 122 * hazard.power, w: hazard.w + 8, h: 122 * hazard.power, source: hazard });
  }
  return boxes;
}
