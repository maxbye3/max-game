import { drawTerrainMesh } from '../shared/terrain-mesh.js';
import { glassElapsed, glassSecondsLeft, glassStartedAt } from './glass-power.js';

const colors = ['#9ff4ff', '#ffd4f7', '#fff1aa', '#b6ffc9'] as const;
const rings = [34, 72, 128, 196, 275, 355];
const rods = rings.flatMap((radius, ring) => Array.from({ length: 7 + ring * 3 }, (_, index) => {
  const seed = ring * 23 + index;
  const angle = index * Math.PI * 2 / (7 + ring * 3) + ring * 0.41;
  const stagger = radius + Math.sin(seed * 4.7) * 17;
  return {
    x: Math.cos(angle) * stagger, y: Math.sin(angle) * stagger * 0.75,
    height: 23 + (seed * 37) % 87, width: 4 + seed % 9,
    lean: Math.sin(angle) * (8 + seed % 15), delay: ring * 155 + (seed * 47) % 180,
    color: colors[seed % colors.length]!,
  };
})).sort((first, second) => first.y - second.y);

let buffer: HTMLCanvasElement | undefined;
let positionedAt = -Infinity;
let origin = { x: 0, y: 0 };
let reducedMotion: MediaQueryList | undefined;

function motionReduced(): boolean {
  reducedMotion ??= window.matchMedia('(prefers-reduced-motion: reduce)');
  return reducedMotion.matches;
}

function fractureBackdrop(context: CanvasRenderingContext2D, elapsed: number, strength: number): void {
  if (motionReduced()) return;
  const { width, height } = context.canvas;
  buffer ??= document.createElement('canvas');
  if (buffer.width !== width || buffer.height !== height) {
    buffer.width = width;
    buffer.height = height;
  }
  const snapshot = buffer.getContext('2d');
  if (!snapshot) return;
  snapshot.clearRect(0, 0, width, height);
  snapshot.drawImage(context.canvas, 0, 0);
  const impulse = Math.max(0, 1 - elapsed / 1700);
  const range = (4 + impulse * 28) * strength;
  const step = Math.max(48, Math.ceil(Math.max(width, height) / 13));
  context.save();
  drawTerrainMesh(context, buffer, step, (x, y) => {
    const edge = Math.min(1, x / step, y / step, (width - x) / step, (height - y) / step);
    return {
      x: x + Math.sin(x / 31 + y / 19 + elapsed / 440) * range * edge,
      y: y + Math.sin(x / 23 - y / 35 - elapsed / 520) * range * edge,
    };
  });
  context.restore();
}

