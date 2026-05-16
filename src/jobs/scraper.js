require('dotenv').config();
const axios = require('axios');
const cheerio = require('cheerio');
const pool = require('../db/pool');

// ─── AGENCY SOURCES ───────────────────────────────────────────────────────────
const AGENCIES = [
  {
    name: 'Wycliffe Bible Translators',
    url: 'https://www.wycliffe.org/about/careers',
    logo: 'W',
    color: '#1d4ed8',
    category: 'Translation',
  },
  {
    name: 'AIM International',
    url: 'https://www.aimint.org/usa/serve/opportunities/',
    logo: 'A',
    color: '#0369a1',
    category: 'Various',
  },
  {
    name: 'Mission Aviation Fellowship',
    url: 'https://www.maf.org/serve/positions',
    logo: 'M',
    color: '#b45309',
    category: 'Aviation/Technical',
  },
  {
    name: 'Trans World Radio',
    url: 'https://www.twr.org/opportunities',
    logo: 'T',
    color: '#be123c',
    category: 'Media',
  },
  {
    name: 'World Team',
    url: 'https://worldteam.org/serve/',
    logo: 'W',
    color: '#0f766e',
    category: 'Church Planting',
  },
  {
    name: 'The Alliance (CMA)',
    url: 'https://www.cmalliance.org/serve/opportunities',
    logo: 'C',
    color: '#7c3aed',
    category: 'Church Planting',
  },
  {
    name: 'SIL International',
    url: 'https://www.sil.org/get-involved/job-openings',
    logo: 'S',
    color: '#065f46',
    category: 'Linguistics',
  },
];

// ─── PEOPLE GROUP KEYWORDS ────────────────────────────────────────────────────
const PEOPLE_GROUP_KEYWORDS = {
  'Uyghur': ['uyghur', 'xinjiang', 'uyghur'],
  'Kabyle Berber': ['berber', 'kabyle', 'tamazight', 'algeria', 'amazigh'],
  'Fulani': ['fulani', 'fulbe', 'fulfulde', 'sahel', 'senegal', 'mali', 'niger'],
  'Turk': ['turkey', 'turkish', 'turk', 'istanbul', 'ankara'],
  'Moroccan Arab': ['morocco', 'moroccan', 'maghreb', 'north africa'],
  'Pashtun': ['pashtun', 'pashto', 'afghanistan', 'afghan'],
  'Shaikh Bengali': ['bangladesh', 'bengali', 'bengal'],
  'Brahmin Hindu': ['india', 'hindu', 'hindi', 'south asia'],
  'Somali': ['somalia', 'somali', 'horn of africa'],
  'Punjabi Muslim': ['pakistan', 'punjabi', 'punjab'],
  'Wolof': ['senegal', 'wolof', 'west africa'],
};

// ─── FETCH PAGE HTML ──────────────────────────────────────────────────────────
async function fetchPage(url) {
  try {
    const response = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; HarvestBoard/1.0; mission job aggregator)',
        'Accept': 'text/html,application/xhtml+xml',
      },
    });
    return response.data;
  } catch (err) {
    console.error(`Failed to fetch ${url}:`, err.message);
    return null;
  }
}

// ─── EXTRACT TEXT FROM HTML ───────────────────────────────────────────────────
function extractText(html) {
  const $ = cheerio.load(html);
  // Remove scripts, styles, nav, footer
  $('script, style, nav, footer, header, .cookie-banner, .nav').remove();
  // Get main content
  const main = $('main, .main, #main, .content, #content, article').text() || $('body').text();
  return main.replace(/\s+/g, ' ').trim().substring(0, 8000);
}

// ─── USE CLAUDE AI TO EXTRACT JOBS ───────────────────────────────────────────
async function extractJobsWithAI(pageText, agency) {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.log('No API key — using fallback extraction');
    return fallbackExtract(pageText, agency);
  }

  const prompt = `You are a job listing extractor for a mission agency job board. 

Extract ALL job listings from this webpage content from ${agency.name}.

For each job, extract:
- title: job title
- location: city/country
- commitment: full-time/part-time/short-term/long-term
- description: 1-2 sentence summary
- skills: array of required skills
- url: any specific job URL mentioned

Return ONLY a JSON array. No other text. Example format:
[
  {
    "title": "Church Planter",
    "location": "Turkey",
    "commitment": "Long-term",
    "description": "Plant churches among unreached Turkish people.",
    "skills": ["evangelism", "Turkish language", "discipleship"],
    "url": ""
  }
]

If no jobs are found, return an empty array: []

PAGE CONTENT:
${pageText}`;

  try {
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 2000,
        messages: [{ role: 'user', content: prompt }],
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        timeout: 30000,
      }
    );

    const text = response.data.content?.[0]?.text || '[]';
    const clean = text.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch (err) {
    console.error('AI extraction failed:', err.message);
    return fallbackExtract(pageText, agency);
  }
}

