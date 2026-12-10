-- =============================================================================
-- Solvexa-HQ | PSAT 자료해석 실전 풀이 플랫폼 정규화 PostgreSQL (Supabase) 스키마
-- - 1NF~3NF 정규화 + 보안/성능 목적 수직 분할(questions <-> question_answers,
--   solve_logs <-> solve_canvases) + RLS 격리 적용
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. 사용자 테이블 (Phase 4 카카오 OAuth 2.0 확장 대비)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  kakao_id TEXT UNIQUE,
  nickname TEXT NOT NULL CHECK (char_length(nickname) BETWEEN 1 AND 50),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. 계산 유형 마스터 테이블 (N:M 다중 태그 집계용)
CREATE TABLE IF NOT EXISTS calc_types (
  code TEXT PRIMARY KEY,
  display_name TEXT NOT NULL
);

-- 3. 기출 문항 본문 테이블 (정답·해설 미포함 — 클라이언트 사전 유출 방지)
--    PSAT 3과목(VERBAL_LOGIC: 언어논리 / DATA_INTERP: 자료해석 / SITUATIONAL: 상황판단) 통합 지원
CREATE TABLE IF NOT EXISTS questions (
  id BIGINT PRIMARY KEY,
  exam_year SMALLINT NOT NULL CHECK (exam_year BETWEEN 2010 AND 2100),
  exam_type TEXT NOT NULL CHECK (exam_type IN ('5급', '7급', '민경채')),
  subject TEXT NOT NULL DEFAULT 'DATA_INTERP' CHECK (subject IN ('VERBAL_LOGIC', 'DATA_INTERP', 'SITUATIONAL')),
  question_num SMALLINT NOT NULL CHECK (question_num BETWEEN 1 AND 40),
  material_type TEXT NOT NULL CHECK (material_type IN ('TABLE', 'GRAPH', 'REPORT_TABLE', 'PASSAGE', 'LEGAL_RULE', 'PUZZLE_CASE')),
  prompt TEXT NOT NULL,
  report_title TEXT,
  report_blocks JSONB,
  table_data JSONB,
  chart_data JSONB,
  choices JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (exam_year, exam_type, subject, question_num)
);

-- 기존 v0.4~v0.6 테이블을 무손실 마이그레이션하기 위한 Idempotent ALTER 블록
ALTER TABLE questions
  ADD COLUMN IF NOT EXISTS subject TEXT NOT NULL DEFAULT 'DATA_INTERP';

ALTER TABLE questions DROP CONSTRAINT IF EXISTS questions_subject_check;
ALTER TABLE questions
  ADD CONSTRAINT questions_subject_check
  CHECK (subject IN ('VERBAL_LOGIC', 'DATA_INTERP', 'SITUATIONAL'));

ALTER TABLE questions DROP CONSTRAINT IF EXISTS questions_material_type_check;
ALTER TABLE questions
  ADD CONSTRAINT questions_material_type_check
  CHECK (material_type IN ('TABLE', 'GRAPH', 'REPORT_TABLE', 'PASSAGE', 'LEGAL_RULE', 'PUZZLE_CASE'));

ALTER TABLE questions DROP CONSTRAINT IF EXISTS questions_exam_year_exam_type_question_num_key;
ALTER TABLE questions DROP CONSTRAINT IF EXISTS questions_exam_year_exam_type_subject_question_num_key;
ALTER TABLE questions
  ADD CONSTRAINT questions_exam_year_exam_type_subject_question_num_key
  UNIQUE (exam_year, exam_type, subject, question_num);

-- 4. 수직 분할된 정답·해설 테이블 (RLS로 익명 조회 완전 차단 — Spring Boot 백엔드 전용)
CREATE TABLE IF NOT EXISTS question_answers (
  question_id BIGINT PRIMARY KEY REFERENCES questions(id) ON DELETE CASCADE,
  correct_choice SMALLINT NOT NULL CHECK (correct_choice BETWEEN 1 AND 5),
  estimation_tip TEXT NOT NULL,
  explanation_lines JSONB NOT NULL
);

