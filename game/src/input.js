// Keyboard and pointer input for a point-and-click game. Clicks are reported in
// logical playfield coordinates (the caller supplies the conversion); Tab cycles
// the hotspots, Enter activates the focused one, arrows walk Raka by hand, M mutes.
// One-shot presses are queued as bit flags and taken once by the loop, so a press
// between two frames is never lost and never counted twice.
import { HOTSPOTS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;

const WALK_LEFT = new Set(['ArrowLeft', 'KeyA']);
const WALK_RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Enter', 'Space']);
const MUTE = new Set(['KeyM']);

export function createInput(canvas, toLogical) {
  let left = false;
  let right = false;
  let actions = 0;
  let focused = -1;
  const clicks = [];
  const hovers = { x: -1, y: -1 };

  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return toLogical(event.clientX - rect.left, event.clientY - rect.top);
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = pointFromEvent(event);
    hovers.x = point.x;
    hovers.y = point.y;
  });
  canvas.addEventListener('pointerleave', () => {
    hovers.x = -1;
    hovers.y = -1;
  });
  canvas.addEventListener('pointerdown', (event) => {
    clicks.push(pointFromEvent(event));
  });

  window.addEventListener('keydown', (event) => {
    if (WALK_LEFT.has(event.code)) left = true;
    else if (WALK_RIGHT.has(event.code)) right = true;
    else if (event.code === 'Tab') {
      focused = (focused + 1) % HOTSPOTS.length;
      event.preventDefault();
    } else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (MUTE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_MUTE;
    } else return;
  });
  window.addEventListener('keyup', (event) => {
    if (WALK_LEFT.has(event.code)) left = false;
    else if (WALK_RIGHT.has(event.code)) right = false;
  });
  // A key released while the tab is hidden never sends keyup: let go on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
  });

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Clicks since the last call, in logical coordinates. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    /** The hotspot under the pointer, or null. */
    hoveredHotspot() {
      if (hovers.x < 0) return null;
      return HOTSPOTS.find(
        (spot) => hovers.x >= spot.x && hovers.x <= spot.x + spot.w
          && hovers.y >= spot.y && hovers.y <= spot.y + spot.h,
      ) ?? null;
    },
    hoverPoint() {
      return { x: hovers.x, y: hovers.y };
    },
    /** The Tab-focused hotspot, or null before the first Tab. */
    focusedHotspot() {
      return focused === -1 ? null : HOTSPOTS[focused];
    },
    clearFocus() {
      focused = -1;
    },
  };
}
