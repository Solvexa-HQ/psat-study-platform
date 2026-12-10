import { QUESTION_ANSWERS, SEED_QUESTIONS } from '../data/seedQuestions';
import {
  CALC_TYPE_LABELS,
  EBBINGHAUS_STAGES,
  MATERIAL_TYPE_LABELS,
  type BookmarkItem,
  type CategoryStat,
  type ChoiceEvent,
  type InkStroke,
  type Question,
  type QuestionAnswer,
  type QuestionSessionState,
  type WeaknessSummary,
} from '../types/psat';

const RAW_API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
const API_BASE_URL = RAW_API_BASE.replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 6000;
const TARGET_TIME_SEC = 150;
const WEAK_ACCURACY_THRESHOLD = 60;

export type ApiSource = 'server' | 'local';

export function hasConfiguredApiBase(): boolean {
  return API_BASE_URL.length > 0;
}

export interface QuestionsLoadResult {
  questions: Question[];
  source: ApiSource;
}

export interface AttemptSubmitPayload {
  questionId: number;
  selectedChoice: (1 | 2 | 3 | 4 | 5) | null;
  timeSpentSec: number;
  choiceEvents: ChoiceEvent[];
  passageStrokes: InkStroke[];
  scratchpadStrokes: InkStroke[];
  scratchpadNote: string;
}

export interface AttemptSubmitResult {
  answer: QuestionAnswer | null;
  logId: string | null;
  source: ApiSource;
  notice?: string;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS,
  );
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function round1(val: number): number {
  return Math.round(val * 10) / 10;
}

