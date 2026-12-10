# 경량 Spring Boot 3 및 AWS 프리티어 1대 EC2 공존 인프라 설계

[← 메인 README로 돌아가기](../README.md)

본 문서는 기존 **[`Solvexa-HQ/cloud-ide-backend`](https://github.com/Solvexa-HQ/cloud-ide-backend)**가 운영 중인 **단일 AWS 프리티어 EC2 (`t3.micro`, RAM 908MiB + Swap 2,047MiB, EBS 28GB)** 위에 **Spring Boot 3 백엔드**를 추가 과금 없이(월 0원) 안정적으로 공존시키기 위한 JVM 경량 튜닝 및 CI/CD 배포 설계입니다.

---

## 1. 1대 EC2 메모리 수지타산 예산표 (실측 기반)

| 서비스 / 영역 | Docker `mem_limit` | 실측 RAM (`docker stats`) | 비고 |
| :--- | :---: | :---: | :--- |
| Linux OS + Docker 데몬 | — | ~385 MiB | 커널, systemd, dockerd |
| **Project 1: Cloud Web IDE 상주 4종** (`nginx`, `redis`, `was`, `worker`) | `320 MiB` | **~83.9 MiB** | 실측 완료 (`docker stats`) |
| **Project 2: PSAT Spring Boot 3 API** (Spring JDBC + `UseSerialGC`) | **`320 MiB`** (`swap 512m`) | **~152.7 ~ 161.4 MiB** | 실측 완료 (유휴 `152.7 MiB`, 예상치 대비 대폭 절감) |
| **합계 (컨테이너 5종 + OS)** | — | **610 MiB / 908 MiB** | **물리 RAM `298 MiB` 여유 + Swap `1,949 MiB` 안전망** |

- **데이터베이스 외부 분리**: PostgreSQL을 EC2 내부에 설치하지 않고 **Supabase 무료 프로젝트 #2**(무료 계정당 2개까지 0원)를 연결하여 EC2 RAM ~150MB를 절약합니다.

---

## 2. 1GB RAM EC2용 Spring Boot 3 경량화 필수 설정

### 1) 경량 `Dockerfile` (JRE 전용 Alpine + JVM 튜닝)
```dockerfile
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY build/libs/*-SNAPSHOT.jar app.jar
ENV JAVA_OPTS="-Xms96m -Xmx192m -XX:MaxMetaspaceSize=96m -XX:+UseSerialGC -Xss256k -Djava.security.egd=file:/dev/./urandom"
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar /app/app.jar"]
```
- **`eclipse-temurin:17-jre-alpine`**: 컴파일러(JDK)를 제외한 최소 JRE 이미지로 이미지 크기 및 메모리 점유 최소화.
- **`-XX:+UseSerialGC`**: 1~2 vCPU 소형 컨테이너에서 G1GC 대비 GC 자체 오버헤드 메모리 약 40~60MB 절감.
- **`-Xss256k` + Tomcat 스레드 축소**: 스레드당 스택 메모리를 줄이고 동시 스레드 수를 제한해 메모리 피크 방어.

### 2) `application-prod.yml` 경량 프로파일
```yaml
server:
  port: 8080
  tomcat:
    threads:
      max: 20          # 기본 200 -> 20으로 축소하여 스레드 메모리 ~50MB 절감
      min-spare: 4
    max-connections: 100

spring:
  datasource:
    hikari:
      maximum-pool-size: 5   # Supabase 무료 플랜 커넥션 및 메모리 절약
      minimum-idle: 2
```

---

## 3. OOM 방지 CI/CD 배포 파이프라인 (GitHub Actions + GHCR)

1GB RAM EC2 내부에서 `./gradlew build`를 실행하면 Gradle 데몬과 `javac`가 메모리를 초과하여 서버가 멈춥니다. 따라서 **빌드와 실행을 완전히 분리**합니다:

```mermaid
flowchart LR
    DEV["개발자 Push (main)"]
    GHA["GitHub Actions Runner\n(무료 RAM 7GB 환경)\n./gradlew bootJar + docker build"]
    GHCR["GitHub Container Registry\n(ghcr.io/solvexa-hq/psat-backend)"]
    EC2["AWS EC2 (1GB RAM)\ndocker compose pull && up -d\n(빌드 부하 0%)"]

    DEV --> GHA --> GHCR --> EC2
```

---

## 4. Public GHCR 이미지 운영 시 필수 보안 주의사항

`ghcr.io/solvexa-hq/psat-backend` 이미지를 **Public(읽기 공개)**으로 설정해 EC2에 GitHub 토큰 없이 Pull할 때, 아래 원칙을 반드시 유지해야 합니다:

1. **이미지 내부 비밀값 절대 금지**:
   - `backend/src/main/resources/` 안에 실제 DB 비밀번호, API 키, 도메인을 하드코딩하지 않습니다.
   - `application.yml`은 반드시 `${DB_URL}`, `${DB_USERNAME}`, `${DB_PASSWORD}` 같은 **런타임 환경변수 참조만** 사용합니다.
   - `.gitignore` 및 `backend/.dockerignore`에서 `.env`, `application-prod.yml`, `application-secret.yml`이 항상 제외되어 있는지 유지합니다.
2. **런타임 비밀 주입 원칙**:
   - 실제 Supabase 접속 정보와 허용 도메인은 EC2 서버 내부의 `~/psat-backend/.env` (`chmod 600`)에만 보관하고 컨테이너 실행 시 `--env-file`로만 주입합니다.
3. **쓰기(Push) 권한 분리 확인**:
   - Public 설정은 `docker pull`(읽기)만 허용하며, `docker push`(쓰기)는 조직 관리자 및 GitHub Actions(`GITHUB_TOKEN`)만 가능합니다.
4. **향후 비공개(Private) 프로젝트 추가 시**:
   - Organization에서 `Public` 패키지 허용을 켜더라도 새로 생성되는 패키지의 기본값은 여전히 `Private`입니다. 상용/비공개 프로젝트 패키지는 절대 Public으로 전환하지 말고, `read:packages` 단일 권한 토큰으로만 Pull하세요.

---

## 5. AWS S3 + CloudFront HTTPS 프론트엔드 배포 및 공유 Nginx 라우팅

### 1) 프론트엔드 (AWS S3 + CloudFront HTTPS)
- **전용 S3 버킷 + CloudFront REST 원본(OAC 지원)** 구조로 전 구간 HTTPS 통신을 제공합니다.
- **GitHub Actions 자동 배포 ([`.github/workflows/deploy-frontend.yml`](../.github/workflows/deploy-frontend.yml))**:
  - 해시 정적 자산(`assets/*`): `Cache-Control: public, max-age=31536000, immutable`
  - 진입 파일(`index.html`, `manifest.webmanifest`): `Cache-Control: public, max-age=60, must-revalidate`
- **EC2 절전 대응**: `VITE_API_BASE_URL` 요청에 6초 `AbortController` 타임아웃을 적용해 EC2가 절전(OFF) 상태여도 무한 대기 없이 로컬 오프라인 채점·대시보드 모드로 자동 폴백합니다.

### 2) 공유 EC2 Nginx 라우팅 (`solvexa-proxy-net`)
- 기존 [`Solvexa-HQ/cloud-ide-backend`](https://github.com/Solvexa-HQ/cloud-ide-backend)의 공유 HTTPS Nginx 컨테이너를 `solvexa-proxy-net`에 연결해 Project 1(`/`)에 무영향으로 Project 2 API(`/psat/` → `http://psat-backend:8080/`)를 라우팅합니다.
- 별도 도메인 분리 시 [`deploy/nginx-psat.conf.example`](../deploy/nginx-psat.conf.example) 규약으로 `server_name` 기반 가상 호스트로 확장할 수 있습니다.
