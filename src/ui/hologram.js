/* ResearchPon UI engine — Hologram Enhancement. Do not put SEED_DATA here. */
//  HOLOGRAM ENHANCEMENT SYSTEM - 魔改造
// ============================================================

// ---- MATRIX DATA RAIN ----
(function initHoloCanvas() {
  const canvas = document.getElementById('holo-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, columns, drops;

  const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ∂∆∑∏∫≈≠∞⊗⊕';

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const fontSize = 14;
    columns = Math.floor(w / fontSize);
    drops = new Array(columns).fill(1).map(() => Math.random() * -100);
  }

  function draw() {
    ctx.fillStyle = 'rgba(13, 13, 13, 0.08)';
    ctx.fillRect(0, 0, w, h);

    ctx.font = '14px monospace';

    for (let i = 0; i < drops.length; i++) {
      // Alternate between green and red tones for Persona 5 + holo mix
      if (i % 3 === 0) {
        ctx.fillStyle = 'rgba(0, 255, 136, 0.25)';
      } else if (i % 3 === 1) {
        ctx.fillStyle = 'rgba(217, 35, 35, 0.2)';
      } else {
        ctx.fillStyle = 'rgba(0, 200, 255, 0.15)';
      }

      const char = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillText(char, i * 14, drops[i] * 14);

      if (drops[i] * 14 > h && Math.random() > 0.985) {
        drops[i] = 0;
      }
      drops[i] += 0.5 + Math.random() * 0.5;
    }

    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener('resize', resize);
  draw();
})();



// ---- HOLOGRAPHIC STATUS UPDATE ----
(function initHoloStatus() {
  const status = document.getElementById('holo-status');
  if (!status) return;
  let frame = 0;

  setInterval(function() {
    frame++;
    const mem = (Math.random() * 100 + 400).toFixed(0);
    const cpu = (Math.random() * 20 + 5).toFixed(1);
    const net = (Math.random() * 50 + 10).toFixed(0);
    status.textContent = `SYS://HOLOGRAM_ACTIVE // FRAME: ${frame} // MEM: ${mem}MB // CPU: ${cpu}% // NET: ${net}ms`;
  }, 100);
})();


// ---- RANDOM HOLOGRAPHIC FLASH ON CARDS ----
(function initHoloFlash() {
  setInterval(function() {
    const cards = document.querySelectorAll('.paper-card');
    if (cards.length === 0) return;
    const card = cards[Math.floor(Math.random() * cards.length)];

    card.style.boxShadow = '0 0 30px rgba(0, 255, 136, 0.3), inset 0 0 20px rgba(0, 255, 136, 0.05)';
    card.style.borderColor = 'rgba(0, 255, 136, 0.5)';

    setTimeout(function() {
      card.style.boxShadow = '';
      card.style.borderColor = '';
    }, 300);
  }, 4000);
})();
