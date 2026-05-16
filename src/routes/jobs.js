const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/jobs - list all active jobs with filters
router.get('/', async (req, res) => {
  try {
    const { category, people_group, type, search, limit = 50, offset = 0 } = req.query;
    const conditions = ['j.is_active = true'];
    const params = [];

    if (category && category !== 'All') {
      params.push(category);
      conditions.push(`j.category = $${params.length}`);
    }
    if (people_group && people_group !== 'All') {
      params.push(people_group);
      conditions.push(`j.people_group = $${params.length}`);
    }
    if (type && type !== 'All') {
      params.push(type);
      conditions.push(`j.job_type = $${params.length}`);
    }
    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(j.title ILIKE $${params.length} OR j.organisation ILIKE $${params.length} OR j.location ILIKE $${params.length})`);
    }

    params.push(parseInt(limit));
    params.push(parseInt(offset));

    const query = `
      SELECT j.*, 
        pg.evangelical, pg.religion, pg.population, pg.language, pg.color as pg_color
      FROM jobs j
      LEFT JOIN people_groups pg ON j.people_group = pg.name
      WHERE ${conditions.join(' AND ')}
      ORDER BY j.scraped_at DESC, j.posted_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const result = await pool.query(query, params);

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM jobs j WHERE ${conditions.slice(0, -2).join(' AND ') || 'j.is_active = true'}`,
      params.slice(0, -2)
    );

    res.json({
      jobs: result.rows,
      total: parseInt(countResult.rows[0].count),
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (err) {
    console.error('GET /jobs error:', err);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
});

// GET /api/jobs/:id - single job
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT j.*, pg.evangelical, pg.religion, pg.population, pg.language, pg.color as pg_color
       FROM jobs j
       LEFT JOIN people_groups pg ON j.people_group = pg.name
       WHERE j.id = $1 AND j.is_active = true`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Job not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch job' });
  }
});

// POST /api/jobs - manually add a job (for organisations)
router.post('/', async (req, res) => {
  try {
    const { title, organisation, location, people_group, category, commitment, description, requirements, skills, source_url } = req.body;
    if (!title || !organisation) return res.status(400).json({ error: 'Title and organisation required' });

    const logo = organisation[0].toUpperCase();
    const colors = ['#1d4ed8', '#0369a1', '#7c3aed', '#be123c', '#065f46', '#b45309'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const externalId = `manual-${Date.now()}`;

    const result = await pool.query(
      `INSERT INTO jobs (external_id, title, organisation, location, people_group, category, commitment, description, requirements, skills, source_url, logo_letter, color, is_verified)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,false) RETURNING *`,
      [externalId, title, organisation, location, people_group, category, commitment, description, requirements, skills || [], source_url || '', logo, color]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /jobs error:', err);
    res.status(500).json({ error: 'Failed to create job' });
  }
});

// GET /api/jobs/categories/list
router.get('/meta/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT DISTINCT category FROM jobs WHERE is_active = true AND category IS NOT NULL ORDER BY category');
    res.json(result.rows.map(r => r.category));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

module.exports = router;
