// The garden itself: plots, seeds, harvests, coins, days and seasons.
// Pure rules, no drawing and no input: render.js draws this state and
// input.js calls these functions.

import { BEDS, CROPS, CROP_BY_KEY, DAYS_PER_SEASON, GROWTH, MOISTURE, SEASONS, START, START_SEEDS, WILT_AFTER_DRY_DAYS } from './config.js';

export const TOOL_CAN = 'can';
export const TOOL_BASKET = 'basket';

/** A plot is empty, or holds one crop with growth points and moisture. */
export function emptyPlot() {
  return { crop: null, growth: 0, moisture: MOISTURE.dry, dryDays: 0, wilted: false, justPlanted: 0 };
}

export function createWorld(seed = 1) {
  const plots = [];
  for (let i = 0; i < BEDS.rows * BEDS.cols; i += 1) plots.push(emptyPlot());
  return {
    seed,
    coins: START.coins,
    day: START.day,
    seasonIndex: START.seasonIndex,
    year: 1,
    seeds: { ...START_SEEDS },
    harvested: Object.fromEntries(CROPS.map((c) => [c.key, 0])),
    earned: 0,
    spent: 0,
    plots,
    tool: TOOL_CAN,
    selectedSeed: 'lettuce',
    toasts: [],
    floats: [],
    daySummary: null,
    seasonBanner: null,
    gameOver: false,
    plantedCount: 0,
    wateredCount: 0,
    harvestedCount: 0,
  };
}

export function seasonOf(world) {
  return SEASONS[world.seasonIndex];
}

export function seasonDay(world) {
  return ((world.day - 1) % DAYS_PER_SEASON) + 1;
}

export function growthNeeded(crop) {
  return crop.growDays * GROWTH.watered;
}

export function plotStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROP_BY_KEY[plot.crop];
  const ratio = plot.growth / growthNeeded(crop);
  if (ratio >= 1) return 4;
  if (ratio >= 0.75) return 3;
  if (ratio >= 0.45) return 2;
  if (ratio > 0) return 1;
  return 0;
}

export function isRipe(plot) {
  return plot.crop !== null && plotStage(plot) === 4;
}

/** Coins one harvest pays right now (season bonus doubles it). */
export function harvestPrice(world, cropKey) {
  const crop = CROP_BY_KEY[cropKey];
  return crop.price * (seasonOf(world).bonus === cropKey ? 2 : 1);
}

export function toast(world, text) {
  world.toasts.push({ text, age: 0 });
  if (world.toasts.length > 3) world.toasts.shift();
}

export function floatText(world, x, y, text, color) {
  world.floats.push({ x, y, text, color, age: 0 });
}

/** Plant the selected seed on an empty plot. Returns true when it worked. */
export function plantPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || plot.crop) return false;
  const crop = CROP_BY_KEY[world.selectedSeed];
  if (world.seeds[crop.key] <= 0) {
    toast(world, `No ${crop.name} seeds left — buy more first`);
    return false;
  }
  world.seeds[crop.key] -= 1;
  plot.crop = crop.key;
  plot.growth = 0;
  plot.moisture = MOISTURE.moist;
  plot.dryDays = 0;
  plot.wilted = false;
  plot.justPlanted = 1;
  world.plantedCount += 1;
  toast(world, `Planted ${crop.name}`);
  return true;
}

/** Water a plot: moisture up one step, a wilted crop revives. */
export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot) return false;
  if (plot.moisture >= MOISTURE.soaked) {
    toast(world, 'Already soaked — no more water needed');
    return false;
  }
  plot.moisture += 1;
  plot.dryDays = 0;
  if (plot.wilted) {
    plot.wilted = false;
    toast(world, 'Revived a wilted crop!');
  }
  world.wateredCount += 1;
  return true;
}

/** Harvest a ripe plot for coins. Returns the coins earned, or 0. */
export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot || !isRipe(plot)) return 0;
  const price = harvestPrice(world, plot.crop);
  const crop = CROP_BY_KEY[plot.crop];
  world.coins += price;
  world.earned += price;
  world.harvested[plot.crop] += 1;
  world.harvestedCount += 1;
  world.plots[index] = emptyPlot();
  toast(world, `Harvested ${crop.name} for ${price} coins${price > crop.price ? ' (season bonus ×2!)' : ''}`);
  return price;
}

/** Buy one seed of a crop, when the player can afford it. */
export function buySeed(world, cropKey) {
  const crop = CROP_BY_KEY[cropKey];
  if (!crop || world.coins < crop.seedCost) {
    toast(world, `Not enough coins for ${crop ? crop.name : 'that'} seeds`);
    return false;
  }
  world.coins -= crop.seedCost;
  world.spent += crop.seedCost;
  world.seeds[cropKey] += 1;
  world.selectedSeed = cropKey;
  return true;
}

/**
 * End the day: crops grow (faster when watered), soil dries one step,
 * dry crops edge toward wilting, then the calendar moves on. Winter's
 * last day ends the year with a summary instead of another day.
 */
export function endDay(world) {
  if (world.gameOver) return;
  let grew = 0;
  let wilted = 0;
  let ripened = 0;
  for (const plot of world.plots) {
    plot.justPlanted = 0;
    if (!plot.crop) {
      plot.moisture = Math.max(MOISTURE.dry, plot.moisture - 1);
      continue;
    }
    const wasRipe = isRipe(plot);
    if (plot.wilted) {
      plot.moisture = Math.max(MOISTURE.dry, plot.moisture - 1);
      continue;
    }
    if (plot.moisture > MOISTURE.dry) {
      plot.growth += GROWTH.watered;
      plot.dryDays = 0;
      grew += 1;
    } else {
      plot.growth += GROWTH.dry;
      plot.dryDays += 1;
      if (plot.dryDays >= WILT_AFTER_DRY_DAYS) {
        plot.wilted = true;
        wilted += 1;
      }
    }
    plot.moisture = Math.max(MOISTURE.dry, plot.moisture - 1);
    if (!wasRipe && isRipe(plot)) ripened += 1;
  }
  const lastDayOfYear = world.seasonIndex === SEASONS.length - 1 && seasonDay(world) === DAYS_PER_SEASON;
  world.day += 1;
  if (seasonDay(world) === 1 && world.day > 1) {
    world.seasonIndex = (world.seasonIndex + 1) % SEASONS.length;
    if (world.seasonIndex === 0) world.year += 1;
    const next = seasonOf(world);
    world.seasonBanner = { text: `${next.icon} ${next.name} has arrived — ${CROP_BY_KEY[next.bonus].name} pays double!`, age: 0 };
  }
  const parts = [];
  if (grew > 0) parts.push(`${grew} crop${grew > 1 ? 's' : ''} grew`);
  if (ripened > 0) parts.push(`${ripened} ripened`);
  if (wilted > 0) parts.push(`${wilted} wilted (water them!)`);
  world.daySummary = {
    day: world.day - 1,
    text: parts.length > 0 ? parts.join(' · ') : 'A quiet day in the garden.',
    age: 0,
  };
  if (lastDayOfYear) {
    world.gameOver = true;
    world.daySummary = { day: world.day - 1, text: 'The year is over — what a harvest!', age: 0 };
  }
}

export function restartWorld(world) {
  const fresh = createWorld(world.seed);
  Object.keys(fresh).forEach((key) => { world[key] = fresh[key]; });
}
