include .env
export

run:
	./mvnw spring-boot:run
db:      
	docker rm -f 01blogdb || true
	docker run --name 01blogdb \
  	-e POSTGRES_USER=${POSTGRES_USER} \
  	-e POSTGRES_PASSWORD=${POSTGRES_PASSWORD} \
  	-e POSTGRES_DB=${POSTGRES_DB} \
  	-p ${POSTGRES_PORT}:5432 \
  	-d postgres:15
db_bash:
	docker exec -it 01blogdb bash 
admin:
	./mvnw spring-boot:run -Dspring-boot.run.arguments="--server.port=8081 --admin"
start_db:
	docker start 01blogdb