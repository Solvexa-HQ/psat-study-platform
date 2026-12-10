# 경량 Spring Boot 3 및 AWS 프리티어 1대 EC2 공존 인프라 설계

[← 메인 README로 돌아가기](../README.md)

본 문서는 기존 **[`Solvexa-HQ/cloud-ide-backend`](https://github.com/Solvexa-HQ/cloud-ide-backend)**가 운영 중인 **단일 AWS 프리티어 EC2 (`t3.micro`, RAM 908MiB + Swap 2,047MiB, EBS 28GB)** 위에 **Spring Boot 3 백엔드**를 추가 과금 없이(월 0원) 안정적으로 공존시키기 위한 JVM 경량 튜닝 및 CI/CD 배포 설계입니다.

---

## 1. 1대 EC2 메모리 수지타산 예산표 (실측 기반)

| 서비스 / 영역 | Docker `mem_limit` | 실측/예상 유휴 RAM | 비고 |
| :--- | :---: | :---: | :--- |
| Linux OS + Docker 데몬 | — | ~355 MiB | 커널, systemd, dockerd |
| **Project 1: Cloud Web IDE 상주 4종** (`nginx`, `redis`, `was`, `worker`) | `320 MiB` | **~91 MiB** | 실측 완료 (`docker stats`) |
| **Project 2: PSAT Spring Boot 3 API** | **`320 MiB`** (`swap 512m`) | **~190 ~ 230 MiB** | 경량 JRE + `UseSerialGC` + 스레드 20 제한 |
| **합계** | — | **~656 MiB / 908 MiB** | **물리 RAM 내 안정 안착 + Swap 2GB 안전망** |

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

## 4. 공유 Nginx 가상 호스트 라우팅 (`solvexa-proxy-net`)

Phase 2 백엔드의 [`MULTI_PROJECT_NGINX_GUIDE.md`](https://github.com/Solvexa-HQ/cloud-ide-backend/blob/main/docs/MULTI_PROJECT_NGINX_GUIDE.md) 규약에 따라, 기존 공유 Nginx 컨테이너에 도메인(`server_name`) 블록만 추가하여 독립 서비스로 라우팅합니다:
- `https://<IDE_DOMAIN>.duckdns.org` → `http://ide-was-server:8000` (Cloud Web IDE)
- `https://<PSAT_DOMAIN>.duckdns.org` → `http://psat-backend:8080` (PSAT Spring Boot 3)
