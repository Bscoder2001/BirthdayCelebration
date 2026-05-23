/**
 * SWAGATA — MIDNIGHT BETWEEN TWO CITIES
 * script.js — Production Grade, Vanilla JS
 */

'use strict';

/* ======================================
   UTILITIES
   ====================================== */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => ctx.querySelectorAll(sel);

function raf(fn) { return requestAnimationFrame(fn); }

/* ======================================
   1. RAIN CANVAS — Loader
   ====================================== */
(function initRain() {
  const canvas = $('#rainCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let drops = [];
  let W = 0, H = 0;
  let animId = null;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function spawnDrops() {
    const count = Math.floor(W * 0.06);
    drops = [];
    for (let i = 0; i < count; i++) {
      drops.push({
        x: Math.random() * W,
        y: Math.random() * H,
        len: Math.random() * 14 + 8,
        speed: Math.random() * 5 + 3,
        opacity: Math.random() * 0.18 + 0.04
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(180,160,220,1)';
    ctx.lineWidth = 0.7;
    for (const d of drops) {
      ctx.globalAlpha = d.opacity;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 1, d.y + d.len);
      ctx.stroke();
      d.y += d.speed;
      if (d.y > H) {
        d.y = -d.len;
        d.x = Math.random() * W;
      }
    }
    ctx.globalAlpha = 1;
    animId = raf(draw);
  }

  function stop() {
    if (animId) cancelAnimationFrame(animId);
    animId = null;
  }

  resize();
  spawnDrops();
  draw();
  window.addEventListener('resize', () => { resize(); spawnDrops(); }, { passive: true });

  window._stopRain = stop;
})();


/* ======================================
   2. LOADER SEQUENCE
   ====================================== */
(function initLoader() {
  const loader = $('#loader');
  const mainContent = $('#mainContent');
  const tLines = $$('.t-line');
  const loaderDate = $('#loaderDate');

  // Show terminal lines one by one
  tLines.forEach(line => {
    const delay = parseInt(line.dataset.delay, 10);
    setTimeout(() => line.classList.add('visible'), delay);
  });

  // Show date after lines
  setTimeout(() => loaderDate.classList.add('visible'), 4800);

  // Fade loader out
  setTimeout(() => {
    loader.classList.add('fade-out');
    mainContent.classList.remove('hidden');
    if (window._stopRain) window._stopRain();
    setTimeout(() => {
      loader.style.display = 'none';
    }, 1300);
  }, 6600);
})();


/* ======================================
   3. STAR CANVAS — Hero
   ====================================== */
(function initStarCanvas() {
  const canvas = $('#starCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let stars = [];
  let W = 0, H = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = canvas.width = rect.width;
    H = canvas.height = rect.height;
    buildStars();
  }

  function buildStars() {
    const count = Math.min(Math.floor((W * H) / 3000), 200);
    stars = [];
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: r < 0.6 ? Math.random() * 0.8 + 0.3 :
           r < 0.9 ? Math.random() * 1.2 + 0.6 : Math.random() * 1.8 + 1,
        opacity: Math.random() * 0.5 + 0.2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.008 + 0.003
      });
    }
  }

  let tick = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    tick += 0.016;
    for (const s of stars) {
      const o = s.opacity * (0.65 + 0.35 * Math.sin(tick * s.speed * 60 + s.phase));
      ctx.globalAlpha = o;
      ctx.fillStyle = s.r > 1.5 ? '#d4aaff' : '#e0d0ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf(draw);
  }

  const resizeObs = new ResizeObserver(resize);
  resizeObs.observe(canvas.parentElement);
  resize();
  draw();
})();


/* ======================================
   4. DISTANCE CANVAS — minimal stars
   ====================================== */
(function initDistanceCanvas() {
  const canvas = $('#starsDistanceCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let stars = [];
  let W = 0, H = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = canvas.width = rect.width;
    H = canvas.height = rect.height;
    const count = Math.min(80, Math.floor((W * H) / 6000));
    stars = [];
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1 + 0.3,
        op: Math.random() * 0.3 + 0.1,
        ph: Math.random() * Math.PI * 2
      });
    }
  }

  let t = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    t += 0.01;
    for (const s of stars) {
      ctx.globalAlpha = s.op * (0.7 + 0.3 * Math.sin(t + s.ph));
      ctx.fillStyle = '#b388ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    raf(draw);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);
  resize();
  draw();
})();


/* ======================================
   5. INTERSECTION OBSERVER — Reveals
   ====================================== */
