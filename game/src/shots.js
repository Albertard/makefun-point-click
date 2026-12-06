// The screenshot scenes behind ?shot=start|talk|chest|end. Each one sets the real
// game state to a fixed story moment — the same code the player drives by clicking —
// then parks Raka where a player would stand, so the frame is what a real play
// session looks like at that moment and the same seed always gives the same frame.
import { PLAYER, STAGE } from './config.js';
import { LINES } from './dialogue.js';

const SHOT_PLAYER_X = {
  start: PLAYER.startX,
  talk: 600,
  chest: 1088,
  end: 655,
};

/**
 * Stage `game` for the named shot (start, talk, chest or end; any other name is
 * start) and return the dialogue the frame should show.
 */
export function stageShot(name, game) {
  const shot = SHOT_PLAYER_X[name] === undefined ? 'start' : name;
  game.reset();
  if (shot === 'start') {
    game.dialogue = LINES.intro;
  } else if (shot === 'talk') {
    game.setStage(STAGE.CLUE);
    game.dialogue = LINES.sariFirst;
  } else if (shot === 'chest') {
    game.setStage(STAGE.RECIPE);
    game.dialogue = LINES.chestOpen;
  } else {
    game.setStage(STAGE.DONE);
    game.dialogue = LINES.ending;
  }
  game.player.x = SHOT_PLAYER_X[shot];
  game.player.targetX = null;
  game.player.walking = false;
  game.player.facing = shot === 'chest' ? -1 : 1;
  return game.dialogue;
}
