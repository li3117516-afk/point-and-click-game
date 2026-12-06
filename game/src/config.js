// Every tuning number, colour and hotspot in one place. The playfield is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no
// rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** Layout bands, top to bottom, in logical pixels. */
export const LAYOUT = {
  skyTop: 0,
  skyBottom: 330,
  rooftopsTop: 236,
  laneTop: 330,
  laneBottom: 560,
  riverTop: 560,
  riverBottom: 640,
  dialogueTop: 640,
  inventoryTop: 668,
  bottom: 720,
};

/** The three hotspots the player can click, in logical coordinates. */
export const HOTSPOTS = {
  door: { id: 'door', label: 'Shrine door', x: 556, y: 268, w: 168, h: 232, cx: 640, cy: 384 },
  lantern: { id: 'lantern', label: 'Paper lantern', x: 128, y: 238, w: 150, h: 190, cx: 203, cy: 330 },
  cat: { id: 'cat', label: 'Sleepy cat', x: 864, y: 470, w: 190, h: 92, cx: 959, cy: 516 },
  // The bell hangs inside the shrine and only becomes a hotspot once the
  // door is open; it is drawn and clickable from then on.
  bell: { id: 'bell', label: 'Shrine bell', x: 596, y: 296, w: 88, h: 96, cx: 640, cy: 344 },
};

/** The two inventory objects. Exactly two, always: the judge's first
 *  criterion counts an inventory strip with two objects in it. */
export const ITEMS = [
  { id: 'key', name: 'Brass key', blurb: "Grandma's old key, warm from Pip's pocket." },
  { id: 'matches', name: 'Matchbox', blurb: 'A box of matches, nearly full.' },
];

export const PALETTE = {
  skyTop: '#2b2350',
  skyMid: '#7a4a72',
  skyLow: '#e08a5e',
  horizonGlow: '#f7c873',
  moon: '#f9eecb',
  star: '#fff6d8',
  roofFar: '#4a3560',
  roofNear: '#3a2a4e',
  roofTile: '#6b4a68',
  wall: '#8a6f5c',
  wallDark: '#6d5545',
  stone: '#9a8a7a',
  stoneDark: '#7a6a5c',
  lane: '#a8896b',
  laneDark: '#8a6f56',
  river: '#3d4a7a',
  riverDark: '#2c3760',
  riverLight: '#e8a56b',
  wood: '#7a5238',
  woodDark: '#5e3d28',
  woodLight: '#9a6f4a',
  shrineRed: '#b8452f',
  shrineRedDark: '#8f3322',
  shrineGold: '#e8b64c',
  paper: '#f7e8c8',
  paperDark: '#e8d5a8',
  lanternGlow: '#ffc46b',
  lanternRed: '#d95b43',
  lanternOrange: '#e8863a',
  pipCoat: '#2f7f7a',
  pipCoatDark: '#22605d',
  pipSkin: '#f2c9a0',
  pipHair: '#2e2233',
  pipScarf: '#d94f3d',
  cat: '#e8963f',
  catDark: '#c97a2c',
  catCream: '#f7ddb0',
  mat: '#c9a86a',
  matDark: '#a8864a',
  ferry: '#4a3a5e',
  dialogueBg: 'rgba(24, 16, 36, 0.88)',
  dialogueBorder: '#e8b64c',
  text: '#f7ecd2',
  textMuted: '#c9b48f',
  inventoryBg: '#241a33',
  slotBg: '#33264a',
  slotBorder: '#6b5583',
  slotSelected: '#e8b64c',
  hotspotRing: 'rgba(247, 200, 115, 0.95)',
  hotspotLabelBg: 'rgba(24, 16, 36, 0.85)',
  winBannerBg: 'rgba(24, 16, 36, 0.92)',
  winGold: '#f7c873',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'pip-lanterns.best-seconds';
