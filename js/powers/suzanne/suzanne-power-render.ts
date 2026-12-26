import { drawTerrainMesh } from '../shared/terrain-mesh.js';
import { isSuzannePowerActive, suzannePowerElapsed, suzannePowerSecondsLeft, SUZANNE_CLUSTERS } from './suzanne-power.js';

type Vertex = readonly [number, number];
const AMETHYST = ['#9562cc', '#d09aff', '#f6ddff'] as const;
const AQUAMARINE = ['#358986', '#64d6c3', '#c1fff0'] as const;
const SHOCKWAVE_DELAYS = [0, 330, 700];
const SHOCKWAVE_SPEED = 0.27;
const SHOCKWAVE_DURATION = 1700;
let scenery: HTMLCanvasElement | null = null;
const field = { x: 0, y: 0, scaleX: 1, scaleY: 1 };

function facet(context: CanvasRenderingContext2D, color: string, first: Vertex, ...vertices: Vertex[]): void {
  context.fillStyle = color;
  context.beginPath();
  context.moveTo(...first);
  for (const vertex of vertices) context.lineTo(...vertex);
  context.fill();
}

function drawShard(context: CanvasRenderingContext2D, x: number, y: number, height: number, tilt: number, colors: typeof AMETHYST | typeof AQUAMARINE): void {
  const width = Math.round(height * 0.23);
  const tip: Vertex = [x + tilt, y - height];
  const crownY = y - Math.round(height * 0.62);
  const left: Vertex = [tip[0] - width, crownY];
  const right: Vertex = [tip[0] + width, crownY];
  const ridge: Vertex = [x, y - Math.round(height * 0.72)];
  const foot: Vertex = [x, y];
  facet(context, '#34234d', tip, [left[0] - 1, crownY], [x - width, y], [x + width, y], [right[0] + 1, crownY]);
  facet(context, colors[0], tip, left, [x - width + 1, y - 1], foot);
  facet(context, colors[1], tip, foot, [x + width - 1, y - 1], right);
  facet(context, colors[2], tip, ridge, right);
}

function glint(context: CanvasRenderingContext2D, x: number, y: number, size: number): void {
  x = Math.round(x);
  y = Math.round(y);
  context.fillRect(x - size, y, size * 2 + 1, 1);
  context.fillRect(x, y - size, 1, size * 2 + 1);
}

function refractTerrain(
  context: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  elapsed: number,
  strength: number,
  scaleX: number,
  scaleY: number,
): void {
  const { width, height } = context.canvas;
  scenery ??= document.createElement('canvas');
  if (scenery.width !== width || scenery.height !== height) {
    scenery.width = width;
    scenery.height = height;
  }
  const buffer = scenery.getContext('2d');
  if (!buffer) return;
  buffer.clearRect(0, 0, width, height);
  buffer.drawImage(context.canvas, 0, 0);

  const waves = SHOCKWAVE_DELAYS.map((delay) => elapsed - delay)
    .filter((age) => age >= 0 && age < SHOCKWAVE_DURATION)
    .map((age) => ({
      radius: age * SHOCKWAVE_SPEED,
      strength: Math.min(1, age / 120) * (1 - age / SHOCKWAVE_DURATION),
    }));
  context.save();
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.imageSmoothingEnabled = false;
  const warp = (x: number, y: number): { x: number; y: number } => {
    const dx = x / scaleX - originX;
    const dy = y / scaleY - originY;
    const distance = Math.hypot(dx, dy);
    const directionLength = Math.max(24, distance);
    const edge = Math.min(1, x / 72, y / 72, (width - x) / 72, (height - y) / 72);
    const shimmer = Math.max(0, 1 - distance / 320) * Math.sin(distance / 31 - elapsed / 230);
    let displacement = shimmer * 19;
    for (const wave of waves) {
      const offset = (distance - wave.radius) / 86;
      displacement += 52 * wave.strength * Math.sin(offset * 2.4) * Math.max(0, 1 - Math.abs(offset));
    }
    const radial = displacement * strength * edge / directionLength;
    const shear = shimmer * strength * edge * 12 / directionLength;
    return { x: x + (dx * radial - dy * shear) * scaleX, y: y + (dy * radial + dx * shear) * scaleY };
  };
  drawTerrainMesh(context, scenery, Math.max(40, Math.ceil(Math.max(width, height) / 16)), warp);
  context.scale(scaleX, scaleY);
  for (const [index, wave] of waves.entries()) {
    context.globalAlpha = wave.strength * strength * 0.7;
    context.strokeStyle = index % 2 ? AQUAMARINE[2] : AMETHYST[1];
    context.lineWidth = 3;
    context.beginPath();
    for (let point = 0; point < 12; point++) {
      const angle = point * Math.PI / 6;
      context.lineTo(originX + Math.cos(angle) * wave.radius, originY + Math.sin(angle) * wave.radius);
    }
    context.closePath();
    context.stroke();
  }
  context.restore();
}

