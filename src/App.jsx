import React, { useEffect, useMemo, useState } from 'react';
import projectsData from './data/projects.json';

const CAT_LABELS = {
  ALL: { ar: 'الكل', en: 'All' },
  'Static Demo': { ar: 'نسخ ديمو تفاعلية', en: 'Static Demos' },
  'ERP Systems': { ar: 'أنظمة ERP', en: 'ERP Systems' },
  Dashboards: { ar: 'لوحات تحكم', en: 'Dashboards' },
  'E-Commerce & Stores': { ar: 'متاجر إلكترونية', en: 'E-Commerce' },
  'Landing Pages': { ar: 'صفحات هبوط', en: 'Landing Pages' },
  'Flutter Mobile': { ar: 'تطبيقات Flutter', en: 'Flutter Mobile' },
  'Laravel / PHP Backends': { ar: 'باك إند Laravel / PHP', en: 'Laravel / PHP' },
  'AI & Computer Vision': { ar: 'ذكاء اصطناعي', en: 'AI & CV' },
  'C# / ASP.NET': { ar: 'أنظمة C# / ASP.NET', en: 'C# / ASP.NET' },
  'Robotics & Embedded': { ar: 'روبوتات وأنظمة مدمجة', en: 'Robotics & C/C++' },
  'Web Apps & Other': { ar: 'مشاريع وتطبيقات أخرى', en: 'Other Projects' },
};

