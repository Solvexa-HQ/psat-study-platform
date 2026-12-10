# 단계별 개발 로드맵 및 리스크 대응 전략

[← 메인 README로 돌아가기](../README.md)

---

## 개발 로드맵 (Phase 0 → Phase 4)

### Phase 0. 기획 검토 및 아키텍처 문서화 (`v0.1` — 완료)
- 태블릿(iPad/Galaxy Tab) 스타일러스 UX 원칙(`PointerEvent` 펜·손가락 자동 분리, 저지연 `<canvas>`) 확정
- 정규화 DB 스키마(`questions`↔`question_answers`, `solve_logs`↔`solve_canvases`, `N:M` 계산 유형 태그) 확정
- 1GB RAM EC2 공존용 경량 Spring Boot 3 JVM 튜닝 및 GHCR 원격 빌드 아키텍처 확정

### Phase 1. 하이브리드 시드 데이터 & 코어 풀이 UI (MVP 1차)
- **리스크 대응 (PDF 파싱 병목 회피)**: 처음부터 25문항 전체 자동 파서 개발에 매몰되지 않고, **대표 5~8문항(통계표형 3 · 그래프형 2 · 보고서+표 결합형 2)**을 반자동 검수 JSONB 시드로 먼저 구축.
  - 통계표는 JSONB → HTML `<table>` 렌더링, 복잡한 그래프는 고해상도 크롭 이미지 + Canvas 오버레이의 **하이브리드 전략** 적용.
- **코어 UI 구현**:
  - 태블릿 가로 2단 분할 레이아웃 (React + TypeScript + Tailwind CSS)
  - 좌측 통계표 행/열 클릭·드래그 하이라이트 및 셀 수치 탭 복사
  - 우측 선지 ①~⑤ `O` / `X` / `?` 소거 토글 + 문항별 2분 30초 경고 타이머

### Phase 2. 태블릿 펜 필기 오버레이 & 어림산 검증기 (MVP 2차)
- `PointerEvent` (`pointerType === 'pen'` vs `'touch'`) 기반 팜 리젝션 및 모드 전환 없는 즉시 필기 구현
- HTML5 `<canvas>` + `getCoalescedEvents()` + `perfect-freehand` 저지연 펜 엔진 적용 (좌측 지문 오버레이 + 우측 계산 스크래치패드)
- 비율(%) 기반 필기 좌표 저장 및 복원
- **실전 모드 vs 복습 모드** 전환 및 복습 모드 내 **두 셀 선택 어림산 검증기**(증가율·비중·가중평균 즉시 산출)

### Phase 3. 경량 Spring Boot 3 백엔드 & 공유 EC2 배포 (MVP 3차)
- Supabase Project #2에 정규화 스키마 적용 (GitHub Actions 24시간 Keep-Alive 연동)
- Spring Boot 3 REST API 구축: 기출 문항 조회(정답 미포함), 서버 측 채점 및 행동 로그(`solve_logs` + `solve_canvases`) 저장, 유형별 집계 API
- GitHub Actions → GHCR 이미지 푸시 → 기존 공유 EC2(`solvexa-proxy-net` + Nginx 가상 호스트) 배포 및 `docker stats` 메모리 검증

### Phase 4. 카카오 OAuth 2.0 & 약점 진단 대시보드 (고도화)
- 카카오 OAuth 2.0 간편 로그인 및 JWT 인증 연동
- Recharts 기반 **자료 유형별·계산 유형별 평균 소요 시간 vs 정답률** 약점 진단 대시보드
- 에빙하우스 망각곡선(1일/3일/7일/14일/30일) 기반 **'오늘의 복습 문항'** 웹 알림 우선 구현 → 이후 카카오톡 '나에게 보내기' API(Refresh Token 자동 갱신 포함) 확장
