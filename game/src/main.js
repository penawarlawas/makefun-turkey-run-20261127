import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, EVENT_CAUGHT, EVENT_CORN, EVENT_ESCAPED, EVENT_HIT, EVENT_NEAR_MISS, EVENT_SPOTTED, EVENT_STAGE } from './world.js';
import { createRenderer, SCREEN_CAUGHT, SCREEN_ESCAPED, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const params = new URLSearchParams(window.location.search);
const parsedSeed = Number.parseInt(params.get('seed') ?? '', 10);
const parsedStage = Number.parseInt(params.get('stage') ?? '1', 10);
const seed = Number.isInteger(parsedSeed) ? parsedSeed : Math.floor(Math.random() * 4294967296);
const startStage = Number.isInteger(parsedStage) ? Math.max(1, Math.min(3, parsedStage)) : 1;
const shot = params.get('shot');
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const world = createWorld(createRandom(seed), startStage);

function readBest() {
  try { return Number.parseInt(localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; }
  catch { return 0; }
}
function storeBest(value) {
  try { localStorage.setItem(BEST_KEY, String(value)); } catch { /* Private storage keeps a session best only. */ }
}

if (shot) {
  const name = ['title', 'play', 'caught', 'escaped'].includes(shot) ? shot : 'play';
  world.stageShot(name, name === 'escaped' ? 3 : startStage);
  const screen = name === 'title' ? SCREEN_TITLE : name === 'caught' ? SCREEN_CAUGHT : name === 'escaped' ? SCREEN_ESCAPED : SCREEN_PLAY;
  let frames = 0;
  function paintShot() {
    renderer.draw(world.state, screen, 11240);
    frames += 1;
    if (frames < 3) requestAnimationFrame(paintShot);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paintShot);
} else {
  const input = createInput(canvas);
  const audio = createAudio();
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let previousJump = false;
  let previousFlap = 100;

  function announce(text) { status.textContent = text; }
  function begin() {
    audio.unlock(); world.reset(startStage); screen = SCREEN_PLAY; accumulator = 0;
    announce(`Running from stage ${startStage}. Three lives.`);
  }
  function finish(outcome) {
    screen = outcome === EVENT_ESCAPED ? SCREEN_ESCAPED : SCREEN_CAUGHT;
    if (world.state.score > best) { best = world.state.score; storeBest(best); }
    audio.cue(outcome === EVENT_ESCAPED ? 'escape' : 'caught');
    announce(`${outcome === EVENT_ESCAPED ? 'Escaped' : 'Caught'}. Score ${world.state.score}. Press Enter to restart.`);
  }
  function sounds(events) {
    for (const event of events) {
      if (event === EVENT_SPOTTED) audio.cue('spotted');
      if (event === EVENT_HIT) audio.cue('hit');
      if (event === EVENT_CORN || event === EVENT_NEAR_MISS) audio.cue('corn');
      if (event === EVENT_STAGE) audio.cue('stage');
      if (event === EVENT_CAUGHT || event === EVENT_ESCAPED) finish(event);
    }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    const controls = input.sample();
    if (controls.mute) {
      const muted = audio.toggleMute(); announce(muted ? 'Sound muted.' : 'Sound on.');
    }
    if (controls.confirm && (screen === SCREEN_TITLE || screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED)) begin();
    else if (controls.pause && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
    else if ((controls.pause || controls.confirm) && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Running.'); }

    accumulator += Math.min(0.25, (now - last) / 1000);
    last = now;
    if (screen === SCREEN_PLAY) {
      while (accumulator >= STEP && screen === SCREEN_PLAY) {
        if (controls.jumpPressed && !previousJump) audio.cue('jump');
        if (world.state.player.flap < previousFlap - 10) audio.cue('flap');
        previousJump = controls.jumpPressed;
        previousFlap = world.state.player.flap;
        sounds(world.step(controls, STEP));
        controls.jumpPressed = false;
        controls.flapPressed = false;
        accumulator -= STEP;
      }
    } else accumulator = 0;
    renderer.draw(world.state, screen, best);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
  });
  announce('Giblet Getaway. Press Enter or click to run.');
  requestAnimationFrame(frame);
}
