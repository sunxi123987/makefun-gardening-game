// Sunpatch Garden: every tuning number, crop, season and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** A season lasts this many days; a year is the four seasons in order. */
export const DAYS_PER_SEASON = 10;

export const SEASONS = [
  { key: 'spring', name: 'Spring', icon: '🌱', sky: '#bfe8c9', bonus: 'lettuce' },
  { key: 'summer', name: 'Summer', icon: '☀️', sky: '#ffe9a8', bonus: 'sunbean' },
  { key: 'autumn', name: 'Autumn', icon: '🍂', sky: '#ffd9a0', bonus: 'carrot' },
  { key: 'winter', name: 'Winter', icon: '❄️', sky: '#cfe4f5', bonus: 'cloudberry' },
];

/**
 * Six original crops. growDays is the number of watered days to ripen;
 * a dry day only gives half growth. price is the coins one harvest pays,
 * doubled when the crop is the current season's bonus crop.
 */
export const CROPS = [
  { key: 'lettuce',    name: 'Dew Lettuce',  short: 'Lettuce',  growDays: 2, seedCost: 2, price: 4,  leaf: '#5fbf4d', fruit: '#a8e063', bonusSeason: 'spring' },
  { key: 'sunbean',    name: 'Sunbean',      short: 'Sunbean',  growDays: 3, seedCost: 3, price: 7,  leaf: '#3f9e4d', fruit: '#ffd23f', bonusSeason: 'summer' },
  { key: 'carrot',     name: 'Starcarrot',   short: 'Carrot',   growDays: 4, seedCost: 4, price: 10, leaf: '#2f8f3a', fruit: '#ff8c42', bonusSeason: 'autumn' },
  { key: 'pepper',     name: 'Ember Pepper', short: 'Pepper',   growDays: 5, seedCost: 6, price: 14, leaf: '#2e7d32', fruit: '#e53935', bonusSeason: 'autumn' },
  { key: 'melon',      name: 'Moonmelon',    short: 'Melon',    growDays: 6, seedCost: 7, price: 18, leaf: '#4c9a4c', fruit: '#d8f3a5', bonusSeason: 'summer' },
  { key: 'cloudberry', name: 'Cloudberry',   short: 'Cloudberry', growDays: 7, seedCost: 9, price: 24, leaf: '#5b7fa6', fruit: '#7fb3e8', bonusSeason: 'winter' },
];

export const CROP_BY_KEY = Object.fromEntries(CROPS.map((c) => [c.key, c]));

/** Beds: 3 rows x 6 plots. */
export const BEDS = { rows: 3, cols: 6 };

/** Moisture levels a plot can hold; watering adds one, a day dries one. */
export const MOISTURE = { dry: 0, moist: 1, soaked: 2 };

/** Growth points a watered day adds, and a dry day adds. */
export const GROWTH = { watered: 2, dry: 1 };

/** Dry days in a row before a crop wilts (watering revives it). */
export const WILT_AFTER_DRY_DAYS = 2;

export const START = { coins: 40, day: 1, seasonIndex: 0 };

export const START_SEEDS = { lettuce: 4, sunbean: 3, carrot: 2, pepper: 1, melon: 1, cloudberry: 0 };

export const PALETTE = {
  sky: '#a8d8a8',
  grass: '#7cbf6a',
  grassDark: '#68ad57',
  soil: '#6b4a2f',
  soilLight: '#7d5a38',
  soilDark: '#54371f',
  bedWood: '#8a5a33',
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  text: '#2e3d24',
  muted: '#6b7a5e',
  coin: '#f2b705',
  water: '#3fa7d6',
  button: '#4caf50',
  buttonEdge: '#2e7d32',
  toast: '#2e3d24',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
