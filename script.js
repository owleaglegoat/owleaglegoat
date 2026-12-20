(function () {
  'use strict';

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var PROJECT_ORDER = [
    'vr-ai-simulation',
    'hdcr-protein',
    'rockmelon-grader',
    'tree-planting',
    'asset-integrity'
  ];

  var PROJECTS = {
    'vr-ai-simulation': {
      badge: 'Best Science & Tech Article Award · 2024',
      title: 'VR-AI Simulation',
      summary:
        'LLM-powered virtual reality training simulation combining conversational voice interfaces and persistent NPC memory using NVIDIA ACE.',
      flow: ['Voice Input', 'NVIDIA ACE + LLM', 'Persistent NPC Memory', 'Unity VR Scene'],
      highlights: [
        'Integrated LLM-driven non-player characters with contextual memory for adaptive VR training interactions.',
        'Built real-time voice interaction workflows connecting speech-driven prompts with immersive Unity environments.',
        'Earned the Best Science & Tech Article Award (VR-AI Paper 2024) for the underlying system design.'
      ],
      stack: ['NVIDIA ACE', 'Unity', 'LLMs', 'Voice Interaction Systems', 'AR/VR Systems']
    },
    'hdcr-protein': {
      badge: 'Bioinformatics & ML',
      title: 'HDCR Protein Prediction',
      summary:
        'Computational machine learning pipeline integrating AlphaFold 2/3 structural representations for protein prediction workflows.',
      flow: ['Protein Sequences', 'AlphaFold 2/3 Structures', 'Feature Pipeline', 'ML Predictor'],
      highlights: [
        'Combined AlphaFold 2/3 structural insights with supervised machine learning models for protein analysis.',
        'Structured reproducible data preprocessing and evaluation pipelines using Python ML tooling.'
      ],
      stack: ['Python', 'AlphaFold 2/3', 'Scikit-learn', 'PyTorch / TensorFlow', 'Machine Learning']
    },
    'rockmelon-grader': {
      badge: 'Gold · AIoTIE 2024',
      title: 'Smart Rockmelon Grader',
      summary:
        'AIoT agricultural grading solution uniting machine learning and computer vision imaging to automate quality inspection.',
      flow: ['Imaging Capture', 'OpenCV Preprocessing', 'CNN / ML Classifier', 'AIoT Grading Output'],
      highlights: [
        'Applied computer vision imaging and CNN/ML classification to assess rockmelon quality attributes.',
        'Paired hardware/IoT integration with automated inference workflows for agricultural sorting.',
        'Won the Gold Award at AIoTIE 2024 for Smart Rockmelon Grading with ML & Imaging.'
      ],
      stack: ['OpenCV', 'CNNs', 'Machine Learning', 'AIoT', 'Arduino', 'Python']
    },
    'tree-planting': {
      badge: 'Top 15 Finalist · Dell Hack2Hire 2023',
      title: 'Tree-Planting Platform',
      summary:
        'QR-based full-stack sustainability automation platform engineered for Dell Hack2Hire among 300+ participants.',
      flow: ['QR Field Scan', 'RESTful API', 'Relational Database', 'Sustainability Dashboard'],
      highlights: [
        'Designed a QR-driven tracking and automation workflow connecting field actions to a full-stack web platform.',
        'Built frontend-to-backend integration, RESTful endpoints, and database persistence.',
        'Selected as a Top 15 finalist out of 300+ participants at Dell Hack2Hire 2023.'
      ],
      stack: ['Full-Stack Web', 'RESTful APIs', 'Database Design', 'QR Automation', 'JavaScript']
    },
    'asset-integrity': {
      badge: 'Industrial ML · Indonesia Collab',
      title: 'Asset Integrity Forecasting',
      summary:
        'Industrial machine learning forecasting model supporting asset integrity monitoring and emission reduction in an Indonesia collaboration.',
      flow: ['Asset Telemetry', 'Time Series Features', 'Anomaly & Forecast ML', 'Integrity Signals'],
      highlights: [
        'Developed time series forecasting and predictive modeling pipelines for industrial asset health.',
        'Focused on early anomaly signals to support proactive maintenance and lower emissions.'
      ],
      stack: ['Time Series Forecasting', 'Predictive Modelling', 'Anomaly Detection', 'Python', 'Pandas']
    }
  };

  /** Position a sliding pill indicator over the active control inside a relative bar. */
  function moveIndicator(indicatorEl, targetEl) {
    if (!indicatorEl || !targetEl || !targetEl.offsetWidth) {
      return;
    }
    indicatorEl.style.opacity = '1';
    indicatorEl.style.top = targetEl.offsetTop + 'px';
    indicatorEl.style.width = targetEl.offsetWidth + 'px';
    indicatorEl.style.height = targetEl.offsetHeight + 'px';
    indicatorEl.style.transform = 'translateX(' + targetEl.offsetLeft + 'px)';
  }

  /** Sync theme button accessibility attributes and browser theme-color tag. */
  function syncThemeUI(theme) {
    var toggleBtn = document.getElementById('theme-toggle');
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    var isLight = theme === 'light';

    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isLight));
      toggleBtn.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark theme' : 'Switch to light theme'
      );
    }

    if (themeMeta) {
      themeMeta.setAttribute('content', isLight ? '#F7F6F2' : '#05070C');
    }
  }

  function initThemeToggle() {
    var root = document.documentElement;
    var toggleBtn = document.getElementById('theme-toggle');
    var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    syncThemeUI(current);

    function toggleTheme() {
      root.classList.add('theme-switching');
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      syncThemeUI(next);
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          root.classList.remove('theme-switching');
        });
      });
      try {
        localStorage.setItem('portfolio-theme', next);
      } catch (e) {
        // Ignore storage errors in restricted environments
      }
      return next;
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', toggleTheme);
    }

    return toggleTheme;
  }

  function initLiveClock() {
    var targets = [
      document.getElementById('live-myt-time'),
      document.getElementById('snapshot-myt-time'),
      document.getElementById('contact-myt-time')
    ].filter(Boolean);

    if (!targets.length) {
      return;
    }

    function updateClock() {
      var label = 'MYT';
      try {
        var formatted = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Asia/Kuala_Lumpur',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).format(new Date());
        label = 'MYT ' + formatted;
      } catch (e) {
        label = 'Malaysia (UTC+8)';
      }

      targets.forEach(function (el) {
        el.textContent = label;
      });
    }

    updateClock();
    window.setInterval(updateClock, 30000);
  }

  /**
   * Drive the bespoke Owl · Eagle · Goat artwork stage, volumetric aurora waves,
   * scroll-choreographed spotlighting, luminous trails, and summon shockwaves.
   */
  function initTotemStage() {
    var root = document.documentElement;
    var stage = document.getElementById('totem-stage');
    var canvas = document.getElementById('totem-fx-canvas');
    var owlEl = document.getElementById('totem-owl');
    var eagleEl = document.getElementById('totem-eagle');
    var goatEl = document.getElementById('totem-goat');
    var ridgeEl = document.getElementById('alpine-ridge');
    var motionBtn = document.getElementById('motion-toggle');
    var pillarBtns = Array.prototype.slice.call(document.querySelectorAll('.pillar-btn[data-summon-totem]'));
    var stageChips = Array.prototype.slice.call(document.querySelectorAll('.totem-chip[data-summon-totem]'));
    var dockBtns = Array.prototype.slice.call(document.querySelectorAll('.totem-dock-btn[data-summon-totem]'));

    if (!stage || !canvas || !owlEl || !eagleEl || !goatEl) {
      return {
        summonTotem: function () {},
        toggleMotion: function () {}
      };
    }

    var ctx = canvas.getContext('2d');
    var width = window.innerWidth;
    var height = window.innerHeight;
    var stars = [];
    var particles = [];
    var shockwaves = [];
    var pointer = { x: width * 0.5, y: height * 0.4, sx: 0, sy: 0, lastX: 0, lastY: 0, active: false };
    var positions = {
      owl: { x: 0, y: 0, w: 320, h: 320 },
      eagle: { x: 0, y: 0, w: 360, h: 360 },
      goat: { x: 0, y: 0, w: 320, h: 320 }
    };
    var flight = {
      eagle: { x: -110, dir: 1, wait: 0, lane: 0, trail: [], wingTrail: [] },
      owl: { x: Math.max(0, width - 220), dir: -1, wait: 0, lane: 0, trail: [] },
      goat: { x: -45, dir: 1, wait: 0, lane: 0 }
    };
    var flightInitialized = false;
    var trailTimer = 0;
    var animTime = 0;
    var lastTimestamp = 0;
    var rafId = null;
    var mode = 'auto';
    var manualFocus = 'auto';

    function getTotemBounds(kind) {
      var w = kind === 'eagle'
        ? (eagleEl.offsetWidth || 360)
        : kind === 'owl'
          ? (owlEl.offsetWidth || 320)
          : (goatEl.offsetWidth || 320);

      if (kind === 'eagle') {
        return { w: w, minX: -w * 0.92, maxX: width + w * 0.22 };
      }
      if (kind === 'owl') {
        return { w: w, minX: -w * 0.95, maxX: width + w * 0.08 };
      }
      return { w: w, minX: -w * 0.85, maxX: width + w * 0.1 };
    }

    function initFlightPositions() {
      var eagleW = eagleEl.offsetWidth || 360;
      var owlW = owlEl.offsetWidth || 320;
      var goatW = goatEl.offsetWidth || 320;

      flight.eagle.x = -eagleW * 0.28;
      flight.eagle.dir = 1;
      flight.eagle.wait = 0;
      flight.eagle.trail = [];
      flight.eagle.wingTrail = [];

      flight.owl.x = width - owlW * 0.65;
      flight.owl.dir = -1;
      flight.owl.wait = 0;
      flight.owl.trail = [];

      flight.goat.x = -goatW * 0.14;
      flight.goat.dir = 1;
      flight.goat.wait = 0;

      flightInitialized = true;
    }

    function isMotionPaused() {
      return root.getAttribute('data-motion') === 'paused';
    }

    function syncMotionUI() {
      var paused = isMotionPaused();
      if (motionBtn) {
        motionBtn.setAttribute('aria-pressed', String(paused));
        motionBtn.setAttribute(
          'aria-label',
          paused ? 'Play background animation' : 'Pause background animation'
        );
      }
    }

    function buildStars() {
      var count = width < 700 ? 28 : 54;
      stars = [];
      for (var i = 0; i < count; i += 1) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.74,
          r: 0.7 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          cyan: i % 3 === 0
        });
      }
    }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      if (!flightInitialized) {
        initFlightPositions();
      } else {
        ['eagle', 'owl', 'goat'].forEach(function (kind) {
          var b = getTotemBounds(kind);
          if (flight[kind].x < b.minX) {
            flight[kind].x = b.minX;
          } else if (flight[kind].x > b.maxX) {
            flight[kind].x = b.maxX;
          }
        });
        flight.eagle.trail = [];
        flight.eagle.wingTrail = [];
        flight.owl.trail = [];
      }
      buildStars();
      updateTotemTransforms(animTime);
    }

    function spawnParticle(x, y, vx, vy, radius, life, colorKind) {
      if (particles.length > 170) {
        particles.shift();
      }
      particles.push({
        x: x,
        y: y,
        vx: vx,
        vy: vy,
        r: radius,
        life: life,
        maxLife: life,
        colorKind: colorKind
      });
    }

    function emitBurst(x, y, colorKind) {
      shockwaves.push({
        x: x,
        y: y,
        r: 18,
        maxR: Math.min(240, width * 0.25),
        alpha: 0.65,
        colorKind: colorKind
      });

      for (var i = 0; i < 32; i += 1) {
        var angle = (Math.PI * 2 * i) / 32 + Math.random() * 0.14;
        var speed = 1.3 + Math.random() * 2.8;
        spawnParticle(
          x,
          y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 0.3,
          1.5 + Math.random() * 2.1,
          44 + Math.random() * 22,
          colorKind
        );
      }
    }

    function updateAutoFocus(scrollY) {
      if (mode !== 'auto') {
        return;
      }
      var aboutEl = document.getElementById('about');
      var projectsEl = document.getElementById('projects');
      var achievementsEl = document.getElementById('achievements');
      var marker = scrollY + height * 0.45;
      var nextFocus = 'auto';

      if (achievementsEl && marker >= achievementsEl.offsetTop) {
        nextFocus = 'goat';
      } else if (projectsEl && marker >= projectsEl.offsetTop) {
        nextFocus = 'eagle';
      } else if (aboutEl && marker >= aboutEl.offsetTop) {
        nextFocus = 'owl';
      }

      if (stage.getAttribute('data-focus') !== nextFocus) {
        stage.setAttribute('data-focus', nextFocus);
      }
    }

    function stepHorizontalFlight(kind, speed, dt, restSeconds) {
      var state = flight[kind];
      var bounds = getTotemBounds(kind);

      if (state.wait > 0) {
        state.wait = Math.max(0, state.wait - dt);
        return;
      }

      state.x += state.dir * speed * dt;

      if (state.dir === 1 && state.x > bounds.maxX) {
        state.x = bounds.maxX;
        state.dir = -1;
        state.wait = restSeconds;
        state.lane += 1;
        if (state.trail) {
          state.trail = [];
        }
        if (state.wingTrail) {
          state.wingTrail = [];
        }
      } else if (state.dir === -1 && state.x < bounds.minX) {
        state.x = bounds.minX;
        state.dir = 1;
        state.wait = restSeconds;
        state.lane += 1;
        if (state.trail) {
          state.trail = [];
        }
        if (state.wingTrail) {
          state.wingTrail = [];
        }
      }
    }

    function updateTotemTransforms(t) {
      var scrollY = window.scrollY || 0;
      var docRange = Math.max(600, document.documentElement.scrollHeight - height);
      var scrollProgress = Math.min(1, scrollY / docRange);

      var owlW = owlEl.offsetWidth || 320;
      var owlH = owlEl.offsetHeight || 320;
      var eagleW = eagleEl.offsetWidth || 360;
      var eagleH = eagleEl.offsetHeight || 360;
      var goatW = goatEl.offsetWidth || 320;
      var goatH = goatEl.offsetHeight || 320;
      var ridgeH = ridgeEl ? ridgeEl.offsetHeight || 220 : 220;

      // Eagle: high-altitude thermal arc crossing left <-> right (naturally faces right)
      var eagleX = flight.eagle.x + pointer.sx * 16;
      var eagleLaneOffset = (flight.eagle.lane % 2) * 0.045;
      var eagleY = height * (0.02 + eagleLaneOffset) + Math.sin(eagleX * 0.0052 + t * 0.65) * Math.min(38, height * 0.05) + pointer.sy * 10;
      var eagleBank = Math.cos(eagleX * 0.0052 + t * 0.65) * 6 * flight.eagle.dir;
      var eagleFlip = flight.eagle.dir === 1 ? 1 : -1;

      // Owl: serene canopy wave crossing right <-> left (symmetrical front-facing)
      var owlX = flight.owl.x + pointer.sx * 20;
      var owlLaneOffset = (flight.owl.lane % 2) * 0.07;
      var owlY = height * (0.24 + owlLaneOffset) + Math.sin(owlX * 0.0046 + t * 0.52) * Math.min(56, height * 0.075) - scrollProgress * 44 + pointer.sy * 12;
      var owlTilt = flight.owl.dir * 4.2 + Math.cos(owlX * 0.0046 + t * 0.52) * 3.2;

      // Mountain Goat: noble alpine horizon traversal along lower ridge (naturally faces left)
      var goatX = flight.goat.x + pointer.sx * 9;
      var goatY = height - ridgeH * 0.38 - goatH * 0.72 + Math.sin(goatX * 0.0065) * 16 - scrollProgress * 22 + pointer.sy * 5;
      var goatFlip = flight.goat.dir === -1 ? 1 : -1;

      positions.owl = { x: owlX, y: owlY, w: owlW, h: owlH };
      positions.eagle = { x: eagleX, y: eagleY, w: eagleW, h: eagleH };
      positions.goat = { x: goatX, y: goatY, w: goatW, h: goatH };

      owlEl.style.transform =
        'translate3d(' + owlX.toFixed(1) + 'px, ' + owlY.toFixed(1) + 'px, 0) rotate(' + owlTilt.toFixed(2) + 'deg)';
      eagleEl.style.transform =
        'translate3d(' + eagleX.toFixed(1) + 'px, ' + eagleY.toFixed(1) + 'px, 0) scaleX(' + eagleFlip + ') rotate(' + (eagleBank * eagleFlip).toFixed(2) + 'deg)';
      goatEl.style.transform =
        'translate3d(' + goatX.toFixed(1) + 'px, ' + goatY.toFixed(1) + 'px, 0) scaleX(' + goatFlip + ')';

      if (ridgeEl) {
        ridgeEl.style.transform =
          'translate3d(' + (pointer.sx * -10).toFixed(1) + 'px, ' + (scrollProgress * 20).toFixed(1) + 'px, 0)';
      }

      updateAutoFocus(scrollY);
    }

    function drawSlipstream(points, rgbStr, maxAlpha, maxWidth) {
      if (!ctx || points.length < 3) {
        return;
      }
      ctx.save();
      ctx.lineCap = 'round';
      for (var i = 1; i < points.length; i += 1) {
        var progress = i / (points.length - 1);
        var p0 = points[i - 1];
        var p1 = points[i];
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = 'rgba(' + rgbStr + ', ' + (progress * maxAlpha).toFixed(3) + ')';
        ctx.lineWidth = 0.5 + progress * maxWidth;
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawAurora(isLight) {
      if (!ctx) {
        return;
      }
      var amberAlpha = isLight ? 0.055 : 0.075;
      var cyanAlpha = isLight ? 0.045 : 0.065;

      // Soft drifting amber horizon ribbon
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, height * 0.48);
      for (var x = 0; x <= width; x += 48) {
        var y = height * 0.44 + Math.sin(x * 0.004 + animTime * 0.42) * 52 + Math.cos(x * 0.002 - animTime * 0.28) * 28;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      var gradA = ctx.createLinearGradient(0, height * 0.3, 0, height);
      gradA.addColorStop(0, 'rgba(' + (isLight ? '180, 83, 9' : '245, 158, 11') + ', ' + amberAlpha + ')');
      gradA.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradA;
      ctx.fill();

      // Soft drifting cyan upper atmospheric wave
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(width, 0);
      for (var x2 = width; x2 >= 0; x2 -= 48) {
        var y2 = height * 0.28 + Math.cos(x2 * 0.0038 + animTime * 0.36) * 44;
        ctx.lineTo(x2, y2);
      }
      ctx.closePath();
      var gradC = ctx.createLinearGradient(0, 0, 0, height * 0.42);
      gradC.addColorStop(0, 'rgba(' + (isLight ? '3, 105, 161' : '34, 211, 238') + ', ' + cyanAlpha + ')');
      gradC.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradC;
      ctx.fill();
      ctx.restore();
    }

    function drawFrame(timestamp) {
      if (document.hidden) {
        rafId = null;
        return;
      }

      var dt = lastTimestamp ? Math.min(0.05, (timestamp - lastTimestamp) / 1000) : 0.016;
      lastTimestamp = timestamp;

      if (!isMotionPaused()) {
        animTime += dt;
        var isNarrow = width < 700;
        stepHorizontalFlight('eagle', isNarrow ? 72 : 115, dt, 1.0);
        stepHorizontalFlight('owl', isNarrow ? 52 : 76, dt, 1.2);
        stepHorizontalFlight('goat', isNarrow ? 22 : 30, dt, 1.4);
      }

      var targetSx = pointer.active ? (pointer.x / width - 0.5) * 2 : 0;
      var targetSy = pointer.active ? (pointer.y / height - 0.5) * 2 : 0;
      pointer.sx += (targetSx - pointer.sx) * 0.06;
      pointer.sy += (targetSy - pointer.sy) * 0.06;

      updateTotemTransforms(animTime);

      if (!isMotionPaused()) {
        trailTimer += dt;
        if (trailTimer >= 0.045) {
          trailTimer = 0;

          if (flight.eagle.wait <= 0) {
            flight.eagle.trail.push({
              x: positions.eagle.x + positions.eagle.w * (flight.eagle.dir === 1 ? 0.34 : 0.66),
              y: positions.eagle.y + positions.eagle.h * 0.48
            });
            flight.eagle.wingTrail.push({
              x: positions.eagle.x + positions.eagle.w * (flight.eagle.dir === 1 ? 0.24 : 0.76),
              y: positions.eagle.y + positions.eagle.h * 0.3
            });
            if (flight.eagle.trail.length > 26) {
              flight.eagle.trail.shift();
            }
            if (flight.eagle.wingTrail.length > 22) {
              flight.eagle.wingTrail.shift();
            }
          }

          if (flight.owl.wait <= 0) {
            flight.owl.trail.push({
              x: positions.owl.x + positions.owl.w * (flight.owl.dir === 1 ? 0.42 : 0.58),
              y: positions.owl.y + positions.owl.h * 0.52
            });
            if (flight.owl.trail.length > 24) {
              flight.owl.trail.shift();
            }
          }
        }

        if (flight.eagle.wait <= 0 && Math.random() < 0.38) {
          spawnParticle(
            positions.eagle.x + positions.eagle.w * (flight.eagle.dir === 1 ? 0.28 : 0.72),
            positions.eagle.y + positions.eagle.h * 0.46,
            -flight.eagle.dir * (0.9 + Math.random() * 0.7),
            (Math.random() - 0.5) * 0.3,
            1.4 + Math.random() * 1.4,
            34 + Math.random() * 14,
            'cyan'
          );
        }
        if (flight.owl.wait <= 0 && Math.random() < 0.3) {
          spawnParticle(
            positions.owl.x + positions.owl.w * (0.3 + Math.random() * 0.4),
            positions.owl.y + positions.owl.h * 0.54,
            -flight.owl.dir * (0.5 + Math.random() * 0.4),
            0.2 + Math.random() * 0.35,
            1.5 + Math.random() * 1.4,
            38 + Math.random() * 16,
            'amber'
          );
        }
        if (flight.goat.wait <= 0 && Math.random() < 0.22) {
          spawnParticle(
            positions.goat.x + positions.goat.w * (0.32 + Math.random() * 0.36),
            positions.goat.y + positions.goat.h * 0.68,
            (Math.random() - 0.5) * 0.35,
            -0.55 - Math.random() * 0.55,
            1.3 + Math.random() * 1.4,
            36 + Math.random() * 16,
            'amber'
          );
        }
      }

      if (ctx) {
        var isLight = root.getAttribute('data-theme') === 'light';
        var amberRgb = isLight ? '180, 83, 9' : '245, 158, 11';
        var cyanRgb = isLight ? '3, 105, 161' : '34, 211, 238';
        ctx.clearRect(0, 0, width, height);

        drawAurora(isLight);

        drawSlipstream(flight.eagle.wingTrail, cyanRgb, isLight ? 0.16 : 0.26, 1.8);
        drawSlipstream(flight.eagle.trail, amberRgb, isLight ? 0.18 : 0.28, 2.4);
        drawSlipstream(flight.owl.trail, amberRgb, isLight ? 0.15 : 0.24, 2.0);

        for (var i = 0; i < stars.length; i += 1) {
          var s = stars[i];
          var twinkle = 0.18 + 0.24 * Math.sin(animTime * 1.5 + s.phase);
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + (s.cyan ? cyanRgb : amberRgb) + ', ' + twinkle.toFixed(3) + ')';
          ctx.fill();
        }

        for (var wIdx = shockwaves.length - 1; wIdx >= 0; wIdx -= 1) {
          var wave = shockwaves[wIdx];
          wave.r += 4.5;
          wave.alpha *= 0.94;
          if (wave.alpha <= 0.02 || wave.r >= wave.maxR) {
            shockwaves.splice(wIdx, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(wave.x, wave.y, wave.r, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(' + (wave.colorKind === 'cyan' ? cyanRgb : amberRgb) + ', ' + wave.alpha.toFixed(3) + ')';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        for (var pIdx = particles.length - 1; pIdx >= 0; pIdx -= 1) {
          var p = particles[pIdx];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 1;
          if (p.life <= 0) {
            particles.splice(pIdx, 1);
            continue;
          }
          var alpha = (p.life / p.maxLife) * (isLight ? 0.42 : 0.68);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(' + (p.colorKind === 'cyan' ? cyanRgb : amberRgb) + ', ' + alpha.toFixed(3) + ')';
          ctx.fill();
        }
      }

      if (!isMotionPaused() || particles.length > 0 || shockwaves.length > 0) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    }

    function ensureRunning() {
      if (!rafId && !document.hidden && (!isMotionPaused() || particles.length > 0 || shockwaves.length > 0)) {
        lastTimestamp = 0;
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    function syncTotemControls(activeChoice) {
      pillarBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-summon-totem') === activeChoice;
        btn.classList.toggle('is-spotlighted', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      stageChips.forEach(function (chip) {
        chip.classList.toggle('is-active', chip.getAttribute('data-summon-totem') === activeChoice);
      });
      dockBtns.forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-summon-totem') === activeChoice);
      });
    }

    function summonTotem(name, toggleIfSame) {
      var choice = name || 'auto';
      if (toggleIfSame && mode === 'manual' && manualFocus === choice) {
        choice = 'auto';
      }

      if (choice === 'auto') {
        mode = 'auto';
        manualFocus = 'auto';
        stage.setAttribute('data-mode', 'auto');
        updateAutoFocus(window.scrollY || 0);
        syncTotemControls('auto');
        return;
      }

      mode = 'manual';
      manualFocus = choice;
      stage.setAttribute('data-mode', 'manual');
      stage.setAttribute('data-focus', choice);
      syncTotemControls(choice);

      if (flight[choice] && positions[choice]) {
        var b = getTotemBounds(choice);
        var state = flight[choice];
        if (state.wait > 0 || state.x < -b.w * 0.45 || state.x > width - b.w * 0.45) {
          if (state.x < width * 0.5) {
            state.x = -b.w * 0.12;
            state.dir = 1;
          } else {
            state.x = width - b.w * 0.88;
            state.dir = -1;
          }
          state.wait = 0;
          if (state.trail) {
            state.trail = [];
          }
          if (state.wingTrail) {
            state.wingTrail = [];
          }
          updateTotemTransforms(animTime);
        }
        var pos = positions[choice];
        emitBurst(pos.x + pos.w * 0.5, pos.y + pos.h * 0.5, choice === 'eagle' ? 'cyan' : 'amber');
        ensureRunning();
      }
    }

    function toggleMotion() {
      var next = isMotionPaused() ? 'running' : 'paused';
      root.setAttribute('data-motion', next);
      syncMotionUI();
      try {
        localStorage.setItem('portfolio-motion', next);
      } catch (e) {
        // Ignore storage errors
      }
      if (next === 'running') {
        ensureRunning();
      }
      return next;
    }

    pillarBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        summonTotem(btn.getAttribute('data-summon-totem'), true);
      });
    });

    stageChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        summonTotem(chip.getAttribute('data-summon-totem'), false);
      });
    });

    dockBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        summonTotem(btn.getAttribute('data-summon-totem'), false);
      });
    });

    if (motionBtn) {
      motionBtn.addEventListener('click', toggleMotion);
    }

    if (hasFinePointer) {
      window.addEventListener(
        'pointermove',
        function (event) {
          pointer.x = event.clientX;
          pointer.y = event.clientY;
          pointer.active = true;
          if (!isMotionPaused()) {
            var dist = Math.hypot(pointer.x - pointer.lastX, pointer.y - pointer.lastY);
            if (dist > 28) {
              pointer.lastX = pointer.x;
              pointer.lastY = pointer.y;
              spawnParticle(
                pointer.x,
                pointer.y,
                (Math.random() - 0.5) * 0.55,
                (Math.random() - 0.5) * 0.55,
                1.3 + Math.random() * 1.1,
                26,
                Math.random() > 0.5 ? 'amber' : 'cyan'
              );
            }
          }
        },
        { passive: true }
      );
      window.addEventListener('pointerleave', function () {
        pointer.active = false;
      });
    }

    window.addEventListener('resize', resize);
    window.addEventListener('scroll', function () {
      updateTotemTransforms(animTime);
    }, { passive: true });
    document.addEventListener('visibilitychange', ensureRunning);

    syncMotionUI();
    syncTotemControls('auto');
    resize();
    ensureRunning();

    return {
      summonTotem: summonTotem,
      toggleMotion: toggleMotion
    };
  }

  function initNavigationAndScroll() {
    var header = document.getElementById('site-header');
    var progressBar = document.getElementById('scroll-progress-bar');
    var backToTop = document.getElementById('back-to-top');
    var totemDock = document.getElementById('totem-dock');
    var navDesktop = document.getElementById('nav-desktop');
    var navIndicator = document.getElementById('nav-indicator');
    var allLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link, .mobile-nav-link'));
    var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
    var menuToggle = document.getElementById('menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    var ticking = false;

    function syncNavIndicator() {
      var activeLink = document.querySelector('.nav-link.is-active');
      if (!navDesktop || !navIndicator || navDesktop.offsetParent === null) {
        return;
      }
      if (activeLink) {
        moveIndicator(navIndicator, activeLink);
      } else {
        navIndicator.style.opacity = '0';
      }
    }

    function setMobileOpen(open) {
      if (!menuToggle || !drawer) {
        return;
      }
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      drawer.hidden = !open;
    }

    if (menuToggle && drawer) {
      menuToggle.addEventListener('click', function () {
        setMobileOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
      });

      drawer.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          setMobileOpen(false);
        });
      });

      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !drawer.hidden) {
          setMobileOpen(false);
          menuToggle.focus();
        }
      });

      document.addEventListener('click', function (event) {
        if (!drawer.hidden && !drawer.contains(event.target) && !menuToggle.contains(event.target)) {
          setMobileOpen(false);
        }
      });
    }

    document.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('mouseenter', function () {
        moveIndicator(navIndicator, link);
      });
    });

    if (navDesktop) {
      navDesktop.addEventListener('mouseleave', syncNavIndicator);
    }

    function updateActiveSection(scrollY) {
      if (!sections.length) {
        return;
      }
      var marker = scrollY + window.innerHeight * 0.34;
      var activeId = '';
      var nearBottom = scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24;

      if (nearBottom) {
        activeId = sections[sections.length - 1].getAttribute('id');
      } else {
        for (var i = 0; i < sections.length; i += 1) {
          var sec = sections[i];
          var top = sec.getBoundingClientRect().top + scrollY;
          if (marker >= top) {
            activeId = sec.getAttribute('id');
          }
        }
      }

      var targetHref = activeId ? '#' + activeId : '';
      allLinks.forEach(function (link) {
        link.classList.toggle('is-active', Boolean(targetHref) && link.getAttribute('href') === targetHref);
      });
      syncNavIndicator();
    }

    function updateScroll() {
      var scrollY = window.scrollY || window.pageYOffset;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

      if (progressBar) {
        progressBar.style.width = progress.toFixed(2) + '%';
      }
      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 14);
      }
      if (backToTop) {
        backToTop.classList.toggle('is-visible', scrollY > 420);
      }
      if (totemDock) {
        totemDock.classList.toggle('is-visible', scrollY > 420);
      }
      updateActiveSection(scrollY);
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateScroll);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateScroll();

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    window.addEventListener('resize', function () {
      if (window.innerWidth > 780 && drawer && !drawer.hidden) {
        setMobileOpen(false);
      }
      syncNavIndicator();
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncNavIndicator);
    }
    syncNavIndicator();
  }

  function initRoleRotation() {
    var roleEl = document.getElementById('rotating-role');
    if (!roleEl) {
      return;
    }

    var roles = [
      'AI & Machine Learning Systems',
      'Full-Stack & Automation Engineering',
      'VR/AR & LLM Interactive Experiences'
    ];
    var idx = 0;

    window.setInterval(function () {
      if (document.documentElement.getAttribute('data-motion') === 'paused') {
        return;
      }
      roleEl.classList.add('is-switching');
      window.setTimeout(function () {
        idx = (idx + 1) % roles.length;
        roleEl.textContent = roles[idx];
        roleEl.classList.remove('is-switching');
      }, 240);
    }, 3400);
  }

  function initConsoleTabs(applyExpertiseFilter) {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-console-tab]'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('[data-console-panel]'));
    var indicator = document.getElementById('console-tab-indicator');

    if (!tabs.length) {
      return;
    }

    function activateTab(tabName) {
      var activeBtn = null;
      tabs.forEach(function (btn) {
        var active = btn.getAttribute('data-console-tab') === tabName;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
        if (active) {
          activeBtn = btn;
        }
      });

      panels.forEach(function (panel) {
        var match = panel.getAttribute('data-console-panel') === tabName;
        panel.hidden = !match;
        panel.classList.toggle('is-active', match);
      });

      if (activeBtn) {
        moveIndicator(indicator, activeBtn);
      }
    }

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activateTab(btn.getAttribute('data-console-tab'));
      });
    });

    document.querySelectorAll('[data-jump-domain]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var domain = btn.getAttribute('data-jump-domain');
        if (typeof applyExpertiseFilter === 'function') {
          applyExpertiseFilter(domain);
        }
        var expertiseSection = document.getElementById('expertise');
        if (expertiseSection) {
          expertiseSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        }
      });
    });

    window.addEventListener('resize', function () {
      moveIndicator(indicator, document.querySelector('.console-tab.is-active'));
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        moveIndicator(indicator, document.querySelector('.console-tab.is-active'));
      });
    }
    moveIndicator(indicator, document.querySelector('.console-tab.is-active'));
  }

  function initPointerEffects() {
    if (!hasFinePointer) {
      return;
    }

    document.querySelectorAll('.glow-card').forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', event.clientX - rect.left + 'px');
        card.style.setProperty('--mouse-y', event.clientY - rect.top + 'px');
      });
    });

    var consoleCard = document.getElementById('hero-console');
    if (consoleCard) {
      consoleCard.addEventListener('pointermove', function (event) {
        if (document.documentElement.getAttribute('data-motion') === 'paused') {
          return;
        }
        var rect = consoleCard.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        consoleCard.style.setProperty('--tilt-x', (-y * 4.5).toFixed(2) + 'deg');
        consoleCard.style.setProperty('--tilt-y', (x * 5.5).toFixed(2) + 'deg');
      });
      consoleCard.addEventListener('pointerleave', function () {
        consoleCard.style.setProperty('--tilt-x', '0deg');
        consoleCard.style.setProperty('--tilt-y', '0deg');
      });
    }
  }

  function initScrollReveal() {
    var reveals = document.querySelectorAll('.reveal');
    if (!reveals.length) {
      return;
    }

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    reveals.forEach(function (el) {
      observer.observe(el);
    });
  }

  function initExpertiseControls() {
    var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-expertise-filter]'));
    var indicator = document.getElementById('expertise-indicator');
    var grid = document.getElementById('expertise-grid');
    var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll('.expertise-card')) : [];
    var searchInput = document.getElementById('skill-search');
    var clearBtn = document.getElementById('skill-search-clear');
    var statusEl = document.getElementById('skill-match-count');
    var emptyEl = document.getElementById('expertise-empty');
    var resetBtn = document.getElementById('expertise-reset');
    var activeDomain = 'all';

    function render() {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var visibleCards = 0;
      var matchedSkills = 0;
      var totalSkillsInDomain = 0;

      if (clearBtn) {
        clearBtn.hidden = query.length === 0;
      }

      cards.forEach(function (card) {
        var domain = card.getAttribute('data-domain');
        var domainMatch = activeDomain === 'all' || domain === activeDomain;
        var chips = card.querySelectorAll('.chip');
        var cardMatches = 0;

        chips.forEach(function (chip) {
          var text = chip.textContent.toLowerCase();
          var isMatch = !query || text.indexOf(query) !== -1;
          chip.classList.toggle('is-match', Boolean(query) && isMatch);
          chip.classList.toggle('is-dimmed', Boolean(query) && !isMatch);
          if (domainMatch) {
            totalSkillsInDomain += 1;
            if (isMatch) {
              cardMatches += 1;
            }
          }
        });

        var showCard = domainMatch && (!query || cardMatches > 0);
        card.classList.toggle('is-hidden', !showCard);
        if (showCard) {
          card.classList.add('is-visible');
          visibleCards += 1;
          matchedSkills += cardMatches;
        }
      });

      if (grid) {
        grid.classList.toggle('is-filtered', activeDomain !== 'all' || (query.length > 0 && visibleCards < cards.length));
      }
      if (emptyEl) {
        emptyEl.hidden = visibleCards > 0;
      }
      if (statusEl) {
        if (query) {
          statusEl.textContent =
            matchedSkills + ' matching skill' + (matchedSkills === 1 ? '' : 's') +
            ' across ' + visibleCards + ' domain' + (visibleCards === 1 ? '' : 's');
        } else if (activeDomain === 'all') {
          statusEl.textContent = totalSkillsInDomain + ' verified skills across 5 domains';
        } else {
          statusEl.textContent = totalSkillsInDomain + ' verified skills in selected domain';
        }
      }
    }

    function setDomain(domain) {
      activeDomain = domain || 'all';
      var activeBtn = null;
      buttons.forEach(function (btn) {
        var active = btn.getAttribute('data-expertise-filter') === activeDomain;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
        if (active) {
          activeBtn = btn;
        }
      });
      moveIndicator(indicator, activeBtn);
      render();
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setDomain(btn.getAttribute('data-expertise-filter'));
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', render);
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', function () {
        searchInput.value = '';
        render();
        searchInput.focus();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (searchInput) {
          searchInput.value = '';
        }
        setDomain('all');
      });
    }

    window.addEventListener('resize', function () {
      moveIndicator(indicator, document.querySelector('#expertise-filter-bar .filter-pill.is-active'));
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        moveIndicator(indicator, document.querySelector('#expertise-filter-bar .filter-pill.is-active'));
      });
    }
    setDomain('all');

    return setDomain;
  }

  function initProjectFilters() {
    var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-project-filter]'));
    var indicator = document.getElementById('project-indicator');
    var grid = document.getElementById('project-grid');
    var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll('.project-card')) : [];

    function applyFilter(filterValue) {
      var activeBtn = null;
      buttons.forEach(function (btn) {
        var active = btn.getAttribute('data-project-filter') === filterValue;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
        if (active) {
          activeBtn = btn;
        }
      });

      if (grid) {
        grid.classList.toggle('is-filtered', filterValue !== 'all');
      }

      cards.forEach(function (card) {
        var cats = (card.getAttribute('data-category') || '').split(/\s+/);
        var match = filterValue === 'all' || cats.indexOf(filterValue) !== -1;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          card.classList.add('is-visible');
        }
      });

      moveIndicator(indicator, activeBtn);
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-project-filter'));
      });
    });

    window.addEventListener('resize', function () {
      moveIndicator(indicator, document.querySelector('#project-filter-bar .filter-pill.is-active'));
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        moveIndicator(indicator, document.querySelector('#project-filter-bar .filter-pill.is-active'));
      });
    }
    applyFilter('all');
  }

  function initCaseStudyDrawer() {
    var drawer = document.getElementById('project-drawer');
    var closeBtn = document.getElementById('drawer-close');
    var badgeEl = document.getElementById('drawer-badge');
    var titleEl = document.getElementById('drawer-title');
    var summaryEl = document.getElementById('drawer-summary');
    var flowEl = document.getElementById('drawer-flow');
    var highlightsEl = document.getElementById('drawer-highlights');
    var stackEl = document.getElementById('drawer-stack');
    var prevBtn = document.getElementById('drawer-prev');
    var nextBtn = document.getElementById('drawer-next');
    var indexEl = document.getElementById('drawer-index');
    var currentIdx = 0;
    var lastTrigger = null;

    if (!drawer || !closeBtn) {
      return function () {};
    }

    function renderProject(projectId) {
      var idx = PROJECT_ORDER.indexOf(projectId);
      if (idx === -1) {
        return;
      }
      currentIdx = idx;
      var data = PROJECTS[projectId];

      badgeEl.textContent = data.badge;
      titleEl.textContent = data.title;
      summaryEl.textContent = data.summary;

      flowEl.innerHTML = '';
      data.flow.forEach(function (step, stepIdx) {
        var stepEl = document.createElement('span');
        stepEl.className = 'arch-step';
        stepEl.textContent = step;
        flowEl.appendChild(stepEl);

        if (stepIdx < data.flow.length - 1) {
          var arrow = document.createElement('span');
          arrow.className = 'arch-arrow';
          arrow.setAttribute('aria-hidden', 'true');
          arrow.textContent = '→';
          flowEl.appendChild(arrow);
        }
      });

      highlightsEl.innerHTML = '';
      data.highlights.forEach(function (item) {
        var li = document.createElement('li');
        li.textContent = item;
        highlightsEl.appendChild(li);
      });

      stackEl.innerHTML = '';
      data.stack.forEach(function (tech) {
        var span = document.createElement('span');
        span.className = 'chip chip--accent';
        span.textContent = tech;
        stackEl.appendChild(span);
      });

      if (indexEl) {
        indexEl.textContent = currentIdx + 1 + ' / ' + PROJECT_ORDER.length;
      }
    }

    function openDrawer(projectId, triggerEl) {
      lastTrigger = triggerEl || document.activeElement;
      renderProject(projectId);

      if (typeof drawer.showModal === 'function') {
        if (!drawer.open) {
          drawer.showModal();
        }
      } else {
        drawer.setAttribute('open', '');
      }
      closeBtn.focus();
    }

    function closeDrawer() {
      if (typeof drawer.close === 'function') {
        drawer.close();
      } else {
        drawer.removeAttribute('open');
      }
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    function stepProject(delta) {
      var nextIdx = (currentIdx + delta + PROJECT_ORDER.length) % PROJECT_ORDER.length;
      renderProject(PROJECT_ORDER[nextIdx]);
    }

    document.querySelectorAll('[data-open-project]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openDrawer(btn.getAttribute('data-open-project'), btn);
      });
    });

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        stepProject(-1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        stepProject(1);
      });
    }

    closeBtn.addEventListener('click', closeDrawer);

    drawer.addEventListener('click', function (event) {
      if (event.target === drawer) {
        closeDrawer();
      }
    });

    drawer.addEventListener('cancel', function (event) {
      event.preventDefault();
      closeDrawer();
    });

    drawer.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        stepProject(-1);
      } else if (event.key === 'ArrowRight') {
        stepProject(1);
      }
    });

    return openDrawer;
  }

  function initCopyEmail() {
    var toast = document.getElementById('toast');
    var toastTimer = null;

    function showToast(message) {
      if (!toast) {
        return;
      }
      toast.textContent = message;
      toast.hidden = false;
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(function () {
        toast.hidden = true;
      }, 2600);
    }

    function copyText(text, sourceBtn) {
      function markCopied() {
        showToast('Copied ' + text + ' to clipboard');
        if (sourceBtn) {
          var labelEl = sourceBtn.querySelector('.copy-label');
          if (labelEl) {
            var prevText = labelEl.textContent;
            labelEl.textContent = 'Copied to Clipboard';
            window.setTimeout(function () {
              labelEl.textContent = prevText;
            }, 1800);
          }
        }
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(text)
          .then(markCopied)
          .catch(function () {
            fallbackCopy(text, markCopied);
          });
      } else {
        fallbackCopy(text, markCopied);
      }
    }

    function fallbackCopy(text, onSuccess) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        onSuccess();
      } catch (e) {
        showToast('Email: ' + text);
      }
      document.body.removeChild(area);
    }

    document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var email = btn.getAttribute('data-copy-email');
        if (email) {
          copyText(email, btn);
        }
      });
    });

    return copyText;
  }

  function initCommandPalette(toggleTheme, openDrawer, copyEmailFn, totemCtrl) {
    var dialog = document.getElementById('command-palette');
    var input = document.getElementById('cmdk-input');
    var listEl = document.getElementById('cmdk-list');
    var triggerBtn = document.getElementById('cmdk-trigger');
    var footerBtn = document.getElementById('footer-cmdk-btn');
    var shortcutBadges = [
      document.getElementById('cmdk-shortcut'),
      document.getElementById('footer-cmdk-shortcut')
    ].filter(Boolean);

    var isMac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
    shortcutBadges.forEach(function (el) {
      el.textContent = isMac ? '⌘K' : 'Ctrl K';
    });

    if (!dialog || !input || !listEl) {
      return;
    }

    var commands = [
      { group: 'Navigation', label: 'About & Multilingual Profile', hint: '#about', run: function () { jumpTo('#about'); } },
      { group: 'Navigation', label: 'Technical Stack & Domains', hint: '#expertise', run: function () { jumpTo('#expertise'); } },
      { group: 'Navigation', label: 'Featured Projects', hint: '#projects', run: function () { jumpTo('#projects'); } },
      { group: 'Navigation', label: 'Honors & Competitions', hint: '#achievements', run: function () { jumpTo('#achievements'); } },
      { group: 'Navigation', label: 'Contact & Links', hint: '#contact', run: function () { jumpTo('#contact'); } },

      { group: 'Totem Stage', label: 'Spotlight Horned Owl (Resourceful)', hint: 'Owl', run: function () { totemCtrl.summonTotem('owl', false); } },
      { group: 'Totem Stage', label: 'Spotlight Soaring Eagle (Resilient)', hint: 'Eagle', run: function () { totemCtrl.summonTotem('eagle', false); } },
      { group: 'Totem Stage', label: 'Spotlight Alpine Goat (Curious)', hint: 'Goat', run: function () { totemCtrl.summonTotem('goat', false); } },
      { group: 'Totem Stage', label: 'Auto Scroll Choreography (All Totems)', hint: 'Auto', run: function () { totemCtrl.summonTotem('auto', false); } },
      { group: 'Totem Stage', label: 'Pause / Play Background Motion', hint: 'Motion', run: function () { totemCtrl.toggleMotion(); } },

      { group: 'Case Studies', label: 'VR-AI Simulation (NVIDIA ACE)', hint: 'Case Study', run: function () { openDrawer('vr-ai-simulation', triggerBtn); } },
      { group: 'Case Studies', label: 'HDCR Protein Prediction (AlphaFold 2/3)', hint: 'Case Study', run: function () { openDrawer('hdcr-protein', triggerBtn); } },
      { group: 'Case Studies', label: 'Smart Rockmelon Grader (Gold · AIoTIE)', hint: 'Case Study', run: function () { openDrawer('rockmelon-grader', triggerBtn); } },
      { group: 'Case Studies', label: 'Tree-Planting Platform (Dell Hack2Hire)', hint: 'Case Study', run: function () { openDrawer('tree-planting', triggerBtn); } },
      { group: 'Case Studies', label: 'Asset Integrity Forecasting', hint: 'Case Study', run: function () { openDrawer('asset-integrity', triggerBtn); } },

      { group: 'Actions', label: 'Toggle Dark / Light Theme', hint: 'Theme', run: function () { toggleTheme(); } },
      { group: 'Actions', label: 'Copy Email (beyondittechno@gmail.com)', hint: 'Clipboard', run: function () { copyEmailFn('beyondittechno@gmail.com'); } },
      { group: 'Actions', label: 'Open GitHub Profile (owleaglegoat)', hint: 'External', run: function () { window.open('https://github.com/owleaglegoat', '_blank', 'noopener,noreferrer'); } },
      { group: 'Actions', label: 'Open LinkedIn Profile', hint: 'External', run: function () { window.open('https://linkedin.com/in/haarinesh-selvaraju', '_blank', 'noopener,noreferrer'); } }
    ];

    var filtered = commands.slice();
    var selectedIdx = 0;

    function jumpTo(selector) {
      var target = document.querySelector(selector);
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    }

    function renderCommands() {
      var q = input.value.trim().toLowerCase();
      filtered = commands.filter(function (cmd) {
        return !q || cmd.label.toLowerCase().indexOf(q) !== -1 || cmd.group.toLowerCase().indexOf(q) !== -1;
      });
      if (selectedIdx >= filtered.length) {
        selectedIdx = 0;
      }

      listEl.innerHTML = '';
      if (!filtered.length) {
        var empty = document.createElement('div');
        empty.className = 'cmdk-empty';
        empty.textContent = 'No matching commands.';
        listEl.appendChild(empty);
        return;
      }

      var lastGroup = '';
      filtered.forEach(function (cmd, idx) {
        if (cmd.group !== lastGroup) {
          lastGroup = cmd.group;
          var groupTitle = document.createElement('div');
          groupTitle.className = 'cmdk-group-title';
          groupTitle.textContent = cmd.group;
          listEl.appendChild(groupTitle);
        }

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cmdk-item';
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', String(idx === selectedIdx));

        var labelSpan = document.createElement('span');
        labelSpan.textContent = cmd.label;
        var hintSpan = document.createElement('span');
        hintSpan.className = 'cmdk-item-hint';
        hintSpan.textContent = cmd.hint;

        btn.appendChild(labelSpan);
        btn.appendChild(hintSpan);

        btn.addEventListener('click', function () {
          closePalette();
          cmd.run();
        });
        btn.addEventListener('mouseenter', function () {
          selectedIdx = idx;
          syncSelection();
        });

        listEl.appendChild(btn);
      });
    }

    function syncSelection() {
      var items = listEl.querySelectorAll('.cmdk-item');
      items.forEach(function (item, idx) {
        var active = idx === selectedIdx;
        item.setAttribute('aria-selected', String(active));
        if (active && typeof item.scrollIntoView === 'function') {
          item.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    function openPalette() {
      input.value = '';
      selectedIdx = 0;
      renderCommands();
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) {
          dialog.showModal();
        }
      } else {
        dialog.setAttribute('open', '');
      }
      input.focus();
    }

    function closePalette() {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }

    if (triggerBtn) {
      triggerBtn.addEventListener('click', openPalette);
    }
    if (footerBtn) {
      footerBtn.addEventListener('click', openPalette);
    }

    input.addEventListener('input', function () {
      selectedIdx = 0;
      renderCommands();
    });

    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePalette();
        return;
      }
      if (!filtered.length) {
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        selectedIdx = (selectedIdx + 1) % filtered.length;
        syncSelection();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        selectedIdx = (selectedIdx - 1 + filtered.length) % filtered.length;
        syncSelection();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        var chosen = filtered[selectedIdx];
        if (chosen) {
          closePalette();
          chosen.run();
        }
      }
    });

    dialog.addEventListener('cancel', function (event) {
      event.preventDefault();
      closePalette();
    });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        closePalette();
      }
    });

    document.addEventListener('keydown', function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialog.open) {
          closePalette();
        } else {
          openPalette();
        }
      }
    });
  }

  var toggleThemeFn = initThemeToggle();
  initLiveClock();
  var totemCtrl = initTotemStage();
  initNavigationAndScroll();
  initRoleRotation();
  var applyExpertiseFilter = initExpertiseControls();
  initConsoleTabs(applyExpertiseFilter);
  initPointerEffects();
  initScrollReveal();
  initProjectFilters();
  var openDrawerFn = initCaseStudyDrawer();
  var copyEmailFn = initCopyEmail();
  initCommandPalette(toggleThemeFn, openDrawerFn, copyEmailFn, totemCtrl);
})();
