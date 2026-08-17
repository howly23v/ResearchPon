/* ResearchPon UI engine — JARVIS / Volumetric holographic modal. */
function calcImpactScore(paper) {
  let score = 50;
  const src = (paper.source || '').toLowerCase();
  if (src.includes('nature') && !src.includes('arxiv')) score += 30;
  else if (src.includes('science') || src.includes('lancet')) score += 28;
  else if (src.includes('cell')) score += 25;
  else if (src.includes('cvpr') || src.includes('iclr') || src.includes('neurips') || src.includes('icml') || src.includes('icra') || src.includes('acl')) score += 20;
  else if (src.includes('arxiv')) score += 8;
  const cats = paper.categories || [];
  score += Math.min(cats.length * 4, 12);
  const pub = new Date(paper.published);
  if (!isNaN(pub.getTime())) {
    const daysDiff = (Date.now() - pub.getTime()) / (1000 * 60 * 60 * 24);
    if (daysDiff < 3) score += 10;
    else if (daysDiff < 7) score += 6;
    else if (daysDiff < 14) score += 3;
  }
  return Math.min(Math.max(score, 10), 99);
}

function getCategoryIcon(categories) {
  const cats = (categories || []).join(' ').toLowerCase();
  if (cats.includes('cs.ai') || cats.includes('cs.lg') || cats.includes('cs.ma')) return '🧠';
  if (cats.includes('cs.cl') || cats.includes('nlp')) return '💬';
  if (cats.includes('cs.cv')) return '👁';
  if (cats.includes('cs.ro')) return '🤖';
  if (cats.includes('quant-ph')) return '⚛️';
  if (cats.includes('q-bio') || cats.includes('bio')) return '🧬';
  if (cats.includes('cond-mat') || cats.includes('mtrl') || cats.includes('mat-sci')) return '🔬';
  if (cats.includes('physics')) return '⚛️';
  if (cats.includes('astro')) return '🌌';
  return '📄';
}

function miniImpactRing(score) {
  const circumference = 2 * Math.PI * 15;
  const dashLen = (score / 100) * circumference;
  const cls = score >= 80 ? 'high' : score >= 60 ? 'medium' : 'low';
  return `
    <div class="card-impact-ring">
      <svg viewBox="0 0 40 40">
        <circle class="ring-bg" cx="20" cy="20" r="15"/>
        <circle class="ring-fill ${cls}" cx="20" cy="20" r="15"
          stroke-dasharray="${dashLen}, ${circumference}"/>
      </svg>
      <div class="ring-score">${score}</div>
    </div>`;
}