export function drawSuzanneGround(
  context: CanvasRenderingContext2D,
  player: { x: number; y: number },
  cameraX: number,
  cameraY: number,
  now: number,
  isBlocked: (x: number, y: number) => boolean,
  scaleX = 1,
  scaleY = 1,
): void {
  if (!isSuzannePowerActive(now)) return;
  const elapsed = suzannePowerElapsed(now);
  const alpha = Math.min(1, suzannePowerSecondsLeft(now) * 2);
  field.x = player.x - cameraX;
  field.y = player.y - cameraY;
  field.scaleX = scaleX;
  field.scaleY = scaleY;
  refractTerrain(context, field.x, field.y, elapsed, Math.min(1, elapsed / 160) * alpha, scaleX, scaleY);

  context.save();
  context.scale(scaleX, scaleY);
  const width = context.canvas.width / scaleX;
  const height = context.canvas.height / scaleY;
  for (const cluster of SUZANNE_CLUSTERS) {
    const age = elapsed - cluster.delay;
    if (age <= 0) continue;
    const worldX = Math.round(player.x + cluster.dx);
    const worldY = Math.round(player.y + cluster.dy);
    const x = worldX - cameraX;
    const y = worldY - cameraY;
    if (x < -45 || x > width + 45 || y < -4 || y > height + cluster.height + 40 || isBlocked(worldX, worldY)) continue;
    const rise = 1 - (1 - Math.min(1, age / 380)) ** 3;
    const base = y + Math.round(cluster.height * (1 - rise));
    const colors = cluster.seed % 3 === 0 ? AQUAMARINE : AMETHYST;
    const accent = colors === AMETHYST ? AQUAMARINE : AMETHYST;

    context.globalAlpha = alpha * 0.5 * rise;
    facet(context, '#34234d', [x - 25, y - 1], [x - 8, y - 7], [x + 22, y - 4], [x + 25, y + 1], [x + 6, y + 5], [x - 18, y + 4]);
    context.save();
    context.beginPath();
    context.rect(x - 35, y - cluster.height - 3, 70, cluster.height + 5);
    context.clip();
    context.globalAlpha = alpha;
    drawShard(context, x - 12, base - 1, Math.round(cluster.height * 0.71), -10, accent);
    drawShard(context, x + 12, base, Math.round(cluster.height * 0.77), 11, colors);
    drawShard(context, x, base, cluster.height, cluster.seed % 2 ? -4 : 5, colors);
    drawShard(context, x + 8, base + 1, Math.round(cluster.height * 0.43), 9, accent);
    context.restore();

    const flight = age / 720;
    if (flight < 1) {
      context.globalAlpha = alpha * (1 - flight);
      for (let shard = 0; shard < 3; shard++) {
        const direction = shard - 1 + Math.sin(cluster.seed) * 0.45;
        const shardX = Math.round(x + direction * (5 + flight * 34));
        const shardY = Math.round(y - cluster.height * 0.45 * rise - Math.sin(flight * Math.PI * 0.88) * (30 + shard * 9));
        drawShard(context, shardX, shardY, 6 + (cluster.seed + shard) % 7, Math.round(direction * 4), shard % 2 ? colors : accent);
      }
    }
    context.globalAlpha = alpha * Math.max(0, Math.sin(age / 260 + cluster.seed)) * rise;
    context.fillStyle = colors[2];
    glint(context, x + (cluster.seed % 2 ? -4 : 5), y - cluster.height - 2, 3);
  }
  context.restore();
}

export function withSuzanneCrystallization(context: CanvasRenderingContext2D, x: number, y: number, height: number, id: string, draw: () => void, now: number): void {
  const radius = Math.max(10, height * 0.39);
  if (id === 'player' || x < -radius || x > context.canvas.width + radius || y < 0 || y - height > context.canvas.height) {
    draw();
    return;
  }
  const elapsed = suzannePowerElapsed(now);
  const distance = Math.hypot(x / field.scaleX - field.x, y / field.scaleY - field.y);
  const arrival = Math.min(800, distance / SHOCKWAVE_SPEED);
  const strength = Math.min(1, (elapsed - arrival) / 320, suzannePowerSecondsLeft(now) * 2);
  if (strength <= 0) {
    draw();
    return;
  }

  const phase = id.charCodeAt(0) + id.length;
  const colors = phase % 3 === 0 ? AQUAMARINE : AMETHYST;
  const hue = colors === AMETHYST ? 226 : 132;
  context.save();
  context.globalAlpha *= strength;
  drawShard(context, x - height * 0.19, y - height * 0.49, Math.round(height * 0.47), -Math.round(height * 0.14), colors);
  drawShard(context, x + height * 0.19, y - height * 0.53, Math.round(height * 0.56), Math.round(height * 0.11), colors);
  context.restore();

  context.save();
  // Recolor the actual sprite so pose, movement and silhouette survive the transformation.
  context.filter = `grayscale(${strength}) sepia(${strength}) saturate(${1 + strength * 2.4}) hue-rotate(${hue * strength}deg) contrast(${1 + strength * 0.35}) brightness(${1 + strength * 0.23})`;
  draw();
  context.restore();

  context.save();
  context.globalAlpha = strength * 0.82;
  const top: Vertex = [x, y - height * 0.57];
  const left: Vertex = [x - height * 0.16, y - height * 0.40];
  const right: Vertex = [x + height * 0.15, y - height * 0.46];
  const bottom: Vertex = [x + height * 0.03, y - height * 0.19];
  const ridge: Vertex = [x + height * 0.06, y - height * 0.40];
  facet(context, colors[0], top, left, bottom, ridge);
  facet(context, colors[1], top, ridge, bottom, right);
  facet(context, colors[2], top, right, ridge);

  for (let index = 0; index < 4; index++) {
    const life = (elapsed / 1150 + index / 4) % 1;
    const angle = phase + index * Math.PI / 2 + life * 2;
    const sparkX = x + Math.cos(angle) * radius;
    const sparkY = y - height * (0.2 + 0.94 * life);
    context.globalAlpha = strength * Math.sin(life * Math.PI);
    context.fillStyle = colors[2];
    glint(context, sparkX, sparkY, index % 2 ? 2 : 3);
  }
  context.restore();
}
