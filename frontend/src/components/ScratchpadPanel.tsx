import { useState } from 'react';
import {
  ArrowLeftRight,
  Calculator,
  CheckCircle2,
  Clock,
  Eraser,
  Keyboard,
  Lightbulb,
  PenTool,
  Trash2,
  Undo2,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ChoiceEvent,
  ExtractedValue,
  InkSettings,
  InkStroke,
  QuestionAnswer,
} from '../types/psat';
import { InkCanvasLayer } from './InkCanvasLayer';

const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤'] as const;

interface ScratchpadPanelProps {
  mode: 'practice' | 'review';
  hasNumericMaterial: boolean;
  elapsedSec: number;
  targetSec: number;
  selectedChoice: (1 | 2 | 3 | 4 | 5) | null;
  choiceEvents: ChoiceEvent[];
  copiedValues: ExtractedValue[];
  scratchpadNote: string;
  comparePair: [ExtractedValue | null, ExtractedValue | null];
  answer: QuestionAnswer | null;
  inkSettings: InkSettings;
  passageStrokeCount: number;
  scratchpadStrokes: InkStroke[];
  onAddScratchpadStroke: (stroke: InkStroke) => void;
  onEraseScratchpadStrokes: (ids: string[]) => void;
  onUndoScratchpadStroke: () => void;
  onChangeNote: (note: string) => void;
  onInsertValueToNote: (val: ExtractedValue) => void;
  onRemoveCopiedValue: (id: string) => void;
  onClearScratchpad: () => void;
  onSwapCompare: () => void;
  onClearCompare: () => void;
}

