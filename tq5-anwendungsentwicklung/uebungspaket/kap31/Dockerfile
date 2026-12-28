FROM maven:3.9-eclipse-temurin-25 AS bau
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q verify

FROM eclipse-temurin:25-jre
RUN useradd --system tresen
COPY --from=bau /app/target/zentrale.jar /app/zentrale.jar
USER tresen
ENTRYPOINT ["java", "-jar", "/app/zentrale.jar"]
