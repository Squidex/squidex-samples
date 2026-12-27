#
# Stage 1, Build
#
FROM maven:3-eclipse-temurin-21 AS builder

WORKDIR /src

# Download the packages first to speed up the build
COPY pom.xml ./

RUN mvn -q -B dependency:go-offline

COPY src ./src

RUN mvn -q -B package

#
# Stage 2, Build runtime
#
FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=builder /src/target/quiet-hours.jar .

USER nobody

EXPOSE 3000

ENTRYPOINT ["java", "-jar", "quiet-hours.jar"]
