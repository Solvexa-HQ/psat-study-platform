import {
  Eraser,
  Eye,
  EyeOff,
  Hand,
  Highlighter,
  PenTool,
  Trash2,
  Undo2,
} from 'lucide-react';
import type { InkSettings } from '../types/psat';

const PEN_COLORS = [
  { label: '검정 펜', value: '#0f172a', swatch: 'bg-slate-900' },
  { label: '빨강 펜', value: '#dc2626', swatch: 'bg-red-600' },
  { label: '파랑 펜', value: '#2563eb', swatch: 'bg-blue-600' },
] as const;

const PEN_SIZES = [
  { label: '가는', value: 2.8, dot: 'h-1.5 w-1.5' },
  { label: '보통', value: 4.2, dot: 'h-2.5 w-2.5' },
  { label: '굵은', value: 6.2, dot: 'h-3.5 w-3.5' },
] as const;

interface InkToolbarProps {
  mode: 'practice' | 'review';
  inkSettings: InkSettings;
  showInkOverlay: boolean;
  passageStrokeCount: number;
  onChangeSettings: (next: InkSettings) => void;
  onToggleShowInk: () => void;
  onUndoPassage: () => void;
  onClearPassage: () => void;
}

/**
 * 태블릿 스타일러스(Apple Pencil / S Pen) 및 PC 겸용 상단 필기 툴바
 */
export function InkToolbar({
  mode,
  inkSettings,
  showInkOverlay,
  passageStrokeCount,
  onChangeSettings,
  onToggleShowInk,
  onUndoPassage,
  onClearPassage,
}: InkToolbarProps) {
  const isPractice = mode === 'practice';

  return (
    <div
      role="toolbar"
      aria-label="펜 필기 및 팜 리젝션 도구 모음"
      className="safe-x border-b border-slate-200 bg-slate-50/95"
    >
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 py-1.5">
        {/* 좌측: 입력 모드(펜 자동 팜리젝션 vs 마우스/터치 필기) + 펜/형광펜/지우개 */}
        <div className="flex flex-wrap items-center gap-1.5">
          {isPractice ? (
            <>
              {/* 펜 자동(팜 리젝션) ↔ 마우스/터치 직접 필기 전환 */}
              <div
                className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5"
                role="group"
                aria-label="입력 장치 모드"
              >
                <button
                  type="button"
                  onClick={() =>
                    onChangeSettings({ ...inkSettings, inputMode: 'auto' })
                  }
                  aria-pressed={inkSettings.inputMode === 'auto'}
                  title="태블릿 권장: 펜을 대면 즉시 필기되고, 손가락/마우스로는 표 선택 및 스크롤이 동작합니다."
                  className={[
                    'touch-target inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                    inkSettings.inputMode === 'auto'
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100',
                  ].join(' ')}
                >
                  <Hand className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>펜 자동</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onChangeSettings({ ...inkSettings, inputMode: 'draw' })
                  }
                  aria-pressed={inkSettings.inputMode === 'draw'}
                  title="PC 마우스 또는 손가락으로 지문·통계표 위에 직접 필기합니다."
                  className={[
                    'touch-target inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                    inkSettings.inputMode === 'draw'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100',
                  ].join(' ')}
                >
                  <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>직접 필기</span>
                </button>
              </div>

              <span
                className="hidden h-5 w-px bg-slate-200 sm:inline-block"
                aria-hidden="true"
              />

              {/* 펜 색상 3종 */}
              <div
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-0.5"
                role="group"
                aria-label="펜 색상 선택"
              >
                {PEN_COLORS.map((c) => {
                  const active =
                    inkSettings.tool === 'pen' &&
                    inkSettings.color === c.value;
                  return (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() =>
                        onChangeSettings({
                          ...inkSettings,
                          tool: 'pen',
                          color: c.value,
                        })
                      }
                      aria-label={c.label}
                      aria-pressed={active}
                      title={c.label}
                      className={[
                        'touch-target inline-flex h-7 w-7 items-center justify-center rounded-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                        active
                          ? 'bg-slate-100 ring-2 ring-indigo-500'
                          : 'hover:bg-slate-50',
                      ].join(' ')}
                    >
                      <span
                        className={`h-4 w-4 rounded-full ${c.swatch}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}

                {/* 형광펜 */}
                <button
                  type="button"
                  onClick={() =>
                    onChangeSettings({
                      ...inkSettings,
                      tool: 'highlighter',
                    })
                  }
                  aria-label="노랑 형광펜"
                  aria-pressed={inkSettings.tool === 'highlighter'}
                  title="형광펜 (통계표 숫자 가독성 유지)"
                  className={[
                    'touch-target inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                    inkSettings.tool === 'highlighter'
                      ? 'bg-amber-200 text-amber-950 ring-2 ring-amber-500'
                      : 'text-slate-600 hover:bg-slate-100',
                  ].join(' ')}
                >
                  <Highlighter className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">형광펜</span>
                </button>

                {/* 스트로크 지우개 */}
                <button
                  type="button"
                  onClick={() =>
                    onChangeSettings({
                      ...inkSettings,
                      tool: 'eraser',
                    })
                  }
                  aria-label="획 지우개"
                  aria-pressed={inkSettings.tool === 'eraser'}
                  title="획 지우개 (선 위를 문질러 삭제)"
                  className={[
                    'touch-target inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                    inkSettings.tool === 'eraser'
                      ? 'bg-rose-100 text-rose-800 ring-2 ring-rose-500'
                      : 'text-slate-600 hover:bg-slate-100',
                  ].join(' ')}
                >
                  <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">지우개</span>
                </button>
              </div>

              {/* 펜 굵기 선택 */}
              <div
                className="hidden items-center gap-0.5 rounded-lg border border-slate-200 bg-white px-1 py-0.5 sm:inline-flex"
                role="group"
                aria-label="선 굵기"
              >
                {PEN_SIZES.map((s) => {
                  const active = inkSettings.size === s.value;
                  return (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() =>
                        onChangeSettings({ ...inkSettings, size: s.value })
                      }
                      aria-label={`${s.label} 펜 굵기`}
                      aria-pressed={active}
                      title={`${s.label} 굵기`}
                      className={[
                        'touch-target inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                        active
                          ? 'bg-indigo-50 ring-1 ring-indigo-400'
                          : 'hover:bg-slate-100',
                      ].join(' ')}
                    >
                      <span
                        className={`rounded-full bg-slate-800 ${s.dot}`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-800">
              <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
              복습 모드: 실전 중 작성한 필기({passageStrokeCount}획)가 그대로 복원되었습니다.
            </span>
          )}
        </div>

        {/* 우측: 필기 표시/숨김 + 지문 필기 되돌리기/전체 삭제 */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleShowInk}
            aria-pressed={showInkOverlay}
            aria-label={showInkOverlay ? '지문 필기 숨기기' : '지문 필기 보이기'}
            className="touch-target inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {showInkOverlay ? (
              <Eye className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            )}
            <span>{showInkOverlay ? '필기 표시' : '필기 숨김'}</span>
          </button>

          {isPractice && (
            <>
              <button
                type="button"
                onClick={onUndoPassage}
                disabled={passageStrokeCount === 0}
                aria-label="지문 필기 되돌리기"
                title="지문·표 위 마지막 획 되돌리기"
                className="touch-target inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">되돌리기</span>
              </button>

              <button
                type="button"
                onClick={onClearPassage}
                disabled={passageStrokeCount === 0}
                aria-label="지문 필기 전체 지우기"
                title="지문·표 위 필기 전체 삭제"
                className="touch-target inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">지문 필기 지우기</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
