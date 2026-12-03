# MakeMyTour — Travel Booking Platform

A clean, modular full-stack travel booking platform built with **Spring Boot 3.4.1 (Java 17)**, **MySQL + Flyway**, and **Next.js 15 (App Router, React 19, TypeScript, Tailwind CSS, Redux Toolkit)**.

## Architecture Overview

- `backend/` — Spring Boot REST & SSE API with JWT authentication, Flyway migrations (`V1`–`V8`), dynamic pricing, flight seat selection, hotel search & room selection/upgrades, cancellation & refunds, reviews, and recommendations.
- `frontend/` — Next.js 15 App Router UI with MakeMyTour styling across Flights, Hotels, My Trips, Admin Tools, and secondary travel service previews.

---

## Docker Deployment

### Prerequisites

- **Docker Desktop** or **Docker Engine**
- **Docker Compose** (v2 plugin: `docker compose`)

### Configuration

1. Create `.env` from `.env.example`:
   ```bash
   cp .env.example .env
   ```
2. Update `MYSQL_PASSWORD`, `MYSQL_ROOT_PASSWORD`, and `JWT_SECRET` in `.env` with strong production values.
3. **API URL distinction**:
   - `NEXT_PUBLIC_API_URL` is embedded in the browser bundle at build time and must be a URL reachable from the user's browser (for example `http://localhost:4040` locally, or `https://api.yourdomain.com` in production) — **never** `http://backend:4040`.
   - Inside Docker, the backend connects to MySQL using the internal Compose hostname `mysql` (`jdbc:mysql://mysql:3306/...`).

### Start the Application

```bash
docker compose up --build -d
```

### Check Running Containers

```bash
docker compose ps
```

### View Logs

```bash
# All services
docker compose logs -f

# Individual services
docker compose logs -f mysql
docker compose logs -f backend
docker compose logs -f frontend
```

### Stop the Application

```bash
docker compose down
```

### Rebuild After Code Changes

```bash
docker compose build --no-cache
docker compose up -d
```

### Database Persistence

MySQL data is stored in the named Docker volume `makemytour_mysql_data`.
- Container restarts and image rebuilds preserve all database data.
- `docker compose down` stops containers without deleting the volume.
- `docker compose down -v` **permanently deletes** the database volume; only use it when an intentional full reset is required.

### Access

- **Frontend**: `http://localhost:3000`
- **Backend API**: `http://localhost:4040`
- **Backend Health Check**: `http://localhost:4040/api/health`

---

## Local Non-Docker Development

### Database Setup

1. Ensure MySQL is running on `localhost:3306`.
2. Configure environment variables from `.env.example` (defaults in `application.properties`: `root` / `root` on `makemytour_v2`).
3. Flyway automatically applies `V1`–`V8` on startup, and idempotent seeders populate demo flights, seats, hotels, rooms, reviews, and demo accounts (`demo@makemytour.com` / `Demo@123`, `admin@makemytour.com` / `Admin@123`).

### Backend

```bash
cd backend
./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Running Tests

- **Backend**: `cd backend && ./mvnw clean test`
- **Frontend**: `cd frontend && npx tsc --noEmit && npm run build`
