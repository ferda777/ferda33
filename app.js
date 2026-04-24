/* ═══════════════════════════════════════════════════════
   FERDA — app.js  (Theme · Audio · Canvas · Animations)
   ═══════════════════════════════════════════════════════ */

'use strict';

/* ──────────────────────────────────────────────────────
   1. THEME SYSTEM
   ────────────────────────────────────────────────────── */
(function initTheme() {
  const root   = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  const saved  = localStorage.getItem('ferda-theme') || 'dark';
  root.setAttribute('data-theme', saved);

  toggle.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('ferda-theme', next);
  });
})();

/* ──────────────────────────────────────────────────────
   2. ANIMATED AURORA BACKGROUND (Canvas)
   ────────────────────────────────────────────────────── */
(function initBackground() {
  const canvas = document.getElementById('bgCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, orbs, animId;

  // Color palettes per theme
  const palettes = {
    dark: [
      'rgba(168, 85, 247, 0.35)',
      'rgba(99, 102, 241, 0.28)',
      'rgba(236, 72, 153, 0.22)',
      'rgba(14, 165, 233, 0.18)',
      'rgba(120, 60, 220, 0.3)',
    ],
    light: [
      'rgba(168, 85, 247, 0.12)',
      'rgba(99, 102, 241, 0.10)',
      'rgba(236, 72, 153, 0.09)',
      'rgba(14, 165, 233, 0.08)',
      'rgba(140, 80, 230, 0.11)',
    ],
  };

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') || 'dark';
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createOrbs() {
    const theme = getTheme();
    const colors = palettes[theme] || palettes.dark;
    orbs = Array.from({ length: 6 }, (_, i) => ({
      x:  Math.random() * W,
      y:  Math.random() * H,
      r:  220 + Math.random() * 260,
      dx: (Math.random() - 0.5) * 0.35,
      dy: (Math.random() - 0.5) * 0.35,
      color: colors[i % colors.length],
    }));
  }

  function drawOrbs() {
    ctx.clearRect(0, 0, W, H);
    const theme = getTheme();
    const colors = palettes[theme] || palettes.dark;

    orbs.forEach((o, i) => {
      o.color = colors[i % colors.length];
      o.x += o.dx;
      o.y += o.dy;
      if (o.x < -o.r || o.x > W + o.r) o.dx *= -1;
      if (o.y < -o.r || o.y > H + o.r) o.dy *= -1;

      const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
      grad.addColorStop(0, o.color);
      grad.addColorStop(1, 'transparent');
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    });

    animId = requestAnimationFrame(drawOrbs);
  }

  function start() {
    resize();
    createOrbs();
    cancelAnimationFrame(animId);
    drawOrbs();
  }

  window.addEventListener('resize', () => { resize(); });
  start();
})();

/* ──────────────────────────────────────────────────────
   3. SCROLL REVEAL
   ────────────────────────────────────────────────────── */
(function initReveal() {
  const els = document.querySelectorAll('.animate-in');
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('visible'));
    return;
  }
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach(el => obs.observe(el));
})();

/* ──────────────────────────────────────────────────────
   4. MUSIC PLAYER
   ────────────────────────────────────────────────────── */
