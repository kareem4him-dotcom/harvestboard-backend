const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

async function setup() {
  const client = await pool.connect();
  try {
    console.log('Setting up database...');

    await client.query(`
      CREATE TABLE IF NOT EXISTS people_groups (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        country VARCHAR(255),
        population VARCHAR(50),
        religion VARCHAR(255),
        evangelical VARCHAR(20),
        language VARCHAR(255),
        region VARCHAR(255),
        color VARCHAR(20) DEFAULT '#1e1b4b',
        jp_id VARCHAR(50),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS jobs (
        id SERIAL PRIMARY KEY,
        external_id VARCHAR(255),
        title VARCHAR(500) NOT NULL,
        organisation VARCHAR(255) NOT NULL,
        location VARCHAR(255),
        people_group VARCHAR(255),
        category VARCHAR(100),
        job_type VARCHAR(100),
        commitment VARCHAR(100),
        salary VARCHAR(100),
        description TEXT,
        requirements TEXT,
        skills TEXT[],
        source_url VARCHAR(1000),
        source_name VARCHAR(255),
        logo_letter VARCHAR(5),
        color VARCHAR(20),
        is_active BOOLEAN DEFAULT true,
        is_verified BOOLEAN DEFAULT false,
        posted_at TIMESTAMP DEFAULT NOW(),
        scraped_at TIMESTAMP DEFAULT NOW(),
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS volunteer_opportunities (
        id SERIAL PRIMARY KEY,
        title VARCHAR(500) NOT NULL,
        organisation VARCHAR(255) NOT NULL,
        people_group VARCHAR(255),
        type VARCHAR(100),
        time_commitment VARCHAR(100),
        skills TEXT[],
        description TEXT,
        impact VARCHAR(255),
        icon VARCHAR(10),
        color VARCHAR(20),
        source_url VARCHAR(1000),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS scrape_logs (
        id SERIAL PRIMARY KEY,
        source VARCHAR(255),
        jobs_found INTEGER DEFAULT 0,
        jobs_added INTEGER DEFAULT 0,
        status VARCHAR(50),
        error TEXT,
        scraped_at TIMESTAMP DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS jobs_people_group_idx ON jobs(people_group);
      CREATE INDEX IF NOT EXISTS jobs_category_idx ON jobs(category);
      CREATE INDEX IF NOT EXISTS jobs_is_active_idx ON jobs(is_active);
      CREATE INDEX IF NOT EXISTS vol_people_group_idx ON volunteer_opportunities(people_group);
    `);

    // Seed people groups
    await client.query(`
      INSERT INTO people_groups (name, country, population, religion, evangelical, language, region, color) VALUES
        ('Uyghur', 'China', '11.8M', 'Islam', '0.0%', 'Uyghur', 'Central Asia', '#c2410c'),
        ('Kabyle Berber', 'Algeria', '5.8M', 'Islam', '0.3%', 'Tamazight', 'North Africa', '#b45309'),
        ('Shaikh Bengali', 'Bangladesh', '84M', 'Islam', '0.0%', 'Bengali', 'South Asia', '#15803d'),
        ('Brahmin Hindu', 'India', '60M', 'Hinduism', '0.0%', 'Hindi', 'South Asia', '#7c3aed'),
        ('Turk', 'Turkey', '55M', 'Islam', '0.0%', 'Turkish', 'Middle East', '#be123c'),
        ('Moroccan Arab', 'Morocco', '25M', 'Islam', '0.1%', 'Arabic', 'North Africa', '#0369a1'),
        ('Fulani', 'Nigeria', '16M', 'Islam', '0.1%', 'Fulfulde', 'Sub-Saharan Africa', '#065f46'),
        ('Pashtun', 'Afghanistan', '13M', 'Islam', '0.0%', 'Pashto', 'Central Asia', '#92400e'),
        ('Somali', 'Somalia', '18M', 'Islam', '0.0%', 'Somali', 'East Africa', '#1e40af'),
        ('Punjabi Muslim', 'Pakistan', '90M', 'Islam', '0.0%', 'Punjabi', 'South Asia', '#166534'),
        ('Azerbaijani', 'Azerbaijan', '9M', 'Islam', '0.0%', 'Azerbaijani', 'Central Asia', '#92400e'),
        ('Wolof', 'Senegal', '5M', 'Islam', '0.1%', 'Wolof', 'West Africa', '#065f46')
      ON CONFLICT (name) DO NOTHING;
    `);

    // Seed volunteer opportunities
    await client.query(`
      INSERT INTO volunteer_opportunities (title, organisation, people_group, type, time_commitment, skills, description, impact, icon, color) VALUES
        ('Pray Daily for the Uyghur', 'Joshua Project', 'Uyghur', 'Prayer', '5 min/day', ARRAY['prayer'], 'Receive a daily prayer prompt about the Uyghur people — their culture, spiritual needs, and specific requests from field workers.', 'Spiritual', '🙏', '#c2410c'),
        ('Translate a Gospel Story', 'Wycliffe Associates', 'Kabyle Berber', 'Translation', '2–4 hrs', ARRAY['French','Arabic','translation'], 'Help translate short scripture stories into French or Arabic for review by field translators. No formal training required.', 'Translation', '📖', '#b45309'),
        ('Design Social Media Graphics', 'Trans World Radio', 'Moroccan Arab', 'Creative', '3–6 hrs', ARRAY['graphic design','Canva','Arabic'], 'Create culturally appropriate social media graphics in Arabic for North African digital outreach. Templates provided.', 'Media', '🎨', '#0369a1'),
        ('Record Scripture Narration', 'Faith Comes By Hearing', 'Fulani', 'Audio', '1–2 hrs', ARRAY['voice recording','Fulfulde','French'], 'Narrate short scripture passages for audio Bible production serving low-literacy communities.', 'Scripture Access', '🎙️', '#065f46'),
        ('Research People Group Data', 'Joshua Project', 'Pashtun', 'Research', '4–8 hrs', ARRAY['research','data entry','writing'], 'Help verify people group profiles in the Joshua Project database — data that shapes where missionaries are deployed globally.', 'Strategic', '🔍', '#92400e'),
        ('Code a Gospel App Feature', 'Missio Nexus Tech', 'Brahmin Hindu', 'Tech', '8–20 hrs', ARRAY['React','mobile dev','open source'], 'Contribute to open-source gospel apps targeting Hindu communities. Issues labelled for new contributors on GitHub.', 'Digital Access', '💻', '#7c3aed'),
        ('Host a Diaspora Welcome Dinner', 'International Project', 'Turk', 'Local Outreach', '3–4 hrs', ARRAY['hospitality','cooking','Turkish'], 'Host Turkish students or immigrants for a meal in your city. Many diaspora UPGs live near you right now.', 'Relationship', '🍽️', '#be123c'),
        ('Write a Prayer Profile Article', 'Global Frontier Missions', 'Shaikh Bengali', 'Writing', '3–5 hrs', ARRAY['writing','research','Bengali'], 'Research and write a prayer profile about the Shaikh Bengali people for churches and prayer newsletters worldwide.', 'Mobilisation', '✍️', '#15803d')
      ON CONFLICT DO NOTHING;
    `);

    console.log('✅ Database setup complete');
    console.log('✅ People groups seeded');
    console.log('✅ Volunteer opportunities seeded');
  } catch (err) {
    console.error('❌ Database setup failed:', err.message);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

setup();
