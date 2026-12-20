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
      var perch = document.getElementById('perch');
      var label = isLight ? 'Wake the owl and switch to dark mode' : 'Wake the eagle and switch to light mode';
      perch.setAttribute('aria-label', label);
      perch.title = label;
      toggleBtn.title = label;
      toggleBtn.setAttribute('aria-pressed', String(isLight));
      toggleBtn.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark theme' : 'Switch to light theme'
      );
    }

    if (themeMeta) {
      themeMeta.setAttribute('content', isLight ? '#faf9ff' : '#090b18');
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
      document.dispatchEvent(new CustomEvent('themechange'));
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
      document.getElementById('perch').addEventListener('click', toggleTheme);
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

  function initNavigationAndScroll() {
    var header = document.getElementById('site-header');
    var ambient = document.querySelector('.ambient-bg');
    var ridge = document.getElementById('alpine-ridge');
    var hero = document.getElementById('home');
    var progressBar = document.getElementById('scroll-progress-bar');
    var backToTop = document.getElementById('back-to-top');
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

      drawer.querySelectorAll('a, button').forEach(function (link) {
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

      ambient.classList.toggle('past-intro', scrollY > hero.offsetHeight * 0.75);
      if (document.documentElement.dataset.motion === 'running') {
        ambient.style.setProperty('--pan', -0.055 * progress + '%');
        ridge.style.transform = 'translateX(' + (-0.12 * progress) + '%)';
      }
      if (progressBar) {
        progressBar.style.width = progress.toFixed(2) + '%';
      }
      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 14);
      }
      if (backToTop) {
        backToTop.classList.toggle('is-visible', scrollY > 420);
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
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
    }

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1020 && drawer && !drawer.hidden) {
        setMobileOpen(false);
      }
      syncNavIndicator();
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(syncNavIndicator);
    }
    syncNavIndicator();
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

  function initCareerTimeline() {
    const toggle = document.getElementById('career-toggle');
    const entries = Array.from(document.querySelectorAll('#career-timeline details'));
    const allOpen = () => entries.every(entry => entry.open);
    const label = toggle.querySelector('span');
    const syncLabel = () => {
      label.textContent = allOpen() ? 'Collapse all' : 'Expand all';
    };
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const expand = !allOpen();
      entries.forEach(entry => { entry.open = expand; });
    });
    entries.forEach(entry => entry.addEventListener('toggle', syncLabel));
    syncLabel();
  }

  function initAbout() {
    const dialog = document.getElementById('about-modal');
    const orb = document.getElementById('about-orb');

    function openAbout() {
      if (dialog.open) return;
      orb.classList.add('is-lit');
      dialog.showModal();
      dialog.scrollTop = 0;
    }

    document.querySelectorAll('[data-open-about]').forEach(button => {
      button.addEventListener('click', openAbout);
    });
    document.getElementById('about-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => orb.classList.remove('is-lit'));
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    function visit(id) {
      dialog.close();
      document.getElementById(id).scrollIntoView({ block: 'start' });
    }
    document.getElementById('about-go-exp').addEventListener('click', () => visit('experience'));
    document.getElementById('about-go-proj').addEventListener('click', () => visit('projects'));
    return openAbout;
  }

  function initCommandPalette(toggleTheme, openDrawer, copyEmailFn, openAbout) {
    var dialog = document.getElementById('command-palette');
    var input = document.getElementById('cmdk-input');
    var listEl = document.getElementById('cmdk-list');
    var triggerBtn = document.getElementById('cmdk-trigger');
    var footerBtn = document.getElementById('footer-cmdk-btn');
    var shortcutBadges = [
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

      { group: 'Navigation', label: 'About Me', hint: 'Profile', run: openAbout },
      { group: 'Actions', label: 'Replay owl or eagle flight', hint: 'Flight', run: function () {
        document.getElementById('replay-flight').click();
      } },
      { group: 'Actions', label: 'Pause / Play animation', hint: 'Motion', run: function () {
        document.getElementById('motion-toggle').click();
      } },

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
        target.scrollIntoView({ behavior: 'auto' });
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
        } else if (!document.querySelector('dialog[open]')) {
          openPalette();
        }
      }
    });
  }

  var toggleThemeFn = initThemeToggle();
  initLiveClock();
  initCareerTimeline();
  var openAbout = initAbout();
  initNavigationAndScroll();
  initExpertiseControls();
  initPointerEffects();
  initScrollReveal();
  initProjectFilters();
  var openDrawerFn = initCaseStudyDrawer();
  var copyEmailFn = initCopyEmail();
  initCommandPalette(toggleThemeFn, openDrawerFn, copyEmailFn, openAbout);
})();
