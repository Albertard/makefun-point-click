// Every tuning number, colour and piece of geometry for Warung Senja in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size. Layout, top to bottom:
//   scene 0..560 (sky, warung, counter, floor) — dialogue panel 566..636 — inventory 642..714.
export const FIELD = { width: 1280, height: 720 };

/** The line the player's feet stand on. */
export const GROUND_Y = 552;

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PLAYER = {
  height: 112,
  width: 44,
  speed: 250,
  startX: 150,
};

export const PALETTE = {
  backdrop: '#1a1226',
  skyTop: '#2b1e4a',
  skyMid: '#7a3b5e',
  skyLow: '#e8734a',
  sun: '#ffd27a',
  sunGlow: 'rgba(255, 210, 122, 0.25)',
  hillFar: '#4a2c50',
  hillNear: '#33203e',
  wall: '#6b4226',
  wallDark: '#54331d',
  plank: '#7d4f2d',
  roof: '#3a2a1e',
  roofEdge: '#2c1f16',
  counterTop: '#8a5a33',
  counterFront: '#5d3a20',
  counterTrim: '#a9743f',
  floor: '#4a2f1c',
  floorLine: '#3a2415',
  doorGlow: '#f7b95c',
  lampGlow: 'rgba(255, 196, 90, 0.28)',
  lamp: '#ffcf6e',
  radio: '#5b3a24',
  radioDial: '#f2c94c',
  chest: '#7a4a22',
  chestBand: '#c9a227',
  cat: '#e8913a',
  catDark: '#c97428',
  sariSkin: '#e8b98a',
  sariDress: '#7a2e4d',
  sariHair: '#2e1a12',
  rakaSkin: '#d9a06b',
  rakaShirt: '#2e7d6b',
  rakaPants: '#33415c',
  rakaHat: '#8a5a33',
  panel: '#241a2e',
  panelEdge: '#a9743f',
  text: '#f5ead6',
  muted: '#c9b18a',
  accent: '#f2c94c',
  focus: '#ffd27a',
  slot: '#31253d',
  slotEdge: '#6b5a7a',
  selected: '#f2c94c',
};

/** System fonts only: the game loads nothing over the network. */
export const FONT = 'Georgia, "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/**
 * The four hotspots. Each one names the rectangle the player clicks, the floor
 * position Raka walks to before acting, and the short label shown on hover.
 */
export const HOTSPOTS = [
  { id: 'radio', label: 'Radio Tua', x: 205, y: 340, w: 135, h: 95, walkX: 272 },
  { id: 'sari', label: 'Ibu Sari', x: 580, y: 285, w: 150, h: 155, walkX: 655 },
  { id: 'cat', label: 'Kucing Mochi', x: 890, y: 355, w: 125, h: 80, walkX: 952 },
  { id: 'chest', label: 'Peti Kayu Terkunci', x: 1020, y: 460, w: 135, h: 95, walkX: 1088 },
];

/** The dialogue panel and the inventory strip, in logical coordinates. */
export const DIALOGUE_BOX = { x: 24, y: 566, w: 1232, h: 64 };
export const INVENTORY_BAR = { x: 24, y: 636, w: 1232, h: 78 };
export const SLOT = { size: 56, gap: 54 };

/** Story stages: 0 not talked yet, 1 clue heard, 2 brass key found, 3 recipe found, 4 ending. */
export const STAGE = { NEW: 0, CLUE: 1, KEY: 2, RECIPE: 3, DONE: 4 };