// ─── FALLBACK: BASIC KEYWORD EXTRACTION ──────────────────────────────────────
function fallbackExtract(text, agency) {
  const jobs = [];
  const lines = text.split('\n').filter(l => l.trim().length > 10);
  const jobKeywords = ['position', 'role', 'opportunity', 'opening', 'vacancy', 'worker', 'specialist', 'coordinator', 'director', 'pastor', 'missionary', 'teacher', 'nurse', 'doctor', 'engineer', 'translator'];

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (jobKeywords.some(k => lower.includes(k)) && line.length < 200) {
      jobs.push({
        title: line.trim().substring(0, 150),
        location: 'Various Locations',
        commitment: 'Long-term',
        description: `Opportunity with ${agency.name}. Visit their website for full details.`,
        skills: [],
        url: agency.url,
      });
      if (jobs.length >= 5) break;
    }
  }
  return jobs;
}

// ─── DETECT PEOPLE GROUP ──────────────────────────────────────────────────────
function detectPeopleGroup(job) {
  const text = `${job.title} ${job.description} ${job.location}`.toLowerCase();
  for (const [group, keywords] of Object.entries(PEOPLE_GROUP_KEYWORDS)) {
    if (keywords.some(k => text.includes(k))) return group;
  }
  // Default by region
  if (text.includes('africa')) return 'Fulani';
  if (text.includes('middle east') || text.includes('arab')) return 'Moroccan Arab';
  if (text.includes('asia')) return 'Brahmin Hindu';
  return null;
}

// ─── SAVE JOBS TO DATABASE ────────────────────────────────────────────────────
async function saveJobs(jobs, agency) {
  let added = 0;
  const client = await pool.connect();
  try {
    for (const job of jobs) {
      if (!job.title || job.title.length < 3) continue;

      const peopleGroup = detectPeopleGroup(job);
      const externalId = `${agency.name}-${job.title}`.replace(/\s+/g, '-').toLowerCase().substring(0, 100);

      // Check if already exists
      const existing = await client.query(
        'SELECT id FROM jobs WHERE external_id = $1',
        [externalId]
      );

      if (existing.rows.length === 0) {
        await client.query(
          `INSERT INTO jobs 
            (external_id, title, organisation, location, people_group, category, job_type, commitment, description, skills, source_url, source_name, logo_letter, color, scraped_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW())`,
          [
            externalId,
            job.title.substring(0, 255),
            agency.name,
            job.location || 'Various',
            peopleGroup,
            agency.category,
            'Mission',
            job.commitment || 'Long-term',
            job.description?.substring(0, 1000) || '',
            job.skills || [],
            job.url || agency.url,
            agency.name,
            agency.logo,
            agency.color,
          ]
        );
        added++;
      }
    }
  } finally {
    client.release();
  }
  return added;
}

// ─── LOG SCRAPE RESULT ────────────────────────────────────────────────────────
async function logScrape(source, found, added, status, error = null) {
  try {
    await pool.query(
      'INSERT INTO scrape_logs (source, jobs_found, jobs_added, status, error) VALUES ($1,$2,$3,$4,$5)',
      [source, found, added, status, error]
    );
  } catch (e) {
    console.error('Failed to log scrape:', e.message);
  }
}

// ─── MAIN SCRAPE FUNCTION ─────────────────────────────────────────────────────
async function scrapeAgency(agency) {
  console.log(`\n🔍 Scraping ${agency.name}...`);
  try {
    const html = await fetchPage(agency.url);
    if (!html) {
      await logScrape(agency.name, 0, 0, 'failed', 'Could not fetch page');
      return { found: 0, added: 0 };
    }

    const text = extractText(html);
    const jobs = await extractJobsWithAI(text, agency);
    console.log(`   Found ${jobs.length} jobs`);

    const added = await saveJobs(jobs, agency);
    console.log(`   Added ${added} new jobs to database`);

    await logScrape(agency.name, jobs.length, added, 'success');
    return { found: jobs.length, added };
  } catch (err) {
    console.error(`   Error scraping ${agency.name}:`, err.message);
    await logScrape(agency.name, 0, 0, 'error', err.message);
    return { found: 0, added: 0 };
  }
}

async function runScraper() {
  console.log('🌍 Harvest Board Scraper Starting...');
  console.log(`📅 ${new Date().toISOString()}`);
  console.log(`📋 Scraping ${AGENCIES.length} agencies\n`);

  let totalFound = 0;
  let totalAdded = 0;

  for (const agency of AGENCIES) {
    const { found, added } = await scrapeAgency(agency);
    totalFound += found;
    totalAdded += added;
    // Be polite — wait 3 seconds between requests
    await new Promise(r => setTimeout(r, 3000));
  }

  console.log(`\n✅ Scrape complete`);
  console.log(`   Total jobs found: ${totalFound}`);
  console.log(`   New jobs added: ${totalAdded}`);

  await pool.end();
}

runScraper().catch(console.error);
