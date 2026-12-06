// The inventory strip: what Raka carries, in order, and which item is selected.
// Items are plain records; this module also paints each item's little icon, so the
// strip always shows exactly what the model holds.
import { PALETTE, SLOT } from './config.js';

export const ITEM_LETTER = 'letter';
export const ITEM_COIN = 'coin';
export const ITEM_KEY = 'key';
export const ITEM_RECIPE = 'recipe';
export const ITEM_COFFEE = 'coffee';

const NAMES = {
  [ITEM_LETTER]: 'Surat Terlipat',
  [ITEM_COIN]: 'Koin Tembaga',
  [ITEM_KEY]: 'Kunci Kuningan',
  [ITEM_RECIPE]: 'Halaman Resep',
  [ITEM_COFFEE]: 'Kopi Senja',
};

export function createInventory() {
  const items = [ITEM_LETTER, ITEM_COIN];
  let selected = null;

  return {
    get items() {
      return items;
    },
    get selected() {
      return selected;
    },
    has(id) {
      return items.includes(id);
    },
    add(id) {
      if (!items.includes(id)) items.push(id);
    },
    remove(id) {
      const at = items.indexOf(id);
      if (at !== -1) items.splice(at, 1);
      if (selected === id) selected = null;
    },
    /** Tap an item to pick it up for use, tap it again to put it back. */
    toggleSelect(id) {
      selected = selected === id ? null : id;
    },
    clearSelection() {
      selected = null;
    },
    nameOf(id) {
      return NAMES[id] ?? id;
    },
  };
}

/** The slot rectangles for the items currently held, left to right in the strip. */
export function slotRects(bar, count) {
  const rects = [];
  for (let index = 0; index < count; index += 1) {
    rects.push({
      x: bar.x + 64 + index * (SLOT.size + SLOT.gap),
      y: bar.y + 8,
      w: SLOT.size,
      h: SLOT.size,
    });
  }
  return rects;
}

/** Paint one item's icon inside its slot, centred on (cx, cy). */
export function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === ITEM_LETTER) {
    ctx.fillStyle = '#f5ead6';
    ctx.fillRect(-16, -11, 32, 22);
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -11);
    ctx.lineTo(0, 2);
    ctx.lineTo(16, -11);
    ctx.moveTo(-16, 11);
    ctx.lineTo(0, -2);
    ctx.lineTo(16, 11);
    ctx.stroke();
    ctx.fillStyle = '#a33';
    ctx.beginPath();
    ctx.arc(0, 2, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === ITEM_COIN) {
    ctx.fillStyle = '#c97428';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a33';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Rp', 0, 1);
  } else if (id === ITEM_KEY) {
    ctx.strokeStyle = '#f2c94c';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(-8, -6, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-1, 0);
    ctx.lineTo(14, 12);
    ctx.moveTo(8, 7);
    ctx.lineTo(12, 3);
    ctx.moveTo(12, 11);
    ctx.lineTo(16, 7);
    ctx.stroke();
  } else if (id === ITEM_RECIPE) {
    ctx.fillStyle = '#f5ead6';
    ctx.fillRect(-13, -16, 26, 32);
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-13, -16, 26, 32);
    ctx.strokeStyle = '#5d3a20';
    ctx.beginPath();
    for (let row = 0; row < 4; row += 1) {
      ctx.moveTo(-8, -9 + row * 7);
      ctx.lineTo(8, -9 + row * 7);
    }
    ctx.stroke();
    ctx.fillStyle = '#7a2e4d';
    ctx.beginPath();
    ctx.arc(0, -11, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === ITEM_COFFEE) {
    ctx.fillStyle = '#f5ead6';
    ctx.fillRect(-11, -12, 22, 22);
    ctx.fillStyle = '#5d3a20';
    ctx.fillRect(-11, -12, 22, 5);
    ctx.strokeStyle = '#f5ead6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(13, -1, 6, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.muted;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -18);
    ctx.quadraticCurveTo(-7, -22, -4, -26);
    ctx.moveTo(4, -18);
    ctx.quadraticCurveTo(7, -22, 4, -26);
    ctx.stroke();
  }
  ctx.restore();
}
