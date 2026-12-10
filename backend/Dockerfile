# 1단계: GitHub Actions(7GB RAM) 원격 빌드 스테이지
FROM gradle:8.12-jdk17-alpine AS builder
WORKDIR /workspace

COPY build.gradle settings.gradle ./
COPY src ./src

# 단위 테스트 검증 후 실행 JAR 패키징
RUN gradle test bootJar --no-daemon

# 2단계: 1GB RAM AWS 프리티어 EC2용 초경량 JRE 런타임 스테이지
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# 보안을 위한 비루트(non-root) 전용 사용자 생성
RUN addgroup -S spring && adduser -S spring -G spring

COPY --from=builder /workspace/build/libs/psat-backend.jar /app/app.jar
RUN chown spring:spring /app/app.jar

USER spring:spring

# 1GB RAM EC2 메모리 최적화 JVM 옵션 (UseSerialGC + 최대 힙 192MB + 스레드 스택 256KB)
ENV JAVA_OPTS="-Xms96m -Xmx192m -XX:MaxMetaspaceSize=96m -XX:+UseSerialGC -Xss256k -Djava.security.egd=file:/dev/./urandom"

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/actuator/health | grep -q '"status":"UP"' || exit 1

ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar /app/app.jar"]
