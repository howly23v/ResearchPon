/* ResearchPon application shell.
 * Renders cards, filters, ticker, live fetch, and PWA hooks.
 * Research records themselves live in src/data/seed-data.js — do not paste papers here.
 */
const COUNTRY_META = {
  US: { code: 'US', flag: '🇺🇸', name_ja: 'アメリカ', name_en: 'United States' },
  CN: { code: 'CN', flag: '🇨🇳', name_ja: '中国', name_en: 'China' },
  JP: { code: 'JP', flag: '🇯🇵', name_ja: '日本', name_en: 'Japan' },
  KR: { code: 'KR', flag: '🇰🇷', name_ja: '韓国', name_en: 'South Korea' },
  RU: { code: 'RU', flag: '🇷🇺', name_ja: 'ロシア', name_en: 'Russia' }
};

const COUNTRY_ALIASES = {
  US: 'US', 'UNITED STATES': 'US', AMERICA: 'US',
  CN: 'CN', CHINA: 'CN',
  JP: 'JP', JAPAN: 'JP',
  KR: 'KR', KOREA: 'KR', 'SOUTH KOREA': 'KR',
  RU: 'RU', RUSSIA: 'RU'
};

const INST_JA = {
  MIT: 'マサチューセッツ工科大学',
  Stanford: 'スタンフォード大学',
  Harvard: 'ハーバード大学',
  Caltech: 'カリフォルニア工科大学',
  'UC Berkeley': 'カリフォルニア大学バークレー校',
  Tsinghua: '清華大学',
  'Peking University': '北京大学',
  'Chinese Academy of Sciences': '中国科学院',
  CAS: '中国科学院',
  'Zhejiang University': '浙江大学',
  'Fudan University': '復旦大学',
  'University of Tokyo': '東京大学',
  'Kyoto University': '京都大学',
  RIKEN: '理化学研究所',
  'Osaka University': '大阪大学',
  'Tohoku University': '東北大学',
  KAIST: '韓国科学技術院',
  'Seoul National University': 'ソウル大学校',
  POSTECH: '浦項工科大学校',
  'Yonsei University': '延世大学校',
  KIST: '韓国科学技術研究院',
  'Moscow State University': 'モスクワ大学',
  MSU: 'モスクワ大学',
  'Russian Academy of Sciences': 'ロシア科学アカデミー',
  RAS: 'ロシア科学アカデミー',
  MIPT: 'モスクワ物理工科大学',
  'HSE University': '高等経済学院',
  HSE: '高等経済学院',
  'ITMO University': 'ITMO大学',
  ITMO: 'ITMO大学'
};

const COUNTRY_ORDER = ['US', 'CN', 'JP', 'KR', 'RU'];

function canonicalCountryCode(raw) {
  const key = String(raw || '').trim().toUpperCase();
  return COUNTRY_ALIASES[key] || String(raw || '').trim();
}

function inferCategories(paper) {
  if (Array.isArray(paper.categories) && paper.categories.length) return paper.categories;
  const blob = [paper.title, paper.paper_type, paper.conference, paper.journal]
    .concat(paper.keywords || [])
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  const cats = [];
  if (/llm|language model|reinforcement|neural|deep learning|machine learning|transformer|automl|federated|signsgd/.test(blob)) {
    cats.push('cs.LG', 'cs.AI');
  }
  if (/\bai\b|open source in ai|explain/.test(blob)) cats.push('cs.AI');
  if (/nlp|writing-rl|language|text-to|translation/.test(blob)) cats.push('cs.CL');
  if (/vision|image|video|visual|display/.test(blob)) cats.push('cs.CV');
  if (/robot/.test(blob)) cats.push('cs.RO');
  if (/quantum/.test(blob)) cats.push('quant-ph');
  if (/protein|bio|drug|gene|codon|neuron|brain|cancer|immun/.test(blob)) cats.push('q-bio');
  if (/material|perovskite|superconduct|quantum dot|photonic/.test(blob)) cats.push('cond-mat');
  if (/solar|energy|wind|photovoltaic|offshore/.test(blob)) cats.push('eess');
  if (/physics|flare|photon|optic|bicep/.test(blob)) cats.push('physics');
  if (/astro|accretion|earth analog|star formation/.test(blob)) cats.push('astro-ph');
  return cats.length ? Array.from(new Set(cats)) : ['cs.AI'];
}

