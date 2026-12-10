# 변경 이력 (Changelog)

[← 메인 README로 돌아가기](../README.md)

본 문서는 `Solvexa-HQ/psat-study-platform`의 기획(`v0.1`)부터 PSAT 전 과목 통합 및 AWS CloudFront HTTPS 운영 배포(`v0.7`)까지의 전체 버전 이력을 기록합니다.

---

## `v0.7` — PSAT 3과목(언어논리·자료해석·상황판단) 통합 및 AWS CloudFront HTTPS 운영 배포
- **PSAT 전 과목 확장 (총 28문항)**:
  - **2026년 7급 전 과목**: 언어논리 5문항, 자료해석 7문항, 상황판단 5문항 (17문항)
  - **2025년 7급**: 자료해석 5문항 / **2024·2023년(5급·7급·민경채)**: 자료해석 6문항
- **DB 및 백엔드 3과목 스키마 무손실 마이그레이션**:
  - `questions.subject` (`VERBAL_LOGIC` / `DATA_INTERP` / `SITUATIONAL`), 신규 자료 유형(`PASSAGE`, `LEGAL_RULE`, `PUZZLE_CASE`), 11개 추론·계산 태그(`calc_types`) 확장
  - `UNIQUE (exam_year, exam_type, subject, question_num)` 제약으로 과목별 동일 문항 번호 공존 지원
- **프론트엔드 3과목 탐색기 & UX 고도화**:
  - `QuestionBankDrawer`: 과목별·연도별·시험 종류별 필터 칩 및 4종 묶어보기(`연도·과목`, `과목별`, `연도별`, `유형별`)
  - 과목별 색상 배지(언어논리·자료해석·상황판단) 및 비수치 문항 복습 모드 레이아웃 최적화
- **AWS S3 + CloudFront HTTPS 프로덕션 배포 및 CI/CD**:
  - 전용 S3 버킷 + CloudFront(HTTPS) 배포 및 GitHub Actions 자동 배포(`.github/workflows/deploy-frontend.yml`) 구축
  - EC2 `psat-backend` CORS 허용 오리진 연동 및 실측 검증 완료

---

## `v0.6` — 2026·2025 7급 기출 16문항 확장 및 연도·종류별 탐색기 도입
- 2026년 7급(5문항)·2025년 7급(5문항) 자료해석 신규 문항 검산 및 DB/프론트엔드 동기화 (6 → 16문항)
- 좌측 슬라이드 `QuestionBankDrawer` 및 상단 `<optgroup>` 연도·종류별 묶어보기 드롭다운 추가

---

## `v0.5` — Phase 4: Recharts 약점 진단 대시보드 & 에빙하우스 오답 복습 큐
- **백엔드 복습 큐 API**: `GET/POST /api/bookmarks`, `POST /api/bookmarks/{questionId}/review` (`1→3→7→14→30일` 자동 진행/1일차 리셋), `DELETE /api/bookmarks/{questionId}`
- **프론트엔드 대시보드 (`WeaknessDashboard.tsx`)**:
  - Recharts 자료 유형별 정답률/평균 소요시간 복합 차트 + 계산 유형별 150초 목표선 비교 차트
  - '시간 잡아먹는 취약 유형'(평균 > 150초 & 정답률 < 60%) 자동 경고 배너
  - `React.lazy` 코드 스플리팅 적용으로 실전 풀이 초기 번들 경량화 유지

---

## `v0.4` — Phase 3: 경량 Spring Boot 3.4 백엔드 · Supabase 정규화 DB · GHCR EC2 공존 배포
- **Supabase Project #2 정규화 DDL & 시드 (`supabase/`)**:
  - `questions` ↔ `question_answers` 정답 수직 분할(RLS로 익명 조회 0건 차단 실측 완료)
  - `solve_logs` ↔ `solve_canvases` 대용량 필기 수직 분할
- **1GB RAM EC2 최적화 Spring Boot 3.4 백엔드 (`backend/`)**:
  - Hibernate 대신 **Spring JDBC(`NamedParameterJdbcTemplate`)** 채택 + `UseSerialGC` + Tomcat 스레드 20 + HikariCP 5 튜닝
  - 공유 EC2 실측 **`152.7 MiB / 320 MiB`** 달성 (기존 Cloud Web IDE 4종과 물리 RAM 내 안정 공존 검증)
- **OOM 방지 CI/CD**: GitHub Actions(7GB RAM) 원격 테스트·빌드 → GHCR 이미지 푸시 + Supabase 24시간 Keep-Alive 워크플로
- **프론트엔드 API 연동**: `VITE_API_BASE_URL` 연동 및 6초 `AbortController` 타임아웃 기반 오프라인/EC2 절전 자동 폴백

---

## `v0.3` — Phase 2: 태블릿 저지연 HTML5 Canvas 펜 필기 & 복습 필기 복원
- `PointerEvent` (`pointerType === 'pen'` vs `'touch'`) 자동 분리로 **Apple Pencil / S Pen 즉시 필기 + 손가락/손바닥 팜 리젝션** 구현
- `getCoalescedEvents()` + `perfect-freehand` 120Hz 저지연 렌더링, 형광펜 `multiply` 합성, 선분 히트 테스트 기반 획 지우개
- 문서 컨테이너 기준 정규화 비율 좌표(`0.0 ~ 1.0`) + `ResizeObserver`로 화면 회전 시에도 필기 정합성 유지
- 우측 도트 격자 자유 필기 계산 패드 및 복습 모드 필기 복원·필기 획수 행동 로그 집계

---

## `v0.2` — Phase 1: 태블릿 가로 58:42 2단 분할 코어 풀이 UI & 대표 6문항 시드
- React 19 + TypeScript + Vite + Tailwind CSS v4 + PWA(`manifest.webmanifest`) 초기 세팅
- 통계표 다단 병합 헤더(`rowSpan`/`colSpan`), 행/열 탭 하이라이트, 수치 탭 복사 및 반응형 SVG 그래프 뷰어
- 선지 ①~⑤ `O`/`X`/`?` 소거 토글, 2분 30초(150초) 목표 경고 타이머, 복습 모드 두 셀 **어림산 검증기** 구현

---

## `v0.1` — Phase 0: 아키텍처 및 상세 설계 문서화
- 태블릿 스타일러스 UX 명세, 정규화 JSONB ERD, 1GB RAM EC2 Spring Boot 공존 인프라 설계 및 4단계 로드맵 수립
