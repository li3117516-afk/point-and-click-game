// The game state and its rules: one riverside lane at dusk, three hotspots,
// two inventory objects, and a three-step story — light the lantern, open
// the shrine, ring the bell — before the night ferry arrives.

import { HOTSPOTS, ITEMS } from './config.js';

export const STAGE_INTRO = 0;
export const STAGE_DOOR_OPEN = 1;
export const STAGE_BELL_RUNG = 2;

export const EVENT_NONE = 0;
export const EVENT_SOUND = 1;
export const EVENT_WIN = 2;

/** Dialogue lines, keyed by moment. The cat remembers: its line changes
 *  with the stage, and the door's line changes once it is open. */
export const LINES = {
  intro: { who: 'Pip', text: 'The night ferry comes at dusk — but the shrine bell is silent and the lane is dark.' },
  doorLocked: { who: 'Pip', text: "Locked. Grandma's key should open it — if the rust lets go." },
  doorKey: { who: 'Pip', text: 'It opens! The old bell, waiting all these years.' },
  doorOpen: { who: 'Pip', text: 'The shrine is open. The bell hangs inside, dusty but whole.' },
  doorMatch: { who: 'Pip', text: "The door won't light. The key is what it wants." },
  lanternDark: { who: 'Pip', text: 'The paper lantern is unlit. A match would wake it.' },
  lanternLit: { who: 'Pip', text: 'One match, one lantern — the lane wakes up.' },
  lanternWarm: { who: 'Pip', text: 'Warm light spills over the stones. Somewhere, the ferry turns.' },
  lanternKey: { who: 'Pip', text: 'The lantern is already burning. The shrine is what needs me now.' },
  bellRing: { who: 'Pip', text: 'Ding-dong! The ferry turns toward our lights!' },
  bellAgain: { who: 'Pip', text: 'The bell still hums. Listen — the ferry is coming.' },
  catFirst: { who: 'Cat', text: 'Mrrp. The cat blinks slowly. It has guarded this mat for nine lives.' },
  catHint: { who: 'Cat', text: 'Mrrp. The cat looks at the shrine door, then at your pocket. Clever cat.' },
  catBell: { who: 'Cat', text: "The cat's ears prick up. Even it is listening for the ferry." },
  catWin: { who: 'Cat', text: 'The cat purrs at the ferry lights, tail curled like a question mark.' },
  wrongItem: { who: 'Pip', text: "That doesn't fit here." },
  win: { who: 'Pip', text: 'Every lantern lit, the bell rung — the night ferry is here!' },
};

export class World {
  constructor() {
    this.reset();
  }

  reset() {
    this.stage = STAGE_INTRO;
    this.doorOpen = false;
    this.lanternLit = false;
    this.bellRung = false;
    this.won = false;
    this.selected = null; // id of the selected inventory item, or null
    this.dialogue = LINES.intro;
    this.catMet = false;
    this.ferryX = 1180; // ferry slides in from the right once the bell rings
    this.ferryTarget = 1180;
    this.time = 0; // seconds since this world began (drives glow, fireflies)
    this.rings = 0; // bell-ring ripple age, 0 when idle
    this.winAt = null; // seconds of play when the bell was rung
    this.elapsed = 0; // seconds of play, for the best-time record
    this.finished = false;
  }

  /** Hotspots that can be clicked right now (the bell only after the door opens). */
  activeHotspots() {
    const list = [HOTSPOTS.door, HOTSPOTS.lantern, HOTSPOTS.cat];
    if (this.doorOpen) list.push(HOTSPOTS.bell);
    return list;
  }