(function initReveal() {
  const opts = { threshold: 0.12, rootMargin: '0px 0px -50px 0px' };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, opts);

  function observeAll() {
    $$('.reveal-fade, .reveal-up, .reveal-line, .reveal-bubble').forEach(el => {
      observer.observe(el);
    });
  }

  // Re-observe after loader hides main
  const mainObserver = new MutationObserver(() => {
    if (!$('#mainContent').classList.contains('hidden')) {
      observeAll();
      mainObserver.disconnect();
    }
  });
  mainObserver.observe($('#mainContent'), { attributes: true, attributeFilter: ['class'] });

  observeAll();
})();


/* ======================================
   6. DISTANCE — STARS ANIMATION
   ====================================== */
(function initDistanceStars() {
  const section = $('#distance');
  if (!section) return;
  const starA = $('#starA');
  const starB = $('#starB');
  const starLine = $('#starLine');

  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      setTimeout(() => {
        starA.classList.add('moved');
        starB.classList.add('moved');
        starLine.classList.add('connected');
      }, 600);
      obs.disconnect();
    }
  }, { threshold: 0.3 });

  obs.observe(section);
})();


/* ======================================
   7. MEMORY GARDEN — Flowers
   ====================================== */
(function initGarden() {
  const field = $('#gardenField');
  if (!field) return;

  const memories = [
    "The way you laugh at your own jokes before finishing them.",
    "Every 3am call that felt like home.",
    "You, chaotic and soft and everything at once.",
    "The first time you trusted me with your silence.",
    "Rain sounds and your voice — my favourite song.",
    "The flowers you send pictures of, pretending not to care.",
    "How you pretend to be angry but cave in two minutes.",
    "The way the sky looks when you describe it to me.",
    "You, loving music like it owes you something.",
    "Every morning message that made the distance feel smaller.",
    "Your laugh is the best sound I know.",
    "The night we stayed up until the sun came back."
  ];

  const colors = [
    ['#b388ff','#9c5fd6'],
    ['#e8c8ff','#c490ef'],
    ['#8040c0','#6b3fa0'],
    ['#d4aaff','#b070e0'],
    ['#a060d0','#7838b0'],
    ['#c9a0f8','#a070d8'],
  ];

  function buildFlower(idx, total) {
    const wrapper = document.createElement('div');
    wrapper.className = 'flower';
    wrapper.setAttribute('role', 'button');
    wrapper.setAttribute('tabindex', '0');
    wrapper.setAttribute('aria-label', `Memory flower ${idx + 1}`);

    const pct = (idx / (total - 1)) * 100;
    const xJitter = (Math.sin(idx * 2.5) * 6);
    wrapper.style.cssText = `
      left: calc(${pct}% + ${xJitter}%);
      bottom: 0;
      transform-origin: bottom center;
    `;

    const stemH = 60 + Math.random() * 60;
    const [c1, c2] = colors[idx % colors.length];
    const petalSz = 10 + Math.random() * 8;
    const centerSz = petalSz * 0.6;

    const stem = document.createElement('div');
    stem.className = 'flower-stem';
    stem.style.height = stemH + 'px';

    const head = document.createElement('div');
    head.className = 'flower-petals';
    head.style.cssText = `width:${petalSz*3}px;height:${petalSz*3}px;`;

    const petalCount = 6;
    for (let p = 0; p < petalCount; p++) {
      const petal = document.createElement('div');
      petal.className = 'flower-petal';
      const angle = (p / petalCount) * 360;
      const dist = petalSz * 0.7;
      const px = Math.cos((angle * Math.PI) / 180) * dist + petalSz * 0.75;
      const py = Math.sin((angle * Math.PI) / 180) * dist + petalSz * 0.75;
      petal.style.cssText = `
        width:${petalSz * 1.3}px;
        height:${petalSz * 1.7}px;
        background: radial-gradient(ellipse at 40% 30%, ${c1}, ${c2});
        opacity: 0.85;
        left:${px}px;
        top:${py}px;
        transform: rotate(${angle}deg);
        box-shadow: 0 0 6px 2px rgba(179,136,255,0.15);
      `;
      head.appendChild(petal);
    }

    const center = document.createElement('div');
    center.className = 'flower-center';
    center.style.cssText = `
      width:${centerSz * 2.2}px;
      height:${centerSz * 2.2}px;
      position:absolute;
      top:50%;left:50%;
      transform:translate(-50%,-50%);
    `;
    head.appendChild(center);

    wrapper.appendChild(head);
    wrapper.appendChild(stem);

    const memIdx = idx % memories.length;
    wrapper.dataset.memory = memIdx;

    wrapper.addEventListener('click', () => openMemory(memIdx));
    wrapper.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openMemory(memIdx); });

    return wrapper;
  }

  const total = 12;
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < total; i++) {
    fragment.appendChild(buildFlower(i, total));
  }
  field.appendChild(fragment);

  // Bloom on scroll
  const bloomObs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      const flowers = $$('.flower', field);
      flowers.forEach((f, i) => {
        setTimeout(() => f.classList.add('bloomed'), i * 100);
      });
      bloomObs.disconnect();
    }
  }, { threshold: 0.15 });
  bloomObs.observe(field);

  // Modal
  const modal = $('#flowerModal');
  const modalMemory = $('#modalMemory');
  const modalClose = $('#modalClose');

  function openMemory(idx) {
    modalMemory.textContent = memories[idx];
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeMemory() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  modalClose.addEventListener('click', closeMemory);
  modal.addEventListener('click', e => { if (e.target === modal) closeMemory(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMemory(); });
})();