-- 5. 문항 ↔ 계산 유형 다대다(N:M) 매핑 테이블
CREATE TABLE IF NOT EXISTS question_calc_types (
  question_id BIGINT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  calc_type_code TEXT NOT NULL REFERENCES calc_types(code) ON DELETE RESTRICT,
  PRIMARY KEY (question_id, calc_type_code)
);

-- 6. 경량 풀이 행동 로그 테이블 (약점 진단 대시보드 집계 쿼리 고속화)
CREATE TABLE IF NOT EXISTS solve_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id BIGINT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  selected_choice SMALLINT CHECK (selected_choice IS NULL OR selected_choice BETWEEN 1 AND 5),
  is_correct BOOLEAN NOT NULL,
  time_spent_sec INTEGER NOT NULL CHECK (time_spent_sec >= 0 AND time_spent_sec <= 7200),
  change_count SMALLINT NOT NULL DEFAULT 0 CHECK (change_count >= 0),
  choice_events JSONB NOT NULL DEFAULT '[]'::jsonb,
  used_canvas BOOLEAN NOT NULL DEFAULT FALSE,
  stroke_count INTEGER NOT NULL DEFAULT 0 CHECK (stroke_count >= 0),
  solved_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. 대용량 필기 스트로크 수직 분할 테이블 (solve_logs 1:1)
CREATE TABLE IF NOT EXISTS solve_canvases (
  log_id UUID PRIMARY KEY REFERENCES solve_logs(id) ON DELETE CASCADE,
  passage_strokes JSONB NOT NULL DEFAULT '[]'::jsonb,
  scratchpad_strokes JSONB NOT NULL DEFAULT '[]'::jsonb,
  scratchpad_note TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. 오답 스크랩 및 에빙하우스 망각곡선 복습 큐 테이블
CREATE TABLE IF NOT EXISTS user_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id BIGINT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  memo TEXT NOT NULL DEFAULT '',
  review_stage SMALLINT NOT NULL DEFAULT 1 CHECK (review_stage IN (1, 3, 7, 14, 30)),
  next_review_date DATE NOT NULL DEFAULT (CURRENT_DATE + 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, question_id)
);

-- 조회·집계 성능 인덱스
CREATE INDEX IF NOT EXISTS idx_solve_logs_user_solved_at
  ON solve_logs (user_id, solved_at DESC);

CREATE INDEX IF NOT EXISTS idx_solve_logs_question
  ON solve_logs (question_id);

CREATE INDEX IF NOT EXISTS idx_user_bookmarks_review_queue
  ON user_bookmarks (user_id, next_review_date);

-- =============================================================================
-- Row Level Security (RLS) 보안 정책
-- - question_answers는 anon/authenticated 정책을 두지 않아 클라이언트 직접 조회 원천 차단
-- =============================================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE calc_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_calc_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE solve_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE solve_canvases ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_bookmarks ENABLE ROW LEVEL SECURITY;

-- 문항 본문 및 계산 유형 마스터는 공개 읽기 허용
DROP POLICY IF EXISTS "questions_public_read" ON questions;
CREATE POLICY "questions_public_read" ON questions
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "calc_types_public_read" ON calc_types;
CREATE POLICY "calc_types_public_read" ON calc_types
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "question_calc_types_public_read" ON question_calc_types;
CREATE POLICY "question_calc_types_public_read" ON question_calc_types
  FOR SELECT USING (true);

-- 본인 풀이 로그·필기·북마크 격리 (Supabase Auth 직접 접근 시 방어)
DROP POLICY IF EXISTS "solve_logs_owner_only" ON solve_logs;
CREATE POLICY "solve_logs_owner_only" ON solve_logs
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "solve_canvases_owner_only" ON solve_canvases;
CREATE POLICY "solve_canvases_owner_only" ON solve_canvases
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM solve_logs l
      WHERE l.id = solve_canvases.log_id AND l.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "user_bookmarks_owner_only" ON user_bookmarks;
CREATE POLICY "user_bookmarks_owner_only" ON user_bookmarks
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
