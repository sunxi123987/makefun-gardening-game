// Everything the player sees: the beds, the plants at every stage, the
// watering can in hand, the seed and harvest inventory, the season calendar,
// and the day's banners. One canvas, drawn from the world, nothing else.

import { BEDS, CROPS, CROP_BY_KEY, DAYS_PER_SEASON, FIELD, FONT, MOISTURE, PALETTE } from './config.js';
import { mulberry32 } from './random.js';
import { harvestPrice, isRipe, plotStage, seasonDay, seasonOf } from './world.js';
import { BEDS_AREA, END_DAY_BUTTON, HINT_BAR, SIDEBAR, TOOL_BUTTONS, TOP_BAR, plotRect, seedRowRect } from './layout.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

/** Flower and pebble spots, fixed by the world's seed. */
function decorations(seed) {
  const rand = mulberry32(seed * 7919 + 13);
  const spots = [];
  for (let i = 0; i < 26; i += 1) {
    spots.push({ x: rand() * FIELD.width, y: 648 + rand() * 60, r: 2 + rand() * 3, flower: rand() > 0.6 });
  }
  return spots;
}

let decoCache = { seed: -1, spots: [] };
function getDecorations(seed) {
  if (decoCache.seed !== seed) decoCache = { seed, spots: decorations(seed) };
  return decoCache.spots;
}

