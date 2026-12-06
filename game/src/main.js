// Pip and the Paper Lanterns — boot, game loop and input wiring.
// The game is a single painted scene: click the hotspots, use the two
// inventory objects, and ring the shrine bell before the night ferry arrives.

import { FIELD, BEST_KEY, ITEMS } from './config.js';
import { World, EVENT_SOUND, EVENT_WIN } from './world.js';
import { Renderer } from './render.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '20261207') >>> 0;
const shotName = params.get('shot');

const world = new World();
const renderer = new Renderer(canvas, seed);
const input = new Input(canvas);
const sounds = new SoundBank();

const ui = {
  hover: null,
  hoverItem: null,
  mouse: { x: -1, y: -1 },
  showLabels: true,
  focusIndex: -1,
};

// Debug hook for the playtest (and curious players): read the live state
// and dialogue without scraping canvas pixels.
window.__pip = { world, ui };

let shot = null;
if (shotName) {
  shot = stageShot(shotName, world);
  // In a staged shot the clock is fixed: the frame must not drift.
  world.time = world.time; // (kept explicit: shots set their own time)
}

// ---- input ---------------------------------------------------------------

function refreshHover() {
  ui.hover = input.mouse.inside ? world.hotspotAt(input.mouse.x, input.mouse.y) : null;
  ui.hoverItem = input.mouse.inside ? world.itemAt(input.mouse.x, input.mouse.y) : null;
  ui.mouse.x = input.mouse.x;
  ui.mouse.y = input.mouse.y;
  const overSomething = ui.hover !== null || ui.hoverItem !== null;
  canvas.style.cursor = world.selected ? (overSomething ? 'pointer' : 'crosshair') : (overSomething ? 'pointer' : 'default');
}

function setStatus() {
  statusEl.textContent = world.statusLine();
}

function playSoundFor(event) {
  if (!(event & EVENT_SOUND)) return;
  if (!sounds.ensure()) return;
  if (world.won) sounds.bell();
  else if (world.doorOpen) sounds.creak();
  else if (world.lanternLit) sounds.noise({ duration: 0.15, frequency: 3200, gain: 0.14 });
}

function clickAt(x, y) {
  sounds.ensure();
  const item = world.itemAt(x, y);
  if (item) {
    world.selectItem(item.id);
    sounds.blip(520, 0.06, 0.07);
    refreshHover();
    return;
  }
  const hotspot = world.hotspotAt(x, y);
  if (!hotspot) {
    if (world.selected) {
      world.selected = null; // clicking empty lane puts the item away
      sounds.blip(330, 0.05, 0.05);
    }
    refreshHover();
    return;
  }
  const event = world.clickHotspot(hotspot.id);
  if (hotspot.id === 'cat') sounds.purr();
  else if (hotspot.id === 'bell' && world.bellRung) sounds.bell();
  else if (hotspot.id === 'door' && world.doorOpen) sounds.creak();
  else if (hotspot.id === 'lantern' && world.lanternLit) sounds.noise({ duration: 0.15, frequency: 3200, gain: 0.14 });
  else if (event & EVENT_SOUND) playSoundFor(event);
  else sounds.blip(660, 0.06, 0.06);
  if (event & EVENT_WIN) recordBest();
  setStatus();
  refreshHover();
}

function recordBest() {
  if (world.winAt === null) return;
  try {
    const prev = Number(window.localStorage.getItem(BEST_KEY) || '0');
    if (!prev || world.winAt < prev) window.localStorage.setItem(BEST_KEY, String(Math.round(world.winAt)));
  } catch {
    // Private mode or no storage: the game plays on without a record.
  }
}

input.onClick = (x, y) => clickAt(x, y);

input.onKey = (key) => {
  if (key === '1' || key === '2') {
    const item = ITEMS[Number(key) - 1];
    if (item) {
      sounds.ensure();
      world.selectItem(item.id);
      sounds.blip(520, 0.06, 0.07);
    }
    return;
  }
  if (key === 'Tab' || key === 'Enter') {
    const spots = world.activeHotspots();
    if (key === 'Tab') {
      ui.focusIndex = (ui.focusIndex + 1) % spots.length;
      const h = spots[ui.focusIndex];
      ui.hover = h;
      input.mouse.x = h.cx;
      input.mouse.y = h.cy;
      input.mouse.inside = true;
      refreshHover();
    } else if (ui.focusIndex >= 0) {
      clickAt(spots[ui.focusIndex].cx, spots[ui.focusIndex].cy);
    }
    return;
  }
  if (key === 'h' || key === 'H') {
    ui.showLabels = !ui.showLabels;
    return;
  }
  if (key === 'r' || key === 'R') {
    world.reset();
    ui.focusIndex = -1;
    setStatus();
    refreshHover();
    return;
  }
  if (key === 'm' || key === 'M') {
    sounds.ensure();
    sounds.toggleMute();
  }
};

// ---- loop ----------------------------------------------------------------

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  input.resize();
  renderer.resize();
  if (!shot) {
    world.step(dt);
  } else {
    // Staged shots hold their clock: advance only the glow pulse a touch so
    // the frame is alive but identical every load.
    world.step(0);
  }
  refreshHover();
  renderer.draw(world, ui);
  requestAnimationFrame(frame);
}

setStatus();
refreshHover();
requestAnimationFrame(frame);
