import { useEffect, useMemo, useState } from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  Filter,
  FolderOpen,
  Layers,
  X,
  XCircle,
} from 'lucide-react';
import { QUESTION_ANSWERS } from '../data/seedQuestions';
import {
  CALC_TYPE_LABELS,
  MATERIAL_TYPE_LABELS,
  SUBJECT_BADGE_STYLES,
  SUBJECT_LABELS,
  type BookmarkItem,
  type MaterialType,
  type PsatSubject,
  type Question,
  type QuestionSessionState,
} from '../types/psat';

type GroupByMode = 'year_subject' | 'subject' | 'year' | 'material';

const EXAM_ORDER: Record<string, number> = {
  '7급': 0,
  '5급': 1,
  민경채: 2,
};

const SUBJECT_ORDER: Record<PsatSubject, number> = {
  VERBAL_LOGIC: 0,
  DATA_INTERP: 1,
  SITUATIONAL: 2,
};

const MATERIAL_ORDER: Record<MaterialType, number> = {
  PASSAGE: 0,
  TABLE: 1,
  REPORT_TABLE: 2,
  GRAPH: 3,
  LEGAL_RULE: 4,
  PUZZLE_CASE: 5,
};

interface QuestionBankDrawerProps {
  isOpen: boolean;
  questions: Question[];
  currentQuestionId: number;
  sessions: Record<number, QuestionSessionState>;
  bookmarks: BookmarkItem[];
  onClose: () => void;
  onSelectQuestion: (questionId: number) => void;
}

/**
 * 연도별(2026·2025·2024·2023) · 과목별(언어논리·자료해석·상황판단) · 시험 종류별 · 자료 유형별 기출 탐색기
 */
