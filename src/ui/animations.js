/* ResearchPon UI engine — tilt, corner brackets, glitch, counters, typewriter. */
// ---- 3D HOLOGRAPHIC CARD TILT ----
(function initHoloTilt() {
  function addTilt(card) {
    if (card.dataset.holoTiltBound === '1') return;
    card.dataset.holoTiltBound = '1';
    card.classList.add('holo-tilt');

    card.addEventListener('mousemove', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -6;
      const rotateY = ((x - centerX) / centerX) * 6;

      this.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-3px) scale(1.02)`;
    });

    card.addEventListener('mouseleave', function() {
      this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
    });
  }

  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      mutation.addedNodes.forEach(function(node) {
        if (node.nodeType === 1) {
          if (node.classList && (node.classList.contains('paper-card') || node.classList.contains('featured-card'))) {
            addTilt(node);
            addHoloCorners(node);
          }
          node.querySelectorAll && node.querySelectorAll('.paper-card, .featured-card').forEach(function(card) {
            addTilt(card);
            addHoloCorners(card);
          });
        }
      });
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });

  document.querySelectorAll('.paper-card, .featured-card').forEach(function(card) {
    addTilt(card);
    addHoloCorners(card);
  });
})();

// ---- HOLOGRAPHIC CORNER BRACKETS ----
function addHoloCorners(card) {
  if (card.querySelector('.holo-corner')) return;
  ['tl', 'tr', 'bl', 'br'].forEach(function(pos) {
    const corner = document.createElement('div');
    corner.className = 'holo-corner ' + pos;
    card.appendChild(corner);
  });
}

// ---- GLITCH TEXT EFFECT ON TITLES ----
(function initGlitchText() {
  const logoTitle = document.querySelector('.logo-text h1');
  if (logoTitle) {
    logoTitle.classList.add('glitch-text');
    logoTitle.setAttribute('data-text', logoTitle.textContent);
  }

  setInterval(function() {
    const titles = document.querySelectorAll('.section-title');
    if (titles.length === 0) return;
    const target = titles[Math.floor(Math.random() * titles.length)];
    const original = target.textContent;

    let count = 0;
    const glitchChars = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';
    const interval = setInterval(function() {
      if (count >= 4) {
        target.textContent = original;
        clearInterval(interval);
        return;
      }
      target.textContent = original.split('').map(function(c) {
        return Math.random() > 0.85 ? glitchChars[Math.floor(Math.random() * glitchChars.length)] : c;
      }).join('');
      count++;
    }, 60);
  }, 6000);
})();

// ---- ANIMATED COUNTER ----
function animateCounter(elementId, from, to, duration) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const start = performance.now();
  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.round(from + (to - from) * eased);
    el.textContent = current;
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ---- TYPEWRITER EFFECT ----
function typewriterEffect(elementId, text, speed) {
  const el = document.getElementById(elementId);
  if (!el) return;
  const source = String(text || '');
  el.innerHTML = '<span class="insight-cursor"></span>';
  let i = 0;
  function type() {
    if (i < source.length) {
      const cursor = el.querySelector('.insight-cursor');
      if (cursor) {
        el.insertBefore(document.createTextNode(source.charAt(i)), cursor);
      }
      i++;
      setTimeout(type, speed);
    } else {
      const cursor = el.querySelector('.insight-cursor');
      if (cursor) setTimeout(() => cursor.remove(), 2000);
    }
  }
  type();
}
