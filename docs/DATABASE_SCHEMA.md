# 정규화 데이터베이스(JSONB) 및 보안 설계

[← 메인 README로 돌아가기](../README.md)

기존 `Solvexa-HQ/cloud-web-ide`에서 검증된 **1NF~3NF 정규화 + 보안/성능 목적의 수직 분할(Vertical Partitioning) + RLS 격리** 원칙을 PSAT 플랫폼 DB에도 일관되게 적용합니다.

---

## 1. 핵심 설계 개선 포인트 (초기안 대비 보강)

1. **정답·해설 수직 분할 (`questions` ↔ `question_answers`) — 정답 유출 차단**
   - `questions` 테이블에 `answer`를 함께 두면 프론트엔드 조회 시 개발자 도구(F12)로 풀기 전에 정답이 노출됩니다.
   - 문제 본문(`questions`)과 정답·해설(`question_answers`)을 물리적으로 분리하고, 채점은 반드시 **Spring Boot 백엔드 API(`POST /api/attempts`)**에서만 수행 후 결과를 반환합니다.
2. **통계 로그와 대용량 필기 데이터 분리 (`solve_logs` ↔ `solve_canvases`) — 집계 쿼리 최적화**
   - 약점 진단 대시보드의 `AVG(time_spent_sec)` · 정답률 집계 쿼리가 수십 KB짜리 `canvas_json`을 읽지 않도록 경량 통계 테이블(`solve_logs`)과 필기 복원용 테이블(`solve_canvases`, 1:1)을 분리합니다.
3. **자료 유형 vs 계산 유형 다대다(`N:M`) 정규화**
   - PSAT 한 문항에는 '증가율 비교'와 '가중평균' 등 복수의 계산 유형이 동시에 포함됩니다. `calc_types` 마스터와 `question_calc_types` 매핑 테이블로 분리하여 다중 태그 약점 집계를 지원합니다.
4. **지문 XSS 방어**: `passage_html` 대신 **Markdown 또는 구조화 JSON 블록**으로 저장하고 렌더링 시 `DOMPurify` 정제를 강제합니다.

---

## 2. 정규화 ERD (Entity-Relationship Diagram)

```mermaid
erDiagram
    USERS ||--o{ SOLVE_LOGS : "1:N 풀이 이력"
    USERS ||--o{ USER_BOOKMARKS : "1:N 오답/스크랩"
    QUESTIONS ||--|| QUESTION_ANSWERS : "1:1 정답·해설 보안 분리"
    QUESTIONS ||--o{ QUESTION_CALC_TYPES : "1:N 계산 유형 매핑"
    CALC_TYPES ||--o{ QUESTION_CALC_TYPES : "1:N 마스터 참조"
    QUESTIONS ||--o{ SOLVE_LOGS : "1:N 문항별 풀이"
    QUESTIONS ||--o{ USER_BOOKMARKS : "1:N 스크랩"
    SOLVE_LOGS ||--o| SOLVE_CANVASES : "1:1 대용량 필기 Blob 분리"

    USERS {
        uuid id PK
        text kakao_id UK "카카오 OAuth 고유 ID"
        text nickname "사용자 닉네임"
        timestamptz created_at
    }

    QUESTIONS {
        bigint id PK
        smallint exam_year "기출 연도 (2023~2026)"
        text exam_type "7급 / 5급 / 민경채"
        text subject "VERBAL_LOGIC / DATA_INTERP / SITUATIONAL"
        smallint question_num "문항 번호 (1~40)"
        text material_type "TABLE / GRAPH / REPORT_TABLE / PASSAGE / LEGAL_RULE / PUZZLE_CASE"
        text prompt "문항 발문"
        text report_title "지문·보고서·법조문 제목 (nullable)"
        jsonb report_blocks "구조화 문단/조문/보기 배열 (XSS 차단)"
        jsonb table_data "통계표 구조화 데이터 (행/열/병합/단위/각주)"
        jsonb chart_data "SVG 그래프 시리즈 JSON (nullable)"
        jsonb choices "선지 1~5 JSON 배열"
    }

    QUESTION_ANSWERS {
        bigint question_id PK,FK "questions(id)"
        smallint correct_choice "정답 번호 (1~5)"
        text estimation_tip "실전 어림산/풀이 전략 팁"
        jsonb explanation_lines "선지별 상세 해설 배열"
    }

    CALC_TYPES {
        text code PK "11종 추론·계산 유형 코드"
        text display_name "증가율 비교 / 일치·부합 / 법조문 적용 등"
    }

    QUESTION_CALC_TYPES {
        bigint question_id PK,FK
        text calc_type_code PK,FK
    }

    SOLVE_LOGS {
        uuid id PK
        uuid user_id FK "users(id)"
        bigint question_id FK "questions(id)"
        smallint selected_choice "최종 선택 선지 (1~5)"
        boolean is_correct "정오답 여부"
        int time_spent_sec "소요 시간(초)"
        smallint change_count "선지 변경 횟수"
        jsonb choice_events "선지 변경 타임라인 이벤트 로그"
        boolean used_canvas "필기 사용 여부"
        timestamptz solved_at "제출 시각"
    }

    SOLVE_CANVASES {
        uuid log_id PK,FK "solve_logs(id) ON DELETE CASCADE"
        jsonb passage_strokes "좌측 지문/표 위 필기 스트로크(비율 좌표)"
        jsonb scratchpad_strokes "우측 계산 스크래치패드 필기 스트로크"
        timestamptz updated_at
    }

    USER_BOOKMARKS {
        uuid id PK
        uuid user_id FK "users(id)"
        bigint question_id FK "questions(id)"
        text memo "오답 노트 메모"
        smallint review_stage "에빙하우스 복습 단계 (1/3/7/14/30일)"
        date next_review_date "다음 복습 예정일"
    }
```