function normalizeAuthors(authors) {
  if (!Array.isArray(authors)) return [];
  return authors.map(function(a) {
    if (typeof a === 'string') return { name: a, affiliation: '' };
    return { name: a.name || '', affiliation: a.affiliation || '' };
  });
}

function normalizePaper(paper, countryKey, country, inst) {
  const code = canonicalCountryCode(paper.country || countryKey || country.name);
  const meta = COUNTRY_META[code] || {
    code: code,
    flag: country.flag || '',
    name_ja: country.name_ja || country.name || code,
    name_en: country.name_en || country.name || code
  };
  const analysisObj = (paper.analysis && typeof paper.analysis === 'object')
    ? {
        analysis: paper.analysis.analysis || paper.analysis_jp || '',
        prospects: paper.analysis.prospects || paper.prospects_jp || ''
      }
    : {
        analysis: paper.analysis_jp || '',
        prospects: paper.prospects_jp || ''
      };

  return Object.assign({}, paper, {
    summary: paper.summary || paper.summary_jp || '',
    analysis: analysisObj,
    published: paper.published || paper.published_date || '',
    link: paper.link || paper.doi || '#',
    source: paper.source || paper.journal || paper.conference || 'arXiv',
    categories: inferCategories(paper),
    authors: normalizeAuthors(paper.authors),
    institution: paper.institution || inst.name || '',
    institution_ja: paper.institution_ja || INST_JA[paper.institution] || INST_JA[inst.name] || inst.name || paper.institution || '',
    countryCode: code,
    countryFlag: paper.countryFlag || country.flag || meta.flag,
    countryName: (typeof t === 'function' && t('nav' + code) !== ('nav' + code)) ? t('nav' + code) : (paper.countryName || country.name_ja || meta.name_ja)
  });
}

let currentData = (typeof SEED_DATA !== 'undefined') ? SEED_DATA : { last_updated: '', countries: {} };
let activeCountry = 'all';
let activeCategory = 'all';
const _paperRegistry = [];

function registerPaper(paper) {
  const idx = _paperRegistry.length;
  _paperRegistry.push(paper);
  return idx;
}

document.addEventListener('DOMContentLoaded', () => {
  const now = new Date();
  const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
  const dateEl = document.getElementById('current-date');
  const updateEl = document.getElementById('last-update');
  if (dateEl) dateEl.textContent = now.toLocaleDateString(localeTag(), options);
  if (updateEl) {
    const stamp = currentData.last_updated ? new Date(currentData.last_updated) : now;
    updateEl.textContent = `${t('lastUpdate')}: ${stamp.toLocaleString(localeTag())}`;
  }

  try {
    renderAll();
  } catch (e) {
    console.error('Render error:', e);
  }

  try {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').then(reg => {
        console.log('SW registered:', reg.scope);
      }).catch(() => {});
    }
  } catch (e) {}

  window.addEventListener('online', () => {
    showToast(t('online'));
    fetchLivePapers();
  });
  window.addEventListener('offline', () => {
    showToast(t('offline'));
  });

  function hideLoading() {
    var ls = document.getElementById('loading-screen');
    if (ls) ls.classList.add('hidden');
  }
  setTimeout(hideLoading, 1500);
  setTimeout(hideLoading, 3000);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, { threshold: 0.1 });

  setTimeout(() => {
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
  }, 2000);

  setInterval(() => fetchLivePapers(), 30 * 60 * 1000);
});

function getAllPapers() {
  const papers = [];
  const countries = (currentData && currentData.countries) || {};
  for (const [cc, country] of Object.entries(countries)) {
    const institutions = (country && country.institutions) || {};
    for (const inst of Object.values(institutions)) {
      for (const paper of (inst.papers || [])) {
        papers.push(normalizePaper(paper, cc, country, inst));
      }
    }
  }
  return papers;
}

