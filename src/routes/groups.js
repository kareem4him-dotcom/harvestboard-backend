const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/groups - all people groups
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT pg.*,
        COUNT(DISTINCT j.id) as job_count,
        COUNT(DISTINCT v.id) as volunteer_count
      FROM people_groups pg
      LEFT JOIN jobs j ON j.people_group = pg.name AND j.is_active = true
      LEFT JOIN volunteer_opportunities v ON v.people_group = pg.name AND v.is_active = true
      GROUP BY pg.id
      ORDER BY pg.name
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('GET /groups error:', err);
    res.status(500).json({ error: 'Failed to fetch people groups' });
  }
});

// GET /api/groups/:name
router.get('/:name', async (req, res) => {
  try {
    const pg = await pool.query('SELECT * FROM people_groups WHERE name ILIKE $1', [req.params.name]);
    if (pg.rows.length === 0) return res.status(404).json({ error: 'People group not found' });

    const jobs = await pool.query('SELECT * FROM jobs WHERE people_group ILIKE $1 AND is_active = true ORDER BY scraped_at DESC', [req.params.name]);
    const volunteers = await pool.query('SELECT * FROM volunteer_opportunities WHERE people_group ILIKE $1 AND is_active = true', [req.params.name]);

    res.json({ ...pg.rows[0], jobs: jobs.rows, volunteer_opportunities: volunteers.rows });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch people group' });
  }
});

module.exports = router;
