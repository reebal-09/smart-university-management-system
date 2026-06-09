# Smart University Management System

A full-stack university management system built with Spring Boot, React, JWT security, MySQL, role-based access control, dashboard analytics, assignment uploads, AI-based student performance advisory, email notifications, audit logs, Docker, and GitHub Actions CI.

## Tech Stack

### Backend
- Java 17
- Spring Boot
- Spring Data JPA
- Spring Security
- JWT Authentication
- BCrypt password encryption
- MySQL
- Swagger/OpenAPI
- Maven

### Frontend
- React JS
- React Router
- Axios
- Bootstrap
- Custom animated UI

## Roles

| Role | Access |
|---|---|
| Admin | Full access to students, faculty, courses, enrollments, attendance, grades, assignments, AI reports, audit logs |
| Faculty | View assigned courses, mark attendance, add grades, create assignments, grade submissions |
| Student | View own profile, courses, attendance, grades, assignments, submissions, and AI advisor |

## Bonus Features Implemented

- File upload for assignment attachments and submissions
- Charts and analytics
- AI-based student performance advisor
- Email notifications with SMTP configuration support
- Audit logs for important system actions
- Docker deployment using Docker Compose
- CI/CD pipeline using GitHub Actions

## Default Admin Login

```text
Email: admin@university.com
Password: Admin@123
```

## Local Setup

### Backend

```bash
cd backend
mvn spring-boot:run
```

Backend runs on:

```text
http://localhost:8080
```

Swagger UI:

```text
http://localhost:8080/swagger-ui/index.html
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

## Docker Setup

Run the full stack with MySQL:

```bash
docker compose up --build
```

Open frontend:

```text
http://localhost:5173
```

## Email Notifications

Email sending is disabled by default for local demo. The backend logs simulated emails when `EMAIL_ENABLED=false`.

To enable real SMTP email, configure environment variables:

```text
EMAIL_ENABLED=true
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

For Gmail, use an app password, not your normal Gmail password.

## Audit Logs

Audit logs are available to Admin only from the frontend module and the endpoint:

```text
GET /api/audit-logs
```

Tracked actions include student/faculty creation, course creation, enrollment, attendance marking, grade updates, assignment creation, submissions, and submission grading.

## CI/CD

GitHub Actions workflow is included at:

```text
.github/workflows/ci.yml
```

It checks:
- Backend Maven build
- Frontend React build
- Docker Compose configuration