function filterPapers(papers) {
  let filtered = papers;
  if (activeCountry !== 'all') {
    const want = canonicalCountryCode(activeCountry);
    filtered = filtered.filter(p =>
      canonicalCountryCode(p.countryCode) === want ||
      canonicalCountryCode(p.country) === want
    );
  }
  if (activeCategory !== 'all') {
    const catMap = {
      ai: ['cs.AI', 'cs.LG'],
      nlp: ['cs.CL'],
      cv: ['cs.CV'],
      physics: ['physics', 'hep', 'astro'],
      bio: ['q-bio'],
      quantum: ['quant-ph'],
      materials: ['cond-mat'],
      energy: ['eess']
    };
    const cats = catMap[activeCategory] || [];
    filtered = filtered.filter(p => {
      const bag = []
        .concat(p.categories || [])
        .concat(p.keywords || [])
        .join(' ')
        .toLowerCase();
      return cats.some(cat => bag.includes(cat.toLowerCase()));
    });
  }
  return filtered;
}

function countryMetaFor(code, fallbackCountry) {
  const resolved = canonicalCountryCode(code);
  const base = COUNTRY_META[resolved] || {
    code: resolved,
    flag: (fallbackCountry && fallbackCountry.flag) || '',
    name_ja: (fallbackCountry && (fallbackCountry.name_ja || fallbackCountry.name)) || resolved,
    name_en: (fallbackCountry && (fallbackCountry.name_en || fallbackCountry.name)) || resolved
  };
  const labelKey = 'nav' + resolved;
  return {
    code: base.code,
    flag: base.flag,
    name_ja: t(labelKey) !== labelKey ? t(labelKey) : base.name_ja,
    name_en: base.name_en
  };
}

function renderAll() {
  _paperRegistry.length = 0;
  const allPapers = getAllPapers();
  const filtered = filterPapers(allPapers);

  const totalEl = document.getElementById('total-papers');
  const todayEl = document.getElementById('today-new');
  if (totalEl) totalEl.textContent = allPapers.length;
  if (todayEl) todayEl.textContent = filtered.length;

  const instCount = Object.values((currentData && currentData.countries) || {}).reduce((n, c) => {
    return n + Object.keys((c && c.institutions) || {}).length;
  }, 0);
  const instEl = document.getElementById('total-institutions');
  const countryEl = document.getElementById('total-countries');
  if (instEl) instEl.textContent = instCount;
  if (countryEl) countryEl.textContent = Object.keys((currentData && currentData.countries) || {}).length;

  const mainContent = document.getElementById('main-content');
  if (!mainContent) return;

  if (filtered.length === 0) {
    mainContent.innerHTML = `
      <div class="no-data">
        <div class="icon">📭</div>
        <div class="message">${t('noPapers')}</div>
        <div style="color:#666;font-size:0.8rem;">${t('changeFilter')}</div>
      </div>`;
    return;
  }

  let html = '';
  const featured = filtered.slice(0, 2);
  html += `
    <div class="featured-section fade-in">
      <div class="section-title">${t('topStories')}</div>
      <div class="featured-grid">
  `;
  featured.forEach(paper => { html += renderFeaturedCard(paper); });
  html += `</div></div>`;

  if (activeCountry === 'all') {
    const seen = new Set();
    const codes = COUNTRY_ORDER.concat(
      filtered.map(p => p.countryCode).filter(code => code && !COUNTRY_ORDER.includes(code))
    );
    codes.forEach(code => {
      if (seen.has(code)) return;
      seen.add(code);
      const countryPapers = filtered.filter(p => p.countryCode === code);
      if (countryPapers.length === 0) return;
      const meta = countryMetaFor(code);
      html += `
        <div class="country-section fade-in">
          <div class="country-header">
            <div class="country-flag-large">${meta.flag}</div>
            <div>
              <div class="country-name">${meta.name_ja}</div>
              <div class="country-name-en">${meta.name_en}</div>
            </div>
            <div class="country-paper-count">${countryPapers.length}<span>${t('papersUnit')}</span></div>
          </div>
          <div class="papers-grid">
      `;
      countryPapers.forEach(paper => { html += renderPaperCard(paper); });
      html += `</div></div>`;
    });
  } else {
    const remaining = filtered.slice(2);
    if (remaining.length > 0) {
      html += `
        <div class="section-title fade-in">${t('latestPapers')}</div>
        <div class="papers-grid fade-in">
      `;
      remaining.forEach(paper => { html += renderPaperCard(paper); });
      html += `</div>`;
    }
  }

  mainContent.innerHTML = html;
  renderTrending(allPapers);

  setTimeout(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
  }, 100);
}

