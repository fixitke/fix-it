# FixIt API

Backend for FixIt, a community issue reporting platform (SDG 11 and SDG 6).
Citizens report local problems; admins track and update their status.

## Stack
NestJS, PostgreSQL, Prisma 6, JWT auth (passport-jwt), bcrypt, class-validator.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill in DATABASE_URL, JWT_SECRET
3. `npx prisma migrate dev`
4. `npx prisma db seed`
5. `npm run start:dev`  (API at http://localhost:3000/api)

## Environment variables
DATABASE_URL, JWT_SECRET, FRONTEND_URL, ADMIN_EMAIL, ADMIN_PASSWORD

## Endpoints
| Method | Path | Access | Description |
|---|---|---|---|
| POST | /api/reports | Public | Create a report |
| GET | /api/reports | Public | List reports (category, status, page, limit) |
| GET | /api/reports/:id | Public | One report |
| POST | /api/auth/login | Public | Admin login, returns JWT |
| PATCH | /api/reports/:id/status | Admin | Update report status |
| GET | /api/stats | Public | Counts by category and status |

## Errors
All errors return `{ "message": "...", "statusCode": 400 }`.

## Live API
https://<your-service>.onrender.com/api