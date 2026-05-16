# 🌍 Harvest Board – Backend API & Scraper

## Architecture

```
Agency Websites (7 orgs)
        ↓  [daily scrape via GitHub Actions]
AI Extractor (Claude API)
        ↓
PostgreSQL Database (Supabase - free)
        ↓
REST API (Node.js on Railway - free)
        ↓
React PWA (Netlify - free)
        ↓
Android / iOS / Desktop
```

---

## Step 1 — Set up Supabase (free database)

1. Go to https://supabase.com and create a free account
2. Click **New Project** — name it `harvestboard`
3. Set a strong database password (save it!)
4. Wait ~2 minutes for it to provision
5. Go to **Settings → Database**
6. Copy the **Connection string (URI)** — looks like:
   `postgresql://postgres:[PASSWORD]@db.[REF].supabase.co:5432/postgres`

---

## Step 2 — Set up the database tables

On your Ubuntu laptop:

```bash
cd harvestboard-backend

# Copy the example env file
cp .env.example .env

# Edit it and paste your Supabase connection string + Anthropic API key
nano .env

# Install dependencies
npm install

# Run the database setup (creates tables + seeds initial data)
npm run db:setup
```

You should see:
```
✅ Database setup complete
✅ People groups seeded
✅ Volunteer opportunities seeded
```

---

## Step 3 — Deploy the API to Railway (free)

Railway hosts your Node.js server 24/7 for free.

1. Go to https://railway.app and sign up with GitHub
2. Click **New Project → Deploy from GitHub repo**
3. Select your `harvestboard` repo
4. Set the **root directory** to `backend`
5. Railway auto-detects Node.js and deploys it
6. Go to **Variables** and add:
   ```
   DATABASE_URL = [your Supabase connection string]
   ANTHROPIC_API_KEY = [your Anthropic key]
   FRONTEND_URL = https://your-app.netlify.app
   NODE_ENV = production
   ```
7. Go to **Settings → Networking → Generate Domain**
8. Copy your Railway URL — e.g. `https://harvestboard-api.up.railway.app`

---

## Step 4 — Connect the frontend to the API

In your frontend project (`harvestboard/`), create a `.env` file:

```bash
cd ~/Downloads/harvestboard
echo "REACT_APP_API_URL=https://harvestboard-api.up.railway.app" > .env
```

Replace `frontend-App.jsx` with your updated `src/App.jsx`:
```bash
cp /path/to/harvestboard-backend/frontend-App.jsx src/App.jsx
```

Rebuild and redeploy:
```bash
npm run build
# Then drag build/ to Netlify, or push to GitHub
```

---

## Step 5 — Run your first scrape

Test the scraper locally first:
```bash
cd harvestboard-backend
npm run scrape
```

You'll see output like:
```
🌍 Harvest Board Scraper Starting...
🔍 Scraping Wycliffe Bible Translators...
   Found 8 jobs
   Added 8 new jobs to database
🔍 Scraping AIM International...
   Found 5 jobs
   Added 5 new jobs to database
...
✅ Scrape complete — 47 total found, 47 new jobs added
```

---

## Step 6 — Set up daily automatic scraping (GitHub Actions)

1. Push your code to GitHub:
   ```bash
   git add .
   git commit -m "Add scraper"
   git push
   ```
2. Go to your GitHub repo → **Settings → Secrets → Actions**
3. Add two secrets:
   - `DATABASE_URL` = your Supabase connection string
   - `ANTHROPIC_API_KEY` = your Anthropic key
4. The scraper now runs automatically every day at 2:00 AM UTC
5. You can also trigger it manually: GitHub → **Actions → Daily Job Scraper → Run workflow**

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Server status + job count |
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/jobs` | All jobs (with filters) |
| GET | `/api/jobs?search=nurse` | Search jobs |
| GET | `/api/jobs?category=Healthcare` | Filter by category |
| GET | `/api/jobs?people_group=Fulani` | Filter by people group |
| POST | `/api/jobs` | Manually add a job |
| GET | `/api/groups` | All people groups |
| GET | `/api/groups/Fulani` | Single group with jobs |
| GET | `/api/volunteer` | Volunteer opportunities |
| POST | `/api/volunteer` | Add volunteer opportunity |

---

## Agencies Being Scraped

1. Wycliffe Bible Translators — wycliffe.org
2. AIM International — aimint.org
3. Mission Aviation Fellowship — maf.org
4. Trans World Radio — twr.org
5. World Team — worldteam.org
6. The Alliance (CMA) — cmalliance.org
7. SIL International — sil.org

New agencies can be added in `src/jobs/scraper.js` in the `AGENCIES` array.

---

## Total Cost

| Service | Plan | Cost |
|---------|------|------|
| Supabase | Free tier (500MB) | $0/month |
| Railway | Starter (500 hours) | $0/month |
| Netlify | Free tier | $0/month |
| GitHub Actions | Free (2000 min/month) | $0/month |
| Anthropic API | ~50 scrapes/month | ~$2–5/month |

**Total: ~$0–5/month**
# harvestboard-backend
# harvestboard-backend
