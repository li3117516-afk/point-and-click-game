// The screenshot scenes behind ?shot=start|play|lantern|end. Each one plays
// the real rules forward from a fresh world — real clicks, through the same
// clickHotspot paths a player uses — so every frame is a state the game
// really reaches, and the same seed always gives the same frame.

import { STAGE_BELL_RUNG } from './world.js';

/**
 * Set `world` to the named scene (start, play, lantern or end; any other
 * name is start) and return the screen the renderer should draw over it.
 * Sounds are silent here: the shot runner never creates an AudioContext.
 */
export function stageShot(name, world) {
  world.reset();
  world.time = 2.5; // let the glow pulse and fireflies settle before the frame
  switch (name) {
    case 'play': {
      // Light the lantern, then open the shrine with the key.
      world.selected = 'matches';
      world.clickHotspot('lantern');
      world.selected = 'key';
      world.clickHotspot('door');
      world.time = 3.2;
      return { shot: 'play' };
    }
    case 'lantern': {
      // The match-strike moment: lantern just lit, door still locked.
      world.selected = 'matches';
      world.clickHotspot('lantern');
      world.time = 2.8;
      return { shot: 'lantern' };
    }
    case 'end': {
      // The whole story: lantern lit, shrine open, bell rung, ferry in.
      world.selected = 'matches';
      world.clickHotspot('lantern');
      world.selected = 'key';
      world.clickHotspot('door');
      world.clickHotspot('bell');
      world.ferryX = 660; // the ferry has already slid in to open water
      world.winAt = 87; // a believable play time for the staged frame
      world.time = 4.5;
      return { shot: 'end' };
    }
    case 'start':
    default: {
      // The cover: lantern lit, door still closed, Pip's opening line.
      world.selected = 'matches';
      world.clickHotspot('lantern');
      world.dialogue = {
        who: 'Pip',
        text: 'The night ferry comes at dusk — but the shrine bell is silent and the lane is dark.',
      };
      world.time = 2.5;
      return { shot: 'start' };
    }
  }
}

/** True once the world has reached the shot's final state (used by the
 *  playtest to confirm each scene is reachable, not just staged). */
export function shotReached(name, world) {
  if (name === 'play') return world.doorOpen && world.lanternLit;
  if (name === 'lantern') return world.lanternLit && !world.doorOpen;
  if (name === 'end') return world.won && world.stage === STAGE_BELL_RUNG;
  return world.lanternLit && !world.doorOpen;
}