function parseHashRoute() {
  const h = window.location.hash || '#/';
  const m = h.match(/^#\/project\/([^/?#]+)/);
  if (m) return { view: 'detail', slug: decodeURIComponent(m[1]) };
  return { view: 'home', slug: null };
}

export default function App() {
  const [lang, setLang] = useState('ar');
  const [route, setRoute] = useState(parseHashRoute());
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('ALL');

  useEffect(() => {
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onHash = () => {
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const categories = useMemo(() => {
    const set = new Set(projectsData.map(p => p.category));
    return ['ALL', ...Object.keys(CAT_LABELS).filter(c => c !== 'ALL' && set.has(c))];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projectsData.filter(p => {
      if (category !== 'ALL' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.language || '').toLowerCase().includes(q) ||
        (p.topics || []).some(t => t.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  const demoCount = useMemo(() => projectsData.filter(p => p.isDemo).length, []);
  const liveCount = useMemo(() => projectsData.filter(p => p.liveUrl && !p.liveUrl.includes('komy-projects-showcase')).length, []);

  const activeProject = route.view === 'detail'
    ? projectsData.find(p => p.name.toLowerCase() === route.slug.toLowerCase())
    : null;

  return (
    <div>
      <header className="topbar">
        <div className="container topbar-inner">
          <a href="#/" className="brand">
            <span className="brand-dot" />
            <span>{lang === 'ar' ? 'بوابة مشاريع محمد مجدي الكومي' : 'Mohamed Magdy Elkomy — Projects Hub'}</span>
          </a>
          <button type="button" className="lang-btn" onClick={() => setLang(l => (l === 'ar' ? 'en' : 'ar'))}>
            {lang === 'ar' ? 'English' : 'العربية'}
          </button>
        </div>
      </header>

      <main className="container">
        {route.view === 'detail' && activeProject ? (
          <ProjectDetail project={activeProject} lang={lang} />
        ) : route.view === 'detail' ? (
          <div className="detail-wrap">
            <a href="#/" className="back-link">← {lang === 'ar' ? 'العودة لجميع المشاريع' : 'Back to all projects'}</a>
            <div className="detail-card">
              <h2>{lang === 'ar' ? 'المشروع غير موجود' : 'Project not found'}</h2>
              <p style={{ color: 'var(--muted)' }}>{route.slug}</p>
            </div>
          </div>
        ) : (
          <>
            <section className="hero">
              <h1>{lang === 'ar' ? 'دليل المشاريع الكامل والنسخ التجريبية' : 'Complete Engineering Portfolio & Live Demos'}</h1>
              <p>
                {lang === 'ar'
                  ? 'فهرس شامل وموحّد لجميع الأنظمة والمواقع وتطبيقات الموبايل والباك إند ومشاريع الذكاء الاصطناعي والأنظمة المدمجة — مع معاينة تفاعلية وتفاصيل معمارية وصور حقيقية لكل مشروع.'
                  : 'Unified interactive showcase spanning ERP systems, dashboards, e-commerce platforms, Flutter mobile apps, Laravel/PHP APIs, AI/CV pipelines, C# desktop systems, and embedded robotics.'}
              </p>
              <div className="stats-row">
                <div className="stat-pill"><strong>{projectsData.length}</strong><span>{lang === 'ar' ? 'إجمالي المشاريع' : 'Total Projects'}</span></div>
                <div className="stat-pill"><strong>{demoCount}</strong><span>{lang === 'ar' ? 'نسخة Static Demo' : 'Zero-Backend Demos'}</span></div>
                <div className="stat-pill"><strong>{liveCount}</strong><span>{lang === 'ar' ? 'رابط مباشر شغال' : 'Direct Live Links'}</span></div>
              </div>
            </section>

            <section className="controls">
              <input
                type="search"
                className="search-input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={lang === 'ar' ? 'ابحث باسم المشروع أو التقنية أو التصنيف...' : 'Search by name, tech stack, or category...'}
              />
              <div className="chips">
                {categories.map(c => (
                  <button
                    key={c}
                    type="button"
                    className={`chip ${category === c ? 'active' : ''}`}
                    onClick={() => setCategory(c)}
                  >
                    {(CAT_LABELS[c] && CAT_LABELS[c][lang]) || c}
                  </button>
                ))}
              </div>
            </section>

            <section className="grid">
              {filtered.map(p => (
                <article key={p.name} className="card">
                  <a href={`#/project/${encodeURIComponent(p.name)}`} className="card-thumb">
                    {p.screenshots && p.screenshots.length > 0 ? (
                      <img src={p.screenshots[0]} alt={p.name} loading="lazy" />
                    ) : (
                      <div className="card-thumb-fallback">{p.name}</div>
                    )}
                    <div className="badge-row">
                      {p.isDemo && <span className="badge demo">Demo</span>}
                      <span className={`badge ${p.private ? 'priv' : 'pub'}`}>{p.private ? 'Private' : 'Public'}</span>
                    </div>
                  </a>
                  <div className="card-body">
                    <span className="card-cat">{(CAT_LABELS[p.category] && CAT_LABELS[p.category][lang]) || p.category}</span>
                    <h2 className="card-title">{p.name}</h2>
                    <p className="card-desc">{p.description || (lang === 'ar' ? 'مشروع برمجي من تطوير محمد مجدي الكومي.' : 'Software project engineered by Mohamed Magdy Elkomy.')}</p>
                    <div className="tags">
                      {p.language && <span className="tag">{p.language}</span>}
                      {(p.topics || []).slice(0, 4).map(t => <span key={t} className="tag">#{t}</span>)}
                    </div>
                    <div className="card-actions">
                      <a href={`#/project/${encodeURIComponent(p.name)}`} className="btn primary">
                        {lang === 'ar' ? 'التفاصيل' : 'Details'}
                      </a>
                      {p.liveUrl && !p.liveUrl.includes('komy-projects-showcase') && (
                        <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn green">
                          {lang === 'ar' ? 'معاينة مباشرة ↗' : 'Live ↗'}
                        </a>
                      )}
                      {p.demoUrl && p.demoUrl !== p.liveUrl && (
                        <a href={p.demoUrl} target="_blank" rel="noreferrer" className="btn">
                          {lang === 'ar' ? 'نسخة Demo' : 'Demo'}
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}
      </main>

      <footer className="footer">
        <div className="container">
          © {new Date().getFullYear()} Mohamed Magdy Elkomy —{' '}
          <a href="mailto:mohamedmagdyelkomy53@gmail.com" style={{ color: 'var(--accent)' }}>mohamedmagdyelkomy53@gmail.com</a>
          {' · '}
          <a href="tel:+201272782474" style={{ color: 'var(--accent)' }}>+201272782474</a>
        </div>
      </footer>
    </div>
  );
}

function ProjectDetail({ project: p, lang }) {
  return (
    <div className="detail-wrap">
      <a href="#/" className="back-link">← {lang === 'ar' ? 'العودة لجميع المشاريع' : 'Back to all projects'}</a>
      <div className="detail-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 10 }}>
          <span className="badge pub">{(CAT_LABELS[p.category] && CAT_LABELS[p.category][lang]) || p.category}</span>
          <span className={`badge ${p.private ? 'priv' : 'pub'}`}>{p.private ? 'Private Repo' : 'Public Repo'}</span>
          {p.isDemo && <span className="badge demo">Zero-Backend Static Demo</span>}
        </div>
        <h1 style={{ margin: '6px 0 12px', fontSize: 'clamp(1.5rem, 3vw, 2.3rem)', wordBreak: 'break-word' }}>{p.name}</h1>
        <p style={{ color: 'var(--muted)', lineHeight: 1.75, fontSize: '1.02rem' }}>{p.description}</p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
          {p.liveUrl && !p.liveUrl.includes('komy-projects-showcase') && (
            <a href={p.liveUrl} target="_blank" rel="noreferrer" className="btn primary">
              {lang === 'ar' ? 'فتح الرابط المباشر ↗' : 'Open Live Site ↗'}
            </a>
          )}
          {p.demoUrl && (
            <a href={p.demoUrl} target="_blank" rel="noreferrer" className="btn green">
              {lang === 'ar' ? 'فتح النسخة التجريبية ↗' : 'Open Static Demo ↗'}
            </a>
          )}
          {p.demoRepo && (
            <a href={`#/project/${encodeURIComponent(p.demoRepo)}`} className="btn">
              {lang === 'ar' ? `بطاقة الديمو (${p.demoRepo})` : `View Demo Card (${p.demoRepo})`}
            </a>
          )}
          {!p.private && p.htmlUrl && (
            <a href={p.htmlUrl} target="_blank" rel="noreferrer" className="btn">
              GitHub ↗
            </a>
          )}
        </div>

        <div className="detail-grid">
          <div>
            {p.screenshots && p.screenshots.length > 0 && (
              <div className="panel">
                <h3>{lang === 'ar' ? 'لقطات الشاشة (Desktop & Mobile)' : 'Screenshots (Desktop & Mobile)'}</h3>
                <div className="gallery">
                  {p.screenshots.map((s, i) => (
                    <a key={s} href={s} target="_blank" rel="noreferrer">
                      <img src={s} alt={`${p.name} screenshot ${i + 1}`} />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {p.structure && p.structure.length > 0 && (
              <div className="panel">
                <h3>{lang === 'ar' ? 'هيكل المشروع (Root Architecture)' : 'Repository Structure'}</h3>
                <pre className="tree-box">{p.structure.join('\n')}</pre>
              </div>
            )}
          </div>

          <div>
            <div className="panel">
              <h3>{lang === 'ar' ? 'التقنيات والأدوات' : 'Tech Stack & Metadata'}</h3>
              <div className="tags">
                {p.language && <span className="tag">{p.language}</span>}
                {(p.topics || []).map(t => <span key={t} className="tag">#{t}</span>)}
              </div>
              <table className="creds-table" style={{ marginTop: 12 }}>
                <tbody>
                  <tr><td>{lang === 'ar' ? 'الحالة' : 'Visibility'}</td><td>{p.private ? 'Private' : 'Public'}</td></tr>
                  <tr><td>{lang === 'ar' ? 'اللغة الأساسية' : 'Primary Language'}</td><td>{p.language || 'N/A'}</td></tr>
                  {p.updatedAt && <tr><td>{lang === 'ar' ? 'آخر تحديث' : 'Last Updated'}</td><td>{p.updatedAt.slice(0, 10)}</td></tr>}
                </tbody>
              </table>
            </div>

            {(p.isDemo || p.hasDemoCredentials) && (
              <div className="panel">
                <h3>{lang === 'ar' ? 'بيانات الدخول للنسخة التجريبية' : 'Official Demo Credentials'}</h3>
                <table className="creds-table">
                  <tbody>
                    <tr><td>Username</td><td>komy</td></tr>
                    <tr><td>Email</td><td>mohamedmagdyelkomy53@gmail.com</td></tr>
                    <tr><td>Phone</td><td>+201272782474</td></tr>
                    <tr><td>Password</td><td>Password</td></tr>
                    <tr><td>Demo OTP</td><td>1234</td></tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