function roundRect(ctx, x, y, w, h, r) {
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
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The watering can, drawn at (x, y) — its handle at the top right. */
export function drawWateringCan(ctx, x, y, scale, tilt, waterLevel) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3fa7d6';
  ctx.strokeStyle = '#1d6f96';
  ctx.lineWidth = 3;
  // Body.
  ctx.beginPath();
  ctx.moveTo(-34, -18);
  ctx.lineTo(26, -18);
  ctx.lineTo(34, 22);
  ctx.lineTo(-26, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Water inside, when there is any.
  if (waterLevel > 0) {
    ctx.fillStyle = '#7cc9ea';
    ctx.fillRect(-28, -18 + 34 * (1 - waterLevel), 48, 34 * waterLevel);
  }
  // Spout.
  ctx.beginPath();
  ctx.moveTo(26, -10);
  ctx.lineTo(52, -26);
  ctx.lineTo(56, -18);
  ctx.lineTo(30, 2);
  ctx.closePath();
  ctx.fillStyle = '#3fa7d6';
  ctx.fill();
  ctx.stroke();
  // Rose head.
  ctx.fillStyle = '#2b8ab5';
  ellipse(ctx, 56, -24, 7, 6);
  // Handle.
  ctx.beginPath();
  ctx.arc(-6, -18, 20, Math.PI, 0);
  ctx.strokeStyle = '#1d6f96';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
}

function drawBasket(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b07a3f';
  ctx.beginPath();
  ctx.moveTo(-30, -6);
  ctx.lineTo(30, -6);
  ctx.lineTo(22, 20);
  ctx.lineTo(-22, 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a4f22';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -6, 22, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#ff8c42';
  ellipse(ctx, -12, -8, 8, 7);
  ellipse(ctx, 8, -10, 8, 7);
  ellipse(ctx, 0, -4, 8, 7);
  ctx.restore();
}

/** One crop, at one growth stage, rooted at (x, y) — the soil line. */
function drawPlant(ctx, crop, stage, x, y, wilted) {
  const leafColor = wilted ? '#8a9a6a' : crop.leaf;
  const fruitColor = wilted ? '#9a8a6a' : crop.fruit;
  const s = stage;
  ctx.save();
  ctx.translate(x, y);
  if (s === 0) {
    // Seeds: three dots in the soil.
    ctx.fillStyle = '#e8dcc0';
    ellipse(ctx, -10, -4, 3, 2.5);
    ellipse(ctx, 0, -6, 3, 2.5);
    ellipse(ctx, 10, -4, 3, 2.5);
    ctx.restore();
    return;
  }
  if (s === 1) {
    // Sprout: two small leaves.
    ctx.strokeStyle = leafColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -12);
    ctx.stroke();
    leaf(ctx, 0, -12, 12, -0.7, leafColor);
    leaf(ctx, 0, -12, 12, 0.7, leafColor);
    ctx.restore();
    return;
  }
  // Stems for stages 2-4.
  const height = s === 2 ? 30 : s === 3 ? 46 : 52;
  ctx.strokeStyle = leafColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -height);
  ctx.stroke();
  leaf(ctx, 0, -height * 0.45, 22, -0.8, leafColor);
  leaf(ctx, 0, -height * 0.65, 22, 0.8, leafColor);
  if (s === 2) {
    leaf(ctx, 0, -height, 20, -0.4, leafColor);
    leaf(ctx, 0, -height, 20, 0.4, leafColor);
  }
  if (crop.key === 'lettuce') {
    // A ball of leaves.
    ctx.fillStyle = leafColor;
    ellipse(ctx, -12, -height - 6, 14, 11);
    ellipse(ctx, 12, -height - 6, 14, 11);
    ellipse(ctx, 0, -height - 14, 16, 13);
    ctx.fillStyle = fruitColor;
    ellipse(ctx, 0, -height - 18, 9, 7);
  } else if (crop.key === 'sunbean') {
    if (s === 3) {
      ctx.fillStyle = fruitColor;
      ellipse(ctx, -12, -height - 4, 7, 7);
      ellipse(ctx, 12, -height - 4, 7, 7);
      ellipse(ctx, 0, -height - 12, 7, 7);
    } else if (s === 4) {
      ctx.fillStyle = '#ffd23f';
      ellipse(ctx, -12, -height - 2, 8, 8);
      ellipse(ctx, 12, -height - 2, 8, 8);
      ctx.fillStyle = '#e8b93c';
      ellipse(ctx, -14, -height + 10, 5, 10);
      ellipse(ctx, 14, -height + 10, 5, 10);
    }
  } else if (crop.key === 'carrot') {
    leaf(ctx, 0, -height, 26, -0.5, leafColor);
    leaf(ctx, 0, -height, 26, 0.5, leafColor);
    leaf(ctx, 0, -height, 24, 0, leafColor);
    if (s === 4) {
      ctx.fillStyle = fruitColor;
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(8, -4);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
    }
  } else if (crop.key === 'pepper') {
    ctx.fillStyle = leafColor;
    ellipse(ctx, -14, -height - 4, 15, 12);
    ellipse(ctx, 14, -height - 4, 15, 12);
    ellipse(ctx, 0, -height - 12, 16, 13);
    if (s === 4) {
      ctx.fillStyle = fruitColor;
      ellipse(ctx, -12, -height + 2, 7, 10);
      ellipse(ctx, 12, -height + 2, 7, 10);
      ellipse(ctx, 0, -height - 6, 7, 10);
    }
  } else if (crop.key === 'melon') {
    ctx.fillStyle = leafColor;
    ellipse(ctx, -18, -height + 6, 16, 10);
    ellipse(ctx, 18, -height + 6, 16, 10);
    ellipse(ctx, 0, -height - 8, 15, 11);
    if (s === 4) {
      ctx.fillStyle = fruitColor;
      ctx.strokeStyle = '#a8c686';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -6, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (crop.key === 'cloudberry') {
    ctx.fillStyle = leafColor;
    ellipse(ctx, -14, -height - 2, 15, 12);
    ellipse(ctx, 14, -height - 2, 15, 12);
    ellipse(ctx, 0, -height - 12, 16, 12);
    if (s === 4) {
      ctx.fillStyle = fruitColor;
      ellipse(ctx, -12, -height - 2, 6, 6);
      ellipse(ctx, 12, -height - 2, 6, 6);
      ellipse(ctx, 0, -height - 12, 6, 6);
      ellipse(ctx, 6, -height + 6, 6, 6);
    }
  }
  if (s === 3 && crop.key !== 'sunbean') {
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, -8, -height - 8, 4, 4);
    ellipse(ctx, 8, -height - 8, 4, 4);
  }
  ctx.restore();
}

function soilColor(moisture) {
  if (moisture === MOISTURE.soaked) return '#4a3220';
  if (moisture === MOISTURE.moist) return '#6b4a2f';
  return '#8a6a44';
}

function drawPlot(ctx, world, index) {
  const row = Math.floor(index / BEDS.cols);
  const col = index % BEDS.cols;
  const r = plotRect(row, col);
  const plot = world.plots[index];
  // Soil mound.
  ctx.fillStyle = soilColor(plot.moisture);
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Moisture shine on soaked soil.
  if (plot.moisture === MOISTURE.soaked) {
    ctx.fillStyle = 'rgba(127,201,234,0.35)';
    roundRect(ctx, r.x + 6, r.y + 6, r.w - 12, 10, 5);
    ctx.fill();
  }
  const cx = r.x + r.w / 2;
  const groundY = r.y + r.h - 26;
  if (plot.crop) {
    const crop = CROP_BY_KEY[plot.crop];
    const stage = plotStage(plot);
    drawPlant(ctx, crop, stage, cx, groundY, plot.wilted);
    if (isRipe(plot)) {
      // Ripe glow + sparkle so ripe plots read at a glance.
      ctx.strokeStyle = '#ffd23f';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 12);
      ctx.stroke();
      ctx.fillStyle = '#ffd23f';
      ctx.font = `bold 22px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('★', r.x + r.w - 20, r.y + 28);
    }
    if (plot.wilted) {
      ctx.fillStyle = '#5a4a2a';
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('💧 wilted', cx, r.y + 24);
    }
  } else {
    // Empty plot: faint furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 16, r.y + 40 + i * 34);
      ctx.lineTo(r.x + r.w - 16, r.y + 40 + i * 34);
      ctx.stroke();
    }
  }
  // Crop name + growth bar at the plot's foot.
  ctx.textAlign = 'center';
  if (plot.crop) {
    const crop = CROP_BY_KEY[plot.crop];
    ctx.fillStyle = '#fff8e7';
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(crop.short, cx, r.y + r.h - 8);
    const ratio = Math.min(1, plot.growth / (crop.growDays * 2));
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    roundRect(ctx, r.x + 18, r.y + r.h - 34, r.w - 36, 7, 3);
    ctx.fill();
    ctx.fillStyle = isRipe(plot) ? '#ffd23f' : '#8ee06a';
    roundRect(ctx, r.x + 18, r.y + r.h - 34, (r.w - 36) * ratio, 7, 3);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(255,248,231,0.75)';
    ctx.font = `13px ${FONT}`;
    ctx.fillText('empty', cx, r.y + r.h - 8);
  }
}

function drawTopBar(ctx, world) {
  const season = seasonOf(world);
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, TOP_BAR.h - 3, TOP_BAR.w, 3);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 26px ${FONT}`;
  ctx.fillText('☀️ Sunpatch Garden', 16, 38);
  // Coins.
  ctx.fillStyle = '#7a5c00';
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText(`🪙 ${world.coins} coins`, 430, 38);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `16px ${FONT}`;
  ctx.fillText(`earned ${world.earned}`, 600, 37);
  // Season calendar, top right: season + day on line one, the bonus
  // crop beside it, and the ten day dots on line two.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 20px ${FONT}`;
  const bonus = CROP_BY_KEY[season.bonus];
  ctx.fillText(`${season.icon} ${season.name} · Day ${seasonDay(world)}/${DAYS_PER_SEASON}  ★ ${bonus.short} ×2`, 1264, 28);
  ctx.fillStyle = '#b3541e';
  ctx.font = `15px ${FONT}`;
  ctx.fillText('season bonus pays double', 1264, 50);
  // Day dots, left of the note on line two.
  const day = seasonDay(world);
  for (let i = 0; i < DAYS_PER_SEASON; i += 1) {
    const x = 860 + i * 22;
    ctx.beginPath();
    ctx.arc(x, 46, i + 1 === day ? 8 : 6, 0, Math.PI * 2);
    ctx.fillStyle = i + 1 < day ? '#4caf50' : i + 1 === day ? '#ffd23f' : '#d9c49a';
    ctx.fill();
    ctx.strokeStyle = '#8a6a44';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawSidebar(ctx, world) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, SIDEBAR.x, SIDEBAR.y, SIDEBAR.w, SIDEBAR.h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Tools.
  for (const button of TOOL_BUTTONS) {
    const active = world.tool === button.tool;
    ctx.fillStyle = active ? '#cfe8c9' : '#f3ead2';
    roundRect(ctx, button.x, button.y, button.w, button.h, 10);
    ctx.fill();
    ctx.strokeStyle = active ? '#2e7d32' : PALETTE.panelEdge;
    ctx.lineWidth = active ? 3 : 2;
    ctx.stroke();
    if (button.tool === 'can') drawWateringCan(ctx, button.x + 42, button.y + 26, 0.5, -0.12, 0.8);
    else drawBasket(ctx, button.x + button.w / 2, button.y + 28, 0.68);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(button.tool === 'can' ? 'Watering Can' : 'Harvest Basket', button.x + button.w / 2, button.y + 58);
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(world.tool === 'can' ? 'In hand: watering can — click a plot' : 'In hand: basket — click a ripe crop', SIDEBAR.x + 14, SIDEBAR.y + 90);
  // Seed inventory.
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillText('🌱 Seeds — click to pick, B to buy', SIDEBAR.x + 12, SIDEBAR.y + 112);
  CROPS.forEach((crop, i) => {
    const r = seedRowRect(i);
    const selected = world.selectedSeed === crop.key;
    ctx.fillStyle = selected ? '#dcefd8' : '#fbf3dd';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#2e7d32' : '#e5d6ae';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ellipse(ctx, r.x + 20, r.y + 21, 9, 9);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 14px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}. ${crop.name}`, r.x + 36, r.y + 19);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `12px ${FONT}`;
    ctx.fillText(`${crop.growDays}d · $${crop.seedCost} · sells $${crop.price}${seasonOf(world).bonus === crop.key ? ' ×2★' : ''}`, r.x + 36, r.y + 35);
    ctx.textAlign = 'right';
    ctx.fillStyle = world.seeds[crop.key] > 0 ? PALETTE.text : '#c0392b';
    ctx.font = `bold 18px ${FONT}`;
    ctx.fillText(`×${world.seeds[crop.key]}`, r.x + r.w - 10, r.y + 26);
  });
  // Harvest inventory.
  const hy = SIDEBAR.y + 96 + CROPS.length * 46 + 12;
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 17px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('🧺 Harvest', SIDEBAR.x + 12, hy);
  let chip = 0;
  CROPS.forEach((crop) => {
    const n = world.harvested[crop.key];
    if (n === 0) return;
    const cx = SIDEBAR.x + 12 + (chip % 3) * 98;
    const cy = hy + 8 + Math.floor(chip / 3) * 26;
    ctx.fillStyle = '#f3ead2';
    roundRect(ctx, cx, cy, 92, 22, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `13px ${FONT}`;
    ctx.fillText(`${crop.short} ×${n}`, cx + 6, cy + 16);
    chip += 1;
  });
  // End Day button.
  ctx.fillStyle = PALETTE.button;
  roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.buttonEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `bold 19px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End Day  (Space)', END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2, END_DAY_BUTTON.y + 29);
}

function drawHintBar(ctx, world) {
  ctx.fillStyle = 'rgba(46,61,36,0.85)';
  roundRect(ctx, HINT_BAR.x, HINT_BAR.y, HINT_BAR.w, HINT_BAR.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = `15px ${FONT}`;
  ctx.textAlign = 'left';
  const tip = world.tool === 'can'
    ? 'Click a plot to plant the picked seed, or water a growing crop. Watered crops grow twice as fast — dry soil wilts them after 2 days.'
    : 'Click a glowing ripe crop to harvest it for coins. Ripe crops sparkle gold.';
  ctx.fillText(tip, HINT_BAR.x + 16, HINT_BAR.y + 25);
  ctx.fillStyle = '#cfe8c9';
  ctx.font = `13px ${FONT}`;
  ctx.fillText('Keys: 1–6 pick a seed · W can · H basket · B buy a seed · Space end the day · R restart', HINT_BAR.x + 16, HINT_BAR.y + 47);
}

function drawToasts(ctx, world) {
  ctx.textAlign = 'left';
  world.toasts.forEach((t, i) => {
    const alpha = Math.max(0, 1 - t.age / 3.5);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = PALETTE.toast;
    ctx.font = `bold 15px ${FONT}`;
    ctx.fillText(t.text, 24, 624 - i * 20);
    ctx.globalAlpha = 1;
  });
}

function drawFloats(ctx, world) {
  ctx.textAlign = 'center';
  for (const f of world.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.2);
    ctx.fillStyle = f.color;
    ctx.font = `bold 20px ${FONT}`;
    ctx.fillText(f.text, f.x, f.y - f.age * 30);
  }
  ctx.globalAlpha = 1;
}

function drawParticles(ctx, world) {
  for (const p of world.particles || []) {
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ellipse(ctx, p.x, p.y, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

function drawBanners(ctx, world, time) {
  if (world.seasonBanner && world.seasonBanner.age < 4) {
    ctx.globalAlpha = Math.min(1, 4 - world.seasonBanner.age);
    ctx.fillStyle = 'rgba(46,61,36,0.9)';
    const w = 640;
    roundRect(ctx, (FIELD.width - w) / 2, 66, w, 44, 10);
    ctx.fill();
    ctx.fillStyle = '#fff8e7';
    ctx.font = `bold 19px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(world.seasonBanner.text, FIELD.width / 2, 95);
    ctx.globalAlpha = 1;
  }
  if (world.daySummary && world.daySummary.age < 4 && !world.gameOver) {
    ctx.fillStyle = 'rgba(255,248,231,0.95)';
    const w = 520;
    roundRect(ctx, (FIELD.width - w) / 2 - 120, 596, w, 34, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 15px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(`Day ${world.daySummary.day} ended — ${world.daySummary.text}`, (FIELD.width - 240) / 2, 618);
  }
  void time;
}

function drawTitleCard(ctx, world) {
  ctx.fillStyle = 'rgba(20,32,16,0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 340, 150, 600, 400, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 52px ${FONT}`;
  ctx.fillText('☀️ Sunpatch Garden', 640, 235);
  ctx.font = `20px ${FONT}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('A pocket garden through four seasons', 640, 272);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `17px ${FONT}`;
  ctx.fillText('Plant seeds, keep the soil watered, harvest at the right', 640, 320);
  ctx.fillText('moment — and chase the season bonus crop for double coins.', 640, 346);
  drawWateringCan(ctx, 640, 410, 1.1, -0.15, 0.8);
  ctx.fillStyle = '#2e7d32';
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('Click anywhere to start digging', 640, 500);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `14px ${FONT}`;
  ctx.fillText('Mouse + keyboard · 1–6 seeds · W watering can · Space end day', 640, 528);
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(20,32,16,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 340, 130, 600, 440, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillText('🌻 The year is done!', 640, 200);
  ctx.font = `20px ${FONT}`;
  const totalHarvest = CROPS.reduce((n, c) => n + world.harvested[c.key], 0);
  ctx.fillText(`You harvested ${totalHarvest} crops and earned ${world.earned} coins`, 640, 250);
  ctx.fillText(`over ${world.day - 1} days in the garden.`, 640, 280);
  let y = 320;
  CROPS.forEach((crop) => {
    const n = world.harvested[crop.key];
    if (n === 0) return;
    ctx.fillStyle = crop.leaf;
    ellipse(ctx, 480, y - 6, 8, 8);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `17px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`${crop.name} × ${n}`, 500, y);
    y += 30;
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2e7d32';
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('Click anywhere to plant a new year', 640, 530);
}

/** Draw the whole game for this frame. `time` is seconds since boot. */
export function drawGame(ctx, world, time) {
  const season = seasonOf(world);
  // Sky + grass.
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, TOP_BAR.h, FIELD.width, FIELD.height - TOP_BAR.h);
  // Garden decorations along the bottom.
  for (const spot of getDecorations(world.seed)) {
    ctx.fillStyle = spot.flower ? '#ff8fb3' : '#9a7b4f';
    ellipse(ctx, spot.x, spot.y, spot.r, spot.r);
  }
  // Beds backdrop.
  ctx.fillStyle = '#a8d18d';
  roundRect(ctx, BEDS_AREA.x, BEDS_AREA.y, BEDS_AREA.w, BEDS_AREA.h, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.bedWood;
  for (let row = 0; row < BEDS.rows; row += 1) {
    const r = plotRect(row, 0);
    ctx.fillRect(BEDS_AREA.x + 4, r.y - 6, BEDS_AREA.w - 8, 6);
  }
  for (let i = 0; i < world.plots.length; i += 1) drawPlot(ctx, world, i);
  drawTopBar(ctx, world);
  drawSidebar(ctx, world);
  drawHintBar(ctx, world);
  drawParticles(ctx, world);
  drawFloats(ctx, world);
  drawBanners(ctx, world, time);
  drawToasts(ctx, world);
  // The tool in hand follows the mouse.
  if (world.mouse && !world.gameOver && !world.showTitle) {
    const m = world.mouse;
    if (world.tool === 'can') {
      drawWateringCan(ctx, m.x + 8, m.y - 6, 0.85, -0.25, 0.8);
      ctx.fillStyle = 'rgba(46,61,36,0.9)';
      ctx.font = `bold 13px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText('💧 watering can', m.x + 52, m.y + 26);
    } else {
      drawBasket(ctx, m.x + 10, m.y, 0.85);
      ctx.fillStyle = 'rgba(46,61,36,0.9)';
      ctx.font = `bold 13px ${FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText('🧺 basket', m.x + 46, m.y + 26);
    }
  }
  if (world.showTitle) drawTitleCard(ctx, world);
  if (world.gameOver) drawGameOver(ctx, world);
}
