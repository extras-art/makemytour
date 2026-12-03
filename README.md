# MakeMyTour — Travel Booking Platform (Increment 1: Live Flight Status)

A clean, modular full-stack travel booking platform built with **Spring Boot 3.4.1 (Java 17)**, **MySQL + Flyway**, and **Next.js 15 (App Router, React 19, TypeScript, Tailwind CSS, Redux Toolkit)**.

## Architecture Overview

- `backend/` — Spring Boot REST API with JWT authentication, Flyway migrations, deterministic flight simulator, multi-flight tracking, and notification persistence.
- `frontend/` — Next.js 15 App Router UI with clean MakeMyTrip-inspired travel booking design and `/flight-status` live tracking dashboard.

## Database Setup

The backend uses a fresh MySQL schema (`makemytour_v2`) by default so any existing database is preserved.

1. Ensure MySQL is running on `localhost:3306`.
2. Configure environment variables from `.env.example` (or use defaults `root`/`root` for local development):
   - `DB_URL=jdbc:mysql://localhost:3306/makemytour_v2?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata`
   - `DB_USERNAME=root`
   - `DB_PASSWORD=root`
   - `JWT_SECRET=<your-256-bit-secret>`
   - `CORS_ALLOWED_ORIGINS=http://localhost:3000`
3. Flyway automatically applies `backend/src/main/resources/db/migration/V1__init_schema.sql` on startup, and `DataSeeder` seeds the 5 demo flights (`AI101`, `6E301`, `UK801`, `SG405`, `AI202`) and demo accounts (`demo@makemytour.com` / `Demo@123`, `admin@makemytour.com` / `Admin@123`).

## Running the Application

### Backend
```bash
cd backend
./mvnw spring-boot:run
```
Runs on `http://localhost:4040`.

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:3000`.

## Running Tests

- **Backend**: `cd backend && ./mvnw clean test`
- **Frontend**: `cd frontend && npx tsc --noEmit && npm run build`
