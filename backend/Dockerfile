# Stage 1: Build executable Spring Boot JAR with Java 17
FROM maven:3.9.9-eclipse-temurin-17-alpine AS builder
WORKDIR /build

COPY pom.xml .
COPY .mvn .mvn
COPY mvnw .
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B

COPY src src
RUN ./mvnw clean package -DskipTests -B \
    && cp /root/.cache/makemytour-backend-target/makemytour-backend-*.jar /build/app.jar

# Stage 2: Lightweight Java 17 JRE runtime
FROM eclipse-temurin:17-jre-alpine AS runtime
WORKDIR /app

RUN addgroup -S appgroup && adduser -S appuser -G appgroup \
    && apk add --no-cache curl

COPY --from=builder /build/app.jar /app/app.jar
RUN chown appuser:appgroup /app/app.jar

USER appuser

EXPOSE 4040

HEALTHCHECK --interval=30s --timeout=5s --start-period=45s --retries=3 \
    CMD curl -fsS http://localhost:4040/api/health || exit 1

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
