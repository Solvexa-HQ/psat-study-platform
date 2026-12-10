import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bookmark,
  BookmarkCheck,
  BookOpenCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  ListFilter,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  advanceBookmarkReviewWithFallback,
  computeLocalWeakness,
  deleteBookmarkWithFallback,
  fetchBookmarksWithFallback,
  fetchQuestionsWithFallback,
  fetchWeaknessWithFallback,
  submitAttemptWithFallback,
  upsertBookmarkWithFallback,
  type ApiSource,
} from './api/psatApi';
import { ChartViewer } from './components/ChartViewer';
import { ChoicePanel } from './components/ChoicePanel';
import { InkCanvasLayer } from './components/InkCanvasLayer';
import { InkToolbar } from './components/InkToolbar';
import { QuestionBankDrawer } from './components/QuestionBankDrawer';
import { ScratchpadPanel } from './components/ScratchpadPanel';
import { StatisticalTable } from './components/StatisticalTable';
import { QUESTION_ANSWERS, SEED_QUESTIONS } from './data/seedQuestions';

// Recharts 차트 번들을 지연 로딩해 실전 풀이 초기 로딩 속도를 100KB 이하로 유지
const WeaknessDashboard = lazy(() =>
  import('./components/WeaknessDashboard').then((m) => ({
    default: m.WeaknessDashboard,
  })),
);
import {
  CALC_TYPE_LABELS,
  MATERIAL_TYPE_LABELS,
  SUBJECT_BADGE_STYLES,
  SUBJECT_LABELS,
  type BookmarkItem,
  type ExtractedValue,
  type InkSettings,
  type InkStroke,
  type PsatSubject,
  type Question,
  type QuestionCanvasState,
  type QuestionSessionState,
  type WeaknessSummary,
} from './types/psat';

const TARGET_TIME_SEC = 150; // PSAT 자료해석 문항당 목표 시간: 2분 30초
const SESSION_STORAGE_KEY = 'solvexa_psat_sessions_v1';
const CANVAS_STORAGE_KEY = 'solvexa_psat_canvases_v1';
const BOOKMARK_STORAGE_KEY = 'solvexa_psat_bookmarks_v1';

function createInitialSession(): QuestionSessionState {
  return {
    mode: 'practice',
    elapsedSec: 0,
    selectedChoice: null,
    choiceMarks: {},
    choiceEvents: [],
    highlightedRows: [],
    highlightedCols: [],
    copiedValues: [],
    scratchpadNote: '',
    comparePair: [null, null],
    submittedAtSec: null,
  };
}

function createInitialCanvas(): QuestionCanvasState {
  return {
    passageStrokes: [],
    scratchpadStrokes: [],
  };
}

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed && typeof parsed === 'object' ? parsed : fallback;
  } catch {
    return fallback;
  }
}

const EXAM_SORT_PRIORITY: Record<string, number> = {
  '7급': 0,
  '5급': 1,
  민경채: 2,
};

const SUBJECT_SORT_PRIORITY: Record<PsatSubject, number> = {
  VERBAL_LOGIC: 0,
  DATA_INTERP: 1,
  SITUATIONAL: 2,
};

/** 최신 연도(2026 -> 2025 -> 2024 -> 2023), 7급 우선, 언어논리 -> 자료해석 -> 상황판단 순 정렬 */
function sortQuestionsForDisplay(list: Question[]): Question[] {
  return [...list].sort((a, b) => {
    if (b.examYear !== a.examYear) return b.examYear - a.examYear;
    const examDiff =
      (EXAM_SORT_PRIORITY[a.examType] ?? 9) -
      (EXAM_SORT_PRIORITY[b.examType] ?? 9);
    if (examDiff !== 0) return examDiff;
    const subjDiff =
      (SUBJECT_SORT_PRIORITY[a.subject] ?? 9) -
      (SUBJECT_SORT_PRIORITY[b.subject] ?? 9);
    if (subjDiff !== 0) return subjDiff;
    return a.questionNum - b.questionNum;
  });
}

