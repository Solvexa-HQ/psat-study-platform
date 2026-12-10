# 트러블슈팅 가이드 (Troubleshooting)

[← 메인 README로 돌아가기](../README.md)

본 문서는 `Solvexa-HQ/psat-study-platform`의 개발·인프라 구축·실서버 공존 배포 과정에서 실제로 발생한 장애와 원인, 해결 및 재발 방지 대책을 정리한 운영 기록입니다.

---

## 1. AWS CloudFront `504 Gateway Timeout` 및 `403 AccessDenied`

### 증상
1. CloudFront 배포 생성 직후 루트(`/`) 및 `/index.html` 요청 시 **30초 대기 후 `504 Gateway Timeout`** 발생.
2. 원본 도메인 수정 직후 `504`는 해소되었으나 S3가 XML **`403 AccessDenied`**를 반환.

### 원인 분석
1. **504 원인**: CloudFront 원본(Origin)에 S3 정적 웹사이트 엔드포인트(`*.s3-website.<region>.amazonaws.com`)를 입력한 상태에서 기본 **HTTPS(443) + OAC** 연결을 사용함. S3 웹사이트 엔드포인트는 HTTP(80)만 수신하므로 443 패킷이 응답 없이 드롭되어 타임아웃 발생.
2. **403 원인**: 원본을 S3 REST 엔드포인트(`*.s3.<region>.amazonaws.com`)로 변경하고 `DefaultRootObject`를 `index.html`로 지정했으나, 기존 원본 수정 시 OAC 서명 상태와 S3 `BlockPublicAccess` 설정이 맞물려 읽기 권한이 거부됨.

### 해결 방법
- CloudFront 원본 도메인을 **`<BUCKET>.s3.ap-northeast-2.amazonaws.com`**(REST 엔드포인트)으로 변경하고 **기본 루트 객체**를 `index.html`로 설정.
- S3 버킷 정책에 `cloudfront.amazonaws.com` OAC 읽기 권한(`AWS:SourceArn`)과 정적 자산 읽기 정책을 정합성 있게 적용하여 즉시 `HTTP 200 OK` 확인.

---

## 2. S3 최신 업로드 후 CloudFront에서 이전 UI가 표시되는 캐시 문제

### 증상
- 프론트엔드 신규 버전(`v0.7`)을 S3에 업로드했으나 CloudFront 접속 시 이전 `index.html`(구 해시 JS)이 계속 내려옴.

### 원인 및 해결
- CloudFront 기본 `CachingOptimized` 정책이 `index.html`을 장시간 엣지 캐시함.
- **해결 및 전략**:
  1. 배포 스크립트(`.github/workflows/deploy-frontend.yml`)에서 해시 자산(`assets/*`)은 `max-age=31536000, immutable`, 진입 파일(`index.html`, `manifest.webmanifest`)은 `max-age=60, must-revalidate`로 분리 업로드.
  2. 긴급 반영이 필요할 때는 CloudFront 콘솔에서 `/*` 무효화 1건 실행(계정당 월 1,000건 무료).

---

## 3. GitHub Container Registry(GHCR) Organization 패키지 `unauthorized` / `denied`

### 증상
- GitHub Actions가 `ghcr.io/solvexa-hq/psat-backend:latest` 푸시에 성공했으나, EC2에서 `docker pull` 시 `unauthorized` 발생.
- Organization 패키지 설정에서 `공개(Public)` 및 `내부(Internal)` 버튼이 비활성화됨.

### 원인 및 해결
- `내부(Internal)`는 GitHub Enterprise 유료 플랜 전용이며, `공개(Public)`는 Organization 기본 정책에서 비활성화되어 있었음.
- **해결**: Organization `Settings > Packages > Package creation`에서 `Public` 허용 후 `psat-backend` 패키지만 공개 전환하여 EC2에 평문 GitHub 토큰을 저장하지 않고 Pull 가능하게 구성.
- **보안 가드**: 이미지 내부에 비밀값 0개 유지(`.dockerignore`로 `.env` 차단, 모든 비밀은 EC2 런타임 `--env-file` 주입). 상세 원칙은 [`INFRA_AND_DEPLOYMENT.md`](./INFRA_AND_DEPLOYMENT.md) 4절에 명문화.

---

## 4. 1GB RAM EC2 ↔ Supabase PostgreSQL 연결(IPv4 호환 및 비밀번호 특수문자)

### 증상 및 주의점
- 신규 Supabase Direct 호스트(`db.<ref>.supabase.co:5432`)는 IPv6 전용인 경우가 많아 IPv4 기반 AWS 프리티어 EC2에서 연결 실패 위험이 있음.
- DB 비밀번호에 `&`, `#`, `%`, `/` 등 URL 예약 문자가 포함되면 JDBC URI 문자열에 직접 삽입 시 파싱 오류가 발생함.

### 해결 방법
- IPv4를 지원하는 **Supabase Transaction Pooler (`aws-0-ap-northeast-2.pooler.supabase.com:6543`)**를 사용하고, JDBC 옵션 `?prepareThreshold=0&sslmode=require`를 명시.
- `application.yml`에서 `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`를 **3개 개별 환경변수**로 분리 주입하여 비밀번호 특수문자 인코딩 충돌을 원천 제거.

---

## 5. Docker 단일 파일 바인드 마운트(`nginx.conf`) 갱신 시 주의점

### 원인 및 해결
- EC2의 공유 Nginx 컨테이너(`ide-was-nginx`)가 `./nginx.conf:/etc/nginx/nginx.conf:ro`로 단일 파일 바인드 마운트되어 있음.
- `mv nginx.conf.new nginx.conf`를 사용하면 파일의 inode가 변경되어 실행 중인 컨테이너 내부에 반영되지 않으므로, 반드시 **`cp nginx.conf.new nginx.conf`**로 in-place 덮어쓰기 후 `docker exec ide-was-nginx nginx -t && nginx -s reload`로 무중단 검증·적용.
- 또한 정적 프리뷰 경로 추가 시 `include /etc/nginx/mime.types;` 누락과 디렉토리 권한(`chmod -R a+rX`)을 반드시 확인.
