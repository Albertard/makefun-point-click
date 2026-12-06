// The game's rules and state, with no drawing and no browser in it: the story stage,
// Raka's walk, the inventory, and what happens when he reaches a hotspot — with or
// without an item in hand. step() advances one fixed step and returns what happened
// as bit flags, so the caller can react (sound, announcement) without this module
// knowing about screens or speakers.
import { GROUND_Y, HOTSPOTS, PLAYER, STAGE, STEP } from './config.js';
import { LINES, lineForHotspot } from './dialogue.js';
import {
  ITEM_COFFEE, ITEM_COIN, ITEM_KEY, ITEM_LETTER, ITEM_RECIPE, createInventory,
} from './inventory.js';

export const EVENT_PICKUP = 1;
export const EVENT_SUCCESS = 2;
export const EVENT_MEOW = 4;
export const EVENT_RADIO = 8;
export const EVENT_ENDING = 16;

function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) ?? null;
}

export function createGame() {
  const inventory = createInventory();
  const player = {
    x: PLAYER.startX,
    y: GROUND_Y,
    targetX: null,
    walking: false,
    facing: 1,
    bob: 0,
  };
  const game = {
    stage: STAGE.NEW,
    player,
    inventory,
    hotspots: HOTSPOTS,
    dialogue: LINES.intro,
    pendingHotspot: null,
    chestOpen: false,
    catFed: false,
    letterRead: false,
    ended: false,
    elapsed: 0,
  };

  function say(line) {
    game.dialogue = line;
  }

  /** Raka walks to a hotspot, then the stored interaction runs on arrival. */
  function walkToHotspot(id) {
    const spot = hotspotById(id);
    if (spot === null) return;
    game.pendingHotspot = id;
    player.targetX = spot.walkX;
    player.walking = true;
    inventory.clearSelection();
  }

  /** Raka walks to a floor position with no interaction waiting. */
  function walkTo(x) {
    game.pendingHotspot = null;
    player.targetX = Math.max(60, Math.min(1220, x));
    player.walking = true;
  }

  function stopWalking() {
    player.walking = false;
    player.targetX = null;
  }

  /** What happens when Raka arrives at a hotspot, holding nothing. */
  function arriveAt(id) {
    let events = 0;
    if (id === 'sari') {
      if (game.stage === STAGE.NEW) {
        game.stage = STAGE.CLUE;
        say(LINES.sariFirst);
      } else if (game.stage === STAGE.RECIPE) {
        game.stage = STAGE.DONE;
        game.ended = true;
        inventory.remove(ITEM_RECIPE);
        inventory.add(ITEM_COFFEE);
        say(LINES.ending);
        events |= EVENT_SUCCESS | EVENT_ENDING;
      } else {
        say(lineForHotspot('sari', game.stage));
      }
    } else if (id === 'radio') {
      if (game.stage === STAGE.CLUE) {
        game.stage = STAGE.KEY;
        inventory.add(ITEM_KEY);
        say(LINES.radioKey);
        events |= EVENT_PICKUP | EVENT_RADIO;
      } else {
        say(lineForHotspot('radio', game.stage));
        if (game.stage >= STAGE.KEY) events |= EVENT_RADIO;
      }
    } else if (id === 'chest') {
      if (game.stage === STAGE.KEY) {
        game.stage = STAGE.RECIPE;
        game.chestOpen = true;
        inventory.add(ITEM_RECIPE);
        say(LINES.chestOpen);
        events |= EVENT_PICKUP | EVENT_SUCCESS;
      } else {
        say(lineForHotspot('chest', game.stage));
      }
    } else if (id === 'cat') {
      say(lineForHotspot('cat', game.stage));
      events |= EVENT_MEOW;
    }
    return events;
  }

  /** What happens when Raka arrives holding a selected item. */
  function useItemOn(id, item) {
    let events = 0;
    inventory.clearSelection();
    if (item === ITEM_KEY && id === 'chest') {
      if (game.stage === STAGE.KEY) return arriveAt('chest');
      say(LINES.chestEmpty);
      return events;
    }
    if (item === ITEM_RECIPE && id === 'sari') {
      if (game.stage === STAGE.RECIPE) return arriveAt('sari');
      say(LINES.sariDone);
      return events;
    }
    if (item === ITEM_LETTER && id === 'sari') {
      game.letterRead = true;
      if (game.stage === STAGE.NEW) game.stage = STAGE.CLUE;
      say(LINES.letterRead);
      return events;
    }
    if (item === ITEM_COIN && id === 'cat') {
      game.catFed = true;
      say(LINES.catCoin);
      events |= EVENT_MEOW;
      return events;
    }
    if (item === ITEM_COIN && id === 'sari') {
      say(LINES.coinSari);
      return events;
    }
    if (item === ITEM_KEY && id === 'sari') {
      say(LINES.keySari);
      return events;
    }
    say(LINES.wrongUse);
    return events;
  }

  /**
   * The player clicked a hotspot. If an item is selected, Raka walks there to use it;
   * otherwise he walks there to look, talk or touch. The walk carries the intent.
   */
  function clickHotspot(id) {
    const spot = hotspotById(id);
    if (spot === null) return;
    game.pendingHotspot = id;
    game.pendingItem = inventory.selected;
    player.targetX = spot.walkX;
    player.walking = true;
  }

  function step(dt) {
    game.elapsed += dt;
    if (!player.walking || player.targetX === null) return 0;
    const distance = player.targetX - player.x;
    const stride = PLAYER.speed * dt;
    if (Math.abs(distance) <= stride) {
      player.x = player.targetX;
      stopWalking();
      player.bob = 0;
      const pending = game.pendingHotspot;
      game.pendingHotspot = null;
      if (pending === null) return 0;
      const item = game.pendingItem ?? null;
      game.pendingItem = null;
      return item === null ? arriveAt(pending) : useItemOn(pending, item);
    }
    player.facing = distance > 0 ? 1 : -1;
    player.x += Math.sign(distance) * stride;
    player.bob += dt * 10;
    return 0;
  }

  /** Put the game in a named story state (used by the deterministic screenshots). */
  function setStage(stage) {
    game.stage = stage;
    game.chestOpen = stage >= STAGE.RECIPE;
    game.ended = stage === STAGE.DONE;
    if (stage >= STAGE.KEY) inventory.add(ITEM_KEY);
    if (stage >= STAGE.RECIPE) inventory.add(ITEM_RECIPE);
    if (stage === STAGE.DONE) {
      inventory.remove(ITEM_RECIPE);
      inventory.add(ITEM_COFFEE);
    }
    game.dialogue = lineForHotspot(stage === STAGE.DONE ? 'sari' : 'sari', stage);
    if (stage === STAGE.NEW) game.dialogue = LINES.intro;
    if (stage === STAGE.KEY) game.dialogue = LINES.radioKey;
    if (stage === STAGE.RECIPE) game.dialogue = LINES.chestOpen;
    if (stage === STAGE.DONE) game.dialogue = LINES.ending;
    if (stage === STAGE.CLUE) game.dialogue = LINES.sariFirst;
  }

  function reset() {
    game.stage = STAGE.NEW;
    game.chestOpen = false;
    game.catFed = false;
    game.letterRead = false;
    game.ended = false;
    game.elapsed = 0;
    game.pendingHotspot = null;
    game.pendingItem = null;
    game.dialogue = LINES.intro;
    player.x = PLAYER.startX;
    player.targetX = null;
    player.walking = false;
    player.facing = 1;
    player.bob = 0;
    // A fresh inventory: back to the letter and the coin only.
    while (inventory.items.length > 0) inventory.remove(inventory.items[0]);
    inventory.add(ITEM_LETTER);
    inventory.add(ITEM_COIN);
  }

  // Return the live object itself (never a spread copy): stage, ended and the
  // dialogue are primitives, and a copy would freeze them at their first values.
  game.step = step;
  game.walkToHotspot = walkToHotspot;
  game.walkTo = walkTo;
  game.clickHotspot = clickHotspot;
  game.setStage = setStage;
  game.reset = reset;
  game.say = say;
  return game;
}

// Re-exported so the fixed-step loop in main.js needs no second import.
export { STEP };