function formatIsoDate(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * 로컬 풀이 세션 기반 약점 진단 통계 계산 (서버 오프라인 폴백용)
 */
export function computeLocalWeakness(
  questions: Question[],
  sessions: Record<number, QuestionSessionState>,
): WeaknessSummary {
  const matAgg = new Map<
    string,
    { attempts: number; correct: number; timeSum: number }
  >();
  const calcAgg = new Map<
    string,
    { attempts: number; correct: number; timeSum: number }
  >();

  let totalAttempts = 0;
  let totalCorrect = 0;
  let totalTime = 0;

  questions.forEach((q) => {
    const s = sessions[q.id];
    if (!s || s.mode !== 'review') return;

    const expected =
      s.gradedAnswer?.correctChoice ?? QUESTION_ANSWERS[q.id]?.correctChoice;
    const isCorrect = Boolean(expected && s.selectedChoice === expected);

    totalAttempts += 1;
    if (isCorrect) totalCorrect += 1;
    totalTime += s.elapsedSec;

    const mPrev = matAgg.get(q.materialType) ?? {
      attempts: 0,
      correct: 0,
      timeSum: 0,
    };
    matAgg.set(q.materialType, {
      attempts: mPrev.attempts + 1,
      correct: mPrev.correct + (isCorrect ? 1 : 0),
      timeSum: mPrev.timeSum + s.elapsedSec,
    });

    q.calcTypes.forEach((code) => {
      const cPrev = calcAgg.get(code) ?? {
        attempts: 0,
        correct: 0,
        timeSum: 0,
      };
      calcAgg.set(code, {
        attempts: cPrev.attempts + 1,
        correct: cPrev.correct + (isCorrect ? 1 : 0),
        timeSum: cPrev.timeSum + s.elapsedSec,
      });
    });
  });

  const toStats = (
    map: Map<string, { attempts: number; correct: number; timeSum: number }>,
    labels: Record<string, string>,
  ): CategoryStat[] =>
    Array.from(map.entries())
      .map(([code, v]) => {
        const accuracyPct =
          v.attempts > 0 ? round1((v.correct * 100) / v.attempts) : 0;
        const avgTimeSec = v.attempts > 0 ? round1(v.timeSum / v.attempts) : 0;
        return {
          code,
          label: labels[code] ?? code,
          attempts: v.attempts,
          correctCount: v.correct,
          accuracyPct,
          avgTimeSec,
          isWeak:
            avgTimeSec > TARGET_TIME_SEC &&
            accuracyPct < WEAK_ACCURACY_THRESHOLD,
        };
      })
      .sort((a, b) => a.accuracyPct - b.accuracyPct || b.avgTimeSec - a.avgTimeSec);

  return {
    totalAttempts,
    totalCorrect,
    overallAccuracyPct:
      totalAttempts > 0 ? round1((totalCorrect * 100) / totalAttempts) : 0,
    overallAvgTimeSec:
      totalAttempts > 0 ? round1(totalTime / totalAttempts) : 0,
    byMaterialType: toStats(matAgg, MATERIAL_TYPE_LABELS),
    byCalcType: toStats(calcAgg, CALC_TYPE_LABELS),
  };
}

/**
 * Spring Boot 백엔드에서 기출 문항 목록 조회 (미설정/오프라인 시 로컬 시드 폴백)
 */
export async function fetchQuestionsWithFallback(): Promise<QuestionsLoadResult> {
  if (!API_BASE_URL) {
    return { questions: SEED_QUESTIONS, source: 'local' };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/questions`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { questions: SEED_QUESTIONS, source: 'local' };
    }
    const data = (await res.json()) as Question[];
    if (Array.isArray(data) && data.length > 0) {
      return {
        questions: data.map((q) => ({
          ...q,
          subject: q.subject ?? 'DATA_INTERP',
        })),
        source: 'server',
      };
    }
    return { questions: SEED_QUESTIONS, source: 'local' };
  } catch {
    return { questions: SEED_QUESTIONS, source: 'local' };
  }
}

/**
 * 서버 측 채점 및 행동 로그·필기 저장 요청 (절전/오프라인 시 로컬 채점 폴백)
 */
export async function submitAttemptWithFallback(
  payload: AttemptSubmitPayload,
): Promise<AttemptSubmitResult> {
  if (!API_BASE_URL) {
    return {
      answer: QUESTION_ANSWERS[payload.questionId] ?? null,
      logId: null,
      source: 'local',
    };
  }

  try {
    const res = await fetchWithTimeout(`${API_BASE_URL}/api/attempts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const graded = (await res.json()) as {
      logId: string;
      questionId: number;
      correctChoice: 1 | 2 | 3 | 4 | 5;
      estimationTip: string;
      explanationLines: string[];
    };

    return {
      answer: {
        questionId: graded.questionId,
        correctChoice: graded.correctChoice,
        estimationTip: graded.estimationTip,
        explanationLines: Array.isArray(graded.explanationLines)
          ? graded.explanationLines
          : [],
      },
      logId: graded.logId,
      source: 'server',
    };
  } catch {
    return {
      answer: QUESTION_ANSWERS[payload.questionId] ?? null,
      logId: null,
      source: 'local',
      notice:
        '백엔드 서버가 절전 상태이거나 연결할 수 없어 로컬 채점 모드로 전환되었습니다.',
    };
  }
}

/**
 * 약점 진단 대시보드 집계 조회 (서버 우선 -> 오프라인 시 로컬 세션 집계)
 */
export async function fetchWeaknessWithFallback(
  questions: Question[],
  sessions: Record<number, QuestionSessionState>,
): Promise<{ summary: WeaknessSummary; source: ApiSource }> {
  if (API_BASE_URL) {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE_URL}/api/analytics/weakness`,
        {
          method: 'GET',
          headers: { Accept: 'application/json' },
        },
      );
      if (res.ok) {
        const data = (await res.json()) as WeaknessSummary;
        return { summary: data, source: 'server' };
      }
    } catch {
      // 로컬 집계로 폴백
    }
  }
  return { summary: computeLocalWeakness(questions, sessions), source: 'local' };
}

/**
 * 에빙하우스 오답 복습 큐 목록 조회
 */
export async function fetchBookmarksWithFallback(
  localBookmarks: BookmarkItem[],
): Promise<{ items: BookmarkItem[]; source: ApiSource }> {
  if (API_BASE_URL) {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/api/bookmarks`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const items = (await res.json()) as BookmarkItem[];
        return { items, source: 'server' };
      }
    } catch {
      // 로컬 큐로 폴백
    }
  }
  const today = formatIsoDate(0);
  return {
    items: localBookmarks.map((b) => ({
      ...b,
      dueToday: b.nextReviewDate <= today,
    })),
    source: 'local',
  };
}