function renderFeaturedCard(paper) {
  const analysis = paper.analysis || {};
  const idx = registerPaper(paper);
  const score = calcImpactScore(paper);
  const icon = getCategoryIcon(paper.categories);
  const circumference = 2 * Math.PI * 15;
  const dashLen = (score / 100) * circumference;
  const cls = score >= 80 ? 'high' : score >= 60 ? 'medium' : 'low';
  return `
    <div class="featured-card" onclick="openJarvisModal(${idx})">
      <div class="featured-impact-section">
        <div class="card-impact-ring" style="width:50px;height:50px">
          <svg viewBox="0 0 40 40" style="width:50px;height:50px">
            <circle class="ring-bg" cx="20" cy="20" r="15"/>
            <circle class="ring-fill ${cls}" cx="20" cy="20" r="15"
              stroke-dasharray="${dashLen}, ${circumference}"/>
          </svg>
          <div class="ring-score" style="font-size:0.9rem">${score}</div>
        </div>
        <div class="country-badge">${paper.countryFlag || ''} ${paper.countryName || ''}</div>
        <span class="cat-icon">${icon}</span>
      </div>
      <div class="inst-name">${paper.institution_ja || paper.institution || ''} (${paper.institution || ''})</div>
      <div class="paper-title">${paper.title}</div>
      <div class="paper-summary">${paper.summary || ''}</div>
      <div class="analysis-box">
        <div class="analysis-label">${t('analysis')}</div>
        <div class="analysis-text">${analysis.analysis || ''}</div>
      </div>
      <div class="prospects-box">
        <div class="prospects-label">${t('prospects')}</div>
        <div class="prospects-text">${analysis.prospects || ''}</div>
      </div>
      <div class="meta">
        <div class="meta-item">📅 ${paper.published || ''}</div>
        <div class="meta-item">📖 ${paper.source || ''}</div>
        <div class="meta-item">${(paper.categories || []).slice(0, 3).join(' / ')}</div>
      </div>
    </div>
  `;
}

function renderPaperCard(paper) {
  const analysis = paper.analysis || {};
  const cats = (paper.categories || []).slice(0, 2).join(', ');
  const idx = registerPaper(paper);
  const score = calcImpactScore(paper);
  const icon = getCategoryIcon(paper.categories);
  return `
    <div class="paper-card" onclick="openJarvisModal(${idx})">
      <div class="card-header">
        <div class="country-flag">${paper.countryFlag || ''}</div>
        <span class="cat-icon">${icon}</span>
        ${miniImpactRing(score)}
        <div class="category-tag">${cats}</div>
      </div>
      <div class="inst-badge">${paper.institution_ja || ''}</div>
      <div class="paper-title">${paper.title}</div>
      <div class="paper-summary">${paper.summary || ''}</div>
      <div class="analysis-box">
        <div class="analysis-label">${t('analysisShort')}</div>
        <div class="analysis-text">${analysis.analysis || ''}</div>
      </div>
      <div class="prospects-box">
        <div class="prospects-label">${t('prospectsShort')}</div>
        <div class="prospects-text">${analysis.prospects || ''}</div>
      </div>
      <div class="card-footer">
        <span>📅 ${paper.published || ''} | 📖 ${paper.source || ''}</span>
        <a class="read-more-btn" href="${paper.link || '#'}" target="_blank" rel="noopener" onclick="event.stopPropagation()">SCAN →</a>
      </div>
    </div>
  `;
}

