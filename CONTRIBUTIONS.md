# Contributions

One entry per team member. Each person writes their own entry, in their own words, about what they personally built.

---

## Constance Muiruri: Frontend

**Role:** Frontend lead (React, TypeScript, Tailwind)

**What I built**
- Project setup: Vite, React, TypeScript, Tailwind, React Router
- API layer (`src/lib/api.ts`) with typed calls for every endpoint, error handling, and login token storage
- Home page with a live progress bar from the stats endpoint
- Reports list with category and status filters (kept in the URL) and pagination
- Report detail page
- "Report a problem" form with client-side validation that mirrors the backend rules
- Admin login, a protected dashboard route, and the dashboard (status counts, reports by category, status changes)
- Loading, error and empty states, including a note that explains the server's slow first load
- Deployed the frontend on Vercel, wrote the README and added the screenshots
-Ran unit tests alongside Claude code

**What I worked on with others**
- Agreed the API contract (endpoints and JSON shapes) with my teammate on day 1 and built against it
- Tested the frontend against the real API and reported mismatches

**How I used AI assistance:** I used AI in debugging the front end and running unit tests.

**What I learned / what was hard:** CORS between two deployed apps and connecting backend with front end was a little difficult  but with some youtube videos I was able to do it.
---

## Samuel Visinde: Backend

**Role:** Backend lead (NestJS, Prisma, PostgreSQL)

**What I built** _[Confirm, correct and add to this list. It is based on the commit messages in the repository.]_
- NestJS project setup with Prisma 6 and the auth packages
- Prisma schema, migrations and database setup
- Reports endpoints: create, list with filters and pagination, get one, update status
- Admin authentication with JWT and role-based protection of the status endpoint
- Stats endpoint
- Validation of incoming data and a consistent error format
- Seed script with an admin user and sample reports
- `.env.example` and backend documentation
- Deployed the API and database on Render
- Tests: _[list the unit and e2e tests you wrote]_

**What I worked on with others**
- Agreed the API contract with my teammate and kept the endpoints matching it
- Added the frontend's address to CORS so the live site could reach the API

**How I used AI assistance:** _[Your honest description.]_

**What I learned / what was hard:** _[Your words.]_

---

## Collaboration

- Branching: feature branches, merged into `main` through pull requests reviewed by the other team member

