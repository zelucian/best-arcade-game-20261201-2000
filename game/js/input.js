// Keyboard and mouse state, read by the world each step. Keys answer in the
// same frame they are pressed: the world polls this object inside its fixed
// step, never on a timer of its own.
export function createInput(canvas) {
  const keys = new Set();
  let pointerX = null;
  let pointerDown = false;
  let pressed = new Set();

  function code(event) { return event.code; }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
    if (!event.repeat) pressed.add(code(event));
    keys.add(code(event));
  });
  window.addEventListener('keyup', (event) => keys.delete(code(event)));
  window.addEventListener('blur', () => { keys.clear(); pointerDown = false; });

  function toFieldX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return (clientX - rect.left) / rect.width;
  }
  canvas.addEventListener('pointermove', (event) => { pointerX = toFieldX(event.clientX); });
  canvas.addEventListener('pointerdown', (event) => {
    pointerX = toFieldX(event.clientX);
    pointerDown = true;
    pressed.add('Pointer');
  });
  window.addEventListener('pointerup', () => { pointerDown = false; });

  return {
    /** -1, 0 or 1 from the held movement keys. */
    axis() {
      let a = 0;
      if (keys.has('ArrowLeft') || keys.has('KeyA')) a -= 1;
      if (keys.has('ArrowRight') || keys.has('KeyD')) a += 1;
      return a;
    },
    /** Pointer position as a fraction of the field width, or null. */
    pointerFraction() { return pointerX; },
    pointerIsDown() { return pointerDown; },
    /** True once per physical press of a code (or 'Pointer'), then consumed. */
    wasPressed(name) {
      if (!pressed.has(name)) return false;
      pressed.delete(name);
      return true;
    },
    /** Drop all queued presses (used when a screen changes under the player). */
    flush() { pressed = new Set(); },
  };
}
