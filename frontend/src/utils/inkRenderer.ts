import { getStroke } from 'perfect-freehand';
import type { InkStroke } from '../types/psat';

/**
 * perfect-freehand 외곽선 폴리곤 좌표를 부드러운 2차 베지어 곡선으로 Canvas에 채웁니다.
 */
function drawSmoothPolygon(
  ctx: CanvasRenderingContext2D,
  outline: number[][],
) {
  if (outline.length === 0) return;

  ctx.beginPath();
  const [firstX, firstY] = outline[0];
  ctx.moveTo(firstX, firstY);

  for (let i = 0; i < outline.length; i += 1) {
    const [x0, y0] = outline[i];
    const [x1, y1] = outline[(i + 1) % outline.length];
    const midX = (x0 + x1) / 2;
    const midY = (y0 + y1) / 2;
    ctx.quadraticCurveTo(x0, y0, midX, midY);
  }

  ctx.closePath();
  ctx.fill();
}

/**
 * 단일 정규화 스트로크를 현재 캔버스 픽셀 크기에 맞춰 렌더링합니다.
 * - 형광펜은 multiply 합성 모드를 사용해 아래 통계표 숫자의 가독성을 유지합니다.
 */
export function renderStrokeToContext(
  ctx: CanvasRenderingContext2D,
  stroke: InkStroke,
  width: number,
  height: number,
) {
  if (stroke.points.length === 0 || width <= 0 || height <= 0) return;

  // 기준 폭(760px) 대비 현재 컨테이너 폭으로 선 굵기를 비례 보정 (극단적 크기 방지)
  const scaleFactor = Math.max(0.75, Math.min(1.4, width / 760));
  const scaledSize = stroke.baseSize * scaleFactor;

  const pixelPoints = stroke.points.map((pt) => [
    pt.x * width,
    pt.y * height,
    pt.p,
  ]);

  const isHighlighter = stroke.tool === 'highlighter';
  const outline = getStroke(pixelPoints, {
    size: isHighlighter ? scaledSize * 3.8 : scaledSize,
    thinning: isHighlighter ? 0.04 : 0.45,
    smoothing: 0.55,
    streamline: 0.45,
    simulatePressure: stroke.simulatePressure,
    start: { taper: 0, cap: true },
    end: { taper: 0, cap: true },
  });

  ctx.save();
  ctx.globalAlpha = stroke.opacity;
  if (isHighlighter) {
    ctx.globalCompositeOperation = 'multiply';
  }
  ctx.fillStyle = stroke.color;
  drawSmoothPolygon(ctx, outline);
  ctx.restore();
}

/**
 * 전체 확정 스트로크 + 현재 그리는 중인 스트로크를 고해상도(DPR) 캔버스에 다시 그립니다.
 */
export function renderAllStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: InkStroke[],
  width: number,
  height: number,
  dpr: number,
  activeStroke?: InkStroke | null,
) {
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  for (let i = 0; i < strokes.length; i += 1) {
    renderStrokeToContext(ctx, strokes[i], width, height);
  }
  if (activeStroke) {
    renderStrokeToContext(ctx, activeStroke, width, height);
  }
  ctx.restore();
}

/**
 * 점 (px, py)와 선분 (x1, y1)-(x2, y2) 사이의 최단 거리의 제곱을 계산합니다.
 */
function distToSegmentSq(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  if (dx === 0 && dy === 0) {
    const ox = px - x1;
    const oy = py - y1;
    return ox * ox + oy * oy;
  }
  const t = Math.max(
    0,
    Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)),
  );
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  const rx = px - projX;
  const ry = py - projY;
  return rx * rx + ry * ry;
}

/**
 * 지우개 터치 지점(정규화 좌표)이 특정 스트로크와 충돌하는지 판정합니다.
 */
export function hitTestStroke(
  stroke: InkStroke,
  normX: number,
  normY: number,
  width: number,
  height: number,
  eraserRadiusPx = 16,
): boolean {
  if (stroke.points.length === 0 || width <= 0 || height <= 0) return false;

  const px = normX * width;
  const py = normY * height;
  const hitRadius =
    eraserRadiusPx +
    (stroke.tool === 'highlighter' ? stroke.baseSize * 1.8 : stroke.baseSize * 0.6);
  const hitRadiusSq = hitRadius * hitRadius;

  if (stroke.points.length === 1) {
    const sx = stroke.points[0].x * width;
    const sy = stroke.points[0].y * height;
    const dx = px - sx;
    const dy = py - sy;
    return dx * dx + dy * dy <= hitRadiusSq;
  }

  for (let i = 0; i < stroke.points.length - 1; i += 1) {
    const p1 = stroke.points[i];
    const p2 = stroke.points[i + 1];
    const dSq = distToSegmentSq(
      px,
      py,
      p1.x * width,
      p1.y * height,
      p2.x * width,
      p2.y * height,
    );
    if (dSq <= hitRadiusSq) {
      return true;
    }
  }
  return false;
}
