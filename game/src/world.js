// The painted scene: dusk sky, the wooden warung, the counter with its radio and
// cat, Ibu Sari behind the counter, the locked chest, and Raka himself. Drawing
// only — every decision about what happens lives in state.js. Fireflies and dust
// come from the seeded random passed in, so a fixed seed paints a fixed sky.
import { FIELD, GROUND_Y, HOTSPOTS, PALETTE } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function createScene(random) {
  const fireflies = [];
  for (let index = 0; index < 26; index += 1) {
    fireflies.push({
      x: 60 + random() * 1160,
      y: 60 + random() * 380,
      phase: random() * Math.PI * 2,
      speed: 0.4 + random() * 0.8,
    });
  }
  const dust = [];
  for (let index = 0; index < 14; index += 1) {
    dust.push({
      x: 140 + random() * 1000,
      y: 460 + random() * 80,
      r: 1 + random() * 2,
      phase: random() * Math.PI * 2,
    });
  }

  function drawSky(ctx, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, 360);
    // Low sun, half-sunk into the dusk above the roofline.
    const glow = ctx.createRadialGradient(1120, 130, 8, 1120, 130, 95);
    glow.addColorStop(0, PALETTE.sunGlow);
    glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(1020, 30, 200, 200);
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1120, 130, 38, 0, Math.PI * 2);
    ctx.fill();
    // Two hill ridges.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 360);
    ctx.quadraticCurveTo(300, 290, 620, 350);
    ctx.quadraticCurveTo(900, 300, 1280, 355);
    ctx.lineTo(1280, 360);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, 360);
    ctx.quadraticCurveTo(420, 320, 820, 355);
    ctx.quadraticCurveTo(1080, 330, 1280, 358);
    ctx.lineTo(1280, 360);
    ctx.closePath();
    ctx.fill();
    // Fireflies drifting over the dusk.
    for (const fly of fireflies) {
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(time * fly.speed + fly.phase));
      ctx.fillStyle = `rgba(255, 210, 122, ${0.55 * glow})`;
      ctx.beginPath();
      ctx.arc(fly.x + Math.sin(time * 0.3 + fly.phase) * 12, fly.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawWarung(ctx) {
    // Back wall of planks.
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(80, 210, 1120, 330);
    ctx.fillStyle = PALETTE.wallDark;
    for (let x = 80; x < 1200; x += 80) ctx.fillRect(x, 210, 3, 330);
    // Roof: a wide tiled gable with a warm edge.
    ctx.fillStyle = PALETTE.roof;
    ctx.beginPath();
    ctx.moveTo(40, 215);
    ctx.lineTo(640, 138);
    ctx.lineTo(1240, 215);
    ctx.lineTo(1200, 215);
    ctx.lineTo(640, 168);
    ctx.lineTo(80, 215);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.roofEdge;
    ctx.fillRect(40, 210, 1200, 8);
    // Open doorway on the left, dusk light spilling in.
    ctx.fillStyle = PALETTE.doorGlow;
    ctx.fillRect(110, 300, 90, 240);
    ctx.fillStyle = 'rgba(43, 30, 74, 0.35)';
    ctx.fillRect(110, 300, 90, 240);
    ctx.strokeStyle = PALETTE.roofEdge;
    ctx.lineWidth = 6;
    ctx.strokeRect(110, 300, 90, 240);
    // Hanging lamp over the counter, warm pool of light (soft radial falloff).
    ctx.strokeStyle = '#2c1f16';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 168);
    ctx.lineTo(640, 218);
    ctx.stroke();
    const lampGlow = ctx.createRadialGradient(640, 240, 6, 640, 240, 95);
    lampGlow.addColorStop(0, PALETTE.lampGlow);
    lampGlow.addColorStop(1, 'rgba(255, 196, 90, 0)');
    ctx.fillStyle = lampGlow;
    ctx.beginPath();
    ctx.arc(640, 240, 95, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.lamp;
    ctx.beginPath();
    ctx.arc(640, 238, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1e';
    ctx.beginPath();
    ctx.moveTo(622, 238);
    ctx.lineTo(658, 238);
    ctx.lineTo(648, 214);
    ctx.lineTo(632, 214);
    ctx.closePath();
    ctx.fill();
    // String lights along the roof edge.
    for (let index = 0; index < 9; index += 1) {
      const x = 140 + index * 125;
      const y = 224 + Math.sin(index * 1.3) * 6;
      ctx.fillStyle = index % 2 === 0 ? '#ffd27a' : '#ff9d6e';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Floor boards.
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, 540, FIELD.width, 26);
    ctx.fillStyle = PALETTE.floorLine;
    for (let x = 0; x < FIELD.width; x += 90) ctx.fillRect(x, 540, 2, 26);
  }

  function drawRadio(ctx) {
    ctx.fillStyle = PALETTE.radio;
    roundRect(ctx, 212, 372, 118, 58, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.radioDial;
    ctx.beginPath();
    ctx.arc(246, 401, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c1f16';
    ctx.beginPath();
    ctx.arc(246, 401, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9c9a8';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row += 1) {
      ctx.beginPath();
      ctx.moveTo(272, 388 + row * 10);
      ctx.lineTo(318, 388 + row * 10);
      ctx.stroke();
    }
    // Antenna, leaning into the dusk.
    ctx.strokeStyle = '#c9b18a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(318, 376);
    ctx.lineTo(352, 336);
    ctx.stroke();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.arc(352, 336, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCat(ctx, game) {
    const bob = game.catFed ? Math.sin(game.elapsed * 2) * 2 : 0;
    ctx.save();
    ctx.translate(952, 430 + bob);
    // Sitting cat: body, head, ears, tail curled around the paws.
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.ellipse(0, -18, 30, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(4, -48, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, -62);
    ctx.lineTo(-14, -78);
    ctx.lineTo(0, -66);
    ctx.closePath();
    ctx.moveTo(14, -64);
    ctx.lineTo(22, -78);
    ctx.lineTo(26, -62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.catDark;
    ctx.beginPath();
    ctx.ellipse(34, -6, 22, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
    // Stripes and face.
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, -34);
    ctx.lineTo(6, -34);
    ctx.moveTo(-12, -26);
    ctx.lineTo(4, -26);
    ctx.stroke();
    ctx.fillStyle = '#2e1a12';
    ctx.beginPath();
    ctx.arc(-3, -50, 2.5, 0, Math.PI * 2);
    ctx.arc(11, -50, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSari(ctx) {
    // Ibu Sari behind the counter: hair bun, warm face, batik dress, arms on the counter.
    ctx.fillStyle = PALETTE.sariDress;
    ctx.beginPath();
    ctx.moveTo(600, 430);
    ctx.quadraticCurveTo(600, 350, 655, 348);
    ctx.quadraticCurveTo(710, 350, 710, 430);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath();
    ctx.moveTo(628, 380);
    ctx.lineTo(682, 380);
    ctx.lineTo(676, 392);
    ctx.lineTo(634, 392);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.sariSkin;
    ctx.beginPath();
    ctx.arc(655, 316, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sariHair;
    ctx.beginPath();
    ctx.arc(655, 306, 31, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(655, 278, 12, 0, Math.PI * 2);
    ctx.fill();
    // Smile and eyes.
    ctx.strokeStyle = '#2e1a12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(655, 322, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#2e1a12';
    ctx.beginPath();
    ctx.arc(644, 312, 2.5, 0, Math.PI * 2);
    ctx.arc(666, 312, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawChest(ctx, game) {
    const x = 1030;
    const y = 472;
    ctx.fillStyle = PALETTE.chest;
    roundRect(ctx, x, y, 116, 78, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.chestBand;
    ctx.fillRect(x + 8, y, 8, 78);
    ctx.fillRect(x + 100, y, 8, 78);
    ctx.fillRect(x, y + 34, 116, 6);
    // The lid: shut while locked, swung open once the recipe is out.
    ctx.fillStyle = game.chestOpen ? '#8a5a33' : PALETTE.chest;
    if (game.chestOpen) {
      ctx.save();
      ctx.translate(x + 10, y);
      ctx.rotate(-0.9);
      ctx.fillRect(0, -26, 116, 26);
      ctx.restore();
      ctx.fillStyle = '#2c1f16';
      ctx.fillRect(x + 8, y, 100, 10);
    } else {
      roundRect(ctx, x, y - 18, 116, 26, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.chestBand;
      ctx.fillRect(x + 52, y - 18, 12, 26);
      // Brass padlock.
      ctx.fillStyle = '#c9a227';
      ctx.fillRect(x + 48, y + 2, 20, 16);
      ctx.strokeStyle = '#c9a227';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + 58, y + 2, 8, Math.PI, 0);
      ctx.stroke();
    }
  }

  function drawCounter(ctx) {
    // Counter top and front, with a row of cups and a steaming pot.
    ctx.fillStyle = PALETTE.counterTop;
    ctx.fillRect(140, 428, 1000, 16);
    ctx.fillStyle = PALETTE.counterFront;
    ctx.fillRect(140, 444, 1000, 96);
    ctx.fillStyle = PALETTE.counterTrim;
    for (let x = 140; x < 1140; x += 125) ctx.fillRect(x, 444, 4, 96);
    ctx.fillRect(140, 444, 1000, 5);
    // Cups on the counter.
    for (const cupX of [420, 470, 780, 830]) {
      ctx.fillStyle = '#f5ead6';
      ctx.fillRect(cupX, 408, 22, 20);
      ctx.fillStyle = '#5d3a20';
      ctx.fillRect(cupX, 408, 22, 5);
    }
    // A copper pot, steaming.
    ctx.fillStyle = '#b5762e';
    ctx.beginPath();
    ctx.arc(560, 412, 16, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(544, 412, 32, 8);
    ctx.strokeStyle = 'rgba(245, 234, 214, 0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(556, 396);
    ctx.quadraticCurveTo(552, 386, 556, 378);
    ctx.moveTo(566, 396);
    ctx.quadraticCurveTo(570, 386, 566, 378);
    ctx.stroke();
    // Dust motes in the lamplight.
    for (const mote of dust) {
      ctx.fillStyle = `rgba(255, 210, 122, ${0.25 + 0.2 * Math.sin(mote.phase)})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawRaka(ctx, game) {
    const player = game.player;
    const legSwing = player.walking ? Math.sin(player.bob) * 7 : 0;
    const lift = player.walking ? Math.abs(Math.sin(player.bob)) * 3 : 0;
    const x = player.x;
    const feet = GROUND_Y - lift;
    ctx.save();
    ctx.translate(x, feet);
    if (player.facing === -1) ctx.scale(-1, 1);
    // Legs, walking.
    ctx.strokeStyle = PALETTE.rakaPants;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(0, -52);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
    // Body: teal shirt, satchel strap.
    ctx.fillStyle = PALETTE.rakaShirt;
    roundRect(ctx, -17, -96, 34, 48, 8);
    ctx.fill();
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, -94);
    ctx.lineTo(12, -52);
    ctx.stroke();
    // Satchel at his hip.
    ctx.fillStyle = '#8a5a33';
    ctx.fillRect(-26, -62, 16, 14);
    // Arms, swinging with the walk.
    ctx.strokeStyle = PALETTE.rakaShirt;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-12, -88);
    ctx.lineTo(-20, -58 - legSwing);
    ctx.moveTo(12, -88);
    ctx.lineTo(20, -58 + legSwing);
    ctx.stroke();
    // Head and straw hat.
    ctx.fillStyle = PALETTE.rakaSkin;
    ctx.beginPath();
    ctx.arc(0, -104, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.rakaHat;
    ctx.beginPath();
    ctx.ellipse(0, -112, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-9, -124, 18, 12);
    ctx.restore();
  }

  /** Paint the whole scene for this frame. */
  function draw(ctx, game, time) {
    drawSky(ctx, time);
    drawWarung(ctx);
    drawRadio(ctx);
    drawSari(ctx);
    drawCat(ctx, game);
    drawCounter(ctx);
    drawChest(ctx, game);
    drawRaka(ctx, game);
  }

  return { draw, fireflies, dust };
}

/** The hotspot rectangles, for hover and click tests. */
export function hotspotAt(x, y) {
  return HOTSPOTS.find(
    (spot) => x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h,
  ) ?? null;
}