  /** The hotspot under a logical point, or null. Later hotspots are drawn
   *  on top of earlier ones (the bell hangs inside the open door's rect),
   *  so they win the hit test. */
  hotspotAt(x, y) {
    const spots = this.activeHotspots();
    for (let i = spots.length - 1; i >= 0; i -= 1) {
      const h = spots[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  /** The inventory slot under a logical point, or null. Slots are laid out
   *  by the renderer; the world mirrors its geometry (label on the left,
   *  then the two slots). */
  itemAt(x, y) {
    const slot = { x: 110, y: 676, w: 92, h: 36, gap: 8 };
    for (let i = 0; i < ITEMS.length; i += 1) {
      const sx = slot.x + i * (slot.w + slot.gap);
      if (x >= sx && x <= sx + slot.w && y >= slot.y && y <= slot.y + slot.h) return ITEMS[i];
    }
    return null;
  }

  selectItem(id) {
    this.selected = this.selected === id ? null : id;
    return EVENT_NONE;
  }

  clickHotspot(id) {
    if (this.won && id !== 'cat') {
      this.dialogue = id === 'bell' ? LINES.bellAgain : LINES.win;
      return EVENT_NONE;
    }
    switch (id) {
      case 'door': return this.clickDoor();
      case 'lantern': return this.clickLantern();
      case 'cat': return this.clickCat();
      case 'bell': return this.clickBell();
      default: return EVENT_NONE;
    }
  }

  clickDoor() {
    if (this.doorOpen) {
      this.dialogue = LINES.doorOpen;
      return EVENT_NONE;
    }
    if (this.selected === 'matches') {
      this.dialogue = LINES.doorMatch;
      return EVENT_NONE;
    }
    if (this.selected === 'key') {
      this.doorOpen = true;
      this.stage = STAGE_DOOR_OPEN;
      this.selected = null;
      this.dialogue = LINES.doorKey;
      return EVENT_SOUND; // creak
    }
    this.dialogue = LINES.doorLocked;
    return EVENT_NONE;
  }

  clickLantern() {
    if (this.lanternLit) {
      this.dialogue = this.selected === 'key' ? LINES.lanternKey : LINES.lanternWarm;
      return EVENT_NONE;
    }
    if (this.selected === 'matches') {
      this.lanternLit = true;
      this.selected = null;
      this.dialogue = LINES.lanternLit;
      return EVENT_SOUND; // match strike
    }
    this.dialogue = LINES.lanternDark;
    return EVENT_NONE;
  }

  clickCat() {
    this.catMet = true;
    if (this.won) this.dialogue = LINES.catWin;
    else if (this.doorOpen) this.dialogue = LINES.catBell;
    else if (this.lanternLit) this.dialogue = LINES.catHint;
    else this.dialogue = LINES.catFirst;
    return EVENT_SOUND; // purr
  }

  clickBell() {
    if (!this.doorOpen) return EVENT_NONE;
    if (this.bellRung) {
      this.dialogue = LINES.bellAgain;
      return EVENT_NONE;
    }
    this.bellRung = true;
    this.won = true;
    this.stage = STAGE_BELL_RUNG;
    this.ferryTarget = 660; // the ferry slides in to open water, left of the dock
    this.rings = 0.001;
    this.winAt = this.elapsed;
    this.finished = true;
    this.dialogue = LINES.bellRing;
    return EVENT_SOUND | EVENT_WIN;
  }

  /** Advance timers: glow pulse, ferry slide, bell ripple. */
  step(dt) {
    this.time += dt;
    if (!this.finished) this.elapsed += dt;
    if (this.ferryX > this.ferryTarget) {
      this.ferryX = Math.max(this.ferryTarget, this.ferryX - 60 * dt);
    }
    if (this.rings > 0) {
      this.rings += dt;
      if (this.rings > 2.4) this.rings = 0;
    }
  }

  /** One-line status for the screen-reader line and the playtest. */
  statusLine() {
    if (this.won) return 'The night ferry is here — you lit the lanterns and rang the bell.';
    if (this.doorOpen) return 'The shrine is open. Ring the bell to call the ferry.';
    if (this.lanternLit) return 'The lantern burns. The shrine door is still locked.';
    return 'Light the lantern, open the shrine, and ring the bell.';
  }
}