export function QuestionBankDrawer({
  isOpen,
  questions,
  currentQuestionId,
  sessions,
  bookmarks,
  onClose,
  onSelectQuestion,
}: QuestionBankDrawerProps) {
  const [selectedYear, setSelectedYear] = useState<number | 'ALL'>('ALL');
  const [selectedSubject, setSelectedSubject] = useState<PsatSubject | 'ALL'>(
    'ALL',
  );
  const [selectedExam, setSelectedExam] = useState<string>('ALL');
  const [groupBy, setGroupBy] = useState<GroupByMode>('year_subject');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const availableYears = useMemo(
    () =>
      Array.from(new Set(questions.map((q) => q.examYear))).sort(
        (a, b) => b - a,
      ),
    [questions],
  );

  const availableExams = useMemo(
    () =>
      Array.from(new Set(questions.map((q) => q.examType))).sort(
        (a, b) => (EXAM_ORDER[a] ?? 9) - (EXAM_ORDER[b] ?? 9),
      ),
    [questions],
  );

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((b) => b.questionId)),
    [bookmarks],
  );

  const filteredQuestions = useMemo(
    () =>
      questions.filter((q) => {
        if (selectedYear !== 'ALL' && q.examYear !== selectedYear) return false;
        if (selectedSubject !== 'ALL' && q.subject !== selectedSubject) {
          return false;
        }
        if (selectedExam !== 'ALL' && q.examType !== selectedExam) return false;
        return true;
      }),
    [questions, selectedYear, selectedSubject, selectedExam],
  );

  const groupedSections = useMemo(() => {
    const map = new Map<
      string,
      { key: string; title: string; sortKey: string; items: Question[] }
    >();

    filteredQuestions.forEach((q) => {
      let key: string;
      let title: string;
      let sortKey: string;

      if (groupBy === 'year_subject') {
        key = `${q.examYear}-${q.examType}-${q.subject}`;
        title = `${q.examYear}년 ${q.examType} · ${SUBJECT_LABELS[q.subject]}`;
        sortKey = `${9999 - q.examYear}-${EXAM_ORDER[q.examType] ?? 9}-${SUBJECT_ORDER[q.subject] ?? 9}`;
      } else if (groupBy === 'subject') {
        key = q.subject;
        title = `${SUBJECT_LABELS[q.subject]} 영역`;
        sortKey = String(SUBJECT_ORDER[q.subject] ?? 9);
      } else if (groupBy === 'year') {
        key = String(q.examYear);
        title = `${q.examYear}년 기출`;
        sortKey = String(9999 - q.examYear);
      } else {
        key = q.materialType;
        title = MATERIAL_TYPE_LABELS[q.materialType];
        sortKey = String(MATERIAL_ORDER[q.materialType] ?? 9);
      }

      const existing = map.get(key);
      if (existing) {
        existing.items.push(q);
      } else {
        map.set(key, { key, title, sortKey, items: [q] });
      }
    });

    return Array.from(map.values()).sort((a, b) =>
      a.sortKey.localeCompare(b.sortKey),
    );
  }, [filteredQuestions, groupBy]);

  if (!isOpen) return null;

  const hasActiveFilters =
    selectedYear !== 'ALL' ||
    selectedSubject !== 'ALL' ||
    selectedExam !== 'ALL';

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-label="PSAT 전 과목 기출 문항 탐색기"
    >
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="safe-top safe-bottom relative z-10 flex h-full w-full max-w-[480px] flex-col bg-white shadow-2xl">
        {/* 헤더 */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5 text-indigo-600" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                PSAT 기출 문항 탐색기 ({filteredQuestions.length}/
                {questions.length})
              </h2>
              <p className="text-[11px] text-slate-500">
                연도별 · 과목별(언어논리·자료해석·상황판단) · 종류별 필터링
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="기출 문항 탐색기 닫기"
            className="touch-target inline-flex items-center justify-center rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 필터 및 묶어보기 컨트롤 */}
        <div className="space-y-2.5 border-b border-slate-200 bg-slate-50 px-4 py-3">
          {/* 과목별 필터 (PSAT 3과목) */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
              <Filter className="h-3 w-3" aria-hidden="true" />
              과목
            </span>
            <button
              type="button"
              onClick={() => setSelectedSubject('ALL')}
              className={[
                'rounded-full px-2.5 py-1 text-xs font-bold transition-colors',
                selectedSubject === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100',
              ].join(' ')}
            >
              전 과목
            </button>
            {(
              ['VERBAL_LOGIC', 'DATA_INTERP', 'SITUATIONAL'] as PsatSubject[]
            ).map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setSelectedSubject(subj)}
                className={[
                  'rounded-full px-2.5 py-1 text-xs font-bold transition-colors',
                  selectedSubject === subj
                    ? subj === 'VERBAL_LOGIC'
                      ? 'bg-violet-600 text-white'
                      : subj === 'SITUATIONAL'
                        ? 'bg-teal-600 text-white'
                        : 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100',
                ].join(' ')}
              >
                {SUBJECT_LABELS[subj]}
              </button>
            ))}
          </div>

          {/* 연도별 필터 */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500">연도</span>
            <button
              type="button"
              onClick={() => setSelectedYear('ALL')}
              className={[
                'rounded-full px-2.5 py-1 text-xs font-bold transition-colors',
                selectedYear === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100',
              ].join(' ')}
            >
              전체
            </button>
            {availableYears.map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setSelectedYear(yr)}
                className={[
                  'rounded-full px-2.5 py-1 text-xs font-bold tabular-nums transition-colors',
                  selectedYear === yr
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100',
                ].join(' ')}
              >
                {yr}년
              </button>
            ))}
          </div>

          {/* 시험 종류별 필터 */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-500">종류</span>
            <button
              type="button"
              onClick={() => setSelectedExam('ALL')}
              className={[
                'rounded-full px-2.5 py-1 text-xs font-bold transition-colors',
                selectedExam === 'ALL'
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100',
              ].join(' ')}
            >
              전체
            </button>
            {availableExams.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setSelectedExam(ex)}
                className={[
                  'rounded-full px-2.5 py-1 text-xs font-bold transition-colors',
                  selectedExam === ex
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100',
                ].join(' ')}
              >
                {ex}
              </button>
            ))}
          </div>

          {/* 묶어보기 기준 전환 */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500">
                <Layers className="h-3 w-3" aria-hidden="true" />
                묶기
              </span>
              {(
                [
                  ['year_subject', '연도·과목'],
                  ['subject', '과목별'],
                  ['year', '연도별'],
                  ['material', '유형별'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setGroupBy(mode)}
                  className={[
                    'rounded-md px-2 py-1 text-[11px] font-bold transition-colors',
                    groupBy === mode
                      ? 'bg-slate-800 text-white'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100',
                  ].join(' ')}
                >
                  {label}
                </button>
              ))}
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSelectedYear('ALL');
                  setSelectedSubject('ALL');
                  setSelectedExam('ALL');
                }}
                className="text-[11px] font-bold text-indigo-600 hover:underline"
              >
                필터 초기화
              </button>
            )}
          </div>
        </div>

        {/* 그룹화된 문항 리스트 */}
        <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3">
          {groupedSections.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-xs text-slate-500">
              선택한 조건에 해당하는 문항이 없습니다.
            </div>
          ) : (
            groupedSections.map((group) => {
              let groupCorrect = 0;
              group.items.forEach((q) => {
                const s = sessions[q.id];
                const expected =
                  s?.gradedAnswer?.correctChoice ??
                  QUESTION_ANSWERS[q.id]?.correctChoice;
                if (
                  s?.mode === 'review' &&
                  expected &&
                  s.selectedChoice === expected
                ) {
                  groupCorrect += 1;
                }
              });

              return (
                <section key={group.key} className="space-y-2">
                  <div className="sticky top-0 z-10 flex items-center justify-between rounded-lg bg-slate-100/95 px-3 py-1.5 backdrop-blur-xs">
                    <h3 className="text-xs font-extrabold text-slate-800">
                      {group.title}{' '}
                      <span className="font-semibold text-slate-500">
                        ({group.items.length}문항)
                      </span>
                    </h3>
                    <span className="text-[11px] font-bold text-indigo-700 tabular-nums">
                      {groupCorrect}/{group.items.length} 정답
                    </span>
                  </div>

                  <div className="space-y-2">
                    {group.items.map((q) => {
                      const isCurrent = q.id === currentQuestionId;
                      const s = sessions[q.id];
                      const expected =
                        s?.gradedAnswer?.correctChoice ??
                        QUESTION_ANSWERS[q.id]?.correctChoice;
                      const isGraded = s?.mode === 'review';
                      const isCorrect =
                        isGraded && expected && s.selectedChoice === expected;
                      const isBookmarked = bookmarkedIds.has(q.id);

                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            onSelectQuestion(q.id);
                            onClose();
                          }}
                          className={[
                            'w-full rounded-xl border p-3 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                            isCurrent
                              ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500'
                              : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50',
                          ].join(' ')}
                        >
                          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] font-bold text-white tabular-nums">
                                {q.examYear} {q.examType} #
                                {String(q.questionNum).padStart(2, '0')}
                              </span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[11px] font-bold ${SUBJECT_BADGE_STYLES[q.subject]}`}
                              >
                                {SUBJECT_LABELS[q.subject]}
                              </span>
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                                {MATERIAL_TYPE_LABELS[q.materialType]}
                              </span>
                              {isBookmarked && (
                                <BookmarkCheck
                                  className="h-3.5 w-3.5 text-indigo-600"
                                  aria-label="복습 큐 저장됨"
                                />
                              )}
                            </div>

                            {isGraded ? (
                              isCorrect ? (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                                  <CheckCircle2
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  정답
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-800">
                                  <XCircle
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  오답
                                </span>
                              )
                            ) : (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                                미풀이
                              </span>
                            )}
                          </div>

                          <p className="line-clamp-2 text-xs leading-relaxed font-medium text-slate-700">
                            {q.prompt}
                          </p>

                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {q.calcTypes.map((code) => (
                              <span
                                key={code}
                                className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500"
                              >
                                #{CALC_TYPE_LABELS[code]}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