---

## 3. `questions.table_data` JSONB 표준 구조 예시

복잡한 PSAT 통계표의 **병합 셀(`rowspan`/`colspan`), 단위, 각주, 수치 추출**을 지원하기 위한 표준 JSONB 스키마입니다:

```json
{
  "title": "<표 1> 연도별 지역별 신재생에너지 발전량 현황",
  "unit": "단위: GWh, %",
  "headers": [
    [
      { "label": "구분", "rowSpan": 2, "colSpan": 1 },
      { "label": "2021년", "rowSpan": 1, "colSpan": 2 },
      { "label": "2022년", "rowSpan": 1, "colSpan": 2 }
    ],
    [
      { "label": "발전량", "rowSpan": 1, "colSpan": 1 },
      { "label": "비중", "rowSpan": 1, "colSpan": 1 },
      { "label": "발전량", "rowSpan": 1, "colSpan": 1 },
      { "label": "비중", "rowSpan": 1, "colSpan": 1 }
    ]
  ],
  "rows": [
    {
      "rowLabel": "수도권",
      "cells": [
        { "display": "12,480", "numeric": 12480 },
        { "display": "24.5", "numeric": 24.5 },
        { "display": "15,120", "numeric": 15120 },
        { "display": "27.1", "numeric": 27.1 }
      ]
    }
  ],
  "footnotes": [
    "주1) 비중은 전체 발전량 대비 각 지역 발전량의 비율(%)이다."
  ]
}
```
- 각 셀에 표시 문자열(`display`)과 계산용 원시 숫자(`numeric`)를 분리 저장해 두면, 복습 모드에서 사용자가 두 셀을 탭할 때 파싱 오류 없이 즉시 정확한 증가율·비중을 산출할 수 있습니다.

---

## 4. 실서버 적용 및 RLS 검증 현황 (`v0.7`)

- **실제 DDL/시드**: [`supabase/schema.sql`](../supabase/schema.sql), [`supabase/seed_questions.sql`](../supabase/seed_questions.sql)
- **적재 규모**: 총 **28문항** (2026 7급 언어논리 5 · 자료해석 7 · 상황판단 5 / 2025 7급 5 / 2024·2023 6), 추론·계산 유형 마스터 **11종**, 매핑 **56건**
- **보안 검증**: PostgreSQL `anon` 역할 전환 실측 테스트에서 `questions = 28건 조회`, **`question_answers = 0건(완전 차단)`** 검증 완료.
- **EC2 연결**: IPv4 호환 Supabase Transaction Pooler(`port 6543`, `?prepareThreshold=0&sslmode=require`) + 개별 환경변수 주입 적용.
