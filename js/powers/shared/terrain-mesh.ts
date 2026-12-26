type Point = { x: number; y: number };

// Map each pair of source triangles onto a shared grid of displaced vertices.
export function drawTerrainMesh(
  context: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  step: number,
  warp: (x: number, y: number) => Point,
): void {
  const { width, height } = source;
  const triangle = (x: number, y: number, w: number, h: number, a: Point, b: Point, c: Point): void => {
    context.save();
    context.beginPath();
    context.moveTo(a.x, a.y);
    context.lineTo(b.x, b.y);
    context.lineTo(c.x, c.y);
    context.closePath();
    context.clip();
    const xx = (b.x - a.x) / w;
    const xy = (b.y - a.y) / w;
    const yx = (c.x - a.x) / h;
    const yy = (c.y - a.y) / h;
    context.setTransform(xx, xy, yx, yy, a.x - xx * x - yx * y, a.y - xy * x - yy * y);
    context.drawImage(source, 0, 0);
    context.restore();
  };
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const w = Math.min(step, width - x);
      const h = Math.min(step, height - y);
      const topLeft = warp(x, y);
      const topRight = warp(x + w, y);
      const bottomLeft = warp(x, y + h);
      const bottomRight = warp(x + w, y + h);
      triangle(x, y, w, h, topLeft, topRight, bottomLeft);
      triangle(x + w, y + h, -w, -h, bottomRight, bottomLeft, topRight);
    }
  }
}
