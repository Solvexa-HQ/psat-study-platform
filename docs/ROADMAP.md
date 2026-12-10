# 단계별 개발 로드맵 및 향후 고도화 계획

[← 메인 README로 돌아가기](../README.md)

---

## 완료된 마일스톤 (`v0.1` → `v0.7`)

### Phase 0. 기획 검토 및 아키텍처 문서화 (`v0.1` — 완료)
- 태블릿(iPad/Galaxy Tab) 스타일러스 UX 원칙(`PointerEvent` 펜·손가락 자동 분리, 저지연 `<canvas>`) 확정
- 정규화 DB 스키마(`questions`↔`question_answers`, `solve_logs`↔`solve_canvases`, `N:M` 유형 태그) 및 1GB RAM EC2 경량 Spring Boot 3 공존 설계 확정

### Phase 1. 대표 시드 데이터 & 태블릿 2단 분할 코어 UI (`v0.2` — 완료)
- React 19 + TypeScript + Vite + Tailwind CSS v4 + PWA 세팅
- 좌측 58% 통계표(다단 병합 헤더, 행/열 하이라이트, 수치 탭 복사) · 반응형 SVG 그래프 + 우측 42% 선지 `O`/`X`/`?` 소거 · 2분 30초 경고 타이머 · 복습 어림산 검증기 구현

### Phase 2. 태블릿 저지연 펜 필기 오버레이 & 복습 필기 복원 (`v0.3` — 완료)
- `PointerEvent` (`pointerType === 'pen'` vs `'touch'`) 기반 팜 리젝션, `getCoalescedEvents()` + `perfect-freehand` 120Hz 필기 엔진 구현
- 컨테이너 기준 정규화 비율 좌표(`0.0 ~ 1.0`) 저장 및 복습 모드 필기 복원 완성

### Phase 3. 경량 Spring Boot 3 백엔드 · Supabase 정규화 DB · 공유 EC2 공존 배포 (`v0.4` — 완료)
- Supabase Project #2 정규화 DDL/시드 적용 및 RLS 정답 격리(`anon` 조회 0건) 실측 검증
- Spring JDBC + `UseSerialGC` 기반 Spring Boot 3.4 API 구축, GitHub Actions → GHCR 원격 빌드 후 공유 EC2 실측 **`152 MiB / 320 MiB`** 안정 공존 달성

### Phase 4. Recharts 약점 진단 대시보드 & 에빙하우스 오답 복습 큐 (`v0.5` — 완료)
- 자료 유형별·추론/계산 유형별 정답률 및 150초 목표선 비교 Recharts 대시보드 + '시간 잡아먹는 취약 유형' 자동 경고
- 에빙하우스 망각곡선(`1→3→7→14→30일`) 오답 복습 큐 REST API 및 UI 완성

### Phase 5. PSAT 3과목 통합(28문항) & AWS CloudFront HTTPS 운영 배포 (`v0.6` ~ `v0.7` — 완료)
- **2026년 7급 전 과목**(언어논리 5 · 자료해석 7 · 상황판단 5) 및 2025·2024·2023 기출 포함 **총 28문항** DB·백엔드·프론트엔드 통합
- 과목별·연도별·종류별 `QuestionBankDrawer` 탐색기 및 AWS S3 + CloudFront HTTPS 프로덕션 배포 완료

---

## 향후 고도화 계획 (`v0.8+`)

- **카카오 OAuth 2.0 소셜 로그인 & JWT 인증**: 사용자별 개인 풀이 이력·복습 큐 분리 저장
- **기출 회차 풀세트 확장**: 연도별·과목별 25문항 실전 모의고사 타이머(60분 통합 모드) 지원
- **에빙하우스 복습 알림 연동**: 웹 푸시 및 카카오톡 '나에게 보내기' API(Refresh Token 자동 갱신 포함) 확장
