// Boot and the one loop: clicks are read every frame, Raka walks in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what
// is there. A click on a hotspot sends Raka walking to it; a click on an inventory
// slot selects that item for use; a click on the floor just walks him there.
//
// ?seed=N fixes the fireflies. ?shot=start|talk|chest|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createAudio } from './audio.js';
import { ACTION_CONFIRM, ACTION_MUTE, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import {
  EVENT_ENDING, EVENT_MEOW, EVENT_PICKUP, EVENT_RADIO, EVENT_SUCCESS, createGame,
} from './state.js';
import { hotspotAt, createScene } from './world.js';
import { slotRects } from './inventory.js';
import { INVENTORY_BAR } from './config.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

/** A small seeded random (mulberry32): the same seed paints the same sky. */
function createRandom(seedValue) {
  let a = seedValue | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const game = createGame();
const scene = createScene(createRandom(seed));
const renderer = createRenderer(canvas, scene);
const audio = createAudio();
window.__game = game;

function announce(message) {
  status.textContent = message;
}

function playEvents(events) {
  if (events & EVENT_PICKUP) audio.pickup();
  if (events & EVENT_SUCCESS) audio.success();
  if (events & EVENT_MEOW) audio.meow();
  if (events & EVENT_RADIO) audio.radio();
  if (events & EVENT_ENDING) audio.ending();
  if (events !== 0) announce(`${game.dialogue.speaker}: ${game.dialogue.text}`);
}

function runShot(name) {
  stageShot(name, game);
  renderer.resize();
  let painted = 0;
  function paint() {
    renderer.draw(game, null, null, 1.2);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, (x, y) => renderer.toLogical(x, y));
  renderer.resize();
  window.addEventListener('resize', () => renderer.resize());
  let accumulator = 0;
  let last = performance.now();

  /** A click on the floor, a hotspot or an inventory slot. */
  function handleClick(point) {
    audio.unlock();
    const rects = slotRects(INVENTORY_BAR, game.inventory.items.length);
    for (let index = 0; index < rects.length; index += 1) {
      const rect = rects[index];
      if (point.x >= rect.x && point.x <= rect.x + rect.w
        && point.y >= rect.y && point.y <= rect.y + rect.h) {
        audio.click();
        game.inventory.toggleSelect(game.inventory.items[index]);
        announce(`${game.inventory.nameOf(game.inventory.items[index])} dipilih.`);
        return;
      }
    }
    const spot = hotspotAt(point.x, point.y);
    if (spot !== null) {
      audio.click();
      game.clickHotspot(spot.id);
      announce(`Raka berjalan ke ${spot.label}.`);
      return;
    }
    if (point.y < 560) {
      audio.click();
      game.walkTo(point.x);
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const on = audio.toggle();
      announce(on ? 'Suara hidup.' : 'Suara mati.');
    }
    if (actions & ACTION_CONFIRM) {
      const focused = input.focusedHotspot();
      if (focused !== null) {
        audio.unlock();
        audio.click();
        game.clickHotspot(focused.id);
        announce(`Raka berjalan ke ${focused.label}.`);
      }
    }
  }

  function step() {
    const direction = input.direction();
    let events = 0;
    if (direction !== 0) {
      // Arrow keys walk Raka by hand, taking over from any trip he was on.
      game.pendingHotspot = null;
      game.pendingItem = null;
      game.player.targetX = Math.max(60, Math.min(1220, game.player.x + direction * 120));
      game.player.walking = true;
    }
    events |= game.step(STEP);
    playEvents(events);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    for (const point of input.takeClicks()) handleClick(point);
    handleActions();
    while (accumulator >= STEP) {
      step();
      accumulator -= STEP;
    }
    renderer.draw(game, input.hoveredHotspot(), input.focusedHotspot(), now / 1000);
  }

  announce('Warung Senja. Klik Ibu Sari untuk mulai bicara, atau tekan Tab lalu Enter.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