function openJarvisModal(idx) {
  const paper = _paperRegistry[idx];
  if (!paper) return;

  const modal = document.getElementById('jarvis-modal');
  const panel = document.getElementById('jarvis-panel');
  const score = calcImpactScore(paper);
  const icon = getCategoryIcon(paper.categories);
  const analysis = paper.analysis || {};

  const noveltyScore = Math.min(Math.max(score + Math.floor(Math.random() * 16) - 8, 20), 99);
  const applicabilityScore = Math.min(Math.max(score + Math.floor(Math.random() * 20) - 10, 15), 99);

  const circumference = 2 * Math.PI * 45;
  const dashLen = (score / 100) * circumference;
  const cls = score >= 80 ? 'high' : score >= 60 ? 'medium' : 'low';

  const categoryBadges = (paper.categories || []).slice(0, 4).map(c =>
    `<span class="jarvis-badge category">${c}</span>`
  ).join('');

  const authorLine = (paper.authors || []).map(a => (typeof a === 'string' ? a : a.name)).filter(Boolean).join(', ') || t('unknownAuthors');

  panel.innerHTML = `
    <button class="jarvis-close" onclick="closeJarvisModal()">&times;</button>

    <div class="jarvis-header">
      <div class="impact-ring-container">
        <svg viewBox="0 0 110 110">
          <circle class="impact-ring-bg" cx="55" cy="55" r="45"/>
          <circle class="impact-ring-fill ${cls}" cx="55" cy="55" r="45"
            id="jarvis-ring-fill"
            stroke-dasharray="0, ${circumference}"
            data-target="${dashLen}" data-circ="${circumference}"/>
        </svg>
        <div class="impact-score-text" id="jarvis-score-num">0</div>
        <div class="impact-score-label">IMPACT</div>
      </div>

      <div class="jarvis-title-area">
        <div class="jarvis-badges">
          <span class="jarvis-badge country">${paper.countryFlag || ''} ${paper.countryName || paper.country || ''}</span>
          <span class="jarvis-badge source">📖 ${paper.source || ''}</span>
          ${categoryBadges}
        </div>
        <div class="jarvis-institution">${icon} ${paper.institution_ja || ''} (${paper.institution || ''})</div>
        <div class="jarvis-paper-title">${paper.title}</div>
      </div>
    </div>

    <div class="jarvis-key-insight">
      <div class="insight-text" id="jarvis-typewriter"></div>
    </div>

    <div class="jarvis-analysis-grid">
      <div class="jarvis-analysis-panel analysis">
        <div class="jarvis-panel-label">${t('analysis')}</div>
        <div class="jarvis-panel-text">${analysis.analysis || t('analyzing')}</div>
      </div>
      <div class="jarvis-analysis-panel prospects">
        <div class="jarvis-panel-label">${t('prospects')}</div>
        <div class="jarvis-panel-text">${analysis.prospects || t('forecasting')}</div>
      </div>
    </div>

    <div class="jarvis-data-bars">
      <div class="jarvis-bar-item">
        <div class="jarvis-bar-label">Impact Score</div>
        <div class="jarvis-bar-track">
          <div class="jarvis-bar-fill impact" data-width="${score}"></div>
        </div>
        <div class="jarvis-bar-value">${score}/100</div>
      </div>
      <div class="jarvis-bar-item">
        <div class="jarvis-bar-label">Novelty</div>
        <div class="jarvis-bar-track">
          <div class="jarvis-bar-fill novelty" data-width="${noveltyScore}"></div>
        </div>
        <div class="jarvis-bar-value">${noveltyScore}/100</div>
      </div>
      <div class="jarvis-bar-item">
        <div class="jarvis-bar-label">Applicability</div>
        <div class="jarvis-bar-track">
          <div class="jarvis-bar-fill applicability" data-width="${applicabilityScore}"></div>
        </div>
        <div class="jarvis-bar-value">${applicabilityScore}/100</div>
      </div>
    </div>

    <div class="jarvis-footer">
      <div class="jarvis-meta-info">
        📅 ${paper.published || ''} | ${authorLine}
      </div>
      <a class="jarvis-open-btn" href="${paper.link || '#'}" target="_blank" rel="noopener">
        ${t('openPaper')}
      </a>
    </div>
  `;

  modal.style.display = 'flex';
  requestAnimationFrame(() => modal.classList.add('active'));
  document.body.style.overflow = 'hidden';

  setTimeout(() => {
    const ring = document.getElementById('jarvis-ring-fill');
    if (ring) {
      ring.style.strokeDasharray = `${ring.dataset.target}, ${ring.dataset.circ}`;
    }
  }, 100);

  animateCounter('jarvis-score-num', 0, score, 1200);

  setTimeout(() => {
    panel.querySelectorAll('.jarvis-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.width + '%';
    });
  }, 300);

  typewriterEffect('jarvis-typewriter', paper.summary || '', 18);
}

function closeJarvisModal() {
  const modal = document.getElementById('jarvis-modal');
  if (!modal) return;
  modal.classList.remove('active');
  document.body.style.overflow = '';
  setTimeout(() => { modal.style.display = 'none'; }, 400);
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeJarvisModal();
});