function renderTrending(papers) {
  const keywords = {};
  const stopWords = new Set(['the','a','an','and','or','for','in','on','of','to','with','from','by','at','is','are','was','were','be','been','being','have','has','had','do','does','did','will','would','could','should','may','might','can','shall','that','this','these','those','it','its','not','no','nor','but','if','then','else','when','where','what','which','who','whom','how','all','each','every','both','few','more','most','other','some','such','than','too','very','just','about','above','after','again','also','as','because','before','between','into','over','through','under','until','up','out','new','via']);

  papers.forEach(p => {
    const words = String(p.title || '').split(/[\s\-:,]+/).filter(w => w.length > 3 && !stopWords.has(w.toLowerCase()));
    words.forEach(w => {
      const key = w.toLowerCase();
      if (!keywords[key]) keywords[key] = { word: w, count: 0 };
      keywords[key].count++;
    });
  });

  const sorted = Object.values(keywords).sort((a, b) => b.count - a.count).slice(0, 8);
  const container = document.getElementById('trending-keywords');
  if (!container) return;
  container.innerHTML = sorted.map((kw, i) => `
    <div class="trend-card">
      <div class="trend-rank">${i + 1}</div>
      <div class="trend-info">
        <div class="trend-keyword">${kw.word}</div>
        <div class="trend-count">${kw.count} ${t('papersMention')}</div>
      </div>
    </div>
  `).join('');
}

function filterCountry(country) {
  activeCountry = country;
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.classList.toggle('active', tab.dataset.country === country);
  });
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function filterCategory(cat) {
  activeCategory = cat;
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  if (typeof event !== 'undefined' && event.target) event.target.classList.add('active');
  renderAll();
}

function openPaper(encodedUrl) {
  const url = decodeURIComponent(encodedUrl);
  if (url && url !== '#') window.open(url, '_blank', 'noopener');
}

const CACHE_KEY = 'researchpon_paper_cache';
const CACHE_TTL = 30 * 60 * 1000;

function saveToCache() {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      timestamp: Date.now(),
      data: JSON.parse(JSON.stringify(currentData))
    }));
  } catch (e) {
    console.log('Cache save failed (storage full?):', e);
  }
}

function loadFromCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

(function restoreCache() {
  try {
    const cache = loadFromCache();
    if (cache && cache.data) {
      currentData = cache.data;
      const apply = function() {
        try {
          renderAll();
          var lu = document.getElementById('last-update');
          if (lu) {
            var age = Math.round((Date.now() - cache.timestamp) / 60000);
            lu.textContent = t('lastUpdate') + ': ' + age + t('lastUpdateCache');
          }
        } catch (e) { console.error('Cache restore render error:', e); }
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', apply);
      } else {
        apply();
      }
    }
  } catch (e) { console.error('Cache restore error:', e); }
})();

function findCountryKey(code) {
  const want = canonicalCountryCode(code);
  if (currentData.countries[code]) return code;
  for (const [k, v] of Object.entries(currentData.countries || {})) {
    if (canonicalCountryCode(k) === want || canonicalCountryCode(v.name) === want) return k;
  }
  return null;
}

function findInstKey(countryKey, instHint) {
  const insts = currentData.countries[countryKey].institutions || {};
  if (insts[instHint]) return instHint;
  const hint = String(instHint || '').toLowerCase();
  for (const k of Object.keys(insts)) {
    if (k.toLowerCase() === hint) return k;
    if (k.toLowerCase().includes(hint) || hint.includes(k.toLowerCase())) return k;
  }
  return null;
}