/**
 * 오답 복습 큐 등록/메모 수정
 */
export async function upsertBookmarkWithFallback(
  question: Question,
  memo: string,
  localBookmarks: BookmarkItem[],
): Promise<{ items: BookmarkItem[]; source: ApiSource }> {
  if (API_BASE_URL) {
    try {
      const res = await fetchWithTimeout(`${API_BASE_URL}/api/bookmarks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ questionId: question.id, memo }),
      });
      if (res.ok) {
        const items = (await res.json()) as BookmarkItem[];
        return { items, source: 'server' };
      }
    } catch {
      // 로컬 폴백
    }
  }

  const existing = localBookmarks.find((b) => b.questionId === question.id);
  const stage = existing?.reviewStage ?? 1;
  const nextDate = existing?.nextReviewDate ?? formatIsoDate(0);
  const updated: BookmarkItem = {
    id: existing?.id ?? `local-bm-${question.id}`,
    questionId: question.id,
    examYear: question.examYear,
    examType: question.examType,
    subject: question.subject,
    questionNum: question.questionNum,
    materialType: question.materialType,
    prompt: question.prompt,
    memo,
    reviewStage: stage,
    nextReviewDate: nextDate,
    dueToday: nextDate <= formatIsoDate(0),
  };
  const rest = localBookmarks.filter((b) => b.questionId !== question.id);
  return { items: [updated, ...rest], source: 'local' };
}

/**
 * 에빙하우스 복습 단계 진행 (기억 성공 시 1 -> 3 -> 7 -> 14 -> 30일, 실패 시 1일 리셋)
 */
export async function advanceBookmarkReviewWithFallback(
  questionId: number,
  remembered: boolean,
  localBookmarks: BookmarkItem[],
): Promise<{ items: BookmarkItem[]; source: ApiSource }> {
  if (API_BASE_URL) {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE_URL}/api/bookmarks/${questionId}/review`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ remembered }),
        },
      );
      if (res.ok) {
        const items = (await res.json()) as BookmarkItem[];
        return { items, source: 'server' };
      }
    } catch {
      // 로컬 폴백
    }
  }

  const nextItems = localBookmarks.map((b) => {
    if (b.questionId !== questionId) return b;
    let nextStage = 1;
    if (remembered) {
      const idx = EBBINGHAUS_STAGES.indexOf(
        b.reviewStage as (typeof EBBINGHAUS_STAGES)[number],
      );
      nextStage =
        idx >= 0 && idx < EBBINGHAUS_STAGES.length - 1
          ? EBBINGHAUS_STAGES[idx + 1]
          : EBBINGHAUS_STAGES[EBBINGHAUS_STAGES.length - 1];
    }
    const nextDate = formatIsoDate(nextStage);
    return {
      ...b,
      reviewStage: nextStage,
      nextReviewDate: nextDate,
      dueToday: false,
    };
  });
  return { items: nextItems, source: 'local' };
}

/**
 * 오답 복습 큐에서 제거
 */
export async function deleteBookmarkWithFallback(
  questionId: number,
  localBookmarks: BookmarkItem[],
): Promise<{ items: BookmarkItem[]; source: ApiSource }> {
  if (API_BASE_URL) {
    try {
      const res = await fetchWithTimeout(
        `${API_BASE_URL}/api/bookmarks/${questionId}`,
        { method: 'DELETE' },
      );
      if (res.ok) {
        return {
          items: localBookmarks.filter((b) => b.questionId !== questionId),
          source: 'server',
        };
      }
    } catch {
      // 로컬 폴백
    }
  }
  return {
    items: localBookmarks.filter((b) => b.questionId !== questionId),
    source: 'local',
  };
}
