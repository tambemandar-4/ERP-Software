//run all containers

docker compose up --build

//detached mode

docker compose up --build -d

//check running images or services

docker compose ps


//tail logs

docker compose logs -f

//stop all services or images or docker

docker compose down
