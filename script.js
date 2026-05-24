// ===== PARTICLES =====
(function createParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 30; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.width = p.style.height = (Math.random() * 3 + 1) + 'px';
    p.style.animationDuration = (Math.random() * 15 + 10) + 's';
    p.style.animationDelay = (Math.random() * 15) + 's';
    p.style.opacity = Math.random() * 0.5;
    container.appendChild(p);
  }
})();

// ===== SCROLL REVEAL =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));

// ===== GLOBAL =====
let signedName = '';

// ===== SIGNATURE =====
function signContract() {
  const input = document.getElementById('signatureInput');
  const name = input.value.trim();

  if (!name) {
    input.focus();
    input.style.borderColor = '#c0392b';
    input.style.boxShadow = '0 0 0 3px rgba(192,57,43,0.2)';
    input.placeholder = 'Ei! Coloca seu nome aí primeiro...';
    setTimeout(() => {
      input.style.borderColor = '';
      input.style.boxShadow = '';
      input.placeholder = 'Seu nome completo...';
    }, 2000);
    return;
  }

  signedName = name;

  // Set date
  const now = new Date();
  const dateStr = now.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  document.getElementById('sigDate').textContent = dateStr;
  document.getElementById('sigDate2').textContent = dateStr;

  // Hide input, show pencil stage
  document.getElementById('inputWrapper').style.display = 'none';
  const stage = document.getElementById('pencilStage');
  stage.style.display = 'block';

  // Flash overlay
  const overlay = document.getElementById('stampOverlay');
  overlay.classList.add('flash');
  setTimeout(() => overlay.classList.remove('flash'), 300);

  // Start pencil canvas animation
  startPencilAnimation(name, () => {
    // After pencil animation done, show real signature display
    setTimeout(() => {
      stage.style.display = 'none';
      showSignatureDisplay(name, dateStr);
    }, 600);
  });
}

// ===== PENCIL CANVAS ANIMATION =====
function startPencilAnimation(name, onDone) {
  const canvas = document.getElementById('sigCanvas');
  const cursor = document.getElementById('pencilCursor');
  const wrapper = canvas.parentElement;

  // Size canvas to wrapper
  const wrapperW = wrapper.offsetWidth || 320;
  canvas.width  = wrapperW;
  canvas.height = 90;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.font = 'italic 52px "Satisfy", cursive';
  ctx.fillStyle = '#1a0a2e';
  ctx.textBaseline = 'middle';

  // Measure each character for positioning
  const chars = name.split('');
  let x = 16;
  const y = canvas.height / 2;
  const positions = [];

  chars.forEach(ch => {
    const w = ctx.measureText(ch).width;
    positions.push({ ch, x, w });
    x += w;
  });

  // Scale down if text overflows
  const totalW = x;
  let scale = 1;
  if (totalW + 16 > canvas.width) {
    scale = (canvas.width - 32) / totalW;
    ctx.font = `italic ${Math.floor(52 * scale)}px "Satisfy", cursive`;
    x = 16;
    positions.forEach(pos => {
      const w = ctx.measureText(pos.ch).width;
      pos.x = x;
      pos.w = w;
      x += w;
    });
  }

  let charIdx = 0;
  const speed = 80; // ms per char

  function drawNext() {
    if (charIdx >= positions.length) {
      cursor.style.opacity = '0';
      onDone();
      return;
    }

    const { ch, x: cx, w } = positions[charIdx];
    ctx.fillText(ch, cx, y);

    // Move pencil cursor to next char position
    const canvasRect = canvas.getBoundingClientRect();
    const wrapperRect = wrapper.getBoundingClientRect();
    const relX = cx + w - (wrapperRect.left - canvasRect.left);
    cursor.style.left = (cx + w) + 'px';
    cursor.style.top  = (y - 30) + 'px';
    cursor.style.opacity = '1';

    charIdx++;
    setTimeout(drawNext, speed);
  }

  // Start after font loads (small delay)
  setTimeout(drawNext, 200);
}

// ===== SHOW FINAL SIGNATURE DISPLAY =====
function showSignatureDisplay(name, dateStr) {
  const display = document.getElementById('signatureDisplay');
  display.style.display = 'block';

  // Animate name char by char
  const written = document.getElementById('signatureWritten');
  written.innerHTML = '';
  let delay = 0;
  name.split('').forEach(char => {
    const span = document.createElement('span');
    span.textContent = char === ' ' ? '\u00A0' : char;
    span.style.animationDelay = delay + 's';
    written.appendChild(span);
    delay += char === ' ' ? 0.04 : 0.07;
  });

  const totalTime = delay * 1000 + 300;

  // Show stamp
  setTimeout(() => {
    const stamp = document.getElementById('contractStamp');
    if (stamp) stamp.style.display = 'block';
  }, totalTime);

  // Reveal photo
  setTimeout(() => {
    const photoReveal = document.getElementById('photoReveal');
    if (photoReveal) photoReveal.style.display = 'flex';
  }, totalTime + 600);

  // Confetti
  setTimeout(() => launchConfetti(), totalTime + 200);

  // Toast
  setTimeout(() => showToast(), totalTime + 500);
}

// ===== PRINT / PDF =====
function printContract() {
  window.print();
}

// ===== LIGHTBOX =====
function openLightbox() {
  const lb = document.getElementById('lightbox');
  lb.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  lb.style.display = 'none';
  document.body.style.overflow = '';
}

// Close lightbox with Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

// ===== CONFETTI =====
function launchConfetti() {
  const container = document.getElementById('confettiContainer');
  const colors = ['#c9a84c', '#f0d080', '#8b1a1a', '#c0392b', '#1a1408', '#ffffff', '#fdf8ee'];
  for (let i = 0; i < 90; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.left = Math.random() * 100 + 'vw';
    piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    piece.style.width  = (Math.random() * 8 + 4) + 'px';
    piece.style.height = (Math.random() * 8 + 4) + 'px';
    piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
    piece.style.animationDuration = (Math.random() * 2 + 2) + 's';
    piece.style.animationDelay = (Math.random() * 0.8) + 's';
    container.appendChild(piece);
    setTimeout(() => piece.remove(), 4000);
  }
}

// ===== TOAST =====
function showToast() {
  const toast = document.getElementById('successToast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

// ===== ENTER KEY =====
document.getElementById('signatureInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') signContract();
});

// ===== TERM HOVER EFFECTS =====
document.querySelectorAll('.term-item').forEach(item => {
  item.addEventListener('mouseenter', () => {
    item.style.paddingLeft = '8px';
    item.style.transition = 'all 0.3s ease';
  });
  item.addEventListener('mouseleave', () => {
    item.style.paddingLeft = '';
  });
});
