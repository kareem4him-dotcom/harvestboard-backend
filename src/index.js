require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');

const jobsRouter = require('./routes/jobs');
const groupsRouter = require('./routes/groups');
const volunteerRouter = require('./routes/volunteer');
const pool = require('./db/pool');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    /\.netlify\.app$/,
    /localhost/,
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// ─── ROUTES ───────────────────────────────────────────────────────────────────
app.use('/api/jobs', jobsRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/volunteer', volunteerRouter);

// Health check
app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    const jobCount = await pool.query('SELECT COUNT(*) FROM jobs WHERE is_active = true');
    const lastScrape = await pool.query('SELECT MAX(scraped_at) as last FROM scrape_logs WHERE status = $1', ['success']);
    res.json({
      status: 'ok',
      database: 'connected',
      jobs: parseInt(jobCount.rows[0].count),
      lastScrape: lastScrape.rows[0].last,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// Stats endpoint
app.get('/api/stats', async (req, res) => {
  try {
    const [jobs, groups, volunteers, scrapes] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM jobs WHERE is_active = true'),
      pool.query('SELECT COUNT(*) FROM people_groups'),
      pool.query('SELECT COUNT(*) FROM volunteer_opportunities WHERE is_active = true'),
      pool.query('SELECT source, jobs_added, scraped_at FROM scrape_logs WHERE status = $1 ORDER BY scraped_at DESC LIMIT 10', ['success']),
    ]);
    res.json({
      totalJobs: parseInt(jobs.rows[0].count),
      totalGroups: parseInt(groups.rows[0].count),
      totalVolunteer: parseInt(volunteers.rows[0].count),
      recentScrapes: scrapes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// 404
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ─── SCHEDULER ────────────────────────────────────────────────────────────────
// Run scraper every 24 hours at 2am
cron.schedule('0 2 * * *', async () => {
  console.log('\n⏰ Scheduled scrape starting...');
  try {
    // Dynamically require to avoid circular deps
    const { execSync } = require('child_process');
    execSync('node src/jobs/scraper.js', { stdio: 'inherit' });
  } catch (err) {
    console.error('Scheduled scrape failed:', err.message);
  }
}, { timezone: 'UTC' });

// ─── START ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🌍 Harvest Board API running on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/health`);
  console.log(`   Jobs:   http://localhost:${PORT}/api/jobs`);
  console.log(`   Groups: http://localhost:${PORT}/api/groups`);
  console.log(`   Scraper runs daily at 2:00 AM UTC\n`);
});

module.exports = app;