async function fetchLivePapers() {
  showToast(t('fetching'));
  const btn = document.querySelector('.refresh-btn');
  if (btn) btn.classList.add('spinning');

  if (!navigator.onLine) {
    if (btn) btn.classList.remove('spinning');
    const cache = loadFromCache();
    if (cache && cache.data) {
      currentData = cache.data;
      renderAll();
      showToast(t('offlineCache'));
    } else {
      showToast(t('offlineEmpty'));
    }
    return;
  }

  try {
    const categories = ['cs.AI', 'cs.CL', 'cs.CV', 'cs.LG', 'quant-ph', 'cond-mat'];
    let newPapers = 0;

    for (const cat of categories) {
      try {
        const response = await fetch(`https://export.arxiv.org/api/query?search_query=cat:${cat}&start=0&max_results=5&sortBy=submittedDate&sortOrder=descending`);
        if (!response.ok) continue;

        const text = await response.text();
        const parser = new DOMParser();
        const xml = parser.parseFromString(text, 'text/xml');
        const entries = xml.querySelectorAll('entry');

        entries.forEach(entry => {
          const title = entry.querySelector('title')?.textContent?.trim().replace(/\n/g, ' ') || '';
          const summary = entry.querySelector('summary')?.textContent?.trim().replace(/\n/g, ' ') || '';
          const published = entry.querySelector('published')?.textContent || '';
          const link = entry.querySelector('id')?.textContent || '';

          const authors = [];
          entry.querySelectorAll('author').forEach(a => {
            authors.push({
              name: a.querySelector('name')?.textContent || '',
              affiliation: a.querySelector('affiliation')?.textContent || ''
            });
          });

          const affText = authors.map(a => a.affiliation).join(' ').toLowerCase() + ' ' + title.toLowerCase();
          const matched = matchInstitution(affText);
          if (matched) {
            addPaperToData(matched.country, matched.inst, {
              title,
              summary: summary.substring(0, 500),
              authors: authors.slice(0, 5),
              published,
              categories: [cat],
              link,
              source: 'arXiv (Live)',
              institution: matched.inst,
              institution_ja: matched.instJa,
              country: matched.country,
              analysis: generateClientAnalysis(title, summary, [cat])
            });
            newPapers++;
          }
        });
      } catch (e) { console.log('Error fetching', cat, e); }
    }

    if (btn) btn.classList.remove('spinning');
    const lu = document.getElementById('last-update');
    if (lu) lu.textContent = `${t('lastUpdate')}: ${new Date().toLocaleTimeString(localeTag())}`;
    saveToCache();

    if (newPapers > 0) {
      showToast(`✅ ${newPapers} ${t('fetched')}`);
      renderAll();
    } else {
      showToast(t('noNew'));
    }
  } catch (e) {
    if (btn) btn.classList.remove('spinning');
    const cache = loadFromCache();
    if (cache && cache.data) {
      currentData = cache.data;
      renderAll();
      showToast(t('netErr'));
    } else {
      showToast(t('fetchFail'));
    }
    console.error(e);
  }
}

