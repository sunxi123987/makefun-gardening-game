// Mouse and keyboard: turn clicks and keys into moves on the world.
// The canvas is scaled to the window, so pointer positions are mapped back
// to the 1280x720 field before hit-testing.

import { CROPS } from './config.js';
import { buySeed, endDay, harvestPlot, isRipe, plantPlot, restartWorld, waterPlot, TOOL_BASKET, TOOL_CAN } from './world.js';
import { END_DAY_BUTTON, TOOL_BUTTONS, plotAt, pointInRect, seedRowRect } from './layout.js';

/**
 * Wire the canvas and keyboard to `world`. `hooks` carries the callbacks
 * the main loop owns: onAction (any move, for sound + particles) and
 * onWaterAt (a watering splash at field x/y).
 */
export function attachInput(canvas, world, hooks) {
  const toField = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  };

  function applyToolToPlot(index, pos) {
    const plot = world.plots[index];
    if (!plot) return;
    if (world.tool === TOOL_CAN) {
      if (plot.crop) {
        if (waterPlot(world, index)) hooks.onWaterAt(pos.x, pos.y);
      } else if (world.seeds[world.selectedSeed] > 0) {
        if (plantPlot(world, index)) hooks.onAction('plant', pos.x, pos.y);
      } else {
        hooks.onAction('denied', pos.x, pos.y);
      }
    } else if (isRipe(plot)) {
      const earned = harvestPlot(world, index);
      if (earned > 0) hooks.onAction('harvest', pos.x, pos.y, earned);
    } else if (plot.crop) {
      hooks.onAction('notripe', pos.x, pos.y);
    }
  }

  canvas.addEventListener('pointermove', (event) => {
    const pos = toField(event);
    world.mouse = pos;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pos = toField(event);
    world.mouse = pos;
    if (world.showTitle) {
      world.showTitle = false;
      hooks.onAction('tool', pos.x, pos.y);
      return;
    }
    if (world.gameOver) {
      restartWorld(world);
      hooks.onAction('restart', pos.x, pos.y);
      return;
    }
    if (pointInRect(pos.x, pos.y, END_DAY_BUTTON)) {
      endDay(world);
      hooks.onAction('endday', pos.x, pos.y);
      return;
    }
    for (const button of TOOL_BUTTONS) {
      if (pointInRect(pos.x, pos.y, button)) {
        world.tool = button.tool;
        hooks.onAction('tool', pos.x, pos.y);
        return;
      }
    }
    for (let i = 0; i < CROPS.length; i += 1) {
      if (pointInRect(pos.x, pos.y, seedRowRect(i))) {
        const crop = CROPS[i];
        if (world.selectedSeed === crop.key || world.seeds[crop.key] > 0) {
          world.selectedSeed = crop.key;
          world.tool = TOOL_CAN;
        } else {
          buySeed(world, crop.key);
        }
        hooks.onAction('seed', pos.x, pos.y);
        return;
      }
    }
    const index = plotAt(pos.x, pos.y);
    if (index >= 0) applyToolToPlot(index, pos);
  });

  window.addEventListener('keydown', (event) => {
    if (event.key >= '1' && event.key <= '6') {
      const crop = CROPS[Number(event.key) - 1];
      if (crop) {
        world.selectedSeed = crop.key;
        world.tool = TOOL_CAN;
      }
      return;
    }
    if (event.key === 'w' || event.key === 'W') world.tool = TOOL_CAN;
    if (event.key === 'h' || event.key === 'H') world.tool = TOOL_BASKET;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (world.showTitle) {
        world.showTitle = false;
        return;
      }
      if (world.gameOver) restartWorld(world);
      else endDay(world);
    }
    if (event.key === 'r' || event.key === 'R') restartWorld(world);
    if (event.key === 'b' || event.key === 'B') {
      buySeed(world, world.selectedSeed);
    }
  });
}
