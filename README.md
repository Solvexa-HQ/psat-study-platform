# Solvexa-HQ | PSAT 전 과목 실전 풀이 & 태블릿 필기 샌드박스 (`psat-study-platform`)

> **아이패드(Apple Pencil) · 갤럭시 탭(S Pen) 수험생을 위한 PSAT 전 과목(언어논리 · 자료해석 · 상황판단) 실전 풀이, 저지연 펜 필기, 어림산 검증 및 약점 진단 웹 플랫폼 (`v0.7`)**  
> 종이 시험지와 PDF 필기 앱의 한계를 넘어 **통계표 직접 하이라이트 + 팜 리젝션 펜 필기 + 행동 로그 수집 + Recharts 약점 진단 + 에빙하우스 오답 복습 큐**를 하나의 태블릿 최적화 웹 워크스페이스에서 제공합니다.

---

## 1. 프로젝트 개요 및 핵심 차별점

1. **PSAT 3과목 통합 지원 (`언어논리` · `자료해석` · `상황판단`, 총 28문항)**:
   - 2026년 7급 전 과목(언어논리 5 · 자료해석 7 · 상황판단 5) 및 2025·2024·2023 기출을 연도별·과목별·시험 종류별·유형별로 묶어 바로 탐색할 수 있습니다.
2. **태블릿 스타일러스(Apple Pencil / S Pen) 네이티브급 UX**:
   - **Pointer Events API (`pointerType`)**로 **펜(`pen`)과 손가락(`touch`)을 자동 분리**해 별도 모드 전환 없이 펜을 대면 120Hz(`getCoalescedEvents` + `perfect-freehand`)로 즉시 써지고, 손가락으로는 스크롤·행/열 하이라이트·수치 복사가 동작합니다.
3. **실전 모드 vs 복습 모드(어림산 검증기 & 필기 복원)**:
   - 실전 모드에서는 계산기를 숨기고 **2분 30초 경고 타이머 + 자유 필기 계산 패드**만 제공하며, 채점 후 복습 모드에서는 실전 필기를 그대로 복원하고 두 셀 탭만으로 **정확한 증감률(%)·비중·배수**를 검증합니다.
4. **Recharts 약점 진단 대시보드 & 에빙하우스 복습 큐**:
   - 자료 유형·11개 추론/계산 유형별 정답률과 평균 소요 시간을 시각화해 **'시간 잡아먹는 취약 유형'(150초 초과 & 정답률 60% 미만)**을 자동 경고하고, `1→3→7→14→30일` 주기로 오답을 관리합니다.
