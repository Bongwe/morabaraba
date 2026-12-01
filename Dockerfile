FROM maven:3.9-eclipse-temurin-17-alpine AS build
WORKDIR /app
# Retry transient Maven Central failures (e.g. HTTP 429 from shared CI IPs)
ENV MAVEN_OPTS="-Dmaven.wagon.http.retryHandler.count=5 -Dmaven.wagon.httpconnectionManager.ttlSeconds=25 -Daether.connector.http.retryHandler.count=5"
COPY pom.xml ./
RUN mvn -B dependency:go-offline -q
COPY src/ src/
RUN mvn -B package -DskipTests -q

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 9092
ENTRYPOINT ["java", "-jar", "app.jar"]
