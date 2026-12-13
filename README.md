# FixIt

A community issue reporting platform. Residents report problems such as burst pipes, uncollected garbage and flooded roads. Everyone can see what has been reported, and staff update each report from Open to In progress to Resolved.

**Live site:** https://fix-it-brown.vercel.app/
**API:** https://fix-it-nh7n.onrender.com/api

> The API runs on a free Render server that sleeps after 15 minutes without visitors. The first request after a break can take 30 to 50 seconds. After that it is fast.

## Why this project (SDGs)

- **SDG 6, Clean water and sanitation:** water and waste problems are reported and tracked until they are fixed.
- **SDG 11, Sustainable cities and communities:** residents get a public record of local problems, and officials get data on what needs attention.

## Features

**For residents (no account needed)**
- Report a problem with a title, category, description, location, optional coordinates and optional photo link
- Browse all reports, filter by category and status, and open any report for the full details
- See overall progress on the home page

**For admins**
- Log in securely (JWT)
- See totals by status and a chart of reports by category
- Change a report's status from the dashboard

## Tech stack

| Part | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS, React Router |
| Backend | NestJS, Prisma 6, class-validator, JWT |
| Database | PostgreSQL |
| Hosting | Vercel (frontend), Render (backend) |

## Project structure

```
fix-it/
  backend/    NestJS API, Prisma schema, migrations and seed script
  frontend/   React app
```

## API

Base URL: `/api`. All data is JSON. Errors look like `{ "message": "...", "statusCode": 400 }`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/reports` | Public | Create a report |
| GET | `/reports?category=&status=&page=1&limit=10` | Public | List reports (newest first), returns `{ data, total, page }` |
| GET | `/reports/:id` | Public | Get one report |
| POST | `/auth/login` | Public | Log in, returns `{ token, user }` |
| PATCH | `/reports/:id/status` | Admin | Change status (send `Authorization: Bearer <token>`) |
| GET | `/stats` | Public | Counts by category and status |

Categories: `WATER`, `WASTE`, `FLOODING`, `ROADS`, `OTHER`
Statuses: `OPEN`, `IN_PROGRESS`, `RESOLVED`

Validation: title 5 to 100 characters, description 10 to 1000, location 2 to 200.

## Run it locally

You need Node.js and a running PostgreSQL.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # on Windows PowerShell: copy .env.example .env
```

Edit `backend/.env`:

| Variable | Meaning |
| --- | --- |
| `DATABASE_URL` | Your Postgres connection string (use your own password) |
| `JWT_SECRET` | Any long random string |
| `FRONTEND_URL` | Allowed frontend address(es), comma separated. Use `http://localhost:5173` locally |
| `ADMIN_EMAIL` | Email for the admin account created by the seed |
| `ADMIN_PASSWORD` | Password for the admin account. Change the placeholder |

Then:

```bash
npx prisma generate
npx prisma migrate dev
npx prisma db seed        # creates the admin and sample reports
npm run start:dev         # API on http://localhost:3000/api
```

Running the seed again is safe. It resets the admin password to the one in `.env`.

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env      # on Windows PowerShell: copy .env.example .env
npm run dev               # http://localhost:5173
```

`frontend/.env` holds one variable, `VITE_API_URL`. Locally it is `http://localhost:3000/api`.

## Deployment notes

- **Frontend (Vercel):** root directory `frontend`, and set `VITE_API_URL` to the live API address ending in `/api`. Redeploy after changing it, because Vite reads it at build time.
- **Backend (Render):** set `DATABASE_URL`, `JWT_SECRET`, `ADMIN_EMAIL`, a strong `ADMIN_PASSWORD`, and `FRONTEND_URL` set to the live frontend address with no trailing slash. Without `FRONTEND_URL` the browser blocks the frontend's requests.
- Never commit `.env` files. Only the `.env.example` files are tracked.

## Screenshots
### Home
![Home page with live progress bar](screenshots/home.png)

### Reports
![Reports list with filters](screenshots/reports.png)

### Report a problem
![Submit report form](screenshots/reporting.png)

### Admin dashboard
![Admin dashboard with status controls](screenshots/dashboard.png)

### Presentation video
https://docs.google.com/videos/d/1cXvXNWo8pXAuFCSq4xit4CqCK9EjIkY151EqRcfcY0Y/play?usp=sharing


## Team

- Frontend: Constance Muiruri
- Backend: Samuel Visinde