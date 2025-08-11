# TaskMaster Pro — Final Enhanced (react-beautiful-dnd, full tests)

## What's included
- JWT-based auth with login/register (`/api/auth`)
- Frontend login flow storing token in localStorage
- Kanban-style drag & drop with animations using **react-beautiful-dnd**
- Edit task modal + comments
- Backend tests (MockMvc): tasks, auth, comments
- Frontend tests: basic render test
- Docker & docker-compose for easy local deployment

## Run locally
1. Ensure Docker is running.
2. From project root:
```
docker-compose up --build
```
3. Open:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8080/api
- Swagger UI: http://localhost:8080/swagger-ui/index.html

## Running tests locally (optional)
- Backend (requires mvn & Java): `mvn -f backend test`
- Frontend (requires node): `cd frontend && npm install && npm test`

## Demo credentials
- Email: `asha@example.com`
- Password: `password1`

Notes:
- This project is demo-ready but still uses plaintext passwords and a demo JWT secret — please secure before production.
