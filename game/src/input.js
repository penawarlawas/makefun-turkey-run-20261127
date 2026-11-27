// Keyboard and pointer controls with one-frame presses retained until the fixed simulation consumes them.
export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  let pointerStart = false;

  const names = new Map([
    ['ArrowLeft', 'left'], ['KeyA', 'left'], ['ArrowRight', 'right'], ['KeyD', 'right'],
    ['ArrowDown', 'crouch'], ['KeyS', 'crouch'], ['Space', 'jump'], ['ArrowUp', 'jump'], ['KeyW', 'jump'],
    ['ShiftLeft', 'flap'], ['ShiftRight', 'flap'], ['KeyF', 'flap'],
    ['Enter', 'confirm'], ['KeyP', 'pause'], ['Escape', 'pause'], ['KeyM', 'mute'],
  ]);

  function keydown(event) {
    const name = names.get(event.code);
    if (!name) return;
    event.preventDefault();
    if (!held.has(name)) pressed.add(name);
    held.add(name);
  }
  function keyup(event) {
    const name = names.get(event.code);
    if (!name) return;
    event.preventDefault();
    held.delete(name);
  }
  function pointer(event) {
    event.preventDefault();
    pointerStart = true;
    canvas.focus();
  }
  window.addEventListener('keydown', keydown, { passive: false });
  window.addEventListener('keyup', keyup, { passive: false });
  window.addEventListener('blur', () => held.clear());
  canvas.addEventListener('pointerdown', pointer, { passive: false });

  return {
    sample() {
      const frame = {
        axis: (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0),
        crouch: held.has('crouch'), jumpHeld: held.has('jump'),
        jumpPressed: pressed.has('jump'), flapPressed: pressed.has('flap'),
        confirm: pressed.has('confirm') || pointerStart,
        pause: pressed.has('pause'), mute: pressed.has('mute'),
      };
      pressed.clear();
      pointerStart = false;
      return frame;
    },
  };
}
