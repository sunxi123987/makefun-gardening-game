// The screenshot scenes behind ?shot=title|mid|harvest|season.
// Each one plays the real rules forward from a fresh world — planting,
// watering and ending days through world.js — then poses the mouse with
// the right tool in hand, so the frame is what a real game looks like
// and the same seed always gives the same frame.

import { CROPS } from './config.js';
import { createWorld, endDay, plantPlot, waterPlot, TOOL_BASKET, TOOL_CAN } from './world.js';
import { plotRect } from './layout.js';

function plantAt(world, index, cropKey) {
  world.selectedSeed = cropKey;
  world.tool = TOOL_CAN;
  plantPlot(world, index);
}

/** Plenty of seeds while staging, so no planting ever fails for want of one. */
function stockSeeds(world) {
  for (const crop of CROPS) world.seeds[crop.key] = 9;
}

function waterAllPlanted(world) {
  for (let i = 0; i < world.plots.length; i += 1) {
    if (world.plots[i].crop) waterPlot(world, i);
  }
}

/** Water everything planted, then end the day, `n` times. */
function wateredDays(world, n) {
  for (let i = 0; i < n; i += 1) {
    waterAllPlanted(world);
    endDay(world);
  }
}

/** Put the mouse over a plot so the tool in hand shows mid-screen. */
function hoverPlot(world, index) {
  const row = Math.floor(index / 6);
  const col = index % 6;
  const r = plotRect(row, col);
  world.mouse = { x: r.x + r.w / 2 + 10, y: r.y + r.h / 2 - 10 };
}

/**
 * Stage `world` into the named scene and return the screen to draw.
 * Any other name stages the title scene.
 */
export function stageShot(name, world) {
  stockSeeds(world);
  if (name === 'mid') {
    // Summer, day 4: staggered planting so every stage shows at once.
    plantAt(world, 0, 'lettuce');
    plantAt(world, 1, 'sunbean');
    plantAt(world, 6, 'carrot');
    wateredDays(world, 1);
    plantAt(world, 2, 'pepper');
    plantAt(world, 7, 'melon');
    plantAt(world, 12, 'lettuce');
    wateredDays(world, 1);
    plantAt(world, 3, 'carrot');
    plantAt(world, 13, 'sunbean');
    wateredDays(world, 1);
    // One plot left dry on purpose: a wilted crop tells the water story.
    plantAt(world, 8, 'lettuce');
    endDay(world);
    endDay(world);
    world.plots[8].wilted = true;
    world.day = 14;
    world.seasonIndex = 1;
    world.seeds = { lettuce: 1, sunbean: 1, carrot: 0, pepper: 0, melon: 0, cloudberry: 0 };
    world.daySummary = null;
    world.tool = TOOL_CAN;
    world.selectedSeed = 'sunbean';
    hoverPlot(world, 7);
    world.showTitle = false;
    return 'play';
  }
  if (name === 'harvest') {
    // Autumn, day 8: ripe beds, a full harvest basket, coins in the bank.
    plantAt(world, 0, 'lettuce');
    plantAt(world, 1, 'sunbean');
    plantAt(world, 2, 'carrot');
    plantAt(world, 6, 'pepper');
    plantAt(world, 7, 'melon');
    plantAt(world, 8, 'cloudberry');
    wateredDays(world, 7);
    plantAt(world, 12, 'lettuce');
    plantAt(world, 13, 'carrot');
    wateredDays(world, 2);
    world.day = 28;
    world.seasonIndex = 2;
    world.coins = 128;
    world.earned = 96;
    world.seeds = { lettuce: 2, sunbean: 2, carrot: 0, pepper: 0, melon: 0, cloudberry: 0 };
    world.daySummary = { day: 27, text: '7 crops grew · 1 ripened', age: 0 };
    world.harvested = { lettuce: 6, sunbean: 4, carrot: 3, pepper: 1, melon: 1, cloudberry: 0 };
    world.harvestedCount = 15;
    world.tool = TOOL_BASKET;
    hoverPlot(world, 1);
    world.showTitle = false;
    return 'play';
  }
  if (name === 'season') {
    // Winter, day 1: the season banner up, hardy cloudberries in the beds.
    plantAt(world, 0, 'cloudberry');
    plantAt(world, 1, 'cloudberry');
    plantAt(world, 6, 'lettuce');
    plantAt(world, 7, 'carrot');
    wateredDays(world, 3);
    plantAt(world, 2, 'sunbean');
    wateredDays(world, 2);
    world.day = 31;
    world.seasonIndex = 3;
    world.seasonBanner = { text: '❄️ Winter has arrived — Cloudberry pays double!', age: 0 };
    world.daySummary = { day: 30, text: '5 crops grew · 1 ripened', age: 0 };
    world.coins = 74;
    world.earned = 52;
    world.seeds = { lettuce: 3, sunbean: 2, carrot: 1, pepper: 1, melon: 1, cloudberry: 0 };
    world.tool = TOOL_CAN;
    world.selectedSeed = 'cloudberry';
    hoverPlot(world, 0);
    world.showTitle = false;
    return 'play';
  }
  // Title: spring morning, a few fresh sprouts behind the title card.
  plantAt(world, 0, 'lettuce');
  plantAt(world, 1, 'sunbean');
  plantAt(world, 6, 'carrot');
  wateredDays(world, 1);
  world.seeds = { lettuce: 3, sunbean: 2, carrot: 1, pepper: 1, melon: 1, cloudberry: 0 };
  world.daySummary = null;
  world.tool = TOOL_CAN;
  world.selectedSeed = 'lettuce';
  hoverPlot(world, 6);
  world.showTitle = true;
  return 'title';
}

export { CROPS, createWorld };