(function initPlayer() {
  const audio        = document.getElementById('audioPlayer');
  const playBtn      = document.getElementById('playBtn');
  const playIcon     = document.getElementById('playIcon');
  const pauseIcon    = document.getElementById('pauseIcon');
  const currentTime  = document.getElementById('currentTime');
  const durationTime = document.getElementById('durationTime');
  const progressBar  = document.getElementById('progressBar');
  const progressFill = document.getElementById('progressFill');
  const progressThumb= document.getElementById('progressThumb');
  const volumeSlider = document.getElementById('volumeSlider');
  const muteBtn      = document.getElementById('muteBtn');
  const volIcon      = document.getElementById('volIcon');
  const player       = document.getElementById('musicPlayer');
  if (!audio) return;

  let isSeeking  = false;
  let prevVol    = 0.10;
  let muted      = false;
  let isPlaying  = false;

  audio.volume   = 0.10;

  // ── Helpers ─────────────────────────────────────────
  function formatTime(s) {
    if (!isFinite(s) || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  }

  function setProgress(fraction) {
    const pct = Math.min(Math.max(fraction, 0), 1) * 100;
    progressFill.style.width  = pct + '%';
    progressThumb.style.left  = pct + '%';
  }

  function updatePlayState(playing) {
    isPlaying = playing;
    playIcon.style.display  = playing ? 'none'  : 'block';
    pauseIcon.style.display = playing ? 'block' : 'none';
    player.classList.toggle('is-playing', playing);
  }

  function updateVolIcon() {
    const v = audio.volume;
    if (muted || v === 0) {
      volIcon.innerHTML = `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
        <line x1="23" y1="9" x2="17" y2="15" stroke="currentColor" stroke-width="2"/>
        <line x1="17" y1="9" x2="23" y2="15" stroke="currentColor" stroke-width="2"/>`;
    } else if (v < 0.5) {
      volIcon.innerHTML = `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>`;
    } else {
      volIcon.innerHTML = `<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>`;
    }
  }

  // ── Time update ────────────────────────────────────
  audio.addEventListener('timeupdate', () => {
    if (isSeeking) return;
    const d = audio.duration || 0;
    const t = audio.currentTime || 0;
    currentTime.textContent   = formatTime(t);
    durationTime.textContent  = formatTime(d);
    setProgress(d ? t / d : 0);
  });

  audio.addEventListener('loadedmetadata', () => {
    durationTime.textContent = formatTime(audio.duration);
  });

  // ── Play / Pause ───────────────────────────────────
  function togglePlay() {
    if (audio.paused) {
      audio.play().then(() => {
        updatePlayState(true);
        autoNotice.hidden = true;
      }).catch(() => {
        autoNotice.hidden = false;
      });
    } else {
      audio.pause();
      updatePlayState(false);
    }
  }

  playBtn.addEventListener('click', togglePlay);

  audio.addEventListener('play',  () => updatePlayState(true));
  audio.addEventListener('pause', () => updatePlayState(false));
  audio.addEventListener('ended', () => {
    setProgress(0);
    currentTime.textContent = '0:00';
    updatePlayState(false);
  });

  // ── Autoplay ───────────────────────────────────────
  function tryAutoplay() {
    audio.play().then(() => {
      updatePlayState(true);
    }).catch(() => {
      // Browser blocked autoplay, will retry on first interaction
      updatePlayState(false);
    });
  }

  // Try autoplay on page load
  window.addEventListener('load', tryAutoplay);

  // Also try on first user interaction (click anywhere) if autoplay was blocked
  let hasInteracted = false;
  function onFirstInteraction() {
    if (!hasInteracted && audio.paused) {
      hasInteracted = true;
      audio.play().then(() => {
        updatePlayState(true);
      }).catch(() => {});
    }
    // Remove listeners after first interaction
    document.removeEventListener('click', onFirstInteraction);
    document.removeEventListener('touchstart', onFirstInteraction);
    document.removeEventListener('keydown', onFirstInteraction);
  }
  document.addEventListener('click', onFirstInteraction);
  document.addEventListener('touchstart', onFirstInteraction);
  document.addEventListener('keydown', onFirstInteraction);

  // ── Seek ───────────────────────────────────────────
  function seekFromEvent(e) {
    const rect = progressBar.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const fraction = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const d = audio.duration || 0;
    if (d) {
      audio.currentTime = fraction * d;
      setProgress(fraction);
      currentTime.textContent = formatTime(fraction * d);
    }
  }

  progressBar.addEventListener('mousedown', (e) => {
    isSeeking = true;
    seekFromEvent(e);
    const onMove = (ev) => seekFromEvent(ev);
    const onUp   = ()   => { isSeeking = false; document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp); };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup',   onUp);
  });

  progressBar.addEventListener('touchstart', (e) => {
    isSeeking = true;
    seekFromEvent(e);
    const onMove = (ev) => seekFromEvent(ev);
    const onEnd  = ()   => { isSeeking = false; document.removeEventListener('touchmove', onMove); document.removeEventListener('touchend', onEnd); };
    document.addEventListener('touchmove', onMove, { passive: true });
    document.addEventListener('touchend',  onEnd);
  }, { passive: true });

  // ── Volume ─────────────────────────────────────────
  volumeSlider.addEventListener('input', () => {
    audio.volume = parseFloat(volumeSlider.value);
    muted = audio.volume === 0;
    prevVol = audio.volume > 0 ? audio.volume : prevVol;
    updateVolIcon();
  });

  muteBtn.addEventListener('click', () => {
    if (muted) {
      muted = false;
      audio.volume = prevVol || 0.10;
      volumeSlider.value = audio.volume;
    } else {
      muted = true;
      prevVol = audio.volume || 0.10;
      audio.volume = 0;
      volumeSlider.value = 0;
    }
    updateVolIcon();
  });

  updateVolIcon();
})();

/* ──────────────────────────────────────────────────────
   5. COPY FUNCTIONALITY
   ────────────────────────────────────────────────────── */
(function initCopy() {
  const contactCard = document.querySelector('.contact-card[data-copy]');
  const copyBtn     = document.querySelector('.contact-copy-btn');
  const toast       = document.getElementById('copyToast');

  if (!contactCard) return;

  function showToast() {
    if (!toast) return;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 1800);
  }

  function doCopy() {
    const text = contactCard.getAttribute('data-copy');
    if (!text) return;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showToast).catch(() => {});
    } else {
      // Fallback for older browsers
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast(); } catch(e) {}
      document.body.removeChild(ta);
    }
  }

  contactCard.addEventListener('click', (e) => {
    // Don't copy if clicking the copy button itself (it has its own handler)
    if (e.target.closest('.contact-copy-btn')) return;
    doCopy();
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      doCopy();
    });
  }
})();