/* ======================================
   8. VINYL PLAYER
   ====================================== */
(function initVinyl() {
  const player = $('#vinylPlayer');
  const disc = $('#vinylDisc');
  const arm = $('#vinylArm');
  const cta = $('#vinylCta');
  if (!player) return;

  let playing = false;
  let audioCtx = null;
  let gainNode = null;
  let oscillators = [];
  let noiseSource = null;

  function createAmbientSound() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.38, audioCtx.currentTime + 2);
    gainNode.connect(audioCtx.destination);

    // Soft drone tones — emotional chord
    const freqs = [130.8, 196, 261.6, 329.6, 392];
    freqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const oscGain = audioCtx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      oscGain.gain.value = i === 0 ? 0.55 : 0.18;
      osc.connect(oscGain);
      oscGain.connect(gainNode);
      osc.start();
      oscillators.push({ osc, gain: oscGain });
    });

    // Rain-like noise
    const bufferSize = audioCtx.sampleRate * 2;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

    noiseSource = audioCtx.createBufferSource();
    noiseSource.buffer = buffer;
    noiseSource.loop = true;

    const noiseFilter = audioCtx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1200;
    noiseFilter.Q.value = 0.2;

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.value = 0.12;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(gainNode);
    noiseSource.start();
  }

  function stopAmbient() {
    if (!audioCtx) return;
    gainNode.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.5);
    setTimeout(() => {
      oscillators.forEach(({ osc }) => { try { osc.stop(); } catch(e) {} });
      if (noiseSource) { try { noiseSource.stop(); } catch(e) {} }
      oscillators = [];
      noiseSource = null;
      audioCtx.close();
      audioCtx = null;
    }, 1600);
  }

  function toggle() {
    playing = !playing;
    if (playing) {
      disc.classList.add('spinning');
      arm.classList.add('playing');
      cta.classList.add('hidden-cta');
      createAmbientSound();
    } else {
      disc.classList.remove('spinning');
      arm.classList.remove('playing');
      cta.classList.remove('hidden-cta');
      stopAmbient();
    }
  }

  player.addEventListener('click', toggle);
  player.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
  });
})();


/* ======================================
   9. SUNRISE CANVAS — Ending
   ====================================== */
(function initSunriseCanvas() {
  const canvas = $('#sunriseCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;
  let progress = 0;
  let started = false;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    W = canvas.width = rect.width;
    H = canvas.height = rect.height;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const p = progress;

    // Gradient sky transition
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, `rgba(10, 6, 16, ${1 - p * 0.6})`);
    grad.addColorStop(0.4, `rgba(45, 20, 87, ${0.3 + p * 0.4})`);
    grad.addColorStop(0.7, `rgba(107, 63, 160, ${p * 0.35})`);
    grad.addColorStop(1, `rgba(180, 120, 255, ${p * 0.25})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Soft glow at horizon
    if (p > 0.3) {
      const glowAlpha = (p - 0.3) * 1.4;
      const glowGrad = ctx.createRadialGradient(W / 2, H * 0.65, 0, W / 2, H * 0.65, W * 0.6);
      glowGrad.addColorStop(0, `rgba(180, 100, 255, ${glowAlpha * 0.2})`);
      glowGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGrad;
      ctx.fillRect(0, 0, W, H);
    }

    if (started && progress < 1) {
      progress = Math.min(1, progress + 0.003);
      raf(draw);
    }
  }

  const obs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !started) {
      started = true;
      raf(draw);
      obs.disconnect();
    }
  }, { threshold: 0.1 });

  const ro = new ResizeObserver(resize);
  ro.observe(canvas.parentElement);
  resize();
  draw();
  obs.observe(canvas.parentElement);
})();


/* ======================================
   10. SMOOTH SCROLL PERFORMANCE
   ====================================== */
(function optimizeScroll() {
  // Passive scroll listeners where possible
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      raf(() => { ticking = false; });
      ticking = true;
    }
  }, { passive: true });
})();