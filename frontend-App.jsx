import { useState, useEffect, useCallback } from 'react';

// ─── API CONFIG ───────────────────────────────────────────────────────────────
// Change this to your Railway URL once deployed e.g. https://harvestboard-api.up.railway.app
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001';

async function apiFetch(path) {
  try {
    const res = await fetch(`${API_BASE}${path}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error(`API error ${path}:`, err.message);
    return null;
  }
}

// ─── TABS ─────────────────────────────────────────────────────────────────────
const TABS = ['Discover', 'Jobs', 'Volunteer', 'Match Me', 'Groups'];
const TAB_ICONS = { Discover: '🏠', Jobs: '💼', Volunteer: '🙌', 'Match Me': '✦', Groups: '🌍' };

// ─── SHARED UI ────────────────────────────────────────────────────────────────
function Tag({ children, color, small }) {
  return (
    <span style={{
      background: color ? color + '20' : '#f0f0f0', color: color || '#555',
      border: `1px solid ${color ? color + '44' : '#e0e0e0'}`,
      fontSize: small ? '10px' : '11px', fontWeight: 700,
      padding: small ? '2px 7px' : '3px 10px', borderRadius: '20px',
      letterSpacing: '0.03em', whiteSpace: 'nowrap', display: 'inline-block',
    }}>{children}</span>
  );
}

function Avatar({ letter, color, size = 44 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: size / 4,
      background: color || '#1e1b4b', color: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.4, fontWeight: 800, flexShrink: 0,
      fontFamily: "'Syne', sans-serif",
    }}>{letter}</div>
  );
}

function Card({ children, onClick, style = {} }) {
  const [pressed, setPressed] = useState(false);
  return (
    <div onClick={onClick}
      onTouchStart={() => setPressed(true)} onTouchEnd={() => setPressed(false)}
      onMouseDown={() => setPressed(true)} onMouseUp={() => setPressed(false)} onMouseLeave={() => setPressed(false)}
      style={{
        background: '#fff', border: '1.5px solid #f0f0f0', borderRadius: '16px',
        padding: '16px 18px', cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.1s ease, box-shadow 0.1s ease',
        transform: pressed && onClick ? 'scale(0.98)' : 'scale(1)',
        boxShadow: pressed && onClick ? '0 1px 4px rgba(0,0,0,0.04)' : '0 2px 8px rgba(0,0,0,0.04)',
        WebkitTapHighlightColor: 'transparent', ...style,
      }}>{children}</div>
  );
}

function SectionLabel({ children }) {
  return <div style={{ fontSize: '10px', fontWeight: 700, color: '#9ca3af', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>{children}</div>;
}

function Spinner() {
  return (
    <div style={{ textAlign: 'center', padding: '48px 0' }}>
      <div style={{ fontSize: 28, marginBottom: 12 }}>🌍</div>
      <div style={{ fontSize: 13, color: '#9ca3af' }}>Loading...</div>
    </div>
  );
}

function BottomSheet({ children, onClose }) {
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 300, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
      <div onClick={e => e.stopPropagation()} style={{ background: '#fff', borderRadius: '22px 22px 0 0', maxHeight: '88vh', overflowY: 'auto', animation: 'slideUp 0.3s cubic-bezier(.16,1,.3,1)' }}>
        <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 2, margin: '12px auto 4px' }} />
        {children}
      </div>
    </div>
  );
}

// ─── DISCOVER ─────────────────────────────────────────────────────────────────
function Discover({ setTab, installable, onInstall }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    apiFetch('/api/stats').then(s => s && setStats(s));
  }, []);

  return (
    <div>
      {installable && (
        <div style={{ background: 'linear-gradient(135deg,#1e1b4b,#3730a3)', borderRadius: 16, padding: '14px 18px', marginBottom: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>📲 Add to Home Screen</div>
            <div style={{ fontSize: 11, color: '#c7d2fe', marginTop: 2 }}>Install for offline access</div>
          </div>
          <button onClick={onInstall} style={{ background: '#fff', color: '#1e1b4b', border: 'none', borderRadius: 10, padding: '8px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Syne', sans-serif" }}>Install</button>
        </div>
      )}

      <div style={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81)', borderRadius: 20, padding: '24px 20px', marginBottom: 14, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: -30, bottom: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', color: '#a5b4fc', textTransform: 'uppercase', marginBottom: 8 }}>✦ People Group of the Day</div>
        <div style={{ fontSize: 24, fontWeight: 900, color: '#fff', lineHeight: 1.1, fontFamily: "'Syne', sans-serif" }}>The Uyghur People</div>
        <div style={{ color: '#c7d2fe', fontSize: 12, marginTop: 4 }}>Xinjiang, China · 11.8M · 0.0% evangelical</div>
        <div style={{ fontSize: 13, color: '#e0e7ff', lineHeight: 1.6, marginTop: 10 }}>
          Among the most unreached people on earth — Turkic Muslims with almost no access to the gospel.
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
          <button onClick={() => setTab('Jobs')} style={{ background: '#fff', color: '#1e1b4b', border: 'none', borderRadius: 10, padding: '9px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Syne', sans-serif" }}>View Jobs →</button>
          <button onClick={() => setTab('Volunteer')} style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: '1.5px solid rgba(255,255,255,0.3)', borderRadius: 10, padding: '9px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer', fontFamily: "'Syne', sans-serif" }}>Volunteer →</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
        {[
          ['7,188', 'Unreached People Groups', '#ef4444'],
          ['3.4B', 'Without gospel access', '#f97316'],
          [stats ? stats.totalJobs : '...', 'Live job listings', '#0369a1'],
          [stats ? stats.totalVolunteer : '...', 'Volunteer opportunities', '#15803d'],
        ].map(([n, l, c]) => (
          <div key={l} style={{ background: '#fff', borderRadius: 14, padding: '14px 14px', border: '1.5px solid #f0f0f0' }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: c, lineHeight: 1, fontFamily: "'Syne', sans-serif" }}>{n}</div>
            <div style={{ fontSize: 11, color: '#6b7280', marginTop: 5, lineHeight: 1.4 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {[
          ['💼', 'Mission Jobs', 'Live roles from 7 agencies', 'Jobs', '#0369a1'],
          ['🙌', 'Micro-Volunteer', 'Start in hours, not years', 'Volunteer', '#15803d'],
          ['✦', 'AI Match Me', 'Find your calling', 'Match Me', '#7c3aed'],
          ['🌍', 'People Groups', 'Explore the unreached', 'Groups', '#b45309'],
        ].map(([icon, title, desc, tab, color]) => (
          <Card key={tab} onClick={() => setTab(tab)}>
            <div style={{ fontSize: 22, marginBottom: 8 }}>{icon}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#111', fontFamily: "'Syne', sans-serif" }}>{title}</div>
            <div style={{ fontSize: 12, color: '#6b7280', marginTop: 3 }}>{desc}</div>
            <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color }}>{tab} →</div>
          </Card>
        ))}
      </div>

      {stats && (
        <div style={{ marginTop: 14, background: '#f9fafb', borderRadius: 14, padding: '12px 16px', border: '1.5px solid #f0f0f0' }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>Recent Scrapes</div>
          {stats.recentScrapes?.slice(0, 3).map((s, i) => (
            <div key={i} style={{ fontSize: 12, color: '#6b7280', display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span>{s.source}</span>
              <span style={{ color: '#16a34a', fontWeight: 600 }}>+{s.jobs_added} jobs</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── JOBS ─────────────────────────────────────────────────────────────────────
function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState(['All']);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ limit: 50 });
    if (filter !== 'All') params.set('category', filter);
    if (search) params.set('search', search);
    const data = await apiFetch(`/api/jobs?${params}`);
    if (data) { setJobs(data.jobs || []); setTotal(data.total || 0); }
    setLoading(false);
  }, [filter, search]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    apiFetch('/api/jobs/meta/categories').then(cats => {
      if (cats) setCategories(['All', ...cats]);
    });
  }, []);

  return (
    <div>
      <div style={{ position: 'relative', marginBottom: 12 }}>
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 14, opacity: 0.4 }}>🔍</span>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search jobs, organisations, locations..."
          style={{ width: '100%', padding: '11px 12px 11px 36px', border: '1.5px solid #e5e7eb', borderRadius: 12, fontSize: 14, outline: 'none', fontFamily: "'Literata', Georgia, serif", background: '#fafafa', boxSizing: 'border-box' }}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, marginBottom: 16, scrollbarWidth: 'none' }}>
        {categories.map(c => (
          <button key={c} onClick={() => setFilter(c)} style={{
            background: filter === c ? '#111' : '#fff', color: filter === c ? '#fff' : '#6b7280',
            border: `1.5px solid ${filter === c ? '#111' : '#e5e7eb'}`, borderRadius: 20, padding: '6px 14px',
            fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
            fontFamily: "'Syne', sans-serif", flexShrink: 0,
          }}>{c}</button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <>
          <div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 12 }}>{total} live job{total !== 1 ? 's' : ''} found</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {jobs.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#9ca3af' }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>🔍</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>No jobs found</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>Try adjusting your search or filters</div>
              </div>
            ) : jobs.map(job => (
              <Card key={job.id} onClick={() => setSelected(job)}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <Avatar letter={job.logo_letter || job.organisation?.[0]} color={job.color} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                      <div style={{ fontSize: 15, fontWeight: 700, color: '#111', lineHeight: 1.2, fontFamily: "'Syne', sans-serif" }}>{job.title}</div>
                      <div style={{ fontSize: 11, color: '#9ca3af', flexShrink: 0 }}>{job.commitment}</div>
                    </div>
                    <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{job.organisation} · {job.location}</div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      {job.category && <Tag color='#0369a1' small>{job.category}</Tag>}
                      {job.people_group && <Tag color={job.color} small>{job.people_group}</Tag>}
                      {!job.is_verified && <Tag small>Scraped</Tag>}
                      {job.is_verified && <Tag color='#16a34a' small>✓ Verified</Tag>}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}

      {selected && (
        <BottomSheet onClose={() => setSelected(null)}>
          <div style={{ padding: '16px 20px 0' }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <Avatar letter={selected.logo_letter || selected.organisation?.[0]} color={selected.color} size={48} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 18, fontWeight: 800, color: '#111', lineHeight: 1.2, fontFamily: "'Syne', sans-serif" }}>{selected.title}</div>
                <div style={{ fontSize: 13, color: '#6b7280', marginTop: 3 }}>{selected.organisation} · {selected.location}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
              {selected.category && <Tag color='#0369a1'>{selected.category}</Tag>}
              {selected.commitment && <Tag color='#15803d'>{selected.commitment}</Tag>}
            </div>
          </div>
          <div style={{ padding: '18px 20px 36px' }}>
            {selected.description && <>
              <SectionLabel>About the Role</SectionLabel>
              <p style={{ color: '#4b5563', lineHeight: 1.7, fontSize: 14, marginBottom: 18 }}>{selected.description}</p>
            </>}
            {selected.people_group && (
              <>
                <SectionLabel>People Group</SectionLabel>
                <div style={{ background: (selected.pg_color || selected.color) + '14', border: `1.5px solid ${(selected.pg_color || selected.color)}33`, borderRadius: 12, padding: '12px 14px', marginBottom: 18 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: selected.pg_color || selected.color, fontFamily: "'Syne', sans-serif" }}>{selected.people_group}</div>
                  {selected.population && <div style={{ fontSize: 12, color: '#4b5563', marginTop: 4 }}>Population: {selected.population} · Evangelical: {selected.evangelical} · Religion: {selected.religion}</div>}
                </div>
              </>
            )}
            {selected.skills?.length > 0 && (
              <>
                <SectionLabel>Skills Needed</SectionLabel>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 22 }}>
                  {selected.skills.map(s => <Tag key={s}>{s}</Tag>)}
                </div>
              </>
            )}
            <a href={selected.source_url || '#'} target='_blank' rel='noopener noreferrer' style={{ textDecoration: 'none', display: 'block' }}>
              <button style={{ background: '#111', color: '#fff', border: 'none', borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: 'pointer', width: '100%', fontFamily: "'Syne', sans-serif" }}>
                View Full Listing →
              </button>
            </a>
          </div>
        </BottomSheet>
      )}
    </div>
  );
}

// ─── VOLUNTEER ────────────────────────────────────────────────────────────────
function Volunteer() {
  const [opps, setOpps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    apiFetch('/api/volunteer').then(data => {
      if (data) setOpps(data);
      setLoading(false);
    });
  }, []);

  const types = ['All', ...Array.from(new Set(opps.map(v => v.type)))];
  const filtered = filter === 'All' ? opps : opps.filter(v => v.type === filter);

  return (
    <div>
      <div style={{ background: 'linear-gradient(135deg,#ecfdf5,#eff6ff)', border: '1.5px solid #d1fae5', borderRadius: 14, padding: '14px 16px', marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#065f46', fontFamily: "'Syne', sans-serif" }}>🌱 Micro-Volunteering</div>
        <div style={{ fontSize: 12, color: '#374151', marginTop: 5, lineHeight: 1.6 }}>Small, meaningful contributions from wherever you are. No passport required to start.</div>
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, marginBottom: 16, scrollbarWidth: 'none' }}>
        {types.map(t => (
          <button key={t} onClick={() => setFilter(t)} style={{
            background: filter === t ? '#111' : '#fff', color: filter === t ? '#fff' : '#6b7280',
            border: `1.5px solid ${filter === t ? '#111' : '#e5e7eb'}`, borderRadius: 20, padding: '6px 14px',
            fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap',
            fontFamily: "'Syne', sans-serif", flexShrink: 0,
          }}>{t}</button>
        ))}
      </div>

      {loading ? <Spinner /> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(vol => (
            <Card key={vol.id} onClick={() => setSelected(vol)}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ fontSize: 26, lineHeight: 1, flexShrink: 0 }}>{vol.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: '#111', lineHeight: 1.2, fontFamily: "'Syne', sans-serif" }}>{vol.title}</div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{vol.organisation}</div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Tag color={vol.color} small>{vol.type}</Tag>
                    <span style={{ fontSize: 11, color: '#9ca3af' }}>⏱ {vol.time_commitment}</span>
                  </div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 5 }}>Among: <span style={{ fontWeight: 600, color: '#6b7280' }}>{vol.people_group}</span></div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {selected && (
        <BottomSheet onClose={() => setSelected(null)}>
          <div style={{ padding: '16px 20px 0' }}>
            <div style={{ fontSize: 32 }}>{selected.icon}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#111', marginTop: 8, lineHeight: 1.2, fontFamily: "'Syne', sans-serif" }}>{selected.title}</div>
            <div style={{ fontSize: 13, color: '#6b7280', marginTop: 3 }}>{selected.organisation}</div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
              <Tag color={selected.color}>{selected.type}</Tag>
              <Tag color='#0369a1'>⏱ {selected.time_commitment}</Tag>
              {selected.impact && <Tag color='#15803d'>Impact: {selected.impact}</Tag>}
            </div>
          </div>
          <div style={{ padding: '18px 20px 36px' }}>
            <SectionLabel>What You'll Do</SectionLabel>
            <p style={{ color: '#4b5563', lineHeight: 1.7, fontSize: 14, marginBottom: 18 }}>{selected.description}</p>
            {selected.skills?.length > 0 && (
              <>
                <SectionLabel>Skills That Help</SectionLabel>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 22 }}>
                  {selected.skills.map(s => <Tag key={s}>{s}</Tag>)}
                </div>
              </>
            )}
            <button style={{ background: selected.color, color: '#fff', border: 'none', borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, cursor: 'pointer', width: '100%', fontFamily: "'Syne', sans-serif" }}>
              Get Started →
            </button>
          </div>
        </BottomSheet>
      )}
    </div>
  );
}

// ─── MATCH ME ─────────────────────────────────────────────────────────────────
function MatchMe() {
  const [form, setForm] = useState({ name: '', skills: '', experience: '', calling: '', languages: '', availability: 'Long-term (2+ years)' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const p = localStorage.getItem('harvest-profile');
    if (p) try { setForm(JSON.parse(p)); } catch {}
  }, []);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const saveProfile = () => {
    localStorage.setItem('harvest-profile', JSON.stringify(form));
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  };

  const match = async () => {
    if (!form.skills) return;
    setLoading(true); setResult(null);

    const [jobsData, volData] = await Promise.all([
      apiFetch('/api/jobs?limit=20'),
      apiFetch('/api/volunteer'),
    ]);

    const jobList = (jobsData?.jobs || []).map(j => `JOB: ${j.title} at ${j.organisation} (${j.location}) | People Group: ${j.people_group || 'Various'} | Skills: ${(j.skills || []).join(', ')}`).join('\n');
    const volList = (volData || []).map(v => `VOLUNTEER: ${v.title} by ${v.organisation} | People Group: ${v.people_group} | Time: ${v.time_commitment}`).join('\n');

    const prompt = `You are a Great Commission deployment advisor. Match this person's profile to the best opportunities from these LIVE listings.

PROFILE:
Name: ${form.name || 'Anonymous'}
Skills: ${form.skills}
Background: ${form.experience}
Calling: ${form.calling}
Languages: ${form.languages}
Availability: ${form.availability}

LIVE JOBS:\n${jobList || 'No jobs loaded'}

LIVE MICRO-VOLUNTEER:\n${volList || 'No volunteer ops loaded'}

Give top 3 job matches and top 3 volunteer matches with explanation. Format with these headings:
## Top Job Matches
## Top Micro-Volunteer Matches
## Strategic Insight`;

    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.REACT_APP_ANTHROPIC_KEY || '',
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1000, messages: [{ role: 'user', content: prompt }] }),
      });
      const data = await res.json();
      setResult(data.content?.filter(b => b.type === 'text').map(b => b.text).join('') || 'No result returned.');
    } catch { setResult('Matching failed. Please check your connection.'); }
    setLoading(false);
  };

  const input = { width: '100%', padding: '11px 13px', border: '1.5px solid #e5e7eb', borderRadius: 10, fontSize: 14, outline: 'none', fontFamily: "'Literata', Georgia, serif", background: '#fafafa', boxSizing: 'border-box' };

  const renderResult = text => text.split('\n').map((line, i) => {
    if (line.startsWith('## ')) return <div key={i} style={{ fontSize: 14, fontWeight: 800, color: '#111', marginTop: 18, marginBottom: 6, paddingBottom: 6, borderBottom: '1.5px solid #f0f0f0', fontFamily: "'Syne', sans-serif" }}>{line.replace('## ', '')}</div>;
    if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
    return <div key={i} style={{ fontSize: 13, color: '#374151', lineHeight: 1.7 }}>{line.replace(/\*\*(.*?)\*\*/g, '$1')}</div>;
  });

  return (
    <div>
      <div style={{ fontSize: 18, fontWeight: 800, color: '#111', marginBottom: 4, fontFamily: "'Syne', sans-serif" }}>AI Match Engine</div>
      <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 18 }}>Enter your profile — matched against live job listings in real time.</div>

      <div style={{ background: '#fff', borderRadius: 16, padding: '18px 16px', border: '1.5px solid #f0f0f0', marginBottom: 14 }}>
        {[
          { key: 'name', label: 'Your Name', placeholder: 'e.g. Sarah K.', type: 'input' },
          { key: 'languages', label: 'Languages You Speak', placeholder: 'e.g. English, French, Arabic', type: 'input' },
          { key: 'skills', label: 'Skills & Qualifications *', placeholder: 'e.g. Registered nurse, 8 years clinical experience...', type: 'textarea', rows: 3 },
          { key: 'experience', label: 'Background & Experience', placeholder: 'e.g. Short-term trips to Kenya, NGO work...', type: 'textarea', rows: 2 },
          { key: 'calling', label: 'Sense of Calling / Burden', placeholder: 'e.g. Drawn to Muslim-majority nations...', type: 'textarea', rows: 2 },
        ].map(({ key, label, placeholder, type, rows }) => (
          <div key={key} style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>{label}</div>
            {type === 'input'
              ? <input style={input} placeholder={placeholder} value={form[key]} onChange={set(key)} />
              : <textarea style={{ ...input, height: rows * 36, resize: 'vertical' }} placeholder={placeholder} value={form[key]} onChange={set(key)} />}
          </div>
        ))}
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>Availability</div>
          <select style={input} value={form.availability} onChange={set('availability')}>
            {['A few hours (micro-volunteer)', 'Short-term (weeks)', 'Mid-term (3–12 months)', 'Long-term (2+ years)'].map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={match} disabled={loading || !form.skills} style={{ flex: 1, background: loading ? '#9ca3af' : '#111', color: '#fff', border: 'none', borderRadius: 12, padding: 13, fontSize: 14, fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: "'Syne', sans-serif" }}>
            {loading ? 'Matching live jobs...' : '✦ Find My Matches'}
          </button>
          <button onClick={saveProfile} style={{ background: saved ? '#dcfce7' : '#f9fafb', color: saved ? '#166534' : '#374151', border: '1.5px solid #e5e7eb', borderRadius: 12, padding: '13px 16px', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: "'Syne', sans-serif" }}>
            {saved ? '✓' : 'Save'}
          </button>
        </div>
      </div>

      {loading && (
        <div style={{ background: '#fff', borderRadius: 16, padding: '32px 20px', textAlign: 'center', border: '1.5px solid #f0f0f0' }}>
          <div style={{ fontSize: 28, marginBottom: 10 }}>🌍</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#374151', fontFamily: "'Syne', sans-serif" }}>Matching against live listings...</div>
          <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 5 }}>Searching across unreached people groups</div>
        </div>
      )}

      {result && (
        <div style={{ background: '#fffbf5', border: '1.5px solid #fde68a', borderRadius: 16, padding: '16px 18px' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#92400e', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 12 }}>✦ Your Personalised Matches</div>
          {renderResult(result)}
        </div>
      )}
    </div>
  );
}

