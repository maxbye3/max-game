import { absintheSecondsLeft } from './absinthe-power.js';

const lyrics = [
  ['Do you hear the', 'people sing?'],
  ['I dreamed a dream', 'in time gone by'],
  ['One day more!'],
  ['Memory, all alone', 'in the moonlight'],
  ['Macavity’s not there!'],
  ['Jellicles can and', 'Jellicles do'],
] as const;

const catCoats = ['#d89357', '#b9a2c2', '#97a8b8'] as const;
const barricadeCoats = ['#2a5974', '#704142', '#485547'] as const;
let sceneBuffer: HTMLCanvasElement | undefined;
let reducedMotion: MediaQueryList | undefined;

function motionReduced(): boolean {
  reducedMotion ??= window.matchMedia('(prefers-reduced-motion: reduce)');
  return reducedMotion.matches;
}

function castNumber(id: string): number {
  let number = 0;
  for (const letter of id) number = (Math.imul(number, 31) + letter.charCodeAt(0)) >>> 0;
  return number;
}

export function drawAbsinthePerformer(
  context: CanvasRenderingContext2D, x: number, y: number, height: number, id: string, now: number,
): void {
  if (x + height < 0 || x - height > context.canvas.width || y < 0 || y - height * 1.5 > context.canvas.height) return;
  const cast = castNumber(id);
  const isCat = cast % 2 === 0;
  const costume = Math.floor(cast / 2) % 3;
  const quietMotion = motionReduced();
  const beat = now / 180 + cast % 23;
  const scale = height / 24;
  const bob = quietMotion ? 0 : Math.round(Math.sin(beat) * scale);
  context.save();
  context.translate(Math.round(x), Math.round(y) + bob);
  context.scale(scale, scale);

  const rect = (color: string, left: number, top: number, width: number, height: number): void => {
    context.fillStyle = color;
    context.fillRect(left, top, width, height);
  };
  const ink = '#231d2e';
  if (isCat) {
    const fur = catCoats[costume]!;
    rect(ink, 3, -9, 8, 4);
    rect(ink, 9, -15, 4, 8);
    rect(fur, 4, -8, 6, 2);
    rect(fur, 10, -14, 2, 6);
    rect(ink, -6, -13, 12, 12);
    rect(fur, -5, -12, 10, 10);
    rect('#ffe1b9', -3, -11, 6, 8);
    rect(ink, -7, -21, 14, 10);
    rect(ink, -7, -24, 4, 5);
    rect(ink, 3, -24, 4, 5);
    rect('#ffb3c4', -6, -23, 2, 4);
    rect('#ffb3c4', 4, -23, 2, 4);
    rect(fur, -6, -20, 12, 8);
    rect('#ffe1b9', -4, -16, 8, 4);
    rect('#fff4de', -9, -15, 5, 1);
    rect('#fff4de', 4, -15, 5, 1);
    rect(ink, -5, -2, 4, 2);
    rect(ink, 1, -2, 4, 2);
  } else {
    const coat = barricadeCoats[costume]!;
    rect(ink, -6, -6, 5, 6);
    rect(ink, 1, -6, 5, 6);
    rect(ink, -8, -13, 16, 9);
    rect(coat, -7, -12, 14, 7);
    rect('#efe2c7', -2, -13, 4, 5);
    rect('#b83b47', -2, -11, 7, 2);
    rect(ink, -6, -21, 12, 9);
    rect('#eab886', -5, -20, 10, 7);
    rect(ink, -6, -24, 11, 4);
    rect(coat, -5, -23, 9, 3);
    rect(ink, -8, -21, 15, 2);
    rect('#d94955', 3, -23, 2, 2);
    rect('#f6e8cd', 3, -22, 1, 1);
  }
  rect(ink, -4, -18, 2, 1);
  rect(ink, 2, -18, 2, 1);
  rect(ink, -1, -15, 2, quietMotion || Math.sin(beat * 1.8) > 0 ? 2 : 1);

  const verse = Math.floor(absintheSecondsLeft(now) / 3);
  const lines = lyrics[(isCat ? 3 : 0) + (costume + verse) % 3]!;
  context.font = 'bold 4px sans-serif';
  context.textAlign = 'center';
  context.lineJoin = 'round';
  context.lineWidth = 1.2;
  context.strokeStyle = ink;
  context.fillStyle = isCat ? '#fff1aa' : '#f6c6d6';
  const center = Math.max(22 - x / scale, Math.min(0, (context.canvas.width - x) / scale - 22));
  lines.forEach((line, index) => {
    const label = index === 0 ? '♪ ' + line : line;
    const baseline = -27 - (lines.length - 1 - index) * 5;
    context.strokeText(label, center, baseline, 43);
    context.fillText(label, center, baseline, 43);
  });
  context.restore();
}

export function drawAbsintheWobble(context: CanvasRenderingContext2D, now: number): void {
  const remaining = absintheSecondsLeft(now);
  if (remaining <= 0 || motionReduced()) return;
  const { width, height } = context.canvas;
  const amplitude = Math.min(7, width * 0.02) * Math.min(1, remaining * 2);
  const margin = Math.ceil(amplitude);
  sceneBuffer ??= document.createElement('canvas');
  if (sceneBuffer.width !== width || sceneBuffer.height !== height) {
    sceneBuffer.width = width;
    sceneBuffer.height = height;
  }
  const buffer = sceneBuffer.getContext('2d');
  if (!buffer) return;
  buffer.clearRect(0, 0, width, height);
  buffer.drawImage(context.canvas, 0, 0);

  context.save();
  context.imageSmoothingEnabled = false;
  // Overscan each band so the swaying picture never reveals empty edges.
  for (let y = 0; y < height; y += 6) {
    const band = Math.min(6, height - y);
    const sway = Math.round(amplitude * Math.sin(y / 65 + now / 230));
    context.drawImage(sceneBuffer, 0, y, width, band, sway - margin, y, width + margin * 2, band);
  }
  context.restore();
}