5. **1GB RAM AWS 프리티어 EC2 공존 경량 Spring Boot 3 아키텍처**:
   - 기존 [`Solvexa-HQ/cloud-ide-backend`](https://github.com/Solvexa-HQ/cloud-ide-backend)가 구동 중인 프리티어 EC2 1대 위에 **Spring JDBC + `UseSerialGC`** 튜닝된 Spring Boot 3.4를 올려 **실측 `152 MiB / 320 MiB`**로 안정 공존하며, AWS S3 + CloudFront HTTPS로 프론트엔드를 배포합니다.

---

## 2. 시스템 아키텍처 및 기술 스택

```mermaid
flowchart TD
    Tablet["태블릿 / PC 브라우저 (PWA)\n(iPad Apple Pencil · Galaxy Tab S Pen)"]
    CDN["AWS CloudFront (HTTPS) + S3\n(React 19 TypeScript SPA · 자동 배포)"]
    GHA["GitHub Actions + GHCR\n(7GB RAM 원격 테스트·빌드 -> JRE 이미지 푸시)"]

    subgraph EC2["공유 AWS 프리티어 EC2 (908MiB RAM + 2GB Swap)"]
        NGINX["공유 Nginx HTTPS Reverse Proxy\n(solvexa-proxy-net 멀티 프로젝트 분기)"]
        SB_APP["PSAT Backend API\n(Spring Boot 3.4 / Spring JDBC · 실측 ~152 MiB)"]
        IDE_STACK["기존 Cloud Web IDE 스택\n(FastAPI + Redis + Worker · 실측 ~87 MiB)"]
    end

    subgraph External["외부 관리형 DB"]
        DB["Supabase Project #2 (PostgreSQL)\n(JSONB · 3과목 정규화 · 정답 RLS 차단 · 24h Keep-Alive)"]
    end

    Tablet -->|"HTTPS 접속"| CDN
    Tablet -->|"HTTPS REST API (채점 · 로그 · 복습 큐)"| NGINX
    NGINX -->|"/psat/*"| SB_APP
    NGINX -.->|"/"| IDE_STACK
    GHA -.->|"Pull 전용 배포"| SB_APP
    SB_APP <-->|"Transaction Pooler 6543"| DB
```

| 계층 | 기술 스택 | 핵심 구현 포인트 |
| :--- | :--- | :--- |
| **Frontend** | React 19 (TypeScript), Vite, Tailwind CSS v4, PWA | 태블릿 58:42 2단 분할, `QuestionBankDrawer` 3과목 탐색기, `React.lazy` 코드 스플리팅, EC2 절전 자동 폴백 |
| **Drawing & Charts** | HTML5 `<canvas>` (`PointerEvent` + `perfect-freehand`), Recharts | 120Hz 저지연 펜 필기·팜 리젝션, 정규화 좌표 복원, 자료/계산 유형별 취약도 차트 |
| **Backend** | **Spring Boot 3.4 (Java 17 JRE Alpine, Spring JDBC)** | Hibernate 제외 경량화(`~152 MiB`), 서버 측 채점, 필기 512KB 가드, 약점 집계 & 에빙하우스 복습 큐 API |
| **Database** | **PostgreSQL (Supabase Project #2)** | 3과목 정규화 + 수직 분할(`questions`↔`question_answers`, `solve_logs`↔`solve_canvases`) + RLS 정답 유출 차단 |
| **Infra & CI/CD** | AWS CloudFront + S3 + 공유 EC2 + GitHub Actions + GHCR | EC2 OOM 방지 원격 빌드(GHCR), S3 캐시 분리 자동 배포, Supabase 24시간 Keep-Alive |

---

## 3. 프로젝트 구조 및 빠른 실행

```text
psat-study-platform/
├── frontend/                           # React 19 (TypeScript) + Vite + Tailwind CSS v4 (PWA)
│   ├── .env.example                    # VITE_API_BASE_URL 템플릿 (미설정 시 로컬 오프라인 폴백)
│   ├── public/manifest.webmanifest
│   └── src/
│       ├── api/psatApi.ts              # REST API 클라이언트 + 6초 타임아웃/오프라인 폴백
│       ├── types/psat.ts               # 3과목·JSONB 통계표·그래프·정규화 스트로크 타입
│       ├── data/seedQuestions.ts       # PSAT 3과목 28문항 시드 + 수직 분할 정답·해설
│       ├── utils/inkRenderer.ts        # perfect-freehand 베지어 렌더링 · 형광펜 · 획 지우개
│       ├── components/
│       │   ├── QuestionBankDrawer.tsx  # 과목·연도·종류별 필터 및 4종 묶어보기 탐색기
│       │   ├── InkCanvasLayer.tsx      # PointerEvent 팜 리젝션 · 120Hz 필기 엔진
│       │   ├── InkToolbar.tsx          # 펜 자동/직접 필기 · 색상 3종 · 형광펜 · 지우개
│       │   ├── StatisticalTable.tsx    # 다단 병합 헤더 · 행/열 하이라이트 · 수치 복사/비교
│       │   ├── ChartViewer.tsx         # 반응형 SVG 그래프 · 터치 포인트 수치 추출
│       │   ├── ChoicePanel.tsx         # 선지 ①~⑤ 선택 · O/X/? 소거 토글
│       │   ├── ScratchpadPanel.tsx     # 자유 필기 계산 패드 · 복습 어림산 검증기 & 필기 복원
│       │   └── WeaknessDashboard.tsx   # Recharts 약점 진단 대시보드 · 에빙하우스 복습 큐
│       └── App.tsx
├── backend/                            # 경량 Spring Boot 3.4 (Java 17 · Spring JDBC)
│   ├── Dockerfile                      # 멀티스테이지(Gradle 테스트/빌드 -> non-root JRE Alpine)
│   ├── docker-compose.ec2.yml          # 공유 EC2 Pull 전용 배포 (mem_limit 320m)
│   ├── .env.example
│   └── src/main/java/com/solvexa/psat/ # REST Controller · Service · JDBC Repository · Tests
├── supabase/                           # PostgreSQL 정규화 DDL & 28문항 Idempotent 시드
│   ├── schema.sql
│   └── seed_questions.sql
├── deploy/nginx-psat.conf.example      # 공유 EC2 Nginx 라우팅 설정 템플릿
├── .github/workflows/                  # S3 자동 배포 · GHCR 원격 빌드 · Supabase Keep-Alive
└── docs/                               # 모듈화된 상세 설계·운영·이력 문서 (7종)
```

```bash
# 프론트엔드 로컬 실행 (백엔드 없이도 28문항 + 오프라인 채점 즉시 동작)
cd frontend && npm install && npm run dev
```

---

## 4. 상세 문서 인덱스 (`docs/`)

| 문서 링크 | 수록 내용 상세 |
| :--- | :--- |
| **[1. 제품 기능 명세 및 태블릿 펜 UX (`docs/PRODUCT_SPEC.md`)](./docs/PRODUCT_SPEC.md)** | 3과목 통합 2단 분할 레이아웃, `PointerEvent` 팜 리젝션, 어림산 검증기, 약점 대시보드 & 복습 큐 명세 |
| **[2. 정규화 DB(JSONB) 및 보안 설계 (`docs/DATABASE_SCHEMA.md`)](./docs/DATABASE_SCHEMA.md)** | 3과목 ERD, `question_answers` RLS 차단 실측, `solve_canvases` 수직 분할 및 JSONB 통계표 스키마 |
| **[3. 경량 Spring Boot 3 · EC2 공존 & CloudFront 인프라 (`docs/INFRA_AND_DEPLOYMENT.md`)](./docs/INFRA_AND_DEPLOYMENT.md)** | 1GB EC2 실측 메모리 예산(`152 MiB`), GHCR 원격 빌드, Public 패키지 보안 4대 원칙, S3+CloudFront 배포 |
| **[4. 트러블슈팅 가이드 (`docs/TROUBLESHOOTING.md`)](./docs/TROUBLESHOOTING.md)** | CloudFront 504/403 및 캐시 이슈, GHCR 권한, Supabase IPv4 Pooler, Docker Nginx bind-mount 실전 해결 기록 |
| **[5. 협업 및 로컬 개발 가이드 (`docs/COLLABORATION_GUIDE.md`)](./docs/COLLABORATION_GUIDE.md)** | 로컬 실행, 브랜치/커밋 컨벤션, 보안 체크리스트 |
| **[6. 단계별 개발 로드맵 (`docs/ROADMAP.md`)](./docs/ROADMAP.md)** | `v0.1` → `v0.7` 완료 마일스톤 및 `v0.8+`(카카오 OAuth · 25문항 모의고사) 계획 |
| **[7. 변경 이력 (`docs/CHANGELOG.md`)](./docs/CHANGELOG.md)** | `v0.1`부터 `v0.7`까지의 버전별 상세 변경 이력 |
