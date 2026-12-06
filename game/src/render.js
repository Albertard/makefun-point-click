// Drawing only, on top of the scene world.js paints: the playfield is scaled to fit
// the window and centred, then the HUD, the dialogue panel, the inventory strip,
// the hotspot highlights and labels, and the ending banner are painted over it.
import {
  DIALOGUE_BOX, FIELD, FONT, FONT_UI, INVENTORY_BAR, PALETTE,
} from './config.js';
import { drawItemIcon, slotRects } from './inventory.js';

export const SCREEN_PLAY = 'play';

export function createRenderer(canvas, scene) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  /** Window (CSS pixel) coordinates to logical playfield coordinates. */
  function toLogical(clientX, clientY) {
    const ratio = window.devicePixelRatio || 1;
    return {
      x: (clientX * ratio - view.x) / view.scale,
      y: (clientY * ratio - view.y) / view.scale,
    };
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}:${font}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font}`);
    ctx.font = fonts.get(key);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  /** Wrap a dialogue line to the panel's width, at most three lines. */
  function wrapLines(value, maxWidth, size) {
    ctx.font = `${size}px ${FONT}`;
    const words = value.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      const next = current === '' ? word : `${current} ${word}`;
      if (ctx.measureText(next).width <= maxWidth || current === '') current = next;
      else {
        lines.push(current);
        current = word;
      }
    }
    if (current !== '') lines.push(current);
    return lines.slice(0, 3);
  }

  function drawHud(game) {
    ctx.textBaseline = 'top';
    text('Warung Senja — Surat Terakhir', 28, 26, 26, PALETTE.text, 'left', FONT);
    const goal = game.stage === 4
      ? 'TAMAT — Kopi Senja terseduh'
      : game.stage === 0
        ? 'Tujuan: sapa Ibu Sari di balik konter'
        : game.stage === 1
          ? 'Tujuan: cari kunci di tempat musik beristirahat'
          : game.stage === 2
            ? 'Tujuan: buka peti kayu dengan kunci kuningan'
            : 'Tujuan: berikan Halaman Resep ke Ibu Sari';
    text(goal, FIELD.width - 28, 30, 19, PALETTE.accent, 'right', FONT_UI);
  }

  function drawHotspotMarks(game, hovered, focused) {
    for (const spot of game.hotspots) {
      const active = hovered === spot || focused === spot;
      ctx.save();
      ctx.strokeStyle = active ? PALETTE.focus : 'rgba(242, 201, 76, 0.45)';
      ctx.lineWidth = active ? 3 : 2;
      ctx.setLineDash(active ? [] : [6, 6]);
      ctx.beginPath();
      ctx.ellipse(
        spot.x + spot.w / 2, spot.y + spot.h / 2, spot.w / 2 + 6, spot.h / 2 + 6, 0, 0, Math.PI * 2,
      );
      ctx.stroke();
      ctx.restore();
      if (active) {
        const label = spot.label;
        ctx.font = `16px ${FONT_UI}`;
        const width = ctx.measureText(label).width + 20;
        const lx = Math.max(8, Math.min(FIELD.width - width - 8, spot.x + spot.w / 2 - width / 2));
        const ly = spot.y - 30;
        ctx.fillStyle = 'rgba(36, 26, 46, 0.92)';
        ctx.beginPath();
        ctx.roundRect(lx, ly, width, 24, 6);
        ctx.fill();
        text(label, lx + width / 2, ly + 17, 16, PALETTE.text, 'center', FONT_UI);
      }
    }
  }

  function drawDialogue(game) {
    const box = DIALOGUE_BOX;
    ctx.fillStyle = PALETTE.panel;
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    const dialogue = game.dialogue;
    text(dialogue.speaker, box.x + 20, box.y + 26, 19, PALETTE.accent, 'left', FONT_UI);
    const lines = wrapLines(dialogue.text, box.w - 190, 21);
    lines.forEach((line, index) => {
      text(line, box.x + 170, box.y + 27 + index * 24, 21, PALETTE.text, 'left', FONT);
    });
    text('Klik / Tab + Enter', box.x + box.w - 16, box.y + box.h - 12, 13, PALETTE.muted, 'right', FONT_UI);
  }

  function drawInventory(game) {
    const bar = INVENTORY_BAR;
    ctx.fillStyle = PALETTE.panel;
    ctx.beginPath();
    ctx.roundRect(bar.x, bar.y, bar.w, bar.h, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text('TAS', bar.x + 16, bar.y + 30, 15, PALETTE.muted, 'left', FONT_UI);
    const rects = slotRects(bar, game.inventory.items.length);
    game.inventory.items.forEach((item, index) => {
      const rect = rects[index];
      ctx.fillStyle = PALETTE.slot;
      ctx.beginPath();
      ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
      ctx.fill();
      ctx.strokeStyle = game.inventory.selected === item ? PALETTE.selected : PALETTE.slotEdge;
      ctx.lineWidth = game.inventory.selected === item ? 3 : 1.5;
      ctx.stroke();
      drawItemIcon(ctx, item, rect.x + rect.w / 2, rect.y + rect.h / 2);
      text(
        game.inventory.nameOf(item), rect.x + rect.w / 2, rect.y + rect.h + 11,
        11, PALETTE.muted, 'center', FONT_UI,
      );
    });
    if (game.inventory.selected !== null) {
      text(
        `${game.inventory.nameOf(game.inventory.selected)} dipilih — klik hotspot untuk memakai`,
        bar.x + bar.w - 16, bar.y + 30, 14, PALETTE.accent, 'right', FONT_UI,
      );
    }
  }

  function drawEnding(game) {
    if (!game.ended) return;
    ctx.fillStyle = 'rgba(26, 18, 38, 0.45)';
    ctx.fillRect(0, 0, FIELD.width, 566);
    ctx.fillStyle = PALETTE.panel;
    ctx.beginPath();
    ctx.roundRect(340, 180, 600, 190, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    text('TAMAT', 640, 250, 64, PALETTE.accent, 'center', FONT);
    text('Kopi Senja terseduh. Warung ini kembali bernyanyi.', 640, 300, 22, PALETTE.text, 'center', FONT);
    text('Terima kasih sudah bermain — Warung Senja', 640, 336, 17, PALETTE.muted, 'center', FONT_UI);
  }

  /** Paint one frame: the scene, then the HUD, dialogue, inventory and banner. */
  function draw(game, hovered, focused, time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    scene.draw(ctx, game, time);
    drawHotspotMarks(game, hovered, focused);
    drawHud(game);
    drawDialogue(game);
    drawInventory(game);
    drawEnding(game);
  }

  return { resize, draw, toLogical, view };
}
