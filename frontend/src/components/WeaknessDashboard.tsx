import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  RefreshCw,
  RotateCcw,
  Target,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  EBBINGHAUS_STAGES,
  MATERIAL_TYPE_LABELS,
  SUBJECT_LABELS,
  type BookmarkItem,
  type Question,
  type WeaknessSummary,
} from '../types/psat';
import type { ApiSource } from '../api/psatApi';

interface WeaknessDashboardProps {
  questions: Question[];
  summary: WeaknessSummary;
  bookmarks: BookmarkItem[];
  apiSource: ApiSource;
  isLoading: boolean;
  onRefresh: () => void;
  onOpenQuestion: (questionId: number) => void;
  onAddBookmark: (question: Question, memo: string) => void;
  onAdvanceReview: (questionId: number, remembered: boolean) => void;
  onDeleteBookmark: (questionId: number) => void;
}

function formatSecLabel(sec: number): string {
  const rounded = Math.round(sec);
  const m = Math.floor(rounded / 60);
  const s = rounded % 60;
  return `${m}분 ${String(s).padStart(2, '0')}초`;
}

/**
 * Phase 4 약점 진단 대시보드 (Recharts) + 에빙하우스 망각곡선 오답 복습 큐
 */
export function WeaknessDashboard({
  questions,
  summary,
  bookmarks,
  apiSource,
  isLoading,
  onRefresh,
  onOpenQuestion,
  onAddBookmark,
  onAdvanceReview,
  onDeleteBookmark,
}: WeaknessDashboardProps) {
  const [selectedAddId, setSelectedAddId] = useState<number>(
    questions[0]?.id ?? 1,
  );
  const [newMemo, setNewMemo] = useState('');

  // 시간 잡아먹는 취약 유형 판별 (평균 150초 초과 & 정답률 60% 미만)
  const severeWeakCalc = summary.byCalcType.filter((c) => c.isWeak);
  const severeWeakMat = summary.byMaterialType.filter((m) => m.isWeak);
  const priorityCategory =
    severeWeakCalc[0] ??
    severeWeakMat[0] ??
    summary.byCalcType[0] ??
    summary.byMaterialType[0] ??
    null;

  const dueCount = bookmarks.filter((b) => b.dueToday).length;

  const handleOpenWeakQuestion = () => {
    if (!priorityCategory) {
      if (questions[0]) onOpenQuestion(questions[0].id);
      return;
    }
    const matched = questions.find(
      (q) =>
        q.materialType === priorityCategory.code ||
        q.calcTypes.includes(priorityCategory.code as Question['calcTypes'][number]),
    );
    onOpenQuestion(matched?.id ?? questions[0]?.id ?? 1);
  };

  const handleQuickAddBookmark = () => {
    const q = questions.find((item) => item.id === selectedAddId);
    if (!q) return;
    onAddBookmark(q, newMemo.trim());
    setNewMemo('');
  };

  return (
    <div className="safe-x safe-bottom mx-auto w-full max-w-[1440px] space-y-4 py-4">
      {/* 상단 타이틀 & 데이터 출처 배지 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
            약점 진단 대시보드 · 에빙하우스 복습 큐
          </h2>
          <p className="text-xs text-slate-500">
            자료 유형별·계산 유형별 소요 시간과 정답률을 분석하고 1·3·7·14·30일 주기로 오답을 관리합니다.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={[
              'rounded-full px-2.5 py-1 text-xs font-bold',
              apiSource === 'server'
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-slate-200 text-slate-700',
            ].join(' ')}
          >
            {apiSource === 'server'
              ? 'EC2 Spring Boot + Supabase 실데이터'
              : '로컬 세션 집계 (오프라인 모드)'}
          </span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="touch-target inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            새로고침
          </button>
        </div>
      </div>

      {/* KPI 요약 카드 4종 */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <TrendingUp className="h-4 w-4 text-indigo-600" aria-hidden="true" />
            누적 풀이 기록
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 tabular-nums">
            {summary.totalAttempts}
            <span className="ml-1 text-sm font-semibold text-slate-500">회</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            정답 {summary.totalCorrect}건
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Target className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            전체 정답률
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 tabular-nums">
            {summary.overallAccuracyPct.toFixed(1)}
            <span className="ml-0.5 text-sm font-semibold text-slate-500">%</span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            목표 기준 80% 이상
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <Clock className="h-4 w-4 text-amber-600" aria-hidden="true" />
            평균 소요 시간
          </div>
          <div
            className={[
              'mt-1.5 text-2xl font-extrabold tabular-nums',
              summary.overallAvgTimeSec > 150
                ? 'text-rose-600'
                : 'text-slate-900',
            ].join(' ')}
          >
            {formatSecLabel(summary.overallAvgTimeSec)}
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            PSAT 목표: 2분 30초(150초)
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
            <CalendarClock
              className="h-4 w-4 text-indigo-600"
              aria-hidden="true"
            />
            에빙하우스 복습 큐
          </div>
          <div className="mt-1.5 text-2xl font-extrabold text-slate-900 tabular-nums">
            {bookmarks.length}
            <span className="ml-1 text-sm font-semibold text-slate-500">문항</span>
          </div>
          <p className="mt-0.5 text-xs font-semibold text-indigo-600">
            오늘 복습 예정 {dueCount}건
          </p>
        </div>
      </div>

      {/* 시간 잡아먹는 취약 유형 자동 진단 배너 */}
      {summary.totalAttempts > 0 && priorityCategory && (
        <section
          aria-label="취약 유형 자동 진단"
          className={[
            'flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 shadow-xs',
            priorityCategory.isWeak
              ? 'border-rose-200 bg-rose-50/80'
              : 'border-indigo-200 bg-indigo-50/70',
          ].join(' ')}
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className={[
                'mt-0.5 h-5 w-5 shrink-0',
                priorityCategory.isWeak ? 'text-rose-600' : 'text-indigo-600',
              ].join(' ')}
              aria-hidden="true"
            />
            <div>
              <h3
                className={[
                  'text-sm font-bold',
                  priorityCategory.isWeak ? 'text-rose-900' : 'text-indigo-950',
                ].join(' ')}
              >
                {priorityCategory.isWeak
                  ? `시간 잡아먹는 취약 유형 경고: [${priorityCategory.label}]`
                  : `집중 보완 추천 유형: [${priorityCategory.label}]`}
              </h3>
              <p className="mt-0.5 text-xs text-slate-700">
                현재 정답률 <strong>{priorityCategory.accuracyPct.toFixed(1)}%</strong> · 평균 소요 시간{' '}
                <strong>{Math.round(priorityCategory.avgTimeSec)}초</strong> ({priorityCategory.attempts}회 풀이).
                {priorityCategory.isWeak
                  ? ' 목표 시간(150초)을 초과하면서 정답률이 60% 미만입니다. 어림산 검증기로 풀이 전략을 교정하세요.'
                  : ' 해당 유형 문항을 반복 훈련해 2분 30초 이내 안정권으로 끌어올려 보세요.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenWeakQuestion}
            className="touch-target inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-800"
          >
            취약 유형 문항 열기
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </section>
      )}

      {/* Recharts 시각화 2단 그리드 */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* 차트 1: 자료 유형별 정답률(%) 및 평균 소요시간(초) */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">
              자료 유형별 정답률(%) & 평균 소요 시간(초)
            </h3>
            <p className="text-xs text-slate-500">
              통계표형 · 그래프형 · 보고서+표 결합형별 실전 성과 비교
            </p>
          </div>

          {summary.byMaterialType.length === 0 ? (
            <div className="flex h-[250px] flex-col items-center justify-center rounded-lg bg-slate-50 text-center text-xs text-slate-500">
              <p className="font-semibold">아직 채점된 풀이 기록이 없습니다.</p>
              <p className="mt-1">
                실전 풀이 탭에서 문항을 채점하면 자료 유형별 통계 차트가 자동으로 그려집니다.
              </p>
            </div>
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary.byMaterialType}
                  margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#334155' }} />
                  <YAxis
                    yAxisId="left"
                    domain={[0, 100]}
                    tick={{ fontSize: 11, fill: '#4f46e5' }}
                    unit="%"
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11, fill: '#d97706' }}
                    unit="초"
                  />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar
                    yAxisId="left"
                    dataKey="accuracyPct"
                    name="정답률(%)"
                    fill="#4f46e5"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                  <Bar
                    yAxisId="right"
                    dataKey="avgTimeSec"
                    name="평균 소요(초)"
                    fill="#f59e0b"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* 차트 2: 계산 유형별 평균 소요 시간 vs 150초 목표선 */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-slate-900">
              계산 유형별 소요 시간(초) vs 150초 목표선
            </h3>
            <p className="text-xs text-slate-500">
              붉은 막대는 2분 30초(150초) 초과 및 정답률 60% 미만인 최우선 복습 대상입니다.
            </p>
          </div>

          {summary.byCalcType.length === 0 ? (
            <div className="flex h-[250px] flex-col items-center justify-center rounded-lg bg-slate-50 text-center text-xs text-slate-500">
              <p className="font-semibold">계산 유형별 집계 데이터가 아직 없습니다.</p>
              <p className="mt-1">
                문항을 1개 이상 채점하면 증가율·비중·가중평균 등 세부 취약도가 표시됩니다.
              </p>
            </div>
          ) : (
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={summary.byCalcType}
                  margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#334155' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit="초" />
                  <Tooltip />
                  <ReferenceLine
                    y={150}
                    stroke="#dc2626"
                    strokeDasharray="4 4"
                    label={{
                      value: '목표 150초',
                      position: 'insideTopRight',
                      fill: '#dc2626',
                      fontSize: 11,
                    }}
                  />
                  <Bar
                    dataKey="avgTimeSec"
                    name="평균 소요(초)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={44}
                  >
                    {summary.byCalcType.map((entry) => (
                      <Cell
                        key={entry.code}
                        fill={
                          entry.isWeak
                            ? '#e11d48'
                            : entry.avgTimeSec > 150
                              ? '#f59e0b'
                              : '#0ea5e9'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* 에빙하우스 망각곡선 오답 복습 큐 */}
      <section
        aria-label="에빙하우스 망각곡선 오답 복습 큐"
        className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <BookmarkCheck
                className="h-4 w-4 text-indigo-600"
                aria-hidden="true"
              />
              에빙하우스 망각곡선 오답 복습 큐 (1일 → 3일 → 7일 → 14일 → 30일)
            </h3>
            <p className="text-xs text-slate-500">
              틀린 문항이나 헷갈린 문항을 등록해 두고, 복습 완료 시 자동으로 다음 복습 예정일을 계산합니다.
            </p>
          </div>
        </div>

        {/* 빠른 복습 큐 등록 바 */}
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2.5">
          <label htmlFor="bookmark-q-select" className="sr-only">
            복습 큐에 추가할 문항 선택
          </label>
          <select
            id="bookmark-q-select"
            value={selectedAddId}
            onChange={(e) => setSelectedAddId(Number(e.target.value))}
            className="touch-target rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
          >
            {questions.map((q) => (
              <option key={q.id} value={q.id}>
                {q.examYear} {q.examType} [{SUBJECT_LABELS[q.subject]}] #
                {String(q.questionNum).padStart(2, '0')} (
                {MATERIAL_TYPE_LABELS[q.materialType]})
              </option>
            ))}
          </select>

          <input
            type="text"
            value={newMemo}
            onChange={(e) => setNewMemo(e.target.value)}
            placeholder="오답 포인트 메모 (예: 영남권 비중 변화로 증가율 비교하기)"
            className="touch-target min-w-[220px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />

          <button
            type="button"
            onClick={handleQuickAddBookmark}
            className="touch-target rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700"
          >
            복습 큐에 추가
          </button>
        </div>

        {bookmarks.length === 0 ? (
          <div className="rounded-lg bg-slate-50 py-8 text-center text-xs text-slate-500">
            아직 등록된 복습 문항이 없습니다. 위에서 문항을 추가하거나 실전 풀이 채점 후 &lsquo;복습 큐 담기&rsquo;를 눌러보세요.
          </div>
        ) : (
          <div className="space-y-2.5">
            {bookmarks.map((item) => (
              <article
                key={item.questionId}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 md:flex-row md:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                      {item.examYear} {item.examType} #
                      {String(item.questionNum).padStart(2, '0')}
                    </span>
                    <span className="rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                      {MATERIAL_TYPE_LABELS[item.materialType]}
                    </span>
                    <span
                      className={[
                        'rounded-full px-2 py-0.5 text-[11px] font-bold',
                        item.dueToday
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800',
                      ].join(' ')}
                    >
                      {item.dueToday
                        ? '오늘 복습 예정'
                        : `다음 복습: ${item.nextReviewDate}`}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-slate-800">
                    {item.prompt}
                  </p>

                  {item.memo && (
                    <p className="rounded bg-white px-2.5 py-1 text-xs text-slate-600">
                      메모: {item.memo}
                    </p>
                  )}

                  {/* 에빙하우스 5단계 진행 바 */}
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    {EBBINGHAUS_STAGES.map((stage) => {
                      const reached = item.reviewStage >= stage;
                      const current = item.reviewStage === stage;
                      return (
                        <span
                          key={stage}
                          className={[
                            'rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums',
                            current
                              ? 'bg-indigo-600 text-white'
                              : reached
                                ? 'bg-indigo-100 text-indigo-700'
                                : 'bg-slate-200 text-slate-500',
                          ].join(' ')}
                        >
                          D+{stage}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* 복습 액션 버튼 */}
                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenQuestion(item.questionId)}
                    className="touch-target rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    문항 풀기
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdvanceReview(item.questionId, true)}
                    className="touch-target inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    복습 완료
                  </button>
                  <button
                    type="button"
                    onClick={() => onAdvanceReview(item.questionId, false)}
                    title="다시 틀렸을 경우 1일차로 리셋"
                    className="touch-target inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-800 hover:bg-amber-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    1일차 리셋
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBookmark(item.questionId)}
                    aria-label="복습 큐에서 삭제"
                    className="touch-target inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