function drawGlassRod(context: CanvasRenderingContext2D, x: number, y: number, top: number, width: number, lean: number, color: string): void {
  const tip = x + lean;
  const tint = context.createLinearGradient(x - width, y, tip + width, top);
  tint.addColorStop(0, '#a3eaff13');
  tint.addColorStop(0.35, color + '63');
  tint.addColorStop(0.47, '#f3ffff19');
  tint.addColorStop(0.8, color + '52');
  tint.addColorStop(1, '#ffffffb0');
  context.fillStyle = tint;
  context.strokeStyle = color + 'a0';
  context.lineWidth = 0.9;
  context.beginPath();
  context.moveTo(x - width, y);
  context.lineTo(tip - width, top);
  context.lineTo(tip + width, top);
  context.lineTo(x + width, y);
  context.quadraticCurveTo(x, y + width * 0.65, x - width, y);
  context.closePath();
  context.fill();
  context.stroke();
  context.beginPath();
  context.ellipse(tip, top, width, width * 0.36, 0, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.strokeStyle = '#faffffac';
  context.beginPath();
  context.moveTo(tip - width * 0.55, top + 2);
  context.lineTo(x - width * 0.55, y - 2);
  context.stroke();
}

export function drawGlassGround(
  context: CanvasRenderingContext2D, player: { x: number; y: number },
  cameraX: number, cameraY: number, now: number, isBlocked: (x: number, y: number) => boolean,
  scaleX = 1, scaleY = 1,
): void {
  const remaining = glassSecondsLeft(now);
  if (remaining === 0) return;
  const elapsed = glassElapsed(now);
  if (positionedAt !== glassStartedAt()) {
    origin = { x: player.x, y: player.y };
    positionedAt = glassStartedAt();
  }
  const alpha = Math.min(1, remaining * 2);
  fractureBackdrop(context, elapsed, alpha * Math.min(1, elapsed / 150));
  const centerX = origin.x - cameraX;
  const centerY = origin.y - cameraY;
  context.save();
  context.scale(scaleX, scaleY);
  context.globalAlpha = alpha;
  const spread = Math.min(1, elapsed / 850);
  // A fan of fault lines remains etched into the ground between the rods.
  for (let branch = 0; branch < 14; branch++) {
    const angle = branch * Math.PI / 7;
    const length = spread * (130 + branch % 4 * 59);
    const dx = Math.cos(angle) * length;
    const dy = Math.sin(angle) * length * 0.72;
    const x = centerX + dx * 0.55;
    const y = centerY + dy * 0.55;
    const color = colors[branch % colors.length]!;
    context.fillStyle = color + '26';
    context.strokeStyle = color + 'aa';
    context.lineWidth = 1.15;
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.lineTo(x + dy * 0.12, y - dx * 0.12);
    context.lineTo(centerX + dx, centerY + dy);
    context.lineTo(x - dy * 0.06, y + dx * 0.06);
    context.closePath();
    context.fill();
    context.stroke();
  }
  const width = context.canvas.width / scaleX;
  const height = context.canvas.height / scaleY;
  for (const rod of rods) {
    const age = elapsed - rod.delay;
    if (age <= 0) continue;
    const x = centerX + rod.x;
    const y = centerY + rod.y;
    if (x < -40 || x > width + 40 || y < 0 || y - rod.height > height || isBlocked(origin.x + rod.x, origin.y + rod.y)) continue;
    const rise = 1 - (1 - Math.min(1, age / 360)) ** 3;
    const top = y - rod.height * rise;
    context.fillStyle = rod.color + '38';
    context.beginPath();
    context.ellipse(x, y, rod.width * 2.3, rod.width * 0.8, 0, 0, Math.PI * 2);
    context.fill();
    drawGlassRod(context, x, y, top, rod.width, rod.lean * rise, rod.color);

    const glint = Math.max(0, Math.sin(age / 270 + rod.height)) ** 9;
    context.fillStyle = '#ffffff';
    context.globalAlpha = alpha * glint * rise;
    const tip = x + rod.lean * rise;
    context.fillRect(tip - 4, top, 8, 1);
    context.fillRect(tip, top - 4, 1, 8);
    context.globalAlpha = alpha;
  }
  context.restore();
}

export function withGlassStatue(context: CanvasRenderingContext2D, x: number, y: number, height: number, id: string, draw: () => void, now: number): void {
  const strength = Math.min(1, glassElapsed(now) / 450, glassSecondsLeft(now) * 2);
  if (strength <= 0 || id === 'player' || x + height < 0 || x - height > context.canvas.width || y < 0 || y - height > context.canvas.height) {
    draw();
    return;
  }

  context.save();
  context.globalAlpha *= strength;
  context.fillStyle = '#85d4ed43';
  context.strokeStyle = '#e0fbffb0';
  context.lineWidth = 1;
  context.beginPath();
  context.ellipse(x, y, height * 0.27, height * 0.074, 0, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.restore();

  context.save();
  context.globalAlpha *= 1 - strength * 0.59;
  context.filter = `grayscale(${strength}) sepia(${strength * 0.65}) saturate(${1 + strength}) hue-rotate(${146 * strength}deg) contrast(${1 + 0.22 * strength}) brightness(${1 + 0.35 * strength}) drop-shadow(1px 0 rgba(217, 250, 255, ${strength}))`;
  draw();
  context.restore();
  context.save();
  context.globalAlpha *= strength * 0.78;
  context.strokeStyle = '#e7fcff';
  context.lineWidth = 1;
  context.beginPath();
  context.moveTo(x - height * 0.13, y - height * 0.72);
  context.lineTo(x + height * 0.07, y - height * 0.53);
  context.lineTo(x - height * 0.02, y - height * 0.32);
  context.moveTo(x + height * 0.07, y - height * 0.53);
  context.lineTo(x + height * 0.16, y - height * 0.57);
  context.stroke();
  context.restore();
}