function formatTimer(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<'workspace' | 'dashboard'>(
    'workspace',
  );
  const [isBankOpen, setIsBankOpen] = useState(false);
  const [questions, setQuestions] = useState<Question[]>(() =>
    sortQuestionsForDisplay(SEED_QUESTIONS),
  );
  const [apiSource, setApiSource] = useState<ApiSource>('local');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDashboardLoading, setIsDashboardLoading] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [sessions, setSessions] = useState<Record<number, QuestionSessionState>>(
    () => loadJsonStorage(SESSION_STORAGE_KEY, {}),
  );
  // 대용량 필기 스트로크는 세션 통계와 수직 분할하여 별도 키에 저장
  const [canvases, setCanvases] = useState<Record<number, QuestionCanvasState>>(
    () => loadJsonStorage(CANVAS_STORAGE_KEY, {}),
  );
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() =>
    loadJsonStorage(BOOKMARK_STORAGE_KEY, []),
  );
  const [weaknessSummary, setWeaknessSummary] = useState<WeaknessSummary>(() =>
    computeLocalWeakness(SEED_QUESTIONS, loadJsonStorage(SESSION_STORAGE_KEY, {})),
  );
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [showInkOverlay, setShowInkOverlay] = useState(true);
  const [inkSettings, setInkSettings] = useState<InkSettings>({
    tool: 'pen',
    color: '#0f172a',
    size: 4.2,
    inputMode: 'auto',
  });

  // 좌측 지문·표 스크롤 내부 컨텐츠 래퍼 (Canvas를 뷰포트가 아닌 문서에 고정)
  const passageHostRef = useRef<HTMLDivElement | null>(null);

  // 초기 마운트 시 Spring Boot 백엔드 연동 시도 (미설정·오프라인 시 로컬 16문항 즉시 유지)
  useEffect(() => {
    let active = true;
    fetchQuestionsWithFallback().then((res) => {
      if (!active) return;
      setQuestions(sortQuestionsForDisplay(res.questions));
      setApiSource(res.source);
    });
    fetchBookmarksWithFallback(loadJsonStorage(BOOKMARK_STORAGE_KEY, [])).then(
      (res) => {
        if (!active) return;
        setBookmarks(res.items);
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const refreshDashboardData = useCallback(async () => {
    setIsDashboardLoading(true);
    const [weakRes, bmRes] = await Promise.all([
      fetchWeaknessWithFallback(questions, sessions),
      fetchBookmarksWithFallback(bookmarks),
    ]);
    setWeaknessSummary(weakRes.summary);
    setBookmarks(bmRes.items);
    setApiSource(weakRes.source);
    setIsDashboardLoading(false);
  }, [questions, sessions, bookmarks]);

  const currentQuestion = questions[currentIdx] ?? questions[0];
  const currentSession = useMemo(
    () => sessions[currentQuestion.id] ?? createInitialSession(),
    [sessions, currentQuestion.id],
  );
  const currentCanvas = useMemo(
    () => canvases[currentQuestion.id] ?? createInitialCanvas(),
    [canvases, currentQuestion.id],
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(sessions),
      );
    } catch {
      // 프라이빗 브라우징 등 저장 공간 제한 시 조용히 무시
    }
  }, [sessions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CANVAS_STORAGE_KEY, JSON.stringify(canvases));
    } catch {
      // 용량 초과 시 조용히 무시
    }
  }, [canvases]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        BOOKMARK_STORAGE_KEY,
        JSON.stringify(bookmarks),
      );
    } catch {
      // 무시
    }
  }, [bookmarks]);

  const updateCurrentSession = useCallback(
    (updater: (prev: QuestionSessionState) => QuestionSessionState) => {
      const qId = currentQuestion.id;
      setSessions((prevMap) => {
        const prev = prevMap[qId] ?? createInitialSession();
        return {
          ...prevMap,
          [qId]: updater(prev),
        };
      });
    },
    [currentQuestion.id],
  );

  const updateCurrentCanvas = useCallback(
    (updater: (prev: QuestionCanvasState) => QuestionCanvasState) => {
      const qId = currentQuestion.id;
      setCanvases((prevMap) => {
        const prev = prevMap[qId] ?? createInitialCanvas();
        return {
          ...prevMap,
          [qId]: updater(prev),
        };
      });
    },
    [currentQuestion.id],
  );

  // 실전 풀이 화면 & 실전 모드일 때만 문항별 1초 타이머 동작
  useEffect(() => {
    if (
      activeView !== 'workspace' ||
      currentSession.mode !== 'practice' ||
      isTimerPaused
    ) {
      return;
    }
    const timerId = window.setInterval(() => {
      updateCurrentSession((prev) =>
        prev.mode === 'practice'
          ? { ...prev, elapsedSec: prev.elapsedSec + 1 }
          : prev,
      );
    }, 1000);
    return () => window.clearInterval(timerId);
  }, [activeView, currentSession.mode, isTimerPaused, updateCurrentSession]);

  const isOverTime = currentSession.elapsedSec > TARGET_TIME_SEC;

  // 채점 완료된 문항 수 및 정답 수 집계
  const progressSummary = useMemo(() => {
    let graded = 0;
    let correct = 0;
    questions.forEach((q) => {
      const s = sessions[q.id];
      if (s?.mode === 'review') {
        graded += 1;
        const expected =
          s.gradedAnswer?.correctChoice ??
          QUESTION_ANSWERS[q.id]?.correctChoice;
        if (expected && s.selectedChoice === expected) {
          correct += 1;
        }
      }
    });
    return { graded, correct, total: questions.length };
  }, [questions, sessions]);

  const handleMoveQuestion = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= questions.length) return;
    setCurrentIdx(nextIdx);
    setIsTimerPaused(false);
    setStatusNotice(null);
  };

  const handleToggleRow = (rowIndex: number) => {
    updateCurrentSession((prev) => {
      const exists = prev.highlightedRows.includes(rowIndex);
      return {
        ...prev,
        highlightedRows: exists
          ? prev.highlightedRows.filter((r) => r !== rowIndex)
          : [...prev.highlightedRows, rowIndex],
      };
    });
  };

  const handleToggleCol = (colIndex: number) => {
    updateCurrentSession((prev) => {
      const exists = prev.highlightedCols.includes(colIndex);
      return {
        ...prev,
        highlightedCols: exists
          ? prev.highlightedCols.filter((c) => c !== colIndex)
          : [...prev.highlightedCols, colIndex],
      };
    });
  };

  const handleClearHighlights = () => {
    updateCurrentSession((prev) => ({
      ...prev,
      highlightedRows: [],
      highlightedCols: [],
    }));
  };

  // 표/그래프 수치 셀 클릭 처리 (실전 모드: 스크래치패드 복사 / 복습 모드: A·B 비교 슬롯 채우기)
  const handleSelectValue = (item: ExtractedValue) => {
    updateCurrentSession((prev) => {
      if (prev.mode === 'practice') {
        const alreadyCopied = prev.copiedValues.some((v) => v.id === item.id);
        const nextCopied = alreadyCopied
          ? prev.copiedValues
          : [...prev.copiedValues.slice(-7), item];
        return {
          ...prev,
          copiedValues: nextCopied,
        };
      }

      const [a, b] = prev.comparePair;
      if (a?.id === item.id) {
        return { ...prev, comparePair: [null, b] };
      }
      if (b?.id === item.id) {
        return { ...prev, comparePair: [a, null] };
      }
      if (!a) {
        return { ...prev, comparePair: [item, b] };
      }
      if (!b) {
        return { ...prev, comparePair: [a, item] };
      }
      return { ...prev, comparePair: [b, item] };
    });
  };

  const handleSelectChoice = (choice: 1 | 2 | 3 | 4 | 5) => {
    updateCurrentSession((prev) => {
      if (prev.mode !== 'practice') return prev;
      if (prev.selectedChoice === choice) return prev;
      return {
        ...prev,
        selectedChoice: choice,
        choiceEvents: [
          ...prev.choiceEvents,
          { choice, atSec: prev.elapsedSec },
        ],
      };
    });
  };

  const handleToggleMark = (
    choice: 1 | 2 | 3 | 4 | 5,
    mark: 'O' | 'X' | '?',
  ) => {
    updateCurrentSession((prev) => {
      if (prev.mode !== 'practice') return prev;
      const current = prev.choiceMarks[choice] ?? null;
      return {
        ...prev,
        choiceMarks: {
          ...prev.choiceMarks,
          [choice]: current === mark ? null : mark,
        },
      };
    });
  };

  const handleInsertValueToNote = (val: ExtractedValue) => {
    updateCurrentSession((prev) => {
      const prefix =
        prev.scratchpadNote.length > 0 &&
        !prev.scratchpadNote.endsWith('\n') &&
        !prev.scratchpadNote.endsWith(' ')
          ? ' '
          : '';
      return {
        ...prev,
        scratchpadNote: `${prev.scratchpadNote}${prefix}${val.display}`,
      };
    });
  };

  const handleRemoveCopiedValue = (id: string) => {
    updateCurrentSession((prev) => ({
      ...prev,
      copiedValues: prev.copiedValues.filter((v) => v.id !== id),
    }));
  };

  // 지문·통계표 오버레이 스트로크 추가/삭제/되돌리기
  const handleAddPassageStroke = useCallback(
    (stroke: InkStroke) => {
      updateCurrentCanvas((prev) => ({
        ...prev,
        passageStrokes: [...prev.passageStrokes, stroke],
      }));
    },
    [updateCurrentCanvas],
  );

  const handleErasePassageStrokes = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      updateCurrentCanvas((prev) => ({
        ...prev,
        passageStrokes: prev.passageStrokes.filter((s) => !idSet.has(s.id)),
      }));
    },
    [updateCurrentCanvas],
  );

  const handleUndoPassageStroke = () => {
    updateCurrentCanvas((prev) => ({
      ...prev,
      passageStrokes: prev.passageStrokes.slice(0, -1),
    }));
  };

  const handleClearPassageStrokes = () => {
    updateCurrentCanvas((prev) => ({
      ...prev,
      passageStrokes: [],
    }));
  };

  // 스크래치패드 스트로크 추가/삭제/되돌리기
  const handleAddScratchpadStroke = useCallback(
    (stroke: InkStroke) => {
      updateCurrentCanvas((prev) => ({
        ...prev,
        scratchpadStrokes: [...prev.scratchpadStrokes, stroke],
      }));
    },
    [updateCurrentCanvas],
  );

  const handleEraseScratchpadStrokes = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      updateCurrentCanvas((prev) => ({
        ...prev,
        scratchpadStrokes: prev.scratchpadStrokes.filter(
          (s) => !idSet.has(s.id),
        ),
      }));
    },
    [updateCurrentCanvas],
  );

  const handleUndoScratchpadStroke = () => {
    updateCurrentCanvas((prev) => ({
      ...prev,
      scratchpadStrokes: prev.scratchpadStrokes.slice(0, -1),
    }));
  };

  const handleClearScratchpadAll = () => {
    updateCurrentSession((prev) => ({
      ...prev,
      copiedValues: [],
      scratchpadNote: '',
    }));
    updateCurrentCanvas((prev) => ({
      ...prev,
      scratchpadStrokes: [],
    }));
  };

  const handleSubmitGrade = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setIsTimerPaused(true);
    setStatusNotice(null);

    const result = await submitAttemptWithFallback({
      questionId: currentQuestion.id,
      selectedChoice: currentSession.selectedChoice,
      timeSpentSec: currentSession.elapsedSec,
      choiceEvents: currentSession.choiceEvents,
      passageStrokes: currentCanvas.passageStrokes,
      scratchpadStrokes: currentCanvas.scratchpadStrokes,
      scratchpadNote: currentSession.scratchpadNote,
    });

    setApiSource(result.source);
    if (result.notice) {
      setStatusNotice(result.notice);
    }
    setIsTimerPaused(false);
    setShowInkOverlay(true);
    updateCurrentSession((prev) => ({
      ...prev,
      mode: 'review',
      submittedAtSec: prev.elapsedSec,
      gradedAnswer: result.answer,
      serverLogId: result.logId,
    }));
    setIsSubmitting(false);
  };

  const handleResetQuestion = () => {
    setIsTimerPaused(false);
    setStatusNotice(null);
    updateCurrentSession(() => createInitialSession());
    updateCurrentCanvas(() => createInitialCanvas());
  };

  const handleOpenDashboard = () => {
    setActiveView('dashboard');
    void refreshDashboardData();
  };

  const handleOpenQuestionFromDashboard = (questionId: number) => {
    const idx = questions.findIndex((q) => q.id === questionId);
    if (idx >= 0) {
      setCurrentIdx(idx);
    }
    setActiveView('workspace');
    setIsTimerPaused(false);
  };

  const handleAddBookmark = async (question: Question, memo: string) => {
    const res = await upsertBookmarkWithFallback(question, memo, bookmarks);
    setBookmarks(res.items);
    setApiSource(res.source);
  };

  const handleToggleCurrentBookmark = async () => {
    const exists = bookmarks.some((b) => b.questionId === currentQuestion.id);
    if (exists) {
      const res = await deleteBookmarkWithFallback(
        currentQuestion.id,
        bookmarks,
      );
      setBookmarks(res.items);
      setApiSource(res.source);
    } else {
      const defaultMemo =
        currentSession.scratchpadNote.trim().slice(0, 120) ||
        `${currentQuestion.examYear} ${currentQuestion.examType} #${currentQuestion.questionNum} 복습 필요`;
      await handleAddBookmark(currentQuestion, defaultMemo);
    }
  };

  const handleAdvanceBookmarkReview = async (
    questionId: number,
    remembered: boolean,
  ) => {
    const res = await advanceBookmarkReviewWithFallback(
      questionId,
      remembered,
      bookmarks,
    );
    setBookmarks(res.items);
    setApiSource(res.source);
  };

  const handleDeleteBookmark = async (questionId: number) => {
    const res = await deleteBookmarkWithFallback(questionId, bookmarks);
    setBookmarks(res.items);
    setApiSource(res.source);
  };

  const isCurrentBookmarked = bookmarks.some(
    (b) => b.questionId === currentQuestion.id,
  );

  // 상단 <select> 드롭다운도 연도·종류·과목별 <optgroup>으로 묶어 표시
  const dropdownGroups = useMemo(() => {
    const groups: {
      label: string;
      items: { q: Question; idx: number }[];
    }[] = [];
    const map = new Map<string, { q: Question; idx: number }[]>();
    questions.forEach((q, idx) => {
      const label = `${q.examYear}년 ${q.examType} · ${SUBJECT_LABELS[q.subject]}`;
      let list = map.get(label);
      if (!list) {
        list = [];
        map.set(label, list);
        groups.push({ label, items: list });
      }
      list.push({ q, idx });
    });
    return groups;
  }, [questions]);

  const hasHighlights =
    currentSession.highlightedRows.length > 0 ||
    currentSession.highlightedCols.length > 0;

  // 채점 후 복습 모드 진입 시에만 정답·해설 조회 (실전 모드에서는 null 유지)
  const revealedAnswer =
    currentSession.mode === 'review'
      ? (currentSession.gradedAnswer ??
        QUESTION_ANSWERS[currentQuestion.id] ??
        null)
      : null;

  return (
    <div className="flex min-h-dvh flex-col bg-slate-100 text-slate-900">
      {/* 상단 고정 네비게이션 + 문항 타이머 + 펜 필기 툴바 */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs">
        <header className="safe-top safe-x border-b border-slate-200">
          <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 py-2">
            {/* 좌측: 브랜드 + 화면 전환 탭 + 기출 문항 선택기 */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 pr-1">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-extrabold text-white">
                  PS
                </span>
                <div className="hidden sm:block">
                  <h1 className="text-sm leading-tight font-extrabold tracking-tight text-slate-900">
                    Solvexa PSAT
                  </h1>
                  <p className="text-[11px] leading-tight text-slate-500">
                    {progressSummary.correct}/{progressSummary.total} 정답 ·{' '}
                    <span
                      className={
                        apiSource === 'server'
                          ? 'font-semibold text-emerald-600'
                          : 'text-slate-500'
                      }
                    >
                      {apiSource === 'server' ? 'API 서버 연동' : '로컬 모드'}
                    </span>
                  </p>
                </div>
              </div>

              {/* 실전 풀이 <-> 약점 진단 대시보드 전환 탭 */}
              <div
                className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5"
                role="tablist"
                aria-label="메인 화면 전환"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === 'workspace'}
                  onClick={() => setActiveView('workspace')}
                  className={[
                    'touch-target inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold transition-colors',
                    activeView === 'workspace'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900',
                  ].join(' ')}
                >
                  <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>실전 풀이</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeView === 'dashboard'}
                  onClick={handleOpenDashboard}
                  className={[
                    'touch-target inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold transition-colors',
                    activeView === 'dashboard'
                      ? 'bg-white text-indigo-700 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900',
                  ].join(' ')}
                >
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>약점 · 복습</span>
                  {bookmarks.length > 0 && (
                    <span className="rounded-full bg-indigo-100 px-1.5 py-0.2 text-[10px] font-extrabold text-indigo-700 tabular-nums">
                      {bookmarks.length}
                    </span>
                  )}
                </button>
              </div>

              {activeView === 'workspace' && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setIsBankOpen(true)}
                    className="touch-target inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <ListFilter className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>문항 목록 ({questions.length})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMoveQuestion(currentIdx - 1)}
                    disabled={currentIdx === 0}
                    aria-label="이전 문항"
                    className="touch-target inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-slate-700 hover:bg-slate-50 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <label htmlFor="question-select" className="sr-only">
                    기출 문항 선택
                  </label>
                  <select
                    id="question-select"
                    value={currentIdx}
                    onChange={(e) => handleMoveQuestion(Number(e.target.value))}
                    className="touch-target rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 sm:text-sm"
                  >
                    {dropdownGroups.map((group) => (
                      <optgroup
                        key={group.label}
                        label={`${group.label} (${group.items.length}문항)`}
                      >
                        {group.items.map(({ q, idx }) => {
                          const s = sessions[q.id];
                          let statusMark = '';
                          if (s?.mode === 'review') {
                            const expected =
                              s.gradedAnswer?.correctChoice ??
                              QUESTION_ANSWERS[q.id]?.correctChoice;
                            statusMark =
                              expected && s.selectedChoice === expected
                                ? ' [정답]'
                                : ' [오답]';
                          }
                          return (
                            <option key={q.id} value={idx}>
                              {q.examYear} {q.examType} [{SUBJECT_LABELS[q.subject]}] #
                              {String(q.questionNum).padStart(2, '0')} (
                              {MATERIAL_TYPE_LABELS[q.materialType]}){statusMark}
                            </option>
                          );
                        })}
                      </optgroup>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleMoveQuestion(currentIdx + 1)}
                    disabled={currentIdx === questions.length - 1}
                    aria-label="다음 문항"
                    className="touch-target inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-slate-700 hover:bg-slate-50 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {/* 우측: 풀이 화면 전용 모드 배지 + 2분 30초 목표 타이머 + 복습 큐 담기 + 채점 버튼 */}
            {activeView === 'workspace' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleCurrentBookmark}
                  aria-pressed={isCurrentBookmarked}
                  title="에빙하우스 오답 복습 큐에 저장/해제"
                  className={[
                    'touch-target inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                    isCurrentBookmarked
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                  ].join(' ')}
                >
                  {isCurrentBookmarked ? (
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden lg:inline">
                    {isCurrentBookmarked ? '복습 큐 저장됨' : '복습 큐 담기'}
                  </span>
                </button>

                <span
                  className={[
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold',
                    currentSession.mode === 'practice'
                      ? 'bg-slate-900 text-white'
                      : 'bg-indigo-100 text-indigo-800',
                  ].join(' ')}
                >
                  {currentSession.mode === 'practice'
                    ? '실전 모드'
                    : '복습 모드'}
                </span>

                <div
                  role="timer"
                  aria-live="off"
                  className={[
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-sm font-bold tabular-nums transition-colors',
                    isOverTime
                      ? 'border-rose-300 bg-rose-50 text-rose-700'
                      : 'border-slate-200 bg-slate-50 text-slate-800',
                  ].join(' ')}
                >
                  {isOverTime ? (
                    <AlertTriangle
                      className="h-4 w-4 text-rose-600"
                      aria-hidden="true"
                    />
                  ) : (
                    <Clock
                      className="h-4 w-4 text-slate-500"
                      aria-hidden="true"
                    />
                  )}
                  <span>{formatTimer(currentSession.elapsedSec)}</span>
                  <span className="text-[11px] font-medium opacity-70">
                    / 02:30
                  </span>

                  {currentSession.mode === 'practice' && (
                    <button
                      type="button"
                      onClick={() => setIsTimerPaused((p) => !p)}
                      aria-label={
                        isTimerPaused ? '타이머 재개' : '타이머 일시정지'
                      }
                      className="ml-0.5 inline-flex h-6 w-6 items-center justify-center rounded-md hover:bg-slate-200/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                    >
                      {isTimerPaused ? (
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleResetQuestion}
                  aria-label="현재 문항 초기화"
                  title="현재 문항 풀이 기록 및 필기 초기화"
                  className="touch-target inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">다시 풀기</span>
                </button>

                {currentSession.mode === 'practice' ? (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSubmitGrade}
                    className="touch-target inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:text-sm"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    {isSubmitting ? '채점 중...' : '채점 및 복습'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      handleMoveQuestion(
                        currentIdx < questions.length - 1 ? currentIdx + 1 : 0,
                      )
                    }
                    className="touch-target inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 sm:text-sm"
                  >
                    <BookOpenCheck className="h-4 w-4" aria-hidden="true" />
                    {currentIdx < questions.length - 1
                      ? '다음 문항 풀기'
                      : '1번 문항으로'}
                  </button>
                )}
              </div>
            )}
          </div>
        </header>

        {/* 태블릿 스타일러스(Apple Pencil / S Pen) & PC 필기 툴바 (실전 풀이 화면 전용) */}
        {activeView === 'workspace' && (
          <InkToolbar
            mode={currentSession.mode}
            inkSettings={inkSettings}
            showInkOverlay={showInkOverlay}
            passageStrokeCount={currentCanvas.passageStrokes.length}
            onChangeSettings={setInkSettings}
            onToggleShowInk={() => setShowInkOverlay((v) => !v)}
            onUndoPassage={handleUndoPassageStroke}
            onClearPassage={handleClearPassageStrokes}
          />
        )}

        {statusNotice && (
          <div
            role="status"
            className="safe-x border-b border-amber-200 bg-amber-50 py-1.5 text-center text-xs font-medium text-amber-900"
          >
            {statusNotice}
          </div>
        )}
      </div>

      {/* 화면 분기: 약점 진단 대시보드 vs 태블릿 2단 분할 실전 워크스페이스 */}
      {activeView === 'dashboard' ? (
        <main className="flex-1 overflow-y-auto">
          <Suspense
            fallback={
              <div className="flex h-64 items-center justify-center text-sm font-semibold text-slate-500">
                약점 진단 대시보드 불러오는 중...
              </div>
            }
          >
            <WeaknessDashboard
              questions={questions}
              summary={weaknessSummary}
              bookmarks={bookmarks}
              apiSource={apiSource}
              isLoading={isDashboardLoading}
              onRefresh={() => void refreshDashboardData()}
              onOpenQuestion={handleOpenQuestionFromDashboard}
              onAddBookmark={(q, memo) => void handleAddBookmark(q, memo)}
              onAdvanceReview={(qId, remembered) =>
                void handleAdvanceBookmarkReview(qId, remembered)
              }
              onDeleteBookmark={(qId) => void handleDeleteBookmark(qId)}
            />
          </Suspense>
        </main>
      ) : (
        <main className="safe-x safe-bottom mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-3 pt-3 md:h-[calc(100dvh-108px)] md:flex-row md:overflow-hidden">
        {/* 좌측 패널 (58%): 발문, 보고서/보기, 통계표/그래프 + 문서 고정 Canvas 오버레이 */}
        <section
          aria-label="문항 지문 및 자료 영역"
          className="md:w-[58%] md:overflow-y-auto md:pr-1"
        >
          <div
            ref={passageHostRef}
            className={[
              'relative flex flex-col gap-3 pb-4',
              inkSettings.inputMode === 'draw' &&
              currentSession.mode === 'practice'
                ? 'ink-surface-active'
                : 'ink-surface-auto',
            ].join(' ')}
          >
            {/* 지문·표 스크롤 컨테이너에 고정되는 투명 HTML5 Canvas 필기 오버레이 */}
            <InkCanvasLayer
              variant="overlay"
              hostRef={passageHostRef}
              strokes={currentCanvas.passageStrokes}
              inkSettings={inkSettings}
              visible={showInkOverlay}
              readOnly={currentSession.mode === 'review'}
              ariaLabel="지문 및 통계표 위 펜 필기 오버레이"
              onAddStroke={handleAddPassageStroke}
              onEraseStrokeIds={handleErasePassageStrokes}
            />

            {/* 문항 메타데이터 및 발문 카드 */}
            <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                    {currentQuestion.examYear} {currentQuestion.examType} #
                    {String(currentQuestion.questionNum).padStart(2, '0')}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-bold ${SUBJECT_BADGE_STYLES[currentQuestion.subject]}`}
                  >
                    {SUBJECT_LABELS[currentQuestion.subject]}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {MATERIAL_TYPE_LABELS[currentQuestion.materialType]}
                  </span>
                  {currentQuestion.calcTypes.map((code) => (
                    <span
                      key={code}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                    >
                      #{CALC_TYPE_LABELS[code]}
                    </span>
                  ))}
                </div>

                {hasHighlights && (
                  <button
                    type="button"
                    onClick={handleClearHighlights}
                    className="relative z-30 inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                  >
                    <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
                    하이라이트 지우기
                  </button>
                )}
              </div>

              <p className="text-base leading-relaxed font-semibold text-slate-900 break-keep">
                {currentQuestion.prompt}
              </p>

              {/* 현재 모드·입력 설정에 맞춘 인터랙션 안내 */}
              <p className="mt-2 text-xs text-slate-500">
                {currentSession.mode === 'review'
                  ? '복습 팁: 표나 그래프에서 수치 2개를 차례로 탭하면 우측 어림산 검증기에서 정확한 증감률(%)과 비중을 비교합니다.'
                  : inkSettings.inputMode === 'draw'
                    ? '직접 필기 모드: 마우스나 손가락으로 지문·통계표 위에 바로 밑줄과 동그라미를 그릴 수 있습니다.'
                    : '펜 자동 모드: 애플펜슬/S펜을 대면 바로 필기되며, 손가락(터치)으로는 행·열 하이라이트와 수치 복사가 동작합니다.'}
              </p>
            </article>

            {/* 보고서 / <보기> 블록 (XSS 방지를 위해 순수 텍스트 노드로 렌더링) */}
            {currentQuestion.reportBlocks &&
              currentQuestion.reportBlocks.length > 0 && (
                <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                  {currentQuestion.reportTitle && (
                    <h2 className="mb-2 text-sm font-bold text-slate-900">
                      {currentQuestion.reportTitle}
                    </h2>
                  )}
                  <ul className="space-y-1.5 text-sm leading-relaxed text-slate-800">
                    {currentQuestion.reportBlocks.map((block, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        {block.label && (
                          <span className="shrink-0 font-bold text-indigo-700">
                            {block.label}
                          </span>
                        )}
                        <span className="break-keep">{block.text}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              )}

            {/* 통계표 렌더링 */}
            {currentQuestion.tableData && (
              <StatisticalTable
                tableData={currentQuestion.tableData}
                mode={currentSession.mode}
                highlightedRows={currentSession.highlightedRows}
                highlightedCols={currentSession.highlightedCols}
                comparePair={currentSession.comparePair}
                onToggleRow={handleToggleRow}
                onToggleCol={handleToggleCol}
                onSelectValue={handleSelectValue}
              />
            )}

            {/* 그래프 렌더링 */}
            {currentQuestion.chartData && (
              <ChartViewer
                chartData={currentQuestion.chartData}
                mode={currentSession.mode}
                comparePair={currentSession.comparePair}
                onSelectValue={handleSelectValue}
              />
            )}
          </div>
        </section>

        {/* 우측 패널 (42%): 선지 ①~⑤ + 자유 필기 계산 패드 / 복습 검증기 */}
        <aside
          aria-label="선지 및 계산 도구 영역"
          className="flex flex-col gap-3 md:w-[42%] md:overflow-y-auto md:pl-1"
        >
          <ChoicePanel
            choices={currentQuestion.choices}
            mode={currentSession.mode}
            selectedChoice={currentSession.selectedChoice}
            correctChoice={revealedAnswer?.correctChoice ?? null}
            choiceMarks={currentSession.choiceMarks}
            onSelectChoice={handleSelectChoice}
            onToggleMark={handleToggleMark}
          />

          <ScratchpadPanel
            mode={currentSession.mode}
            hasNumericMaterial={Boolean(
              currentQuestion.tableData || currentQuestion.chartData,
            )}
            elapsedSec={currentSession.elapsedSec}
            targetSec={TARGET_TIME_SEC}
            selectedChoice={currentSession.selectedChoice}
            choiceEvents={currentSession.choiceEvents}
            copiedValues={currentSession.copiedValues}
            scratchpadNote={currentSession.scratchpadNote}
            comparePair={currentSession.comparePair}
            answer={revealedAnswer}
            inkSettings={inkSettings}
            passageStrokeCount={currentCanvas.passageStrokes.length}
            scratchpadStrokes={currentCanvas.scratchpadStrokes}
            onAddScratchpadStroke={handleAddScratchpadStroke}
            onEraseScratchpadStrokes={handleEraseScratchpadStrokes}
            onUndoScratchpadStroke={handleUndoScratchpadStroke}
            onChangeNote={(note) =>
              updateCurrentSession((prev) => ({
                ...prev,
                scratchpadNote: note,
              }))
            }
            onInsertValueToNote={handleInsertValueToNote}
            onRemoveCopiedValue={handleRemoveCopiedValue}
            onClearScratchpad={handleClearScratchpadAll}
            onSwapCompare={() =>
              updateCurrentSession((prev) => ({
                ...prev,
                comparePair: [prev.comparePair[1], prev.comparePair[0]],
              }))
            }
            onClearCompare={() =>
              updateCurrentSession((prev) => ({
                ...prev,
                comparePair: [null, null],
              }))
            }
          />
        </aside>
        </main>
      )}

      {/* 연도별·시험 종류별·자료 유형별 기출 문항 탐색 드로어 */}
      <QuestionBankDrawer
        isOpen={isBankOpen}
        questions={questions}
        currentQuestionId={currentQuestion.id}
        sessions={sessions}
        bookmarks={bookmarks}
        onClose={() => setIsBankOpen(false)}
        onSelectQuestion={handleOpenQuestionFromDashboard}
      />
    </div>
  );
}
