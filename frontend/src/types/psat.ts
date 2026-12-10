// PSAT 자료해석 플랫폼 프론트엔드 핵심 도메인 타입 정의
// docs/DATABASE_SCHEMA.md의 JSONB 구조 및 수직 분할(questions <-> question_answers) 설계와 정합성을 유지합니다.

export type PsatSubject = 'VERBAL_LOGIC' | 'DATA_INTERP' | 'SITUATIONAL';

export type MaterialType =
  | 'TABLE'
  | 'GRAPH'
  | 'REPORT_TABLE'
  | 'PASSAGE'
  | 'LEGAL_RULE'
  | 'PUZZLE_CASE';

export type CalcTypeCode =
  | 'GROWTH_RATE'
  | 'RATIO'
  | 'WEIGHTED_AVG'
  | 'TREND'
  | 'FRACTION_CMP'
  | 'READING_DETAIL'
  | 'INFERENCE'
  | 'LOGIC_ARG'
  | 'LEGAL_APPLY'
  | 'CONDITION_PUZZLE'
  | 'CALC_DECISION';

export interface TableHeaderCell {
  label: string;
  rowSpan?: number;
  colSpan?: number;
}

export interface TableCell {
  /** 화면 표시용 포맷 문자열 (예: "12,480", "24.5", "-") */
  display: string;
  /** 어림산 검증기 및 수치 복사 계산용 원시 숫자 (비수치 셀은 undefined) */
  numeric?: number;
  /** 단위 힌트 (예: "GWh", "%") */
  unit?: string;
}

export interface TableRow {
  rowLabel: string;
  isSummary?: boolean;
  cells: TableCell[];
}

export interface TableData {
  title: string;
  unit: string;
  /** 다단 병합 헤더 지원을 위한 2차원 배열 */
  headers: TableHeaderCell[][];
  /** 각 데이터 열에 대응하는 최종 리프 컬럼 라벨 (행/열 하이라이트 및 복사 라벨 생성용) */
  columnLabels: string[];
  rows: TableRow[];
  footnotes: string[];
}

export interface ChartSeries {
  id: string;
  name: string;
  color: string;
  values: number[];
}

export interface ChartData {
  title: string;
  unit: string;
  xLabels: string[];
  yMin: number;
  yMax: number;
  yStep: number;
  series: ChartSeries[];
  footnotes: string[];
}

export interface ReportBlock {
  label?: string;
  text: string;
}

export interface ChoiceItem {
  number: 1 | 2 | 3 | 4 | 5;
  text: string;
}

/** 문제 본문 모델 (정답/해설 미포함 — 사전 유출 방지) */
export interface Question {
  id: number;
  examYear: number;
  examType: '5급' | '7급' | '민경채';
  subject: PsatSubject;
  questionNum: number;
  materialType: MaterialType;
  calcTypes: CalcTypeCode[];
  prompt: string;
  reportTitle?: string;
  reportBlocks?: ReportBlock[];
  tableData?: TableData;
  chartData?: ChartData;
  choices: ChoiceItem[];
}

/** 수직 분할된 정답·해설 모델 (채점 시점에만 조회) */
export interface QuestionAnswer {
  questionId: number;
  correctChoice: 1 | 2 | 3 | 4 | 5;
  estimationTip: string;
  explanationLines: string[];
}

/** 선지 소거 상태 */
export type ChoiceMark = 'O' | 'X' | '?' | null;

/** 행동 로깅용 선지 선택/변경 이벤트 */
export interface ChoiceEvent {
  choice: 1 | 2 | 3 | 4 | 5;
  atSec: number;
}

/** 표/그래프에서 클릭해 추출한 수치 항목 */
export interface ExtractedValue {
  id: string;
  label: string;
  display: string;
  numeric: number;
}

/** 정규화(0.0~1.0) 비율 좌표 기반 단일 필기 포인트 */
export interface NormalizedPoint {
  x: number;
  y: number;
  /** 필압 (0.0 ~ 1.0) */
  p: number;
}

export type InkToolType = 'pen' | 'highlighter' | 'eraser';

