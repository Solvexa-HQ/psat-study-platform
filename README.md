# Solvexa-HQ | PSAT 자료해석 실전 풀이 & 필기 샌드박스 (`psat-study-platform`)

> **아이패드(Apple Pencil) · 갤럭시 탭(S Pen) 수험생을 위한 PSAT 자료해석 전용 실전 풀이, 저지연 펜 필기 및 약점 진단 웹 플랫폼**  
> 종이 시험지와 PDF 필기 앱(굿노트·삼성노트)의 한계를 넘어, **통계표 직접 하이라이트 + 펜 필기 + 문항별 행동 로그 수집 + 취약 유형 자동 진단**을 하나의 태블릿 최적화 웹 워크스페이스에서 제공합니다.

---

## 1. 프로젝트 개요 및 핵심 차별점

PSAT 자료해석은 단순 객관식 풀이가 아니라 **문항당 2분 30초의 시간 압박 속에서 복잡한 통계표를 분석하고, 어림산·비율 비교·선지 소거를 필기하며 풀어내는 시험**입니다.

### 핵심 차별화 포인트
1. **태블릿 스타일러스(Apple Pencil / S Pen) 네이티브급 UX**:
   - 브라우저 **Pointer Events API (`pointerType`)**로 **펜(`pen`)과 손가락(`touch`)을 자동 구분**하여, 별도 모드 전환 없이 펜을 대면 즉시 써지고 손가락으로 누르면 표 행/열 하이라이트 및 스크롤이 동작합니다.
2. **실전 모드 vs 복습 모드 분리 (어림산 검증기)**:
   - 실제 시험장(계산기 불가)을 그대로 재현하는 **실전 모드**(넓은 계산 필기 스크래치패드 + 2분 30초 경고 타이머)와, 채점 후 두 셀 클릭만으로 **정확한 증가율(%)·비중·가중평균을 비교해 어림산 오차를 교정해 주는 복습 모드**를 제공합니다.
3. **행동 이벤트 로깅(Action Logging) 기반 약점 진단**:
   - 단순 정오답을 넘어 문항별 소요 시간, 선지 변경 횟수, 자료 유형(표/그래프/보고서) 및 계산 유형(증가율/비중/가중평균)별 정답률을 집계해 **'시간 잡아먹는 취약 유형'**을 시각화합니다.
