const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/volunteer
router.get('/', async (req, res) => {
  try {
    const { type, people_group } = req.query;
    const conditions = ['is_active = true'];
    const params = [];

    if (type && type !== 'All') {
      params.push(type);
      conditions.push(`type = $${params.length}`);
    }
    if (people_group && people_group !== 'All') {
      params.push(people_group);
      conditions.push(`people_group = $${params.length}`);
    }

    const result = await pool.query(
      `SELECT * FROM volunteer_opportunities WHERE ${conditions.join(' AND ')} ORDER BY created_at DESC`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch volunteer opportunities' });
  }
});

// POST /api/volunteer - add new opportunity
router.post('/', async (req, res) => {
  try {
    const { title, organisation, people_group, type, time_commitment, skills, description, impact, icon, color } = req.body;
    if (!title || !organisation) return res.status(400).json({ error: 'Title and organisation required' });

    const result = await pool.query(
      `INSERT INTO volunteer_opportunities (title, organisation, people_group, type, time_commitment, skills, description, impact, icon, color)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [title, organisation, people_group, type, time_commitment, skills || [], description, impact, icon || '🙌', color || '#1e1b4b']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create volunteer opportunity' });
  }
});

module.exports = router;