/** 화면 회전·기기 변경에도 좌표가 유지되는 정규화 필기 스트로크 */
export interface InkStroke {
  id: string;
  tool: 'pen' | 'highlighter';
  color: string;
  /** 기준 캔버스 폭(1000px) 대비 스트로크 두께 */
  baseSize: number;
  opacity: number;
  simulatePressure: boolean;
  points: NormalizedPoint[];
}

/** 필기 툴바 상태 */
export interface InkSettings {
  tool: InkToolType;
  color: string;
  size: number;
  /** auto: 펜=즉시 필기, 손가락=스크롤/셀 선택(팜 리젝션) / draw: 마우스·터치도 필기 */
  inputMode: 'auto' | 'draw';
}

/** DB 수직 분할(solve_canvases)과 동일한 구조의 문항별 필기 저장소 */
export interface QuestionCanvasState {
  passageStrokes: InkStroke[];
  scratchpadStrokes: InkStroke[];
}

/** 문항별 사용자 풀이 세션 상태 (문항 이동 시 상태 보존) */
export interface QuestionSessionState {
  mode: 'practice' | 'review';
  elapsedSec: number;
  selectedChoice: (1 | 2 | 3 | 4 | 5) | null;
  choiceMarks: Record<number, ChoiceMark>;
  choiceEvents: ChoiceEvent[];
  highlightedRows: number[];
  highlightedCols: number[];
  copiedValues: ExtractedValue[];
  scratchpadNote: string;
  /** 복습 모드 어림산 검증기용 비교 대상 A/B */
  comparePair: [ExtractedValue | null, ExtractedValue | null];
  submittedAtSec: number | null;
  /** 서버 채점 시 반환된 정답·해설 (미연동 시 로컬 폴백) */
  gradedAnswer?: QuestionAnswer | null;
  /** 서버 저장 로그 ID (Spring Boot 채점 연동 시 채워짐) */
  serverLogId?: string | null;
}

export const SUBJECT_LABELS: Record<PsatSubject, string> = {
  VERBAL_LOGIC: '언어논리',
  DATA_INTERP: '자료해석',
  SITUATIONAL: '상황판단',
};

export const SUBJECT_BADGE_STYLES: Record<PsatSubject, string> = {
  VERBAL_LOGIC: 'bg-violet-100 text-violet-800',
  DATA_INTERP: 'bg-indigo-100 text-indigo-800',
  SITUATIONAL: 'bg-teal-100 text-teal-800',
};

export const CALC_TYPE_LABELS: Record<CalcTypeCode, string> = {
  GROWTH_RATE: '증가율 비교',
  RATIO: '비중 산출',
  WEIGHTED_AVG: '가중평균',
  TREND: '추세 판단',
  FRACTION_CMP: '분수 대소 비교',
  READING_DETAIL: '일치·부합',
  INFERENCE: '추론·함축',
  LOGIC_ARG: '논리·논증',
  LEGAL_APPLY: '법조문·규정 적용',
  CONDITION_PUZZLE: '조건 추리·배치',
  CALC_DECISION: '의사결정·계산',
};

export const MATERIAL_TYPE_LABELS: Record<MaterialType, string> = {
  TABLE: '통계표형',
  GRAPH: '그래프형',
  REPORT_TABLE: '보고서+표 결합형',
  PASSAGE: '제시문·논증형',
  LEGAL_RULE: '법조문·규정형',
  PUZZLE_CASE: '조건·퀴즈형',
};

export const EBBINGHAUS_STAGES = [1, 3, 7, 14, 30] as const;

export interface CategoryStat {
  code: string;
  label: string;
  attempts: number;
  correctCount: number;
  accuracyPct: number;
  avgTimeSec: number;
  isWeak: boolean;
}

export interface WeaknessSummary {
  totalAttempts: number;
  totalCorrect: number;
  overallAccuracyPct: number;
  overallAvgTimeSec: number;
  byMaterialType: CategoryStat[];
  byCalcType: CategoryStat[];
}

export interface BookmarkItem {
  id: string;
  questionId: number;
  examYear: number;
  examType: string;
  subject?: PsatSubject;
  questionNum: number;
  materialType: MaterialType;
  prompt: string;
  memo: string;
  reviewStage: number;
  nextReviewDate: string;
  dueToday: boolean;
}