4. **AWS 프리티어(1GB RAM EC2) 0원 공존 Spring Boot 3 경량 아키텍처**:
   - 기존 [`Solvexa-HQ/cloud-ide-backend`](https://github.com/Solvexa-HQ/cloud-ide-backend)가 구동 중인 1대의 프리티어 EC2 위에 **JVM 경량 튜닝된 Spring Boot 3**와 **Nginx 가상 호스트 라우팅**을 결합하여 추가 서버 비용 없이 풀스택 멀티 서비스를 운영합니다.

---

## 2. 시스템 아키텍처 및 확정 기술 스택

```mermaid
flowchart TD
    Tablet["태블릿 브라우저 / PWA\n(iPad Apple Pencil · Galaxy Tab S Pen)"]
    CDN["AWS CloudFront + S3\n(React TypeScript SPA)"]
    GHA["GitHub Actions + GHCR\n(7GB RAM 환경에서 Gradle 빌드 -> Docker 이미지 푸시)"]

    subgraph EC2["공유 AWS 프리티어 EC2 (1GB RAM + 2GB Swap / EBS 28GB)"]
        NGINX["공유 Nginx Reverse Proxy\n(HTTPS 443 · server_name 가상 호스트 분기)"]
        SB_APP["PSAT Backend API\n(Spring Boot 3 / Java 17 JRE Alpine\n경량 JVM 튜닝 · mem_limit 320m)"]
        IDE_STACK["기존 Cloud Web IDE 스택\n(FastAPI + Redis + Worker · ~91MB)"]
    end

    subgraph External["외부 관리형 서비스"]
        DB["Supabase Project #2 (PostgreSQL)\n(JSONB 통계표 · 정규화 스키마 · RLS)"]
        KAKAO["Kakao OAuth 2.0 & 복습 알림 API"]
    end

    Tablet -->|"HTTPS 접속"| CDN
    Tablet -->|"API 호출 (문항 조회 · 풀이 로그 · 통계)"| NGINX
    NGINX -->|"psat 도메인"| SB_APP
    NGINX -.->|"ide 도메인"| IDE_STACK
    GHA -.->|"이미지 Pull 전용 배포"| SB_APP
    SB_APP <-->|"JPA / JSONB 쿼리"| DB
    SB_APP <-->|"소셜 로그인 & 복습 알림"| KAKAO
```

| 계층 | 확정 기술 스택 | 선정 이유 및 구현 포인트 |
| :--- | :--- | :--- |
| **Frontend** | React (TypeScript), Tailwind CSS, PWA | 복잡한 풀이 상태(타이머, 선지 소거, 필기 레이어) 타입 안정성 확보 및 태블릿 전체화면 앱 경험 |
| **Drawing & Charts** | HTML5 `<canvas>` (`PointerEvent` + `getCoalescedEvents` + `perfect-freehand`), Recharts | 120Hz 태블릿 저지연 펜 필기·팜 리젝션 구현 및 유형별 취약점 차트 시각화 |
| **Backend** | **Spring Boot 3 (Java 17 JRE Alpine)** | 기출 JSONB 조회, 정답 서버 측 채점, 이벤트 로그 저장 및 통계 집계 API (경량 JVM 튜닝 적용) |
| **Database** | **PostgreSQL (Supabase Project #2)** | 비정형 통계표 `JSONB` 인덱싱 + 수직 분할 정규화(`questions`↔`question_answers`, `solve_logs`↔`solve_canvases`) |
| **Auth / Notification** | Kakao OAuth 2.0 (복습 큐 연동) | 수험생 간편 로그인 및 에빙하우스 망각곡선 기반 오답 복습 주기 관리 |
| **Infra & CI/CD** | AWS EC2 (멀티 프로젝트 Nginx) + GitHub Actions + GHCR | EC2 OOM 방지를 위한 원격 빌드(GHCR) 및 프리티어 0원 멀티 프로젝트 공존 |

---

## 3. 레포지토리 구조 및 설계 문서 (`docs/`)

현재 **PSAT 3과목 통합(언어논리·자료해석·상황판단 28문항) + AWS CloudFront HTTPS 배포 완료(`v0.7`)** 단계입니다.

```text
psat-study-platform/
├── frontend/                        # React (TypeScript) + Vite + Tailwind CSS v4 (PWA)
│   ├── .env.example                 # VITE_API_BASE_URL 템플릿 (미설정 시 로컬 폴백)
│   ├── public/manifest.webmanifest
│   └── src/
│       ├── api/psatApi.ts           # Spring Boot API 클라이언트 + 6초 타임아웃/오프라인 폴백
│       ├── types/psat.ts            # JSONB 통계표 · 그래프 · 정규화 필기 스트로크 · 행동 로그 타입
│       ├── data/seedQuestions.ts    # PSAT 3과목 28문항 시드(2026 7급 언어·자료·상황 전 과목) + 분리된 정답·해설
│       ├── utils/inkRenderer.ts     # perfect-freehand 베지어 렌더링 · 형광펜 multiply · 지우개 히트테스트
│       ├── components/
│       │   ├── QuestionBankDrawer.tsx # 연도별·시험 종류별·자료 유형별 필터 및 그룹화 탐색기
│       │   ├── InkCanvasLayer.tsx   # PointerEvent 펜/손가락 자동 분리 · 120Hz getCoalescedEvents 엔진
│       │   ├── InkToolbar.tsx       # 펜 자동/직접 필기 토글 · 색상 3종 · 형광펜 · 지우개 · 되돌리기
│       │   ├── StatisticalTable.tsx # 다단 병합 헤더 · 행/열 하이라이트 · 수치 복사/비교
│       │   ├── ChartViewer.tsx      # 반응형 SVG 그래프 · 터치 포인트 수치 추출
│       │   ├── ChoicePanel.tsx      # 선지 ①~⑤ 선택 · O/X/? 소거법 토글
│       │   ├── ScratchpadPanel.tsx  # 실전 자유 필기 계산 패드 · 복습 어림산 검증기 & 필기 복원
│       │   └── WeaknessDashboard.tsx # Recharts 자료/계산 유형별 취약도 차트 · 에빙하우스 복습 큐
│       └── App.tsx                  # 실전 풀이 <-> 약점 진단 탭 · 2분 30초 타이머 · 수직 분할 저장
├── backend/                         # 경량 Spring Boot 3.4 (Java 17 · Spring JDBC · 1GB EC2 튜닝)
│   ├── Dockerfile                   # 멀티스테이지(Gradle 테스트/빌드 -> non-root JRE Alpine)
│   ├── docker-compose.ec2.yml       # 공유 EC2 Pull 전용 배포 (mem_limit 320m · solvexa-proxy-net)
│   ├── .env.example                 # DB_URL / ALLOWED_ORIGINS 환경변수 템플릿
│   └── src/main/java/com/solvexa/psat/
│       ├── config/CorsConfig.java
│       ├── controller/              # REST API (/api/questions, /api/attempts, /api/analytics/weakness)
│       ├── service/PsatService.java # 서버 측 채점 · 512KB 필기 가드 · 약점 진단 집계
│       └── repository/PsatRepository.java # PostgreSQL JSONB 네이티브 쿼리 & 수직 분할 저장
├── supabase/                        # PostgreSQL (Supabase Project #2) 스키마 & 시드
│   ├── schema.sql                   # 1NF~3NF 정규화 DDL · question_answers RLS 차단 · solve_canvases 분리
│   └── seed_questions.sql           # 2026 7급 전 과목(언어 5·자료 7·상황 5) 포함 28문항 Idempotent Upsert
├── deploy/                          # 공유 EC2 Nginx 가상 호스트 라우팅 예시
│   └── nginx-psat.conf.example
├── .github/workflows/
│   ├── deploy-frontend.yml          # 프론트엔드 빌드 -> AWS S3 자동 배포 (CloudFront HTTPS 연동)
│   ├── backend-ghcr.yml             # 7GB RAM 러너 원격 테스트·빌드 -> GHCR 이미지 푸시
│   └── supabase-keepalive.yml       # Supabase 무료 프로젝트 24시간 Keep-Alive
└── docs/                            # 아키텍처 및 상세 설계 문서
```

### 로컬 실행 방법 (Quick Start)

```bash
# 1) 프론트엔드 (백엔드 미실행 시에도 로컬 6문항 + 오프라인 채점으로 즉시 동작)
cd frontend
npm install
npm run dev

# 2) 백엔드 (Supabase Project #2에 supabase/schema.sql + seed_questions.sql 적용 후)
cd backend
cp .env.example .env   # DB_URL, DB_USERNAME, DB_PASSWORD 입력
docker build -t psat-backend .
docker run --env-file .env -p 8080:8080 psat-backend
```

| 문서 링크 | 수록 내용 상세 |
| :--- | :--- |
| **[1. MVP 기능 명세 및 태블릿 펜 UX 설계 (`docs/PRODUCT_SPEC.md`)](./docs/PRODUCT_SPEC.md)** | 아이패드/갤럭시 탭 2단 분할 레이아웃, `PointerEvent` 펜·손가락 자동 분리, 저지연 Canvas 필기, 실전/복습 어림산 검증기 및 약점 진단 대시보드 |
| **[2. 정규화 데이터베이스(JSONB) 및 보안 설계 (`docs/DATABASE_SCHEMA.md`)](./docs/DATABASE_SCHEMA.md)** | 정답 사전 유출 차단(`question_answers` 분리), 필기 Blob 수직 분할(`solve_canvases`), N:M 계산 유형 태그 ERD 및 JSONB 통계표 스키마 예시 |
| **[3. 경량 Spring Boot 3 및 EC2 공존 인프라 설계 (`docs/INFRA_AND_DEPLOYMENT.md`)](./docs/INFRA_AND_DEPLOYMENT.md)** | 1GB RAM EC2 메모리 예산표, `UseSerialGC`/Tomcat 스레드 튜닝, GitHub Actions + GHCR 원격 빌드 파이프라인 및 Nginx 가상 호스트 라우팅 |
| **[4. 단계별 개발 로드맵 및 리스크 대응 (`docs/ROADMAP.md`)](./docs/ROADMAP.md)** | PDF 파싱 병목 회피(5~8문항 하이브리드 시드 선행), MVP 4단계 구현 일정 및 카카오 API 제약 대응 전략 |

---

## 4. 단계별 개발 로드맵 요약

- **Phase 0 (완료 · `v0.1`)**: 기획 검토, 태블릿 UX·정규화 DB·경량 Spring Boot EC2 인프라 아키텍처 문서화
- **Phase 1 (완료 · `v0.2`)**: 대표 6문항(통계표형 3 · 보고서+표 결합형 2 · 그래프형 1) JSONB 시드 구축, 태블릿 58:42 2단 분할 UI(행/열 하이라이트 + 선지 O/X/? 소거 + 2분 30초 경고 타이머 + 복습 어림산 검증기) 구현
- **Phase 2 (완료 · `v0.3`)**: `PointerEvent` (`pointerType === 'pen'` vs `'touch'`) 팜 리젝션, `getCoalescedEvents()` + `perfect-freehand` 저지연 HTML5 Canvas 지문·표 오버레이, 우측 자유 필기 계산 패드 및 복습 모드 필기 복원 구현
- **Phase 3 (완료 · `v0.4`)**: Supabase Project #2 정규화 DDL/시드(`supabase/`), 1GB EC2 경량 Spring Boot 3 REST API(`backend/` · Spring JDBC · `UseSerialGC`), 프론트엔드 API 연동+절전 폴백, GitHub Actions/GHCR 원격 빌드 및 공유 EC2 Nginx 라우팅 파이프라인 구축
- **Phase 4 (완료 · `v0.5`)**: Recharts 기반 자료/계산 유형별 정답률·평균 소요시간 약점 진단 대시보드('시간 잡아먹는 유형' 자동 경고) + 에빙하우스 망각곡선(`1→3→7→14→30일`) 오답 복습 큐 API·UI 완성 *(카카오 OAuth 2.0 소셜 로그인은 후속 확장)*
