import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';
import type { InkSettings, InkStroke, NormalizedPoint } from '../types/psat';
import { hitTestStroke, renderAllStrokes } from '../utils/inkRenderer';

interface InkCanvasLayerProps {
  /** 'overlay': 지문·표 위 투명 오버레이(손가락=스크롤/셀선택, 펜=즉시 필기) / 'pad': 전용 필기 패드 */
  variant: 'overlay' | 'pad';
  /** 오버레이 모드에서 크기 추적 및 캡처 리스너를 바인딩할 부모 컨테이너 Ref */
  hostRef?: RefObject<HTMLElement | null>;
  strokes: InkStroke[];
  inkSettings: InkSettings;
  visible?: boolean;
  readOnly?: boolean;
  ariaLabel: string;
  onAddStroke: (stroke: InkStroke) => void;
  onEraseStrokeIds: (ids: string[]) => void;
}

/**
 * 저지연 HTML5 Canvas + Pointer Events API 필기 엔진
 * - getCoalescedEvents()로 120Hz Apple Pencil / S Pen 좌표 누락 방지
 * - pointerType('pen' vs 'touch' vs 'mouse') 자동 분리 및 팜 리젝션
 * - 컨테이너 기준 0.0~1.0 정규화 좌표 저장으로 화면 회전·리사이즈에도 좌표 유지
 */
