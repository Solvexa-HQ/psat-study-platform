# 협업 및 로컬 개발 가이드 (Collaboration Guide)

[← 메인 README로 돌아가기](../README.md)

본 문서는 `Solvexa-HQ/psat-study-platform`에 참여하는 팀원이 안전하고 일관되게 개발·테스트·기여할 수 있도록 브랜치 전략, 로컬 환경 세팅 및 보안 수칙을 정의합니다.

---

## 1. 로컬 개발 환경 세팅

### 1) 프론트엔드 (React 19 + TypeScript + Vite)
백엔드 서버를 띄우지 않아도 내장된 28문항 시드와 오프라인 로컬 채점 폴백으로 즉시 개발·테스트할 수 있습니다.

```bash
cd frontend
cp .env.example .env   # 필요 시 VITE_API_BASE_URL=http://localhost:8080 입력
npm install
npm run dev
```

커밋 전 필수 검증 명령:
```bash
npx tsc -b
npm run lint
npm run build
```

### 2) 백엔드 (Spring Boot 3.4 + Java 17 + PostgreSQL/Supabase)
```bash
cd backend
cp .env.example .env   # DB_URL, DB_USERNAME, DB_PASSWORD, ALLOWED_ORIGINS 입력 (Git 커밋 금지)
docker build -t psat-backend .
docker run --env-file .env -p 8080:8080 psat-backend
```

### 3) 데이터베이스 스키마 & 시드 동기화
1. Supabase SQL Editor에서 [`supabase/schema.sql`](../supabase/schema.sql) 실행 (Idempotent 마이그레이션 지원)
2. [`supabase/seed_questions.sql`](../supabase/seed_questions.sql) 실행 (28문항 및 정답·태그 Upsert)

---

## 2. 브랜치 및 커밋 컨벤션

- **브랜치 규칙**:
  - `main`: 배포 완료된 안정 브랜치 (GitHub Actions 자동 빌드·배포 연동)
  - `feat/<기능명>`, `fix/<이슈명>`, `docs/<문서명>`
- **커밋 메시지 형식 (Conventional Commits)**:
  - `feat(frontend): ...` / `feat(backend): ...` / `feat(subjects): ...`
  - `fix(infra): ...` / `docs(infra): ...` / `ci(frontend): ...`

---

## 3. 보안 필수 수칙 (Security Checklist)

1. **비밀값 커밋 절대 금지**: `.env`, `application-prod.yml`, `*.pem`, AWS 키, Supabase 비밀번호, 실제 개인 도메인/IP를 어떤 파일(코드·문서·주석 포함)에도 커밋하지 않습니다.
2. **정답 수직 분할 유지**: `GET /api/questions` 응답 DTO(`QuestionDto`)에 절대 `correctChoice`나 해설 필드를 추가하지 않으며, 채점은 `POST /api/attempts` 서버 API에서만 수행합니다.
3. **XSS 방어**: 문항 발문·지문·보고서·법조문은 `dangerouslySetInnerHTML`을 사용하지 않고 구조화된 JSON 블록을 순수 React 텍스트 노드로 렌더링합니다.
4. **1GB EC2 메모리 예산 준수**: 백엔드에 무거운 라이브러리(Hibernate ORM 등)를 추가하거나 `mem_limit: 320m`을 초과하지 않도록 PR 전 `docker stats`를 점검합니다.
