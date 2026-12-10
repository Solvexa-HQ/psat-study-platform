import { QUESTION_ANSWERS, SEED_QUESTIONS } from '../data/seedQuestions';
import type {
  ChoiceEvent,
  InkStroke,
  Question,
  QuestionAnswer,
} from '../types/psat';

const RAW_API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
const API_BASE_URL = RAW_API_BASE.replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 6000;

export type ApiSource = 'server' | 'local';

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
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/**
 * Spring Boot 백엔드에서 기출 문항 목록 조회
 * - VITE_API_BASE_URL 미설정 또는 EC2 절전/네트워크 장애 시 로컬 시드 6문항으로 즉시 폴백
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
      return { questions: data, source: 'server' };
    }
    return { questions: SEED_QUESTIONS, source: 'local' };
  } catch {
    return { questions: SEED_QUESTIONS, source: 'local' };
  }
}

/**
 * 서버 측 채점 및 행동 로그·필기 저장 요청
 * - EC2 서버 비활성화(절전) 또는 오프라인 상태에서도 무한 대기 없이 로컬 채점으로 폴백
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
