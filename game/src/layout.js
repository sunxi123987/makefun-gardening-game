// Where everything sits on the 1280x720 field, in one place so input.js
// (hit-testing) and render.js (drawing) always agree.

import { BEDS, FIELD } from './config.js';

export const TOP_BAR = { x: 0, y: 0, w: FIELD.width, h: 58 };
export const BEDS_AREA = { x: 16, y: 70, w: 920, h: 560 };
export const SIDEBAR = { x: 952, y: 70, w: 312, h: 560 };
export const HINT_BAR = { x: 16, y: 642, w: 1248, h: 62 };

const PLOT_W = 140;
const PLOT_H = 160;
const GAP_X = 12;
const GAP_Y = 12;

/** Pixel rectangle of one plot, by bed row and column. */
export function plotRect(row, col) {
  return {
    x: BEDS_AREA.x + 8 + col * (PLOT_W + GAP_X),
    y: BEDS_AREA.y + 8 + row * (PLOT_H + GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

/** Plot index under a field point, or -1. */
export function plotAt(x, y) {
  for (let row = 0; row < BEDS.rows; row += 1) {
    for (let col = 0; col < BEDS.cols; col += 1) {
      const r = plotRect(row, col);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return row * BEDS.cols + col;
    }
  }
  return -1;
}

/** The End Day button, bottom of the sidebar. */
export const END_DAY_BUTTON = { x: SIDEBAR.x + 12, y: SIDEBAR.y + SIDEBAR.h - 58, w: SIDEBAR.w - 24, h: 46 };

/** Tool buttons in the sidebar: the watering can and the harvest basket. */
export const TOOL_BUTTONS = [
  { tool: 'can', x: SIDEBAR.x + 12, y: SIDEBAR.y + 12, w: 140, h: 64 },
  { tool: 'basket', x: SIDEBAR.x + 164, y: SIDEBAR.y + 12, w: 136, h: 64 },
];

/** One row per crop in the seed shop, inside the sidebar. */
export function seedRowRect(i) {
  return { x: SIDEBAR.x + 12, y: SIDEBAR.y + 96 + i * 46, w: SIDEBAR.w - 24, h: 42 };
}

export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
