// Sunpatch Garden: boot, frame loop, sounds, particles and the ?shot=
// scenes. The world holds the rules (world.js); this file only runs them.

import { FIELD } from './config.js';
import { createWorld, floatText } from './world.js';
import { attachInput } from './input.js';
import { drawGame } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const world = createWorld(seed);
world.mouse = { x: 640, y: 300 };
world.particles = [];
world.showTitle = true;

/** Tiny synthesized blips — no audio files, no network. */
let audio = null;
function blip(freq, ms) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + ms / 1000);
  } catch {
    // Sound is garnish: a browser without audio still plays.
  }
}

function burst(x, y, color, n) {
  for (let i = 0; i < n; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 20 + Math.random() * 60;
    world.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      age: 0, life: 0.6 + Math.random() * 0.4,
      size: 2 + Math.random() * 3, color,
    });
  }
}

function splash(x, y) {
  for (let i = 0; i < 14; i += 1) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * 40, y,
      vx: (Math.random() - 0.5) * 20, vy: 40 + Math.random() * 60,
      age: 0, life: 0.5, size: 3, color: '#3fa7d6',
    });
  }
}

attachInput(canvas, world, {
  onAction(kind, x, y, earned) {
    if (kind === 'plant') { blip(520, 90); burst(x, y, '#8ee06a', 10); }
    if (kind === 'harvest') { blip(760, 120); burst(x, y, '#ffd23f', 14); floatText(world, x, y - 20, `+$${earned}`, '#b3541e'); }
    if (kind === 'endday') blip(330, 150);
    if (kind === 'seed') blip(440, 60);
    if (kind === 'tool') blip(600, 60);
    if (kind === 'denied' || kind === 'notripe') blip(180, 120);
  },
  onWaterAt(x, y) {
    blip(880, 80);
    splash(x, y);
  },
});

const shot = params.get('shot');
if (shot) {
  stageShot(shot, world);
  document.title = `Sunpatch Garden — shot ${shot}`;
}

// Self-test (?autotest=1): plays a full round through real clicks and
// reports into the page, so a headless run can read the verdict.
const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message)));
window.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)));

function clickAt(fieldX, fieldY) {
  const rect = canvas.getBoundingClientRect();
  const clientX = rect.left + (fieldX / FIELD.width) * rect.width;
  const clientY = rect.top + (fieldY / FIELD.height) * rect.height;
  canvas.dispatchEvent(new PointerEvent('pointerdown', { clientX, clientY, bubbles: true }));
}

async function autotest() {
  const log = [];
  try {
    world.showTitle = false;
    // Pick lettuce (seed row 0) and plant it on plot 0, then water it.
    clickAt(1100, 178);
    clickAt(100, 160);
    log.push(`planted=${world.plots[0].crop === 'lettuce'}`);
    clickAt(100, 160);
    log.push(`moisture=${world.plots[0].moisture}`);
    // End the day from the sidebar button, then check growth.
    const before = world.plots[0].growth;
    clickAt(1108, 606);
    log.push(`day=${world.day} growth ${before}->${world.plots[0].growth}`);
    // Grow it to ripe with watered days, then harvest with the basket.
    for (let i = 0; i < 3 && world.plots[0].crop; i += 1) {
      clickAt(100, 160);
      clickAt(1108, 606);
    }
    const ripe = world.plots[0].crop !== null;
    log.push(`ripe=${ripe}`);
    clickAt(1184, 114);
    clickAt(100, 160);
    log.push(`harvested=${world.harvested.lettuce} coins=${world.coins}`);
  } catch (err) {
    errors.push(String(err && err.message ? err.message : err));
  }
  const result = { ok: errors.length === 0, errors, log };
  document.title = `AUTOTEST ${JSON.stringify(result)}`;
  const pre = document.createElement('pre');
  pre.id = 'test-result';
  pre.textContent = JSON.stringify(result);
  document.body.appendChild(pre);
}

if (params.get('autotest') === '1') {
  setTimeout(autotest, 300);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  for (const t of world.toasts) t.age += dt;
  world.toasts = world.toasts.filter((t) => t.age < 3.5);
  for (const f of world.floats) f.age += dt;
  world.floats = world.floats.filter((f) => f.age < 1.2);
  for (const p of world.particles) {
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 120 * dt;
  }
  world.particles = world.particles.filter((p) => p.age < p.life);
  // A staged screenshot scene holds its banners still for the camera.
  if (!shot) {
    if (world.seasonBanner) world.seasonBanner.age += dt;
    if (world.daySummary) world.daySummary.age += dt;
  }
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawGame(ctx, world, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
