# QuizSphere — Interactive Learning Platform

A full-stack quiz application built with Java Spring Boot and React. Users can take timed quizzes across multiple categories, view scored results with answer breakdowns, and track their history.

## Live Demo
- Frontend: `https://<your-cloudfront-url>`
- API Docs (Swagger): `http://<your-ec2-ip>:8080/swagger-ui.html`

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3, Spring Security, JWT |
| Database | PostgreSQL |
| Frontend | React 18, TypeScript, Redux Toolkit |
| Deployment | AWS EC2 (backend), AWS S3 + CloudFront (frontend) |
| CI/CD | GitHub Actions |

## Project Structure

```
quizsphere/
├── backend/          # Spring Boot REST API
│   ├── src/main/java/com/quizsphere/
│   │   ├── config/       # Security, Swagger, DataSeeder
│   │   ├── controller/   # REST endpoints
│   │   ├── dto/          # Request/Response objects
│   │   ├── entity/       # JPA entities
│   │   ├── exception/    # Global error handling
│   │   ├── repository/   # Spring Data JPA
│   │   ├── security/     # JWT filter + util
│   │   └── service/      # Business logic
│   └── Dockerfile
├── frontend/         # React + TypeScript app
└── .github/
    └── workflows/    # GitHub Actions CI/CD
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Register new user |
| POST | /api/auth/login | Public | Login, returns JWT |
| GET | /api/categories | Public | List all categories |
| GET | /api/quizzes | Public | List all quizzes |
| GET | /api/quizzes/{id} | Public | Quiz detail + questions |
| GET | /api/quizzes/category/{id} | Public | Quizzes by category |
| POST | /api/quizzes | Admin | Create quiz |
| POST | /api/quizzes/submit | User | Submit answers, get score |

## Local Development

### Prerequisites
- Java 17+
- Maven 3.8+
- PostgreSQL 14+
- Node.js 18+

### Backend
```bash
cd backend
# Set env variables or update application.properties
mvn spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
npm start
```

### Default Credentials (seeded)
- Admin: `admin` / `admin123`

## Deployment

See `.github/workflows/deploy.yml` for the full CI/CD pipeline.

Required GitHub Secrets:
- `EC2_HOST`, `EC2_USER`, `EC2_SSH_KEY`
- `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`
- `S3_BUCKET`, `CF_DISTRIBUTION_ID`
- `REACT_APP_API_URL`, `CORS_ORIGINS`