export function InkCanvasLayer({
  variant,
  hostRef,
  strokes,
  inkSettings,
  visible = true,
  readOnly = false,
  ariaLabel,
  onAddStroke,
  onEraseStrokeIds,
}: InkCanvasLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const activeStrokeRef = useRef<InkStroke | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const isErasingRef = useRef(false);
  const rafPendingRef = useRef(false);
  const [isStylusActive, setIsStylusActive] = useState(false);

  // 최신 props를 이벤트 핸들러 내부에서 안전하게 참조하기 위한 Ref
  const latestRef = useRef({
    strokes,
    inkSettings,
    visible,
    readOnly,
    onAddStroke,
    onEraseStrokeIds,
  });

  useEffect(() => {
    latestRef.current = {
      strokes,
      inkSettings,
      visible,
      readOnly,
      onAddStroke,
      onEraseStrokeIds,
    };
  }, [strokes, inkSettings, visible, readOnly, onAddStroke, onEraseStrokeIds]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height, dpr } = sizeRef.current;
    if (width <= 0 || height <= 0) return;

    if (!latestRef.current.visible) {
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.restore();
      return;
    }

    renderAllStrokes(
      ctx,
      latestRef.current.strokes,
      width,
      height,
      dpr,
      activeStrokeRef.current,
    );
  }, []);

  const scheduleRedraw = useCallback(() => {
    if (rafPendingRef.current) return;
    rafPendingRef.current = true;
    window.requestAnimationFrame(() => {
      rafPendingRef.current = false;
      redraw();
    });
  }, [redraw]);

  // 컨테이너 크기 변경 감지 (태블릿 가로/세로 회전 및 레이아웃 변화 대응)
  useEffect(() => {
    const targetEl =
      variant === 'overlay'
        ? hostRef?.current
        : canvasRef.current?.parentElement;
    const canvas = canvasRef.current;
    if (!targetEl || !canvas) return;

    const syncCanvasSize = () => {
      const rect = targetEl.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (
        sizeRef.current.width !== width ||
        sizeRef.current.height !== height ||
        sizeRef.current.dpr !== dpr
      ) {
        sizeRef.current = { width, height, dpr };
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }
      redraw();
    };

    syncCanvasSize();
    const observer = new ResizeObserver(syncCanvasSize);
    observer.observe(targetEl);
    window.addEventListener('resize', syncCanvasSize);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [variant, hostRef, redraw]);

  // 저장된 스트로크 또는 표시 여부 변경 시 다시 그리기
  useEffect(() => {
    redraw();
  }, [strokes, visible, redraw]);

  // 현재 입력 장치(pointerType)가 필기를 시작해야 하는지 판정 (팜 리젝션 핵심)
  const shouldHandlePointer = useCallback(
    (pointerType: string, isPrimary: boolean): boolean => {
      const { readOnly: isReadOnly, visible: isVisible, inkSettings: cfg } =
        latestRef.current;
      if (isReadOnly || !isVisible || !isPrimary) return false;

      // 스타일러스(Apple Pencil / S Pen)는 항상 최우선으로 즉시 필기
      if (pointerType === 'pen') return true;

      // 사용자가 '마우스/터치 필기' 모드를 켠 경우 모든 입력 허용
      if (cfg.inputMode === 'draw') return true;

      // 전용 스크래치패드('pad')에서는 PC 마우스도 바로 필기 허용 (손가락/손바닥 touch만 팜 리젝션)
      if (variant === 'pad' && pointerType === 'mouse') return true;

      // 오버레이 'auto' 모드에서 touch(손가락/손바닥)와 mouse는 표 조작/스크롤로 통과
      return false;
    },
    [variant],
  );

  const toNormalizedPoint = useCallback((ev: PointerEvent): NormalizedPoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const x = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height));
    // Apple Pencil / S Pen은 실제 필압 사용, 마우스는 기본 0.5
    const p =
      ev.pointerType === 'pen' && ev.pressure > 0 ? ev.pressure : 0.5;
    return { x, y, p };
  }, []);

  const eraseAtPoint = useCallback((pt: NormalizedPoint) => {
    const { width, height } = sizeRef.current;
    const hitIds: string[] = [];
    const currentStrokes = latestRef.current.strokes;

    for (let i = 0; i < currentStrokes.length; i += 1) {
      if (hitTestStroke(currentStrokes[i], pt.x, pt.y, width, height, 18)) {
        hitIds.push(currentStrokes[i].id);
      }
    }
    if (hitIds.length > 0) {
      latestRef.current.onEraseStrokeIds(hitIds);
    }
  }, []);

  // 스트로크 시작/이동/종료 공통 포인터 처리 (오버레이 캡처 + 전용 패드 공유)
  useEffect(() => {
    const listenTarget =
      variant === 'overlay' ? hostRef?.current : canvasRef.current;
    const canvas = canvasRef.current;
    if (!listenTarget || !canvas) return;

    const handlePointerDown = (e: PointerEvent) => {
      // 마우스 우클릭/중간 클릭 무시 (스타일러스 지우개 버튼 5는 허용)
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!shouldHandlePointer(e.pointerType, e.isPrimary)) return;

      const pt = toNormalizedPoint(e);
      if (!pt) return;

      e.preventDefault();
      e.stopPropagation();

      activePointerIdRef.current = e.pointerId;
      setIsStylusActive(true);

      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // 일부 브라우저 합성 이벤트 예외 무시
      }

      const cfg = latestRef.current.inkSettings;
      // 스타일러스 하드웨어 지우개 버튼(button===5 또는 buttons===32) 자동 감지
      const hardwareEraser =
        e.pointerType === 'pen' && (e.button === 5 || (e.buttons & 32) === 32);

      if (cfg.tool === 'eraser' || hardwareEraser) {
        isErasingRef.current = true;
        activeStrokeRef.current = null;
        eraseAtPoint(pt);
        return;
      }

      isErasingRef.current = false;
      activeStrokeRef.current = {
        id: `stroke-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        tool: cfg.tool === 'highlighter' ? 'highlighter' : 'pen',
        color: cfg.tool === 'highlighter' ? '#facc15' : cfg.color,
        baseSize: cfg.size,
        opacity: cfg.tool === 'highlighter' ? 0.36 : 0.94,
        simulatePressure: e.pointerType !== 'pen',
        points: [pt],
      };
      scheduleRedraw();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      e.preventDefault();

      // 120Hz 태블릿 스타일러스 고주사율 좌표 손실 방지를 위해 coalescedEvents 수집
      const coalesced =
        typeof e.getCoalescedEvents === 'function'
          ? e.getCoalescedEvents()
          : [e];
      const samples = coalesced.length > 0 ? coalesced : [e];

      if (isErasingRef.current) {
        for (let i = 0; i < samples.length; i += 1) {
          const pt = toNormalizedPoint(samples[i]);
          if (pt) eraseAtPoint(pt);
        }
        return;
      }

      const stroke = activeStrokeRef.current;
      if (!stroke) return;

      for (let i = 0; i < samples.length; i += 1) {
        const pt = toNormalizedPoint(samples[i]);
        if (!pt) continue;
        const last = stroke.points[stroke.points.length - 1];
        // 미세 떨림 중복 포인트 제거 (성능 및 저장 용량 최적화)
        if (
          !last ||
          Math.abs(pt.x - last.x) > 0.0005 ||
          Math.abs(pt.y - last.y) > 0.0005
        ) {
          stroke.points.push(pt);
        }
      }
      scheduleRedraw();
    };

    const finishStroke = (e: PointerEvent) => {
      if (activePointerIdRef.current !== e.pointerId) return;

      try {
        if (canvas.hasPointerCapture(e.pointerId)) {
          canvas.releasePointerCapture(e.pointerId);
        }
      } catch {
        // 무시
      }

      activePointerIdRef.current = null;
      setIsStylusActive(false);

      if (isErasingRef.current) {
        isErasingRef.current = false;
        return;
      }

      const committed = activeStrokeRef.current;
      activeStrokeRef.current = null;
      if (committed && committed.points.length > 0) {
        latestRef.current.onAddStroke(committed);
      } else {
        scheduleRedraw();
      }
    };

    // 오버레이 모드는 부모 컨테이너의 캡처 단계에서 pen 이벤트를 선점
    const useCapture = variant === 'overlay';
    listenTarget.addEventListener('pointerdown', handlePointerDown, {
      capture: useCapture,
      passive: false,
    });
    window.addEventListener('pointermove', handlePointerMove, {
      passive: false,
    });
    window.addEventListener('pointerup', finishStroke);
    window.addEventListener('pointercancel', finishStroke);

    return () => {
      listenTarget.removeEventListener('pointerdown', handlePointerDown, {
        capture: useCapture,
      });
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishStroke);
      window.removeEventListener('pointercancel', finishStroke);
    };
  }, [
    variant,
    hostRef,
    shouldHandlePointer,
    toNormalizedPoint,
    eraseAtPoint,
    scheduleRedraw,
  ]);

  // 오버레이에서 'auto' 모드이고 현재 펜 입력 중이 아니면 pointer-events: none으로 손가락 터치/스크롤 통과
  const captureDirectly =
    !readOnly &&
    visible &&
    (variant === 'pad' || inkSettings.inputMode === 'draw' || isStylusActive);

  const cursorClass = !captureDirectly
    ? ''
    : inkSettings.tool === 'eraser'
      ? 'cursor-cell'
      : 'cursor-crosshair';

  return (
    <canvas
      ref={canvasRef}
      aria-label={ariaLabel}
      className={[
        'absolute inset-0 z-20 block h-full w-full',
        captureDirectly
          ? 'pointer-events-auto ink-surface-active'
          : 'pointer-events-none',
        cursorClass,
      ].join(' ')}
    />
  );
}
