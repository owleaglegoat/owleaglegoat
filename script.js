(function () {
  'use strict';

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var PROJECT_ORDER = [
    'lejot-databricks',
    'ludp-dice',
    'fifa-ai-pro',
    'gtm-na-migration',
    'vr-llm-npcs',
    'rockmelon-grading'
  ];

  var PROJECTS = {
    'lejot-databricks': {
      badge: 'Patent 2 · 2 IEEE Papers · ~$100K/yr Saved',
      title: 'LeJoT: Databricks Runtime & Cost Prediction',
      summary:
        'Initiated and led an R&D breakthrough creating an LLM-feature-engineered neural-network model that predicts Databricks job runtime and compute cost (<10% MAPE), automatically selecting lowest-cost cluster hardware and saving ~$100K USD annually.',
      flow: ['Job Telemetry & SQL', 'LLM Feature Engineering', 'PyTorch Neural Predictor', 'Auto Cluster Selector'],
      highlights: [
        'Achieved <10% MAPE predicting Databricks execution runtime and cluster compute cost prior to job run.',
        'Combined LLM-discovered structural features with PyTorch neural modeling, MLflow tracking, drift detection, and shadow testing.',
        'Automatically selects lowest-cost cluster hardware, saving ~$100K USD annually (Patent 2 & 2 IEEE publications).'
      ],
      stack: ['PyTorch', 'Neural Networks', 'Databricks', 'MLflow', 'Drift Detection', 'Shadow Testing', 'LLM Features']
    },
    'ludp-dice': {
      badge: 'Patent 1 · 70% Time & Cost Savings',
      title: 'LUDP DICE: On-Prem Data Ingestion Agent',
      summary:
        'Led a team of 5 to reduce new Lakehouse data ingestion requirements from 7 days to 0.5 days, delivering 70% time and cost savings via agentic AI skills and a secure Model Context Protocol (MCP) server.',
      flow: ['Ingestion Spec', 'Agentic AI Skills', 'Secure MCP Server', 'On-Prem Lakehouse'],
      highlights: [
        'Compressed end-to-end Lakehouse ingestion requirements from 7 days down to 0.5 days on Lenovo\u2019s on-prem data platform.',
        'Built specialized agentic AI skills wired into a secure MCP server with governance guardrails.',
        'Delivered 70% time and cost savings while leading a 5-person engineering squad (Patent 1).'
      ],
      stack: ['Model Context Protocol (MCP)', 'AI Agents', 'Spark', 'Hadoop / Hive', 'Docker', 'Guardrails']
    },
    'fifa-ai-pro': {
      badge: '4.5/5★ Rating · 1,000+ Live Users',
      title: 'FIFA AI Pro: FIFA World Cup 2026',
      summary:
        'Led UI/UX redesign, prompt optimization, and high-concurrency stress testing for Lenovo\u2019s FIFA World Cup 2026 AI Pro Agent with zero critical downtime.',
      flow: ['Analyst Query', 'Prompt & Context Optimization', 'Model Routing', '1,000+ Live Tournament Users'],
      highlights: [
        'Earned a 4.5/5-star user satisfaction rating across 1,000+ live tournament analysts and operational users.',
        'Redesigned interactive UI/UX flows and prompt architecture for rapid high-accuracy tournament insights.',
        'Validated production stability through high-concurrency stress testing with zero critical downtime.'
      ],
      stack: ['Prompt & Context Engineering', 'LLM Evaluation', 'Model Routing', 'UI/UX Redesign', 'Scalable AI Systems']
    },
    'gtm-na-migration': {
      badge: '60%+ Faster SoW · 98%+ SLA · 4,000+ Users',
      title: 'GTM AI Agent & NA Platform Migration',
      summary:
        'Architected Lenovo\u2019s Go-to-Market AI Agent cutting SoW and RFI turnaround time by 60%+ for 200+ specialists, and directed a 7-person ops team as Solution Owner during the North America data platform go-live.',
      flow: ['Pre-Sales Brief / Migration', 'GTM Agent & Validation Suite', '2,361 SQL Checks', '4,000+ Global Users'],
      highlights: [
        'Architected Lenovo\u2019s Go-to-Market (GTM) AI Agent from scratch, cutting Statement of Work (SoW) and RFI turnaround by 60%+ for 200+ pre-sales specialists.',
        'Directed a 7-person operations team through the North America data platform migration go-live safeguarding 100% business continuity.',
        'Automated 2,361 SQL validation checks and resolved 260+ critical incidents at a 98%+ SLA for 4,000+ global users.'
      ],
      stack: ['AI Agents', 'Azure AI Foundry', 'Pre-Sales Solutioning', 'SQL Validation', 'Databricks', 'Trino / StarRocks']
    },
    'vr-llm-npcs': {
      badge: 'Peer-Reviewed Paper · Best Article 2024',
      title: 'Human-Like VR NPCs Through LLMs',
      summary:
        'Published first-author research empowering human-like non-player character (NPC) interactions inside Virtual Reality environments through Large Language Models.',
      flow: ['Voice & Context Input', 'LLM Dialogue & Memory', 'NVIDIA ACE Character', 'Interactive VR Scene'],
      highlights: [
        'Engineered conversational NPC workflows pairing persistent memory with speech-driven Virtual Reality interaction.',
        'Complements 7 commercial B2B VR/AR client deliveries built via Beyond IT Technologies ($10K USD startup revenue).',
        'Published peer-reviewed paper honored with Best Science & Tech Article Award (2024).'
      ],
      stack: ['Large Language Models', 'NVIDIA ACE', 'Unity VR', 'Context Engineering', 'Voice Systems']
    },
    'rockmelon-grading': {
      badge: 'Peer-Reviewed Paper · Gold AIoTIE 2024',
      title: 'Automated Rockmelon Grading Tech',
      summary:
        'Published AIoT and computer vision solution uniting optical imaging and machine learning classifiers to automate agricultural rockmelon grading.',
      flow: ['Optical Capture', 'Feature Encoding', 'ML Vision Classifier', 'Automated Quality Grade'],
      highlights: [
        'Built an automated computer vision and supervised ML classification pipeline replacing subjective crop sorting.',
        'Part of 6+ applied AI/DL initiatives across Universiti Teknologi PETRONAS (UTP) research centers achieving 90%+ model accuracy.',
        'Peer-reviewed publication awarded Gold Medal at AIoTIE 2024.'
      ],
      stack: ['Computer Vision', 'PyTorch', 'Supervised Learning', 'Feature Engineering', 'AIoT']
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
    var beakCta = document.getElementById('eagle-beak-cta');
    var replayEagleBtn = document.getElementById('replay-eagle-btn');
    var motionBtn = document.getElementById('motion-toggle');
    var pillarBtns = Array.prototype.slice.call(document.querySelectorAll('.pillar-btn[data-summon-totem]'));
    var stageChips = Array.prototype.slice.call(document.querySelectorAll('.totem-chip[data-summon-totem]'));
    var dockBtns = Array.prototype.slice.call(document.querySelectorAll('.totem-dock-btn[data-summon-totem]'));

    if (!stage || !canvas || !owlEl || !eagleEl || !goatEl) {
      return {
        summonTotem: function () {},
        toggleMotion: function () {},
        replaySwoop: function () {},
        emitBeakBurst: function () {}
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
      owl: { x: 0, y: 0, w: 300, h: 300 },
      eagle: { x: 0, y: 0, w: 300, h: 300 },
      goat: { x: 0, y: 0, w: 300, h: 300 }
    };
    var flight = {
      eagle: {
        swoopProgress: 0,
        swoopDuration: 2.3,
        landed: false,
        burstDone: false,
        x: 0,
        y: 0,
        scale: 0.14,
        beakX: 0,
        beakY: 0,
        trail: [],
        wingTrail: []
      },
      owl: { x: Math.max(0, width - 220), dir: -1, wait: 0, lane: 0, trail: [] },
      goat: { x: -24, dir: -1 }
    };
    var flightInitialized = false;
    var trailTimer = 0;
    var animTime = 0;
    var lastTimestamp = 0;
    var rafId = null;
    var mode = 'auto';
    var manualFocus = 'auto';

    function getOwlBounds() {
      var w = owlEl.offsetWidth || 300;
      return { w: w, minX: -w * 0.95, maxX: width + w * 0.08 };
    }

    function initFlightPositions() {
      var owlW = owlEl.offsetWidth || 300;
      var pausedAtStart = isMotionPaused();

      flight.eagle.swoopProgress = pausedAtStart ? 1 : 0;
      flight.eagle.landed = pausedAtStart;
      flight.eagle.burstDone = pausedAtStart;
      flight.eagle.scale = pausedAtStart ? 1 : 0.14;
      flight.eagle.trail = [];
      flight.eagle.wingTrail = [];

      flight.owl.x = width >= 980 ? width * 0.42 : width * 0.32;
      flight.owl.dir = 1;
      flight.owl.wait = 0;
      flight.owl.trail = [];

      flight.goat.x = width >= 980 ? Math.max(-24, width * 0.015) : -24;
      flight.goat.dir = -1;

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
        var owlBounds = getOwlBounds();
        if (flight.owl.x < owlBounds.minX) {
          flight.owl.x = owlBounds.minX;
        } else if (flight.owl.x > owlBounds.maxX) {
          flight.owl.x = owlBounds.maxX;
        }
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

    function emitBeakBurst() {
      var eaglePos = positions.eagle;
      var bx = flight.eagle.beakX || (eaglePos.x + eaglePos.w * 0.245);
      var by = flight.eagle.beakY || (eaglePos.y + eaglePos.h * 0.585);
      emitBurst(bx, by, 'amber');
      ensureRunning();
    }

    function updateAutoFocus(scrollY) {
      if (mode !== 'auto') {
        return;
      }
      var experienceEl = document.getElementById('experience');
      var projectsEl = document.getElementById('projects');
      var achievementsEl = document.getElementById('achievements');
      var marker = scrollY + height * 0.45;
      var nextFocus = 'auto';

      if (achievementsEl && marker >= achievementsEl.offsetTop) {
        nextFocus = 'goat';
      } else if (projectsEl && marker >= projectsEl.offsetTop) {
        nextFocus = 'eagle';
      } else if (experienceEl && marker >= experienceEl.offsetTop) {
        nextFocus = 'owl';
      }

      if (stage.getAttribute('data-focus') !== nextFocus) {
        stage.setAttribute('data-focus', nextFocus);
      }
    }

    function stepOwlFlight(speed, dt, restSeconds) {
      var state = flight.owl;
      var bounds = getOwlBounds();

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
        state.trail = [];
      } else if (state.dir === -1 && state.x < bounds.minX) {
        state.x = bounds.minX;
        state.dir = 1;
        state.wait = restSeconds;
        state.lane += 1;
        state.trail = [];
      }
    }

    function stepEagleSwoop(dt) {
      var eState = flight.eagle;
      if (eState.landed) {
        return;
      }
      eState.swoopProgress = Math.min(1, eState.swoopProgress + dt / eState.swoopDuration);
      if (eState.swoopProgress >= 1) {
        eState.landed = true;
      }
    }

    function updateTotemTransforms(t) {
      var scrollY = window.scrollY || 0;
      var docRange = Math.max(600, document.documentElement.scrollHeight - height);
      var scrollProgress = Math.min(1, scrollY / docRange);
      var isDesktop = width >= 980;

      var owlW = owlEl.offsetWidth || 300;
      var owlH = owlEl.offsetHeight || 300;
      var eagleW = eagleEl.offsetWidth || 300;
      var eagleH = eagleEl.offsetHeight || 300;
      var goatW = goatEl.offsetWidth || 300;
      var goatH = goatEl.offsetHeight || 300;
      var ridgeH = ridgeEl ? ridgeEl.offsetHeight || 220 : 220;

      // Eagle: soars from deep background center (scale 0.14) and perches upper-right facing left
      var eState = flight.eagle;
      var endX = isDesktop ? width - eagleW - Math.max(24, width * 0.032) : width - eagleW - 6;
      var endY = isDesktop ? 50 : 62;
      var startX = width * 0.36;
      var startY = height * 0.22;
      var p = eState.swoopProgress;
      var ease = 1 - Math.pow(1 - p, 3);
      var arcX = Math.sin(p * Math.PI) * (isDesktop ? -36 : -14);
      var arcY = Math.sin(p * Math.PI) * (isDesktop ? -48 : -22);
      var eagleScale = 0.14 + 0.86 * ease;
      var baseX = startX + (endX - startX) * ease + arcX;
      var baseY = startY + (endY - startY) * ease + arcY;
      var eagleX;
      var eagleY;
      var eagleTilt;

      if (eState.landed) {
        var bobX = Math.cos(t * 0.9) * 3;
        var bobY = Math.sin(t * 1.35) * 5.5;
        eagleX = baseX + pointer.sx * 10 + bobX;
        eagleY = baseY + pointer.sy * 7 + bobY - scrollProgress * 36;
        eagleTilt = Math.sin(t * 1.1) * 1.5;
        eagleEl.style.opacity = '';
        if (!eState.burstDone && !isMotionPaused()) {
          eState.burstDone = true;
          emitBurst(eagleX + eagleW * 0.245, eagleY + eagleH * 0.585, 'amber');
        }
      } else {
        eagleX = baseX + pointer.sx * 6;
        eagleY = baseY + pointer.sy * 4;
        eagleTilt = (1 - ease) * 12;
        eagleEl.style.opacity = Math.min(1, 0.18 + p * 1.05).toFixed(3);
      }

      eState.x = eagleX;
      eState.y = eagleY;
      eState.scale = eagleScale;
      eState.beakX = eagleX + eagleW * 0.245;
      eState.beakY = eagleY + eagleH * 0.585;

      // Owl: glides freely across the canopy side to side
      var owlX = flight.owl.x + pointer.sx * 20;
      var owlLaneOffset = (flight.owl.lane % 2) * 0.07;
      var owlY =
        height * (0.24 + owlLaneOffset) +
        Math.sin(owlX * 0.0046 + t * 0.52) * Math.min(54, height * 0.072) -
        scrollProgress * 44 +
        pointer.sy * 12;
      var owlTilt = flight.owl.dir * 4.2 + Math.cos(owlX * 0.0046 + t * 0.52) * 3.2;

      // Mountain Goat: grounded firmly on the lower-left alpine ridge facing inward right
      var goatX = (isDesktop ? Math.max(-24, width * 0.015) : -24) + pointer.sx * 8;
      var goatY = height - ridgeH * 0.36 - goatH * 0.72 - scrollProgress * 22 + pointer.sy * 5;

      positions.owl = { x: owlX, y: owlY, w: owlW, h: owlH };
      positions.eagle = { x: eagleX, y: eagleY, w: eagleW, h: eagleH };
      positions.goat = { x: goatX, y: goatY, w: goatW, h: goatH };

      owlEl.style.transform =
        'translate3d(' + owlX.toFixed(1) + 'px, ' + owlY.toFixed(1) + 'px, 0) rotate(' + owlTilt.toFixed(2) + 'deg)';
      eagleEl.style.transform =
        'translate3d(' +
        eagleX.toFixed(1) +
        'px, ' +
        eagleY.toFixed(1) +
        'px, 0) scale(' +
        eagleScale.toFixed(3) +
        ') scaleX(-1) rotate(' +
        eagleTilt.toFixed(2) +
        'deg)';
      goatEl.style.transform =
        'translate3d(' + goatX.toFixed(1) + 'px, ' + goatY.toFixed(1) + 'px, 0) scaleX(-1)';

      if (beakCta) {
        var ctaX = eState.beakX - 24;
        var ctaY = eState.beakY + 10;
        var ctaVisible = Boolean(eState.landed && scrollY < 340);
        beakCta.style.transform = 'translate3d(' + ctaX.toFixed(1) + 'px, ' + ctaY.toFixed(1) + 'px, 0)';
        beakCta.classList.toggle('is-ready', ctaVisible);
      }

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

      var rawDt = lastTimestamp ? Math.min(0.15, (timestamp - lastTimestamp) / 1000) : 0.016;
      var dt = Math.min(0.05, rawDt);
      lastTimestamp = timestamp;

      if (!isMotionPaused()) {
        animTime += dt;
        var isNarrow = width < 700;
        stepEagleSwoop(rawDt);
        stepOwlFlight(isNarrow ? 46 : 70, dt, 1.1);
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

          if (!flight.eagle.landed) {
            var eScale = flight.eagle.scale;
            flight.eagle.trail.push({
              x: positions.eagle.x + positions.eagle.w * 0.5 + 0.16 * positions.eagle.w * eScale,
              y: positions.eagle.y + positions.eagle.h * 0.5
            });
            flight.eagle.wingTrail.push({
              x: positions.eagle.x + positions.eagle.w * 0.5 + 0.24 * positions.eagle.w * eScale,
              y: positions.eagle.y + positions.eagle.h * 0.5 - 0.18 * positions.eagle.h * eScale
            });
            if (flight.eagle.trail.length > 26) {
              flight.eagle.trail.shift();
            }
            if (flight.eagle.wingTrail.length > 22) {
              flight.eagle.wingTrail.shift();
            }
          } else {
            if (flight.eagle.trail.length > 0) {
              flight.eagle.trail.shift();
            }
            if (flight.eagle.wingTrail.length > 0) {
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

        if (!flight.eagle.landed && Math.random() < 0.45) {
          spawnParticle(
            positions.eagle.x + positions.eagle.w * 0.5,
            positions.eagle.y + positions.eagle.h * 0.5,
            -0.8 - Math.random() * 0.6,
            (Math.random() - 0.5) * 0.4,
            1.4 + Math.random() * 1.4,
            34 + Math.random() * 14,
            'cyan'
          );
        } else if (flight.eagle.landed && (window.scrollY || 0) < 340 && Math.random() < 0.08) {
          spawnParticle(
            flight.eagle.beakX + (Math.random() - 0.5) * 14,
            flight.eagle.beakY + 12 + Math.random() * 10,
            (Math.random() - 0.5) * 0.35,
            -0.35 - Math.random() * 0.35,
            1.2 + Math.random() * 1.1,
            30 + Math.random() * 12,
            'amber'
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
        if (Math.random() < 0.2) {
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

      if (choice === 'owl' && positions.owl) {
        var owlBounds = getOwlBounds();
        var oState = flight.owl;
        if (oState.wait > 0 || oState.x < -owlBounds.w * 0.45 || oState.x > width - owlBounds.w * 0.45) {
          if (oState.x < width * 0.5) {
            oState.x = -owlBounds.w * 0.12;
            oState.dir = 1;
          } else {
            oState.x = width - owlBounds.w * 0.88;
            oState.dir = -1;
          }
          oState.wait = 0;
          oState.trail = [];
          updateTotemTransforms(animTime);
        }
      }

      if (positions[choice]) {
        var pos = positions[choice];
        emitBurst(pos.x + pos.w * 0.5, pos.y + pos.h * 0.5, choice === 'eagle' ? 'cyan' : 'amber');
        ensureRunning();
      }
    }

    function replaySwoop() {
      summonTotem('auto', false);
      flight.eagle.swoopProgress = 0;
      flight.eagle.landed = false;
      flight.eagle.burstDone = false;
      flight.eagle.trail = [];
      flight.eagle.wingTrail = [];
      if (isMotionPaused()) {
        toggleMotion();
      }
      if ((window.scrollY || 0) > 180) {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
      updateTotemTransforms(animTime);
      ensureRunning();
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

    if (replayEagleBtn) {
      replayEagleBtn.addEventListener('click', replaySwoop);
    }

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
      toggleMotion: toggleMotion,
      replaySwoop: replaySwoop,
      emitBeakBurst: emitBeakBurst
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
      'Agentic AI & MCP Architectures',
      'Databricks MLOps & Cost Optimization',
      'Enterprise LLMs & Customer-Facing R&D'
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

  function initBriefModal(onBeakBurst) {
    var dialog = document.getElementById('resume-brief-modal');
    var beakCta = document.getElementById('eagle-beak-cta');
    var closeBtn = document.getElementById('brief-close');
    var goExpBtn = document.getElementById('brief-go-exp');
    var goProjBtn = document.getElementById('brief-go-proj');
    var triggers = document.querySelectorAll('[data-open-brief="true"]');

    if (!dialog) {
      return function () {};
    }

    function openBrief() {
      if (typeof onBeakBurst === 'function') {
        onBeakBurst();
      }
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) {
          dialog.showModal();
        }
      } else {
        dialog.setAttribute('open', '');
      }
    }

    function closeBrief() {
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    }

    if (beakCta) {
      beakCta.addEventListener('click', openBrief);
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', openBrief);
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeBrief);
    }

    function scrollToSection(id) {
      closeBrief();
      var el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    }

    if (goExpBtn) {
      goExpBtn.addEventListener('click', function () {
        scrollToSection('experience');
      });
    }

    if (goProjBtn) {
      goProjBtn.addEventListener('click', function () {
        scrollToSection('projects');
      });
    }

    dialog.addEventListener('cancel', function (event) {
      event.preventDefault();
      closeBrief();
    });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        closeBrief();
      }
    });

    return openBrief;
  }

  function initCommandPalette(toggleTheme, openDrawer, copyEmailFn, totemCtrl, openBriefFn) {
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
      { group: 'Navigation', label: 'Work Experience & Impact', hint: '#experience', run: function () { jumpTo('#experience'); } },
      { group: 'Navigation', label: 'Skills, Stack & Certifications', hint: '#expertise', run: function () { jumpTo('#expertise'); } },
      { group: 'Navigation', label: 'Projects & Publications', hint: '#projects', run: function () { jumpTo('#projects'); } },
      { group: 'Navigation', label: 'Education, Patents & Honors', hint: '#achievements', run: function () { jumpTo('#achievements'); } },
      { group: 'Navigation', label: 'Contact & Links', hint: '#contact', run: function () { jumpTo('#contact'); } },

      { group: 'Totem Stage', label: 'Open Executive Brief (Eagle\u2019s Scroll)', hint: 'Scroll', run: function () { openBriefFn(); } },
      { group: 'Totem Stage', label: 'Replay Eagle Swoop-In', hint: 'Swoop', run: function () { totemCtrl.replaySwoop(); } },
      { group: 'Totem Stage', label: 'Spotlight Horned Owl (Resourceful)', hint: 'Owl', run: function () { totemCtrl.summonTotem('owl', false); } },
      { group: 'Totem Stage', label: 'Spotlight Perched Eagle (Resilient)', hint: 'Eagle', run: function () { totemCtrl.summonTotem('eagle', false); } },
      { group: 'Totem Stage', label: 'Spotlight Alpine Goat (Curious)', hint: 'Goat', run: function () { totemCtrl.summonTotem('goat', false); } },
      { group: 'Totem Stage', label: 'Auto Scroll Choreography (All Totems)', hint: 'Auto', run: function () { totemCtrl.summonTotem('auto', false); } },
      { group: 'Totem Stage', label: 'Pause / Play Background Motion', hint: 'Motion', run: function () { totemCtrl.toggleMotion(); } },

      { group: 'Case Studies', label: 'LeJoT: Databricks Runtime & Cost Prediction', hint: 'Patent 2 · <10% MAPE', run: function () { openDrawer('lejot-databricks', triggerBtn); } },
      { group: 'Case Studies', label: 'LUDP DICE: On-Prem Data Ingestion Agent', hint: 'Patent 1 · 70% Savings', run: function () { openDrawer('ludp-dice', triggerBtn); } },
      { group: 'Case Studies', label: 'FIFA AI Pro: FIFA World Cup 2026', hint: '4.5/5★ · 1,000+ Users', run: function () { openDrawer('fifa-ai-pro', triggerBtn); } },
      { group: 'Case Studies', label: 'GTM AI Agent & NA Platform Migration', hint: '60%+ Faster · 98%+ SLA', run: function () { openDrawer('gtm-na-migration', triggerBtn); } },
      { group: 'Case Studies', label: 'Human-Like VR NPCs Through LLMs', hint: 'Paper · Best Article', run: function () { openDrawer('vr-llm-npcs', triggerBtn); } },
      { group: 'Case Studies', label: 'Automated Rockmelon Grading Tech', hint: 'Paper · Gold AIoTIE', run: function () { openDrawer('rockmelon-grading', triggerBtn); } },

      { group: 'Actions', label: 'Toggle Dark / Light Theme', hint: 'Theme', run: function () { toggleTheme(); } },
      { group: 'Actions', label: 'Copy Email (shaarinesh@gmail.com)', hint: 'Clipboard', run: function () { copyEmailFn('shaarinesh@gmail.com'); } },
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
  var openBriefFn = initBriefModal(totemCtrl.emitBeakBurst);
  initNavigationAndScroll();
  initRoleRotation();
  var applyExpertiseFilter = initExpertiseControls();
  initConsoleTabs(applyExpertiseFilter);
  initPointerEffects();
  initScrollReveal();
  initProjectFilters();
  var openDrawerFn = initCaseStudyDrawer();
  var copyEmailFn = initCopyEmail();
  initCommandPalette(toggleThemeFn, openDrawerFn, copyEmailFn, totemCtrl, openBriefFn);
})();
