import { CheckCircle2, XCircle } from 'lucide-react';
import type { ChoiceItem, ChoiceMark } from '../types/psat';

const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤'] as const;

interface ChoicePanelProps {
  choices: ChoiceItem[];
  mode: 'practice' | 'review';
  selectedChoice: (1 | 2 | 3 | 4 | 5) | null;
  correctChoice: (1 | 2 | 3 | 4 | 5) | null;
  choiceMarks: Record<number, ChoiceMark>;
  onSelectChoice: (choice: 1 | 2 | 3 | 4 | 5) => void;
  onToggleMark: (choice: 1 | 2 | 3 | 4 | 5, mark: 'O' | 'X' | '?') => void;
}

/**
 * 우측 상단 선지 ①~⑤ 선택 및 소거법(O / X / ?) 토글 패널
 */
export function ChoicePanel({
  choices,
  mode,
  selectedChoice,
  correctChoice,
  choiceMarks,
  onSelectChoice,
  onToggleMark,
}: ChoicePanelProps) {
  return (
    <section
      aria-label="선지 선택 및 소거"
      className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs"
    >
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h2 className="text-xs font-bold tracking-wide text-slate-500 uppercase">
          선지 선택 · 소거법 (O / X / ?)
        </h2>
        <span className="text-xs text-slate-500">
          {selectedChoice
            ? `선택됨: ${CIRCLED_NUMS[selectedChoice - 1]}`
            : '정답을 선택하세요'}
        </span>
      </div>

      <div className="space-y-2">
        {choices.map((item) => {
          const isSelected = selectedChoice === item.number;
          const mark = choiceMarks[item.number] ?? null;
          const isEliminated = mark === 'X';
          const isCorrect = mode === 'review' && correctChoice === item.number;
          const isWrongSelected =
            mode === 'review' && isSelected && correctChoice !== item.number;

          let cardStyle = 'border-slate-200 bg-white hover:border-slate-300';
          if (isCorrect) {
            cardStyle = 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500';
          } else if (isWrongSelected) {
            cardStyle = 'border-rose-400 bg-rose-50/70 ring-1 ring-rose-400';
          } else if (isSelected) {
            cardStyle = 'border-indigo-500 bg-indigo-50/60 ring-1 ring-indigo-500';
          } else if (mark === 'O') {
            cardStyle = 'border-emerald-300 bg-emerald-50/30';
          } else if (mark === '?') {
            cardStyle = 'border-amber-300 bg-amber-50/40';
          }

          return (
            <div
              key={item.number}
              className={[
                'flex items-stretch gap-2 rounded-lg border p-2 transition-colors',
                cardStyle,
              ].join(' ')}
            >
              {/* 선지 본문 선택 버튼 */}
              <button
                type="button"
                disabled={mode === 'review'}
                onClick={() => onSelectChoice(item.number)}
                aria-pressed={isSelected}
                className={[
                  'touch-target flex flex-1 items-start gap-2.5 rounded-md px-1.5 py-1 text-left text-sm leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                  mode === 'review' ? 'cursor-default' : 'cursor-pointer',
                  isEliminated && mode === 'practice'
                    ? 'text-slate-400 line-through decoration-slate-400'
                    : 'text-slate-800',
                ].join(' ')}
              >
                <span
                  className={[
                    'mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                    isCorrect
                      ? 'bg-emerald-600 text-white'
                      : isWrongSelected
                        ? 'bg-rose-600 text-white'
                        : isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 text-slate-700',
                  ].join(' ')}
                >
                  {item.number}
                </span>
                <span className="flex-1 break-keep">{item.text}</span>
              </button>

              {/* 우측: 복습 결과 배지 또는 O / X / ? 소거 버튼 */}
              {mode === 'review' ? (
                <div className="flex shrink-0 flex-col items-end justify-center gap-1 pr-1">
                  {isCorrect && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-bold text-white">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {isSelected ? '정답 · 내 선택' : '정답'}
                    </span>
                  )}
                  {isWrongSelected && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-bold text-white">
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      내 선택
                    </span>
                  )}
                  {mark && (
                    <span className="text-[11px] font-medium text-slate-500">
                      표시: {mark}
                    </span>
                  )}
                </div>
              ) : (
                <div
                  className="flex shrink-0 items-center gap-1"
                  role="group"
                  aria-label={`${item.number}번 선지 소거 표시`}
                >
                  {(['O', 'X', '?'] as const).map((symbol) => {
                    const active = mark === symbol;
                    let activeClasses =
                      'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100';
                    if (active && symbol === 'O') {
                      activeClasses =
                        'border-emerald-500 bg-emerald-600 text-white';
                    } else if (active && symbol === 'X') {
                      activeClasses = 'border-rose-500 bg-rose-600 text-white';
                    } else if (active && symbol === '?') {
                      activeClasses =
                        'border-amber-500 bg-amber-500 text-white';
                    }

                    return (
                      <button
                        key={symbol}
                        type="button"
                        onClick={() => onToggleMark(item.number, symbol)}
                        aria-pressed={active}
                        aria-label={`${item.number}번 선지 ${symbol} 표시`}
                        className={[
                          'touch-target inline-flex h-8 w-8 items-center justify-center rounded-md border text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                          activeClasses,
                        ].join(' ')}
                      >
                        {symbol}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