function formatSec(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatNumber(n: number, maxDigits = 2): string {
  return new Intl.NumberFormat('ko-KR', {
    maximumFractionDigits: maxDigits,
  }).format(n);
}

/**
 * 우측 하단 패널:
 * - 실전 모드: Apple Pencil / S Pen 저지연 자유 필기 계산 패드(기본) + 키보드 어림산 메모 탭 전환
 * - 복습 모드: 채점 요약, 행동 로그(소요시간·선지 변경·필기 횟수), 두 셀 어림산 검증기, 상세 해설 및 필기 복원
 */
export function ScratchpadPanel({
  mode,
  hasNumericMaterial,
  elapsedSec,
  targetSec,
  selectedChoice,
  choiceEvents,
  copiedValues,
  scratchpadNote,
  comparePair,
  answer,
  inkSettings,
  passageStrokeCount,
  scratchpadStrokes,
  onAddScratchpadStroke,
  onEraseScratchpadStrokes,
  onUndoScratchpadStroke,
  onChangeNote,
  onInsertValueToNote,
  onRemoveCopiedValue,
  onClearScratchpad,
  onSwapCompare,
  onClearCompare,
}: ScratchpadPanelProps) {
  const [padTab, setPadTab] = useState<'canvas' | 'text'>('canvas');

  if (mode === 'practice') {
    return (
      <section
        aria-label="어림산 계산 필기 스크래치패드"
        className="flex flex-1 flex-col rounded-xl border border-slate-200 bg-white shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3.5 py-2">
          <div className="flex items-center gap-2">
            <PenTool className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            <h2 className="text-xs font-bold tracking-wide text-slate-700">
              계산 스크래치패드
            </h2>
            <div
              className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5"
              role="tablist"
              aria-label="스크래치패드 입력 방식"
            >
              <button
                type="button"
                role="tab"
                aria-selected={padTab === 'canvas'}
                onClick={() => setPadTab('canvas')}
                className={[
                  'inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold transition-colors',
                  padTab === 'canvas'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800',
                ].join(' ')}
              >
                <PenTool className="h-3 w-3" aria-hidden="true" />
                펜 필기 ({scratchpadStrokes.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={padTab === 'text'}
                onClick={() => setPadTab('text')}
                className={[
                  'inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-bold transition-colors',
                  padTab === 'text'
                    ? 'bg-white text-indigo-700 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800',
                ].join(' ')}
              >
                <Keyboard className="h-3 w-3" aria-hidden="true" />
                텍스트 메모
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {padTab === 'canvas' && (
              <button
                type="button"
                onClick={onUndoScratchpadStroke}
                disabled={scratchpadStrokes.length === 0}
                aria-label="스크래치패드 필기 되돌리기"
                className="touch-target inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">되돌리기</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClearScratchpad}
              aria-label="스크래치패드 전체 비우기"
              className="touch-target inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              비우기
            </button>
          </div>
        </div>

        {/* 표·그래프에서 탭해 복사한 수치 칩 */}
        <div className="border-b border-slate-100 bg-slate-50/70 px-3.5 py-2">
          {copiedValues.length === 0 ? (
            <p className="text-xs text-slate-500">
              {padTab === 'canvas'
                ? '애플펜슬·S펜(또는 마우스)으로 자유롭게 어림산을 필기하세요. 손바닥은 자동 무시(팜 리젝션)됩니다.'
                : '좌측 통계표나 그래프의 수치를 탭하면 이곳에 저장되어 메모에 빠르게 삽입할 수 있습니다.'}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {copiedValues.map((item) => (
                <div
                  key={item.id}
                  className="inline-flex items-center overflow-hidden rounded-full border border-indigo-200 bg-indigo-50 text-xs text-indigo-900"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onInsertValueToNote(item);
                      setPadTab('text');
                    }}
                    title="탭하여 텍스트 메모에 수치 삽입"
                    className="px-2.5 py-1 font-medium hover:bg-indigo-100 focus:outline-none"
                  >
                    <span className="text-indigo-600">{item.label}:</span>{' '}
                    <strong className="tabular-nums">{item.display}</strong>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveCopiedValue(item.id)}
                    aria-label={`${item.label} 삭제`}
                    className="px-1.5 py-1 text-indigo-400 hover:bg-indigo-100 hover:text-indigo-700 focus:outline-none"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {padTab === 'canvas' ? (
          <div className="scratchpad-grid relative min-h-[240px] flex-1 overflow-hidden rounded-b-xl">
            {scratchpadStrokes.length === 0 && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center text-xs text-slate-400 select-none">
                <PenTool className="mb-1.5 h-5 w-5 opacity-60" aria-hidden="true" />
                <p className="font-medium">
                  계산 전용 자유 필기 공간 (실전 모드 · 계산기 미제공)
                </p>
                <p className="mt-0.5 text-[11px]">
                  상단 툴바에서 펜 색상 · 형광펜 · 지우개를 선택해 어림산을 적어 보세요.
                </p>
              </div>
            )}

            <InkCanvasLayer
              variant="pad"
              strokes={scratchpadStrokes}
              inkSettings={inkSettings}
              ariaLabel="계산 전용 자유 필기 패드"
              onAddStroke={onAddScratchpadStroke}
              onEraseStrokeIds={onEraseScratchpadStrokes}
            />
          </div>
        ) : (
          <div className="relative flex-1 p-3">
            <textarea
              value={scratchpadNote}
              onChange={(e) => onChangeNote(e.target.value)}
              placeholder={
                '예) 수도권 21→23: 17,280 - 12,500 = 4,780\n4,780 / 12,500 ≈ 38.2% (35% 초과)\n영남권: 2,640 / 14,000 ≈ 18.9%'
              }
              aria-label="어림산 텍스트 메모 입력"
              className="h-full min-h-[216px] w-full resize-none rounded-lg border border-slate-200 bg-slate-50/40 p-3 font-mono text-sm leading-relaxed text-slate-800 tabular-nums placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        )}
      </section>
    );
  }

  // 복습 모드 (채점 결과 + 행동 로그 + 어림산 검증기 + 해설 + 필기 복원)
  const isCorrect =
    answer !== null && selectedChoice === answer.correctChoice;
  const isOverTime = elapsedSec > targetSec;
  const changeCount = Math.max(0, choiceEvents.length - 1);
  const totalStrokes = passageStrokeCount + scratchpadStrokes.length;

  const [valA, valB] = comparePair;
  const canCompare = valA !== null && valB !== null;
  const diff = canCompare ? valB.numeric - valA.numeric : 0;
  const growthPct =
    canCompare && valA.numeric !== 0
      ? ((valB.numeric - valA.numeric) / valA.numeric) * 100
      : null;
  const ratioBOverA =
    canCompare && valA.numeric !== 0 ? valB.numeric / valA.numeric : null;
  const sumAB = canCompare ? valA.numeric + valB.numeric : 0;
  const shareA = canCompare && sumAB !== 0 ? (valA.numeric / sumAB) * 100 : null;
  const shareB = canCompare && sumAB !== 0 ? (valB.numeric / sumAB) * 100 : null;

  return (
    <div className="space-y-3">
      {/* 1. 채점 요약 및 행동 로그 */}
      <section
        aria-label="채점 결과 및 풀이 행동 로그"
        className={[
          'rounded-xl border p-3.5 shadow-xs',
          isCorrect
            ? 'border-emerald-200 bg-emerald-50/60'
            : 'border-rose-200 bg-rose-50/60',
        ].join(' ')}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isCorrect ? (
              <CheckCircle2
                className="h-5 w-5 text-emerald-600"
                aria-hidden="true"
              />
            ) : (
              <XCircle className="h-5 w-5 text-rose-600" aria-hidden="true" />
            )}
            <span
              className={[
                'text-sm font-bold',
                isCorrect ? 'text-emerald-900' : 'text-rose-900',
              ].join(' ')}
            >
              {isCorrect
                ? '정답입니다!'
                : selectedChoice === null
                  ? `미선택 · 정답은 ${answer ? CIRCLED_NUMS[answer.correctChoice - 1] : ''}`
                  : `오답 · 정답은 ${answer ? CIRCLED_NUMS[answer.correctChoice - 1] : ''}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold tabular-nums">
            <span
              className={[
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5',
                isOverTime
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-white/90 text-slate-700',
              ].join(' ')}
            >
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              소요 {formatSec(elapsedSec)}
              {isOverTime ? ' (초과)' : ' (목표 이내)'}
            </span>
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-slate-700">
              선지 변경 {changeCount}회
            </span>
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-indigo-700">
              필기 {totalStrokes}획
            </span>
          </div>
        </div>

        {choiceEvents.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600">
            <span className="font-semibold text-slate-700">선택 타임라인:</span>
            {choiceEvents.map((ev, idx) => (
              <span
                key={`${ev.choice}-${ev.atSec}-${idx}`}
                className="tabular-nums"
              >
                {idx > 0 && <span className="mx-1 text-slate-400">→</span>}
                <span className="rounded bg-white/80 px-1.5 py-0.5 font-medium text-slate-800">
                  {formatSec(ev.atSec)} {CIRCLED_NUMS[ev.choice - 1]}
                </span>
              </span>
            ))}
          </div>
        )}
      </section>

      {/* 2. 복습 전용 어림산 검증기 (통계표·그래프가 포함된 문항에서 표시) */}
      {hasNumericMaterial && (
        <section
          aria-label="어림산 검증기"
          className="rounded-xl border border-indigo-200 bg-white p-3.5 shadow-xs"
        >
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Calculator
              className="h-4 w-4 text-indigo-600"
              aria-hidden="true"
            />
            <h3 className="text-xs font-bold tracking-wide text-indigo-950">
              복습 모드 어림산 검증기 (두 셀 클릭 비교)
            </h3>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onSwapCompare}
              disabled={!valA && !valB}
              aria-label="기준값 A와 비교값 B 교환"
              className="touch-target inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              A↔B
            </button>
            <button
              type="button"
              onClick={onClearCompare}
              disabled={!valA && !valB}
              aria-label="어림산 비교 초기화"
              className="touch-target inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              초기화
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-indigo-200 bg-indigo-50/60 px-2.5 py-2">
            <div className="text-[11px] font-bold text-indigo-700">
              기준값 A
            </div>
            {valA ? (
              <div className="mt-0.5">
                <div className="truncate text-xs text-slate-600">
                  {valA.label}
                </div>
                <div className="text-base font-bold text-indigo-950 tabular-nums">
                  {valA.display}
                </div>
              </div>
            ) : (
              <div className="mt-1 text-xs text-slate-400">
                표/그래프에서 첫 번째 수치 탭
              </div>
            )}
          </div>

          <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 px-2.5 py-2">
            <div className="text-[11px] font-bold text-emerald-700">
              비교값 B
            </div>
            {valB ? (
              <div className="mt-0.5">
                <div className="truncate text-xs text-slate-600">
                  {valB.label}
                </div>
                <div className="text-base font-bold text-emerald-950 tabular-nums">
                  {valB.display}
                </div>
              </div>
            ) : (
              <div className="mt-1 text-xs text-slate-400">
                표/그래프에서 두 번째 수치 탭
              </div>
            )}
          </div>
        </div>

        {canCompare ? (
          <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs tabular-nums">
            <div className="rounded-lg bg-slate-50 p-2.5">
              <div className="text-slate-500">증감량 (B - A)</div>
              <div className="mt-0.5 text-sm font-bold text-slate-900">
                {diff > 0 ? '+' : ''}
                {formatNumber(diff)}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-2.5">
              <div className="text-slate-500">증감률 (A → B)</div>
              <div
                className={[
                  'mt-0.5 text-sm font-bold',
                  growthPct === null
                    ? 'text-slate-500'
                    : growthPct >= 0
                      ? 'text-indigo-700'
                      : 'text-rose-700',
                ].join(' ')}
              >
                {growthPct === null
                  ? '계산 불가'
                  : `${growthPct >= 0 ? '+' : ''}${growthPct.toFixed(2)}%`}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-2.5">
              <div className="text-slate-500">배수 · 비율 (B / A)</div>
              <div className="mt-0.5 text-sm font-bold text-slate-900">
                {ratioBOverA === null
                  ? '계산 불가'
                  : `${ratioBOverA.toFixed(3)}배 (${(ratioBOverA * 100).toFixed(1)}%)`}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-2.5">
              <div className="text-slate-500">A : B 합계 비중</div>
              <div className="mt-0.5 text-sm font-bold text-slate-900">
                {shareA === null || shareB === null
                  ? '계산 불가'
                  : `${shareA.toFixed(1)}% : ${shareB.toFixed(1)}%`}
              </div>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            좌측 자료에서 두 수치를 차례로 탭하면 정확한 증가율(%), 증감량, 배수, 비중을 계산해 어림산 오차를 바로 확인할 수 있습니다.
          </p>
        )}
        </section>
      )}

      {/* 3. 어림산 팁 및 상세 해설 */}
      {answer && (
        <section
          aria-label="문항 해설 및 어림산 팁"
          className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs"
        >
          <div className="mb-2.5 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
              <Lightbulb className="h-4 w-4 text-amber-600" aria-hidden="true" />
              실전 어림산 공략 팁
            </div>
            <p className="mt-1 text-xs leading-relaxed text-amber-950">
              {answer.estimationTip}
            </p>
          </div>

          <h3 className="mb-1.5 text-xs font-bold text-slate-700">
            선지별 상세 해설
          </h3>
          <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
            {answer.explanationLines.map((line, idx) => (
              <li key={idx} className="rounded-md bg-slate-50 px-2.5 py-1.5">
                {line}
              </li>
            ))}
          </ul>

          {/* 내가 남긴 실전 계산 필기 복원 */}
          {scratchpadStrokes.length > 0 && (
            <div className="mt-3 border-t border-slate-100 pt-2.5">
              <div className="mb-1.5 text-[11px] font-bold text-slate-500">
                실전 중 작성한 계산 필기 복원 ({scratchpadStrokes.length}획)
              </div>
              <div className="scratchpad-grid relative h-[180px] overflow-hidden rounded-lg border border-slate-200">
                <InkCanvasLayer
                  variant="pad"
                  strokes={scratchpadStrokes}
                  inkSettings={inkSettings}
                  readOnly
                  ariaLabel="복원된 실전 계산 필기"
                  onAddStroke={onAddScratchpadStroke}
                  onEraseStrokeIds={onEraseScratchpadStrokes}
                />
              </div>
            </div>
          )}

          {scratchpadNote.trim().length > 0 && (
            <div className="mt-3 border-t border-slate-100 pt-2.5">
              <div className="mb-1 text-[11px] font-bold text-slate-500">
                내가 남긴 실전 텍스트 메모
              </div>
              <pre className="whitespace-pre-wrap rounded-lg bg-slate-50 p-2.5 font-mono text-xs text-slate-700 tabular-nums">
                {scratchpadNote}
              </pre>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
