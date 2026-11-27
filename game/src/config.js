// Shared dimensions, feel constants, stage labels, and the hand-painted autumn palette.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const GROUND_Y = 592;
export const STAGE_LENGTH = 3400;
export const LIVES = 3;
export const BEST_KEY = 'giblet-getaway-best-v1';

export const PLAYER = Object.freeze({
  width: 70, height: 88, crouchHeight: 52,
  acceleration: 2550, airAcceleration: 1450, friction: 0.80,
  maxSpeed: 325, jumpSpeed: 660, gravity: 1880,
  flapLift: 760, flapCost: 42, flapRecharge: 27,
  coyote: 0.13, jumpBuffer: 0.16, invulnerability: 1.35,
});

export const STAGE_NAMES = ['FARMYARD', 'PANTRY PASSAGE', 'KITCHEN'];
export const STAGE_SUBTITLES = [
  'Slip past the hay and split the rail!',
  'Hide low. The farmer checks every crate.',
  'Outsmart the stove. Do not become dinner.',
];

export const PALETTE = Object.freeze({
  ink: '#2b1712', deep: '#4a2117', brown: '#74371f', rust: '#a84b25',
  orange: '#dd742b', ochre: '#e5a83a', gold: '#f5c95a', cream: '#fff1c9',
  sky: '#efb96b', dusk: '#bd5a35', leaf: '#7e3d25', green: '#67713c',
  teal: '#335e5d', red: '#c63d2f', shadow: '#351d1a', white: '#fffaf0',
  smoke: '#6c6259', steel: '#d7ddd6', danger: '#ff4935', cool: '#71c9bd',
});

export const FONT = 'Trebuchet MS, Arial, sans-serif';