// ─── PEOPLE GROUPS ────────────────────────────────────────────────────────────
function Groups() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    apiFetch('/api/groups').then(data => {
      if (data) setGroups(data);
      setLoading(false);
    });
  }, []);

  return (
    <div>
      <div style={{ fontSize: 18, fontWeight: 800, color: '#111', marginBottom: 4, fontFamily: "'Syne', sans-serif" }}>Unreached People Groups</div>
      <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 18 }}>Tap any group to see linked jobs and volunteer opportunities.</div>

      {loading ? <Spinner /> : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {groups.map(pg => (
            <Card key={pg.id} onClick={() => setSelected(pg)} style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ background: pg.color, padding: '16px 14px 12px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', right: -15, bottom: -15, width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
                <div style={{ fontSize: 14, fontWeight: 800, color: '#fff', lineHeight: 1.2, fontFamily: "'Syne', sans-serif" }}>{pg.name}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>{pg.country}</div>
              </div>
              <div style={{ padding: '10px 14px 14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 800, color: '#111' }}>{pg.population}</div>
                    <div style={{ fontSize: 10, color: '#9ca3af' }}>Population</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, fontWeight: 800, color: parseFloat(pg.evangelical) === 0 ? '#ef4444' : '#f97316' }}>{pg.evangelical}</div>
                    <div style={{ fontSize: 10, color: '#9ca3af' }}>Evangelical</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <Tag color={pg.color} small>{pg.religion}</Tag>
                  {parseInt(pg.job_count) > 0 && <Tag color='#0369a1' small>{pg.job_count} jobs</Tag>}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {selected && (
        <BottomSheet onClose={() => setSelected(null)}>
          <div style={{ background: selected.color, padding: '20px 20px 18px', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', right: -30, bottom: -30, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
            <div style={{ fontSize: 22, fontWeight: 900, color: '#fff', fontFamily: "'Syne', sans-serif" }}>{selected.name}</div>
            <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 3 }}>{selected.country} · {selected.region}</div>
            <div style={{ display: 'flex', gap: 18, marginTop: 14, flexWrap: 'wrap' }}>
              {[['Population', selected.population], ['Evangelical', selected.evangelical], ['Language', selected.language], ['Religion', selected.religion]].map(([k, v]) => (
                <div key={k}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#fff' }}>{v}</div>
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.65)', marginTop: 1 }}>{k}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ padding: '18px 20px 36px' }}>
            {selected.jobs?.length > 0 && (
              <>
                <SectionLabel>Open Positions ({selected.jobs.length})</SectionLabel>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
                  {selected.jobs.map(j => (
                    <div key={j.id} style={{ background: '#f9fafb', borderRadius: 12, padding: '10px 12px', display: 'flex', gap: 10, alignItems: 'center' }}>
                      <Avatar letter={j.logo_letter || j.organisation?.[0]} color={j.color} size={34} />
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#111', fontFamily: "'Syne', sans-serif" }}>{j.title}</div>
                        <div style={{ fontSize: 11, color: '#6b7280' }}>{j.organisation} · {j.commitment}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
            {selected.volunteer_opportunities?.length > 0 && (
              <>
                <SectionLabel>Micro-Volunteer ({selected.volunteer_opportunities.length})</SectionLabel>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {selected.volunteer_opportunities.map(v => (
                    <div key={v.id} style={{ background: '#f9fafb', borderRadius: 12, padding: '10px 12px', display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div style={{ fontSize: 20 }}>{v.icon}</div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#111', fontFamily: "'Syne', sans-serif" }}>{v.title}</div>
                        <div style={{ fontSize: 11, color: '#6b7280' }}>{v.type} · {v.time_commitment}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
            {!selected.jobs?.length && !selected.volunteer_opportunities?.length && (
              <div style={{ textAlign: 'center', padding: '20px 0', color: '#9ca3af', fontSize: 14 }}>No listings yet. Check back after the next scrape.</div>
            )}
          </div>
        </BottomSheet>
      )}
    </div>
  );
}

// ─── APP SHELL ────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState('Discover');
  const [installable, setInstallable] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handler = e => { e.preventDefault(); setDeferredPrompt(e); setInstallable(true); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') setInstallable(false);
    setDeferredPrompt(null);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=Literata:ital,wght@0,400;0,600;1,400&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { -webkit-text-size-adjust: 100%; }
        body { font-family: 'Literata', Georgia, serif; background: #f8f7f4; overscroll-behavior: none; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: none; } }
        ::-webkit-scrollbar { display: none; }
        input, select, textarea { -webkit-appearance: none; appearance: none; }
        button { -webkit-tap-highlight-color: transparent; }
      `}</style>

      <header style={{ background: '#fff', borderBottom: '1.5px solid #ece9e4', position: 'sticky', top: 0, zIndex: 200, paddingTop: 'env(safe-area-inset-top)' }}>
        <div style={{ maxWidth: 600, margin: '0 auto', padding: '0 16px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, background: '#1e1b4b', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🌍</div>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 16, fontWeight: 900, color: '#111', lineHeight: 1 }}>Harvest Board</div>
              <div style={{ fontSize: 9, color: '#9ca3af', letterSpacing: '0.04em' }}>Great Commission Deployment</div>
            </div>
          </div>
          <button onClick={() => setTab('Match Me')} style={{ background: '#1e1b4b', color: '#fff', border: 'none', borderRadius: 10, padding: '7px 14px', fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: "'Syne', sans-serif" }}>✦ Match Me</button>
        </div>
      </header>

      <main style={{ maxWidth: 600, margin: '0 auto', padding: '18px 16px 100px' }}>
        {tab === 'Discover' && <Discover setTab={setTab} installable={installable} onInstall={handleInstall} />}
        {tab === 'Jobs' && <Jobs />}
        {tab === 'Volunteer' && <Volunteer />}
        {tab === 'Match Me' && <MatchMe />}
        {tab === 'Groups' && <Groups />}
      </main>

      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '1.5px solid #ece9e4', display: 'flex', paddingBottom: 'env(safe-area-inset-bottom)', zIndex: 200 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ flex: 1, background: 'transparent', border: 'none', padding: '10px 4px 8px', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, WebkitTapHighlightColor: 'transparent' }}>
            <div style={{ fontSize: t === 'Match Me' ? 14 : 18, lineHeight: 1, color: tab === t ? '#1e1b4b' : '#9ca3af', fontFamily: "'Syne', sans-serif", fontWeight: 800 }}>{TAB_ICONS[t]}</div>
            <div style={{ fontSize: 9, fontWeight: tab === t ? 800 : 500, color: tab === t ? '#1e1b4b' : '#9ca3af', fontFamily: "'Syne', sans-serif", letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>{t}</div>
            {tab === t && <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#1e1b4b', marginTop: 1 }} />}
          </button>
        ))}
      </nav>
    </>
  );
}
