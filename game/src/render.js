// The painted scene: one riverside lane at dusk, drawn entirely with canvas
// paths — sky, rooftops, shrine, lantern stall, cat, Pip and the ferry.
// Nothing is loaded from a file, so the game plays with no network request.

import { FIELD, LAYOUT, HOTSPOTS, ITEMS, PALETTE, FONT, UI_FONT } from './config.js';
import { sceneRandom } from './random.js';

const TAU = Math.PI * 2;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

export class Renderer {
  constructor(canvas, seed) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.seed = seed;
    const rnd = sceneRandom(seed, 1);
    this.stars = [];
    for (let i = 0; i < 90; i += 1) {
      this.stars.push({ x: rnd() * FIELD.width, y: rnd() * 210, r: 0.6 + rnd() * 1.4, tw: rnd() * TAU });
    }
    this.fireflies = [];
    for (let i = 0; i < 14; i += 1) {
      this.fireflies.push({ x: 60 + rnd() * 1160, y: 360 + rnd() * 180, ph: rnd() * TAU, sp: 0.4 + rnd() * 0.8 });
    }
    const grain = sceneRandom(seed, 2);
    this.grain = [];
    for (let i = 0; i < 420; i += 1) {
      this.grain.push({ x: grain() * FIELD.width, y: grain() * 640, a: 0.02 + grain() * 0.05 });
    }
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.dpr = dpr;
  }

  draw(world, ui) {
    const ctx = this.ctx;
    const dpr = this.dpr || 1;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const scale = Math.min(w / FIELD.width, h / FIELD.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#1a1426';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate((w - FIELD.width * scale) / 2, (h - FIELD.height * scale) / 2);
    ctx.scale(scale, scale);
    this.drawSky(ctx, world);
    this.drawRoofs(ctx);
    this.drawLane(ctx, world);
    this.drawRiver(ctx, world);
    this.drawStall(ctx, world);
    this.drawShrine(ctx, world);
    this.drawCat(ctx, world);
    this.drawPip(ctx, world);
    this.drawFerry(ctx, world);
    this.drawFireflies(ctx, world);
    this.drawHotspots(ctx, world, ui);
    this.drawDialogue(ctx, world);
    this.drawInventory(ctx, world, ui);
    if (world.won) this.drawWinBanner(ctx, world);
    this.drawGrain(ctx);
    ctx.restore();
  }

  // ---- sky, moon, stars -------------------------------------------------
  drawSky(ctx, world) {
    const g = ctx.createLinearGradient(0, 0, 0, LAYOUT.skyBottom);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, LAYOUT.skyBottom);
    // Moon with a soft halo.
    const halo = ctx.createRadialGradient(1052, 92, 8, 1052, 92, 90);
    halo.addColorStop(0, 'rgba(249, 238, 203, 0.55)');
    halo.addColorStop(1, 'rgba(249, 238, 203, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(950, 0, 210, 190);
    ctx.fillStyle = PALETTE.moon;
    ellipse(ctx, 1052, 92, 34, 34);
    ctx.fill();
    ctx.fillStyle = 'rgba(214, 196, 150, 0.7)';
    ellipse(ctx, 1040, 82, 7, 6); ctx.fill();
    ellipse(ctx, 1062, 102, 5, 4); ctx.fill();
    ellipse(ctx, 1058, 76, 3, 3); ctx.fill();
    // Stars, twinkling with the scene clock.
    for (const s of this.stars) {
      const a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(world.time * 1.4 + s.tw));
      ctx.fillStyle = `rgba(255, 246, 216, ${a.toFixed(3)})`;
      ellipse(ctx, s.x, s.y, s.r, s.r);
      ctx.fill();
    }
    // Two slow clouds, painted as soft overlapping discs.
    ctx.fillStyle = 'rgba(122, 74, 114, 0.5)';
    this.cloud(ctx, 300 + Math.sin(world.time * 0.05) * 12, 74, 1);
    ctx.fillStyle = 'rgba(224, 138, 94, 0.35)';
    this.cloud(ctx, 760 - Math.sin(world.time * 0.04) * 10, 130, 0.8);
  }

  cloud(ctx, x, y, s) {
    ellipse(ctx, x, y, 70 * s, 16 * s); ctx.fill();
    ellipse(ctx, x - 46 * s, y + 6 * s, 44 * s, 12 * s); ctx.fill();
    ellipse(ctx, x + 48 * s, y + 6 * s, 46 * s, 12 * s); ctx.fill();
    ellipse(ctx, x + 6 * s, y - 10 * s, 40 * s, 12 * s); ctx.fill();
  }

  // ---- rooftops ---------------------------------------------------------
  drawRoofs(ctx) {
    // Far row.
    ctx.fillStyle = PALETTE.roofFar;
    ctx.beginPath();
    ctx.moveTo(0, 330);
    ctx.lineTo(0, 268); ctx.lineTo(120, 268); ctx.lineTo(120, 250);
    ctx.lineTo(210, 250); ctx.lineTo(210, 272); ctx.lineTo(330, 272);
    ctx.lineTo(330, 256); ctx.lineTo(430, 256); ctx.lineTo(430, 276);
    ctx.lineTo(560, 276); ctx.lineTo(560, 258); ctx.lineTo(700, 258);
    ctx.lineTo(700, 274); ctx.lineTo(830, 274); ctx.lineTo(830, 252);
    ctx.lineTo(950, 252); ctx.lineTo(950, 270); ctx.lineTo(1080, 270);
    ctx.lineTo(1080, 256); ctx.lineTo(1180, 256); ctx.lineTo(1180, 276);
    ctx.lineTo(1280, 276); ctx.lineTo(1280, 330);
    ctx.closePath();
    ctx.fill();
    // Lit windows in the far row.
    ctx.fillStyle = 'rgba(247, 200, 115, 0.85)';
    const wins = [[60, 288], [180, 272], [380, 276], [620, 272], [890, 272], [1010, 288], [1130, 276]];
    for (const [x, y] of wins) ctx.fillRect(x, y, 12, 16);
    // Near row, with tiled gables.
    ctx.fillStyle = PALETTE.roofNear;
    ctx.beginPath();
    ctx.moveTo(0, 330);
    ctx.lineTo(0, 296); ctx.lineTo(90, 296); ctx.lineTo(150, 276);
    ctx.lineTo(210, 296); ctx.lineTo(330, 296); ctx.lineTo(400, 274);
    ctx.lineTo(470, 296); ctx.lineTo(1280, 296); ctx.lineTo(1280, 330);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.roofTile;
    for (let x = 8; x < 1280; x += 26) {
      ctx.fillRect(x, 296, 14, 5);
    }
    // A small pagoda roof peeking over the near row, far left.
    ctx.fillStyle = PALETTE.roofNear;
    ctx.beginPath();
    ctx.moveTo(60, 252); ctx.lineTo(150, 212); ctx.lineTo(240, 252);
    ctx.lineTo(228, 252); ctx.lineTo(150, 226); ctx.lineTo(72, 252);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.shrineGold;
    ctx.fillRect(146, 200, 8, 14);
    ellipse(ctx, 150, 198, 4, 4); ctx.fill();
  }

  // ---- lane -------------------------------------------------------------
  drawLane(ctx, world) {
    // Embankment wall.
    ctx.fillStyle = PALETTE.wall;
    ctx.fillRect(0, LAYOUT.laneTop, FIELD.width, 34);
    ctx.fillStyle = PALETTE.wallDark;
    for (let x = 0; x < FIELD.width; x += 64) ctx.fillRect(x, 348, 2, 16);
    ctx.fillRect(0, 362, FIELD.width, 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    ctx.fillRect(0, 330, FIELD.width, 4);
    // Lane floor with a warm wash and stone seams.
    const g = ctx.createLinearGradient(0, 364, 0, LAYOUT.laneBottom);
    g.addColorStop(0, PALETTE.lane);
    g.addColorStop(1, PALETTE.laneDark);
    ctx.fillStyle = g;
    ctx.fillRect(0, 364, FIELD.width, LAYOUT.laneBottom - 364);
    ctx.strokeStyle = 'rgba(90, 66, 48, 0.35)';
    ctx.lineWidth = 2;
    for (let y = 400; y < LAYOUT.laneBottom; y += 42) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(320, y + 6, 640, y - 6, 1280, y + 4);
      ctx.stroke();
    }
    for (let x = 40; x < 1280; x += 110) {
      ctx.beginPath();
      ctx.moveTo(x, 380 + (x % 220) * 0.05);
      ctx.lineTo(x + 18, LAYOUT.laneBottom);
      ctx.stroke();
    }
    // A puddle catching the lantern light.
    if (world.lanternLit) {
      const pg = ctx.createRadialGradient(210, 520, 4, 210, 520, 120);
      pg.addColorStop(0, 'rgba(255, 196, 107, 0.4)');
      pg.addColorStop(1, 'rgba(255, 196, 107, 0)');
      ctx.fillStyle = pg;
      ellipse(ctx, 210, 520, 120, 26);
      ctx.fill();
    }
  }

  // ---- river, dock, ferry ----------------------------------------------
  drawRiver(ctx, world) {
    const g = ctx.createLinearGradient(0, LAYOUT.riverTop, 0, LAYOUT.riverBottom);
    g.addColorStop(0, PALETTE.river);
    g.addColorStop(1, PALETTE.riverDark);
    ctx.fillStyle = g;
    ctx.fillRect(0, LAYOUT.riverTop, FIELD.width, LAYOUT.riverBottom - LAYOUT.riverTop);
    // Moonlight path and lantern reflections, rippling with the clock.
    ctx.strokeStyle = 'rgba(232, 165, 107, 0.5)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i += 1) {
      const y = 572 + i * 10;
      const wob = Math.sin(world.time * 0.9 + i * 1.7) * 14;
      ctx.beginPath();
      ctx.moveTo(1000 + wob, y);
      ctx.lineTo(1120 + wob, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255, 196, 107, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i += 1) {
      const y = 576 + i * 12;
      ctx.beginPath();
      ctx.moveTo(180 + Math.sin(world.time + i) * 8, y);
      ctx.lineTo(260 + Math.sin(world.time + i) * 8, y);
      ctx.stroke();
    }
    // Wooden dock planks on the right.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(880, 548, 220, 14);
    ctx.fillStyle = PALETTE.wood;
    for (let x = 884; x < 1096; x += 22) ctx.fillRect(x, 550, 18, 10);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(892, 562, 10, 22);
    ctx.fillRect(1078, 562, 10, 22);
  }

  drawFerry(ctx, world) {
    const x = world.ferryX;
    const y = 566;
    if (world.ferryTarget > 1000) return; // still out on the river, not summoned
    ctx.save();
    ctx.translate(x, y);
    // Wake.
    ctx.strokeStyle = 'rgba(247, 236, 210, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, 34); ctx.lineTo(10, 30); ctx.moveTo(-16, 42); ctx.lineTo(30, 38);
    ctx.stroke();
    // Hull.
    ctx.fillStyle = PALETTE.ferry;
    ctx.beginPath();
    ctx.moveTo(0, 18); ctx.lineTo(210, 18); ctx.lineTo(190, 44); ctx.lineTo(20, 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(0, 18, 210, 4);
    // Cabin with a glowing arched window.
    ctx.fillStyle = '#5e4468';
    rr(ctx, 70, -22, 76, 40, 8); ctx.fill();
    ctx.fillStyle = PALETTE.horizonGlow;
    ctx.beginPath();
    ctx.arc(108, -2, 11, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(97, -2, 22, 10);
    // Lantern on a pole at the bow.
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(188, 18); ctx.lineTo(188, -18); ctx.stroke();
    const glow = ctx.createRadialGradient(188, -8, 2, 188, -8, 26);
    glow.addColorStop(0, 'rgba(255, 196, 107, 0.9)');
    glow.addColorStop(1, 'rgba(255, 196, 107, 0)');
    ctx.fillStyle = glow;
    ellipse(ctx, 188, -8, 26, 26); ctx.fill();
    ctx.fillStyle = PALETTE.lanternRed;
    ellipse(ctx, 188, -8, 9, 12); ctx.fill();
    ctx.restore();
  }

  // ---- lantern stall ----------------------------------------------------
  drawStall(ctx, world) {
    // Bamboo pole and the string of little lanterns.
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(96, 500); ctx.lineTo(96, 220); ctx.stroke();
    ctx.strokeStyle = '#8a6f4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(96, 226);
    ctx.quadraticCurveTo(300, 268, 520, 240);
    ctx.stroke();
    const spots = [[150, 238], [230, 252], [315, 256], [400, 250], [480, 242]];
    for (const [x, y] of spots) this.smallLantern(ctx, x, y, world.lanternLit);
    // The big paper lantern, the hotspot.
    const cx = 203, cy = 330;
    if (world.lanternLit) {
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 150);
      glow.addColorStop(0, 'rgba(255, 196, 107, 0.55)');
      glow.addColorStop(1, 'rgba(255, 196, 107, 0)');
      ctx.fillStyle = glow;
      ellipse(ctx, cx, cy, 150, 150); ctx.fill();
    }
    ctx.strokeStyle = PALETTE.woodDark;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, 218); ctx.lineTo(cx, 258); ctx.stroke();
    ctx.fillStyle = world.lanternLit ? PALETTE.lanternRed : '#a85a4a';
    ellipse(ctx, cx, cy, 62, 72); ctx.fill();
    ctx.strokeStyle = world.lanternLit ? '#8f3322' : 'rgba(90, 50, 40, 0.6)';
    ctx.lineWidth = 2;
    for (const dx of [-38, -19, 0, 19, 38]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * 0.5, cy, 24 - Math.abs(dx) * 0.35, 70, 0, -Math.PI / 2.4, Math.PI / 2.4);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.shrineGold;
    ctx.fillRect(cx - 20, cy - 78, 40, 10);
    ctx.fillRect(cx - 20, cy + 68, 40, 10);
    // Tassel.
    ctx.strokeStyle = PALETTE.shrineGold;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy + 78); ctx.lineTo(cx, cy + 104); ctx.stroke();
    ctx.fillStyle = PALETTE.shrineGold;
    ellipse(ctx, cx, cy + 108, 6, 8); ctx.fill();
    // Painter's table: brushes and paint jars under the stall.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(96, 448, 190, 10);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(104, 458, 8, 42); ctx.fillRect(270, 458, 8, 42);
    const jars = ['#d94f3d', '#2f7f7a', '#e8b64c', '#7a4a72'];
    jars.forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(116 + i * 36, 428, 22, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(116 + i * 36, 428, 22, 5);
    });
    // A half-painted paper lantern drying on the table.
    ctx.fillStyle = PALETTE.paper;
    ellipse(ctx, 258, 434, 20, 16); ctx.fill();
    ctx.fillStyle = PALETTE.lanternRed;
    ctx.fillRect(244, 430, 10, 8);
  }

  smallLantern(ctx, x, y, lit) {
    if (lit) {
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 30);
      glow.addColorStop(0, 'rgba(255, 196, 107, 0.8)');
      glow.addColorStop(1, 'rgba(255, 196, 107, 0)');
      ctx.fillStyle = glow;
      ellipse(ctx, x, y, 30, 30); ctx.fill();
    }
    ctx.fillStyle = lit ? PALETTE.lanternOrange : '#9a5a48';
    ellipse(ctx, x, y, 12, 14); ctx.fill();
    ctx.fillStyle = PALETTE.shrineGold;
    ctx.fillRect(x - 5, y - 16, 10, 4);
  }

  // ---- shrine -----------------------------------------------------------
  drawShrine(ctx, world) {
    // Stone platform.
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(512, 496, 256, 14);
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(512, 506, 256, 4);
    // Back wall, visible when the door stands open.
    ctx.fillStyle = '#5e4034';
    ctx.fillRect(556, 268, 168, 232);
    // Bell inside, revealed by the open door.
    if (world.doorOpen) {
      const bell = HOTSPOTS.bell;
      ctx.strokeStyle = PALETTE.woodDark;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(bell.cx, 292); ctx.lineTo(bell.cx, 306); ctx.stroke();
      const sway = world.rings > 0 ? Math.sin(world.rings * 9) * 3 * (1 - world.rings / 2.4) : 0;
      ctx.save();
      ctx.translate(bell.cx + sway, 344);
      ctx.fillStyle = PALETTE.shrineGold;
      ctx.beginPath();
      ctx.moveTo(-30, 22); ctx.quadraticCurveTo(-34, -18, 0, -26);
      ctx.quadraticCurveTo(34, -18, 30, 22);
      ctx.quadraticCurveTo(0, 30, -30, 22);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath(); ctx.ellipse(-10, -8, 6, 12, -0.4, 0, TAU); ctx.fill();
      ctx.fillStyle = PALETTE.shrineRedDark;
      ellipse(ctx, 0, 30, 5, 5); ctx.fill();
      ctx.restore();
      // Bell ripples.
      if (world.rings > 0) {
        ctx.strokeStyle = `rgba(247, 200, 115, ${(1 - world.rings / 2.4).toFixed(3)})`;
        ctx.lineWidth = 3;
        ellipse(ctx, bell.cx, 344, 40 + world.rings * 90, 26 + world.rings * 50);
        ctx.stroke();
        ellipse(ctx, bell.cx, 344, 20 + world.rings * 60, 14 + world.rings * 34);
        ctx.stroke();
      }
    }
    // Door panels (closed) or the swung-open door.
    if (!world.doorOpen) {
      ctx.fillStyle = PALETTE.wood;
      ctx.fillRect(556, 268, 168, 232);
      ctx.fillStyle = PALETTE.woodDark;
      ctx.fillRect(636, 268, 8, 232);
      ctx.strokeStyle = 'rgba(60, 36, 20, 0.6)';
      ctx.lineWidth = 2;
      ctx.strokeRect(566, 282, 62, 96);
      ctx.strokeRect(652, 282, 62, 96);
      ctx.strokeRect(566, 392, 62, 92);
      ctx.strokeRect(652, 392, 62, 92);
      // Round brass knocker and a paper talisman.
      ctx.fillStyle = PALETTE.shrineGold;
      ellipse(ctx, 630, 392, 10, 10); ctx.fill();
      ellipse(ctx, 654, 392, 10, 10); ctx.fill();
      ctx.fillStyle = PALETTE.paper;
      ctx.save();
      ctx.translate(640, 300);
      ctx.rotate(-0.06);
      ctx.fillRect(-14, -22, 28, 44);
      ctx.fillStyle = PALETTE.shrineRed;
      ctx.fillRect(-2, -14, 4, 28);
      ctx.restore();
    } else {
      // Open door swung to the left, seen edge-on.
      ctx.fillStyle = PALETTE.woodDark;
      ctx.beginPath();
      ctx.moveTo(556, 268); ctx.lineTo(586, 282); ctx.lineTo(586, 486); ctx.lineTo(556, 500);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(247, 200, 115, 0.25)';
      ctx.fillRect(556, 268, 168, 232);
    }
    // Red pillars and the curved roof.
    ctx.fillStyle = PALETTE.shrineRed;
    ctx.fillRect(528, 296, 26, 204);
    ctx.fillRect(726, 296, 26, 204);
    ctx.fillStyle = PALETTE.shrineRedDark;
    ctx.fillRect(528, 296, 6, 204);
    ctx.fillRect(746, 296, 6, 204);
    ctx.fillStyle = PALETTE.shrineGold;
    ctx.fillRect(524, 288, 34, 10);
    ctx.fillRect(722, 288, 34, 10);
    // Curved tiled roof with upturned eaves.
    ctx.fillStyle = PALETTE.roofTile;
    ctx.beginPath();
    ctx.moveTo(500, 268);
    ctx.quadraticCurveTo(640, 196, 780, 268);
    ctx.lineTo(762, 278);
    ctx.quadraticCurveTo(640, 224, 518, 278);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.shrineRedDark;
    ctx.beginPath();
    ctx.moveTo(500, 268); ctx.quadraticCurveTo(640, 196, 780, 268);
    ctx.lineTo(780, 256); ctx.quadraticCurveTo(640, 186, 500, 256);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.shrineGold;
    ellipse(ctx, 640, 214, 8, 8); ctx.fill();
    // A stone lantern beside the shrine steps.
    ctx.fillStyle = PALETTE.stoneDark;
    ctx.fillRect(776, 452, 34, 48);
    ctx.fillStyle = PALETTE.stone;
    ctx.fillRect(770, 440, 46, 12);
    ctx.fillRect(772, 424, 42, 16);
    ctx.fillStyle = world.lanternLit ? PALETTE.horizonGlow : '#6d5545';
    ctx.fillRect(782, 428, 22, 8);
  }

  // ---- cat --------------------------------------------------------------
  drawCat(ctx, world) {
    // Woven mat.
    ctx.fillStyle = PALETTE.mat;
    ellipse(ctx, 959, 548, 104, 16); ctx.fill();
    ctx.strokeStyle = PALETTE.matDark;
    ctx.lineWidth = 2;
    ellipse(ctx, 959, 548, 88, 12); ctx.stroke();
    ellipse(ctx, 959, 548, 66, 8); ctx.stroke();
    const breathe = Math.sin(world.time * 1.2) * 1.5;
    const tailFlick = world.won ? Math.sin(world.time * 4) * 6 : Math.sin(world.time * 0.8) * 2;
    ctx.save();
    ctx.translate(959, 516);
    // Tail, curled around the loaf.
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-58, 22);
    ctx.quadraticCurveTo(-88, 26 + tailFlick, -78, 2);
    ctx.stroke();
    // Body: a loaf.
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.moveTo(-62, 26);
    ctx.quadraticCurveTo(-66, -18 + breathe, -20, -24 + breathe);
    ctx.quadraticCurveTo(34, -28 + breathe, 58, -2);
    ctx.quadraticCurveTo(66, 18, 52, 26);
    ctx.closePath();
    ctx.fill();
    // Stripes on the back.
    ctx.strokeStyle = PALETTE.catDark;
    ctx.lineWidth = 3;
    for (const x of [-34, -12, 10, 32]) {
      ctx.beginPath();
      ctx.moveTo(x, -22 + breathe);
      ctx.quadraticCurveTo(x + 4, -8 + breathe, x - 2, 2);
      ctx.stroke();
    }
    // Head with ears, tucked against the body.
    ctx.fillStyle = PALETTE.cat;
    ellipse(ctx, 46, -6 + breathe, 26, 22); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(28, -22 + breathe); ctx.lineTo(30, -38 + breathe); ctx.lineTo(42, -26 + breathe);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(52, -26 + breathe); ctx.lineTo(60, -40 + breathe); ctx.lineTo(64, -22 + breathe);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = PALETTE.catCream;
    ellipse(ctx, 52, 6 + breathe, 12, 8); ctx.fill();
    // Closed, content eyes and a tiny nose.
    ctx.strokeStyle = '#5e3d28';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(38, -8 + breathe, 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.beginPath(); ctx.arc(56, -8 + breathe, 5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.fillStyle = '#c96a5e';
    ellipse(ctx, 48, 0 + breathe, 3.5, 2.5); ctx.fill();
    ctx.restore();
  }

  // ---- Pip --------------------------------------------------------------
  drawPip(ctx, world) {
    const x = 436;
    const feetY = 556;
    const bob = Math.sin(world.time * 1.6) * 1.2;
    ctx.save();
    ctx.translate(x, feetY + bob * 0.3);
    // Soft shadow.
    ctx.fillStyle = 'rgba(30, 18, 30, 0.35)';
    ellipse(ctx, 0, 2, 34, 7); ctx.fill();
    // Legs and shoes.
    ctx.fillStyle = '#3a2a4e';
    ctx.fillRect(-12, -46, 10, 44);
    ctx.fillRect(4, -46, 10, 44);
    ctx.fillStyle = '#2e2233';
    ellipse(ctx, -8, 0, 10, 4); ctx.fill();
    ellipse(ctx, 10, 0, 10, 4); ctx.fill();
    // Coat, A-line, teal with a darker hem.
    ctx.fillStyle = PALETTE.pipCoat;
    ctx.beginPath();
    ctx.moveTo(-20, -128);
    ctx.quadraticCurveTo(0, -136, 20, -128);
    ctx.lineTo(28, -48);
    ctx.quadraticCurveTo(0, -40, -28, -48);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.pipCoatDark;
    ctx.fillRect(-28, -52, 56, 6);
    // Coat buttons.
    ctx.fillStyle = PALETTE.shrineGold;
    ellipse(ctx, 0, -112, 2.5, 2.5); ctx.fill();
    ellipse(ctx, 0, -96, 2.5, 2.5); ctx.fill();
    ellipse(ctx, 0, -80, 2.5, 2.5); ctx.fill();
    // Arm holding a paintbrush, reaching toward the stall.
    ctx.strokeStyle = PALETTE.pipCoatDark;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, -118); ctx.lineTo(-34, -92); ctx.stroke();
    ctx.strokeStyle = PALETTE.pipSkin;
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-34, -92); ctx.lineTo(-44, -80); ctx.stroke();
    ctx.strokeStyle = '#6d4423';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-44, -80); ctx.lineTo(-56, -66); ctx.stroke();
    ctx.fillStyle = PALETTE.lanternRed;
    ellipse(ctx, -57, -64, 4, 5); ctx.fill();
    // Head, hair bun, red scarf.
    ctx.fillStyle = PALETTE.pipSkin;
    ellipse(ctx, 0, -148, 19, 21); ctx.fill();
    ctx.fillStyle = PALETTE.pipHair;
    ctx.beginPath();
    ctx.arc(0, -152, 20, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(0, -168, 0, -152);
    ctx.fill();
    ellipse(ctx, -4, -172, 9, 8); ctx.fill();
    ctx.fillStyle = PALETTE.pipScarf;
    ctx.fillRect(-18, -132, 36, 9);
    ctx.beginPath();
    ctx.moveTo(10, -124); ctx.lineTo(26, -104 + Math.sin(world.time * 2) * 3); ctx.lineTo(18, -100);
    ctx.lineTo(6, -122);
    ctx.closePath(); ctx.fill();
    // Face: one visible eye, a blush, a small smile.
    ctx.fillStyle = '#2e2233';
    ellipse(ctx, 7, -150, 2, 3); ctx.fill();
    ctx.fillStyle = 'rgba(217, 79, 61, 0.5)';
    ellipse(ctx, 10, -142, 4, 2.5); ctx.fill();
    ctx.strokeStyle = '#8a4a3a';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(6, -140, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
  }

  // ---- fireflies, hotspots, dialogue, inventory, win --------------------
  drawFireflies(ctx, world) {
    for (const f of this.fireflies) {
      const x = f.x + Math.sin(world.time * f.sp + f.ph) * 18;
      const y = f.y + Math.cos(world.time * f.sp * 0.7 + f.ph) * 10;
      const a = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(world.time * 2 + f.ph * 3));
      ctx.fillStyle = `rgba(247, 220, 130, ${a.toFixed(3)})`;
      ellipse(ctx, x, y, 2.2, 2.2);
      ctx.fill();
    }
  }

  drawHotspots(ctx, world, ui) {
    for (const h of world.activeHotspots()) {
      const hovered = ui.hover && ui.hover.id === h.id;
      const pulse = 0.55 + 0.35 * Math.sin(world.time * 2.4);
      ctx.strokeStyle = hovered ? PALETTE.hotspotRing : `rgba(247, 200, 115, ${pulse.toFixed(3)})`;
      ctx.lineWidth = hovered ? 4 : 2.5;
      ctx.setLineDash([10, 7]);
      ctx.lineDashOffset = -world.time * 14;
      rr(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 14);
      ctx.stroke();
      ctx.setLineDash([]);
      if (ui.showLabels) {
        ctx.font = `600 13px ${UI_FONT}`;
        const tw = ctx.measureText(h.label).width;
        const lx = Math.max(8, Math.min(FIELD.width - tw - 28, h.cx - tw / 2 - 8));
        const ly = h.y + h.h + 10;
        ctx.fillStyle = PALETTE.hotspotLabelBg;
        rr(ctx, lx, ly, tw + 16, 22, 11); ctx.fill();
        ctx.fillStyle = PALETTE.text;
        ctx.fillText(h.label, lx + 8, ly + 15);
      }
      // A small sparkle at the hotspot's centre when it is the next thing
      // the story wants (the locked door first, then the bell).
      const next = (!world.doorOpen && h.id === 'door') || (world.doorOpen && !world.won && h.id === 'bell');
      if (next) {
        const s = 5 + 2 * Math.sin(world.time * 3);
        ctx.fillStyle = 'rgba(247, 200, 115, 0.95)';
        ctx.beginPath();
        ctx.moveTo(h.cx, h.y + 18 - s);
        ctx.lineTo(h.cx + 3, h.y + 18);
        ctx.lineTo(h.cx, h.y + 18 + s);
        ctx.lineTo(h.cx - 3, h.y + 18);
        ctx.closePath();
        ctx.fill();
      }
    }
    // Cursor hint: when an item is selected, say what it will be used on.
    if (world.selected && ui.hover) {
      const item = ITEMS.find((i) => i.id === world.selected);
      ctx.font = `600 13px ${UI_FONT}`;
      const label = `Use ${item.name} on ${ui.hover.label}`;
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(FIELD.width - tw - 28, ui.mouse.x - tw / 2));
      const ly = Math.max(8, ui.mouse.y - 34);
      ctx.fillStyle = PALETTE.hotspotLabelBg;
      rr(ctx, lx, ly, tw + 16, 22, 11); ctx.fill();
      ctx.fillStyle = PALETTE.winGold;
      ctx.fillText(label, lx + 8, ly + 15);
    }
  }

  drawDialogue(ctx, world) {
    ctx.fillStyle = PALETTE.dialogueBg;
    ctx.fillRect(0, LAYOUT.dialogueTop, FIELD.width, LAYOUT.inventoryTop - LAYOUT.dialogueTop);
    ctx.fillStyle = PALETTE.dialogueBorder;
    ctx.fillRect(0, LAYOUT.dialogueTop, FIELD.width, 2);
    const d = world.dialogue;
    ctx.font = `700 14px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.winGold;
    ctx.fillText(`${d.who}:`, 28, LAYOUT.dialogueTop + 19);
    ctx.font = `15px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    // Most lines fit on one row; a long line wraps to a second row drawn
    // smaller, so the bar (28px tall) never overflows.
    let lines = wrapText(ctx, d.text, FIELD.width - 140);
    if (lines.length > 1) {
      ctx.font = `13px ${FONT}`;
      lines = wrapText(ctx, d.text, FIELD.width - 140);
      ctx.fillText(lines[0], 92, LAYOUT.dialogueTop + 12);
      if (lines[1]) ctx.fillText(lines[1], 92, LAYOUT.dialogueTop + 25);
    } else {
      ctx.fillText(lines[0], 92, LAYOUT.dialogueTop + 19);
    }
  }

  drawInventory(ctx, world, ui) {
    ctx.fillStyle = PALETTE.inventoryBg;
    ctx.fillRect(0, LAYOUT.inventoryTop, FIELD.width, FIELD.height - LAYOUT.inventoryTop);
    ctx.fillStyle = PALETTE.dialogueBorder;
    ctx.fillRect(0, LAYOUT.inventoryTop, FIELD.width, 1);
    ctx.font = `700 12px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.textMuted;
    ctx.fillText('SATCHEL', 30, LAYOUT.inventoryTop + 32);
    // Two slots, exactly: the brass key and the matchbox.
    const slotY = 676;
    ITEMS.forEach((item, i) => {
      const x = 110 + i * 100;
      const selected = world.selected === item.id;
      const hovered = ui.hoverItem && ui.hoverItem.id === item.id;
      ctx.fillStyle = PALETTE.slotBg;
      rr(ctx, x, slotY, 92, 36, 8); ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.slotSelected : (hovered ? '#9a86b8' : PALETTE.slotBorder);
      ctx.lineWidth = selected ? 3 : 1.5;
      rr(ctx, x, slotY, 92, 36, 8); ctx.stroke();
      this.drawItemIcon(ctx, item.id, x + 20, slotY + 18);
      ctx.font = `600 12px ${UI_FONT}`;
      ctx.fillStyle = selected ? PALETTE.winGold : PALETTE.text;
      ctx.fillText(item.name, x + 40, slotY + 22);
    });
    // Hints on the right.
    ctx.font = `12px ${UI_FONT}`;
    ctx.fillStyle = PALETTE.textMuted;
    const hint = 'Click a hotspot · 1 / 2 select an item · H hints · R restart · M sound';
    const hw = ctx.measureText(hint).width;
    ctx.fillText(hint, FIELD.width - hw - 24, LAYOUT.inventoryTop + 32);
  }

  drawItemIcon(ctx, id, x, y) {
    if (id === 'key') {
      ctx.strokeStyle = PALETTE.shrineGold;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y - 4, 6, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + 2); ctx.lineTo(x, y + 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + 12); ctx.lineTo(x + 6, y + 12); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + 5, y + 8); ctx.stroke();
    } else {
      ctx.fillStyle = '#b8452f';
      rr(ctx, x - 9, y - 9, 18, 18, 3); ctx.fill();
      ctx.fillStyle = PALETTE.paper;
      ctx.fillRect(x - 9, y - 9, 18, 5);
      ctx.fillStyle = '#f7e8c8';
      ctx.beginPath(); ctx.moveTo(x - 5, y + 2); ctx.lineTo(x + 5, y + 2); ctx.stroke();
      ctx.strokeStyle = '#e8b64c';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x - 5, y + 2); ctx.lineTo(x + 5, y + 2); ctx.stroke();
    }
  }

  drawWinBanner(ctx, world) {
    const w = 560, h = 132;
    const x = (FIELD.width - w) / 2;
    const y = 150;
    ctx.fillStyle = PALETTE.winBannerBg;
    rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = PALETTE.winGold;
    ctx.lineWidth = 2;
    rr(ctx, x, y, w, h, 14); ctx.stroke();
    ctx.font = `700 30px ${FONT}`;
    ctx.fillStyle = PALETTE.winGold;
    ctx.textAlign = 'center';
    ctx.fillText('The night ferry is here!', FIELD.width / 2, y + 48);
    ctx.font = `16px ${FONT}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('Every lantern lit, the bell rung — Pip did it.', FIELD.width / 2, y + 82);
    if (world.winAt !== null) {
      ctx.font = `13px ${UI_FONT}`;
      ctx.fillStyle = PALETTE.textMuted;
      ctx.fillText(`Finished in ${Math.round(world.winAt)}s — press R to play again`, FIELD.width / 2, y + 108);
    }
    ctx.textAlign = 'left';
  }

  drawGrain(ctx) {
    ctx.fillStyle = '#000';
    for (const g of this.grain) {
      ctx.globalAlpha = g.a;
      ctx.fillRect(g.x, g.y, 1.4, 1.4);
    }
    ctx.globalAlpha = 1;
  }
}