function matchInstitution(text) {
  const matches = [
    { keywords: ['mit ', 'massachusetts institute'], country: 'US', inst: 'MIT', instJa: 'マサチューセッツ工科大学' },
    { keywords: ['stanford'], country: 'US', inst: 'Stanford', instJa: 'スタンフォード大学' },
    { keywords: ['harvard'], country: 'US', inst: 'Harvard', instJa: 'ハーバード大学' },
    { keywords: ['caltech', 'california institute of tech'], country: 'US', inst: 'Caltech', instJa: 'カリフォルニア工科大学' },
    { keywords: ['berkeley', 'uc berkeley'], country: 'US', inst: 'UC Berkeley', instJa: 'カリフォルニア大学バークレー校' },
    { keywords: ['tsinghua'], country: 'CN', inst: 'Tsinghua', instJa: '清華大学' },
    { keywords: ['peking university', 'pku'], country: 'CN', inst: 'Peking University', instJa: '北京大学' },
    { keywords: ['chinese academy', 'cas '], country: 'CN', inst: 'Chinese Academy of Sciences', instJa: '中国科学院' },
    { keywords: ['zhejiang'], country: 'CN', inst: 'Zhejiang University', instJa: '浙江大学' },
    { keywords: ['fudan'], country: 'CN', inst: 'Fudan University', instJa: '復旦大学' },
    { keywords: ['tokyo', 'todai', 'utokyo'], country: 'JP', inst: 'University of Tokyo', instJa: '東京大学' },
    { keywords: ['kyoto university'], country: 'JP', inst: 'Kyoto University', instJa: '京都大学' },
    { keywords: ['riken'], country: 'JP', inst: 'RIKEN', instJa: '理化学研究所' },
    { keywords: ['osaka university'], country: 'JP', inst: 'Osaka University', instJa: '大阪大学' },
    { keywords: ['tohoku'], country: 'JP', inst: 'Tohoku University', instJa: '東北大学' },
    { keywords: ['kaist'], country: 'KR', inst: 'KAIST', instJa: '韓国科学技術院' },
    { keywords: ['seoul national'], country: 'KR', inst: 'Seoul National University', instJa: 'ソウル大学校' },
    { keywords: ['postech', 'pohang'], country: 'KR', inst: 'POSTECH', instJa: '浦項工科大学校' },
    { keywords: ['yonsei'], country: 'KR', inst: 'Yonsei University', instJa: '延世大学校' },
    { keywords: ['kist ', 'korea institute of science'], country: 'KR', inst: 'KIST', instJa: '韓国科学技術研究院' },
    { keywords: ['moscow state', 'lomonosov'], country: 'RU', inst: 'Moscow State University', instJa: 'モスクワ大学' },
    { keywords: ['russian academy'], country: 'RU', inst: 'Russian Academy of Sciences', instJa: 'ロシア科学アカデミー' },
    { keywords: ['mipt', 'moscow institute of physics'], country: 'RU', inst: 'MIPT', instJa: 'モスクワ物理工科大学' },
    { keywords: ['higher school of economics'], country: 'RU', inst: 'HSE University', instJa: '高等経済学院' },
    { keywords: ['itmo'], country: 'RU', inst: 'ITMO University', instJa: 'ITMO大学' }
  ];

  for (const m of matches) {
    if (m.keywords.some(k => text.includes(k))) return m;
  }
  return null;
}

function addPaperToData(country, inst, paper) {
  const countryKey = findCountryKey(country);
  if (!countryKey) return;
  const instKey = findInstKey(countryKey, inst);
  if (!instKey) return;
  const papers = currentData.countries[countryKey].institutions[instKey].papers;
  if (papers.some(p => p.title === paper.title)) return;
  papers.unshift(paper);
  if (papers.length > 10) papers.pop();
}

function generateClientAnalysis(title, summary, categories) {
  const text = (title + ' ' + summary).toLowerCase();
  if (text.includes('language model') || text.includes('llm') || text.includes('transformer')) {
    return { analysis: '大規模言語モデル技術の進展', prospects: '次世代AI基盤技術への応用が期待される' };
  }
  if (text.includes('quantum')) {
    return { analysis: '量子技術の基礎的進展', prospects: '量子コンピューティング実用化への貢献' };
  }
  if (text.includes('vision') || text.includes('image') || text.includes('video')) {
    return { analysis: 'コンピュータビジョン分野の最新研究', prospects: '映像・画像技術の産業応用が拡大' };
  }
  if (text.includes('protein') || text.includes('drug') || text.includes('bio') || text.includes('medical')) {
    return { analysis: 'バイオ・医療分野の最先端研究', prospects: '新薬開発・医療革新への貢献が期待' };
  }
  return { analysis: '最先端学術研究の成果', prospects: '関連分野の発展に貢献する知見' };
}

function refreshData() {
  fetchLivePapers();
}

async function shareApp() {
  const shareData = {
    title: 'ResearchPon',
    text: t('shareText'),
    url: window.location.href
  };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      showToast(t('shareOpened'));
    } catch (err) {
      console.log('Share error:', err);
    }
  } else {
    navigator.clipboard.writeText(window.location.href);
    showToast(t('shareCopied'));
  }
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function updateTicker() {
  const el = document.getElementById('ticker-content');
  if (!el) return;
  const papers = getAllPapers();
  const headlines = papers.slice(0, 10).map(p => `${p.countryFlag} ${p.institution_ja || p.institution}: ${p.title}`).join(' ⚡ ');
  el.textContent = '⚡ ' + (headlines || 'GLOBAL RESEARCH UPDATE') + ' ⚡ TAKE YOUR TIME. ⚡';
}
setTimeout(updateTicker, 2000);
