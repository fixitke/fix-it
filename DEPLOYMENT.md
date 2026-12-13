# Deployment

This project is deployed in three parts: the React frontend on Vercel, the NestJS API on Render, and a PostgreSQL database.

> Folder names: this repo uses `backend/` for the API (`api/` in the course brief) and `frontend/` for the client (`client/` in the brief).

| Part | Platform | URL |
| --- | --- | --- |
| Frontend (`frontend/`) | Vercel | https://fix-it-brown.vercel.app/ |
| API (`backend/`) | Render | https://fix-it-nh7n.onrender.com/api |
| Database | _[TEAMMATE: provider, e.g. Render Postgres or Neon]_ | private |

Both services deploy from the `main` branch, so the live app always matches the repository.

---

## Frontend (client) on Vercel

### Steps taken

1. Pushed the latest code to the `main` branch on GitHub.
2. In Vercel, chose **Add New > Project** and imported the `fix-it` repository.
3. Set **Root Directory** to `frontend` (the repo also contains `backend/`). Vercel detected the Vite framework, with build command `npm run build` and output directory `dist`.
4. Added the environment variable before the first deploy:
   - `VITE_API_URL` = `https://fix-it-nh7n.onrender.com/api`
5. Clicked **Deploy**, then sent the live address to the backend developer so it could be allowed by CORS (see below).

### Issues resolved

| Issue | Cause | Fix |
| --- | --- | --- |
| Site would call `localhost` instead of the live API | Vite reads `VITE_API_URL` at build time, so a variable added after the build has no effect | Set the variable before deploying, and redeploy whenever it changes |
| Refreshing a page like `/reports/3` returned a 404 | A single-page app has only one real HTML file, and the host did not know about client-side routes | Added `frontend/vercel.json` (rewrite everything to `index.html`) and `frontend/public/_redirects` for Netlify |
| Browser blocked every API request from the live site | The API only allowed requests from addresses listed in `FRONTEND_URL` | Backend developer added the Vercel address to `FRONTEND_URL` on Render (no trailing slash) and redeployed |
| First page load looked broken | Render's free tier sleeps after 15 minutes without visitors, so the first request takes 30 to 50 seconds | Added a loading note that explains the server is waking up after 4 seconds. Open the site a couple of minutes before a demo |
| `.env` file was committed by mistake | The Vite template's `.gitignore` did not ignore `.env` | Removed it from tracking (`git rm --cached`), added `.env` to `frontend/.gitignore`, confirmed `backend/.env` was never committed. It only held the local API address, so no secrets were exposed |

---

## API (backend) on Render

### Steps taken

1. Created a Render **Web Service** from the `fix-it` repository, root directory `backend`, branch `main`.
2. Build command: _[fill in, e.g. install dependencies, `npx prisma generate`, `npm run build`]_
3. Start command: _[fill in, e.g. run migrations with `npx prisma migrate deploy`, then `npm run start:prod`]_
4. Created the PostgreSQL database and set `DATABASE_URL` to its connection string.
5. Set the environment variables listed below.
6. Seeded the production database (admin account and sample reports) with `npx prisma db seed`.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign admin login tokens |
| `FRONTEND_URL` | Frontend address(es) allowed by CORS, comma separated. Set to `https://fix-it-brown.vercel.app` |
| `ADMIN_EMAIL` | Email of the admin account created by the seed |
| `ADMIN_PASSWORD` | Admin password. Must be a strong, private value in production, not the placeholder from `.env.example` |

### Issues resolved

The Prisma client not being generated during the build, migrations on the production database, CORS configuration, and the free tier sleeping.

---

## Checks after deploying

1. Open the live site and wait for the first load. The home page should show real numbers.
2. Submit a new report and confirm it appears in the Reports list.
3. Log in at `/admin` and change a report's status.
4. Refresh on `/reports/<id>`. It should load, not return a 404.
5. Open `https://fix-it-nh7n.onrender.com/api/stats` directly. It should return JSON.
