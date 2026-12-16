import { getSuzanneClusters, isSuzannePowerActive, suzannePowerElapsed, suzannePowerSecondsLeft } from './suzanne-power.js';

type Vertex = readonly [number, number];
const AMETHYST = ['#9562cc', '#d09aff', '#f6ddff'] as const;
const AQUAMARINE = ['#358986', '#64d6c3', '#c1fff0'] as const;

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
  context.save();
  context.scale(scaleX, scaleY);
  for (const cluster of getSuzanneClusters(player, isBlocked)) {
    const age = elapsed - cluster.delay;
    if (age <= 0) continue;
    const x = cluster.x - cameraX;
    const y = cluster.y - cameraY;
    if (x < -24 || x > context.canvas.width / scaleX + 24 || y < 0 || y > context.canvas.height / scaleY + 32) continue;
    const rise = 1 - (1 - Math.min(1, age / 360)) ** 3;
    const base = y + Math.round(cluster.height * (1 - rise));
    context.globalAlpha = alpha * 0.46;
    context.fillStyle = '#34234d';
    context.fillRect(x - 11, y - 1, 23, 3);
    context.save();
    context.beginPath();
    context.rect(x - 19, y - cluster.height, 38, cluster.height + 1);
    context.clip();
    context.globalAlpha = alpha;
    drawShard(context, x - 7, base - 1, Math.round(cluster.height * 0.66), -4, AQUAMARINE);
    drawShard(context, x + 8, base, Math.round(cluster.height * 0.53), 3, AMETHYST);
    drawShard(context, x, base, cluster.height, 2, AMETHYST);
    context.restore();

    context.globalAlpha = alpha * Math.max(0, Math.sin(age / 310)) * rise;
    context.fillStyle = AMETHYST[2];
    glint(context, x + 9, y - cluster.height - 4, 2);
  }
  context.restore();
}

export function withSuzanneEnergy(context: CanvasRenderingContext2D, x: number, y: number, height: number, id: string, draw: () => void, now: number): void {
  draw();
  const radius = Math.max(10, height * 0.39);
  if (id === 'player' || x < -radius || x > context.canvas.width + radius || y < 0 || y - height > context.canvas.height) return;
  const phase = id.charCodeAt(0) + id.length;
  const elapsed = suzannePowerElapsed(now);
  const alpha = Math.min(1, elapsed / 400, suzannePowerSecondsLeft(now) * 2);
  context.save();
  for (let index = 0; index < 4; index++) {
    const life = (elapsed / 1150 + index / 4) % 1;
    const angle = phase + index * Math.PI / 2 + life * 2;
    const sparkX = x + Math.cos(angle) * radius;
    const sparkY = y - height * (0.2 + 0.94 * life);
    context.globalAlpha = alpha * Math.sin(life * Math.PI);
    context.fillStyle = index % 2 ? AMETHYST[2] : AQUAMARINE[2];
    glint(context, sparkX, sparkY, index % 2 ? 2 : 3);
    context.globalAlpha *= 0.55;
    context.fillRect(Math.round(sparkX), Math.round(sparkY + 6), 1, 2);
  }
  context.restore();
}
