(function () {
  'use strict';

  var prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasFinePointer =
    window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var PROJECTS = {
    'vr-ai-simulation': {
      badge: 'Best Science & Tech Article Award · 2024',
      title: 'VR-AI Simulation',
      summary:
        'LLM-powered virtual reality training simulation combining conversational voice interfaces and persistent NPC memory using NVIDIA ACE.',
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
      highlights: [
        'Developed time series forecasting and predictive modeling pipelines for industrial asset health.',
        'Focused on early anomaly signals to support proactive maintenance and lower emissions.'
      ],
      stack: ['Time Series Forecasting', 'Predictive Modelling', 'Anomaly Detection', 'Python', 'Pandas']
    }
  };

  /** Sync theme toggle metadata and browser theme-color tag with active theme. */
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
      themeMeta.setAttribute('content', isLight ? '#FAF9F6' : '#090B10');
    }
  }

  function initThemeToggle() {
    var root = document.documentElement;
    var toggleBtn = document.getElementById('theme-toggle');
    var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    syncThemeUI(current);

    if (!toggleBtn) {
      return;
    }

    toggleBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      syncThemeUI(next);
      try {
        localStorage.setItem('portfolio-theme', next);
      } catch (e) {
        // Ignore storage errors in restricted environments
      }
    });
  }

  function initMobileNav() {
    var menuToggle = document.getElementById('menu-toggle');
    var drawer = document.getElementById('mobile-drawer');
    if (!menuToggle || !drawer) {
      return;
    }

    function setOpen(open) {
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
      drawer.hidden = !open;
    }

    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !drawer.hidden) {
        setOpen(false);
        menuToggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!drawer.hidden && !drawer.contains(event.target) && !menuToggle.contains(event.target)) {
        setOpen(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 780 && !drawer.hidden) {
        setOpen(false);
      }
    });
  }

  function initScrollIndicators() {
    var header = document.getElementById('site-header');
    var progressBar = document.getElementById('scroll-progress-bar');
    var backToTop = document.getElementById('back-to-top');
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link, .mobile-nav-link'));
    var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
    var ticking = false;

    function updateScrollState() {
      var scrollY = window.scrollY || window.pageYOffset;
      var docHeight = document.documentElement.scrollHeight - window.innerHeight;
      var progress = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;

      if (progressBar) {
        progressBar.style.width = progress.toFixed(2) + '%';
      }
      if (header) {
        header.classList.toggle('is-scrolled', scrollY > 12);
      }
      if (backToTop) {
        backToTop.classList.toggle('is-visible', scrollY > 420);
      }
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateScrollState);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateScrollState();

    if (backToTop) {
      backToTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    if ('IntersectionObserver' in window && sections.length > 0) {
      var sectionObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              var id = entry.target.getAttribute('id');
              navLinks.forEach(function (link) {
                link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
              });
            }
          });
        },
        { rootMargin: '-40% 0px -50% 0px' }
      );

      sections.forEach(function (section) {
        sectionObserver.observe(section);
      });
    }
  }

  function initRoleRotation() {
    var roleEl = document.getElementById('rotating-role');
    if (!roleEl || prefersReducedMotion) {
      return;
    }

    var roles = [
      'AI & Machine Learning Systems',
      'Full-Stack & Automation Engineering',
      'VR/AR & LLM Interactive Experiences'
    ];
    var index = 0;

    window.setInterval(function () {
      roleEl.classList.add('is-switching');
      window.setTimeout(function () {
        index = (index + 1) % roles.length;
        roleEl.textContent = roles[index];
        roleEl.classList.remove('is-switching');
      }, 240);
    }, 3400);
  }

  function initPointerEffects() {
    if (!hasFinePointer || prefersReducedMotion) {
      return;
    }

    document.querySelectorAll('.glow-card').forEach(function (card) {
      card.addEventListener('pointermove', function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', event.clientX - rect.left + 'px');
        card.style.setProperty('--mouse-y', event.clientY - rect.top + 'px');
      });
    });

    var dossier = document.getElementById('hero-dossier');
    if (dossier) {
      dossier.addEventListener('pointermove', function (event) {
        var rect = dossier.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        dossier.style.setProperty('--tilt-x', (-y * 5).toFixed(2) + 'deg');
        dossier.style.setProperty('--tilt-y', (x * 6).toFixed(2) + 'deg');
      });

      dossier.addEventListener('pointerleave', function () {
        dossier.style.setProperty('--tilt-x', '0deg');
        dossier.style.setProperty('--tilt-y', '0deg');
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

    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' }
    );

    reveals.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /** Shared category filter handler for expertise domains and project cards. */
  function initFilterGroup(buttonSelector, gridId, cardSelector, attrName) {
    var buttons = document.querySelectorAll(buttonSelector);
    var grid = document.getElementById(gridId);
    if (!buttons.length || !grid) {
      return;
    }

    var cards = grid.querySelectorAll(cardSelector);

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filterValue = btn.getAttribute(attrName);

        buttons.forEach(function (other) {
          var active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });

        grid.classList.toggle('is-filtered', filterValue !== 'all');

        cards.forEach(function (card) {
          var categories = (card.getAttribute('data-domain') || card.getAttribute('data-category') || '').split(/\s+/);
          var matches = filterValue === 'all' || categories.indexOf(filterValue) !== -1;
          card.classList.toggle('is-hidden', !matches);
          if (matches) {
            card.classList.add('is-visible');
          }
        });
      });
    });
  }

  function initProjectModal() {
    var modal = document.getElementById('project-modal');
    var closeBtn = document.getElementById('modal-close');
    var badgeEl = document.getElementById('modal-badge');
    var titleEl = document.getElementById('modal-title');
    var summaryEl = document.getElementById('modal-summary');
    var highlightsEl = document.getElementById('modal-highlights');
    var stackEl = document.getElementById('modal-stack');
    var lastTrigger = null;

    if (!modal || !closeBtn) {
      return;
    }

    function openModal(projectId, triggerEl) {
      var data = PROJECTS[projectId];
      if (!data) {
        return;
      }

      lastTrigger = triggerEl || document.activeElement;
      badgeEl.textContent = data.badge;
      titleEl.textContent = data.title;
      summaryEl.textContent = data.summary;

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

      if (typeof modal.showModal === 'function') {
        modal.showModal();
      } else {
        modal.setAttribute('open', '');
      }
      closeBtn.focus();
    }

    function closeModal() {
      if (typeof modal.close === 'function') {
        modal.close();
      } else {
        modal.removeAttribute('open');
      }
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    document.querySelectorAll('[data-open-project]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        openModal(trigger.getAttribute('data-open-project'), trigger);
      });
    });

    closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', function (event) {
      if (event.target === modal) {
        closeModal();
      }
    });

    modal.addEventListener('cancel', function (event) {
      event.preventDefault();
      closeModal();
    });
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

    function fallbackCopy(text) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand('copy');
        showToast('Copied ' + text + ' to clipboard');
      } catch (e) {
        showToast('Email: ' + text);
      }
      document.body.removeChild(area);
    }

    document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var email = btn.getAttribute('data-copy-email');
        if (!email) {
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(email)
            .then(function () {
              showToast('Copied ' + email + ' to clipboard');
            })
            .catch(function () {
              fallbackCopy(email);
            });
        } else {
          fallbackCopy(email);
        }
      });
    });
  }

  initThemeToggle();
  initMobileNav();
  initScrollIndicators();
  initRoleRotation();
  initPointerEffects();
  initScrollReveal();
  initFilterGroup('[data-expertise-filter]', 'expertise-grid', '.expertise-card', 'data-expertise-filter');
  initFilterGroup('[data-project-filter]', 'project-grid', '.project-card', 'data-project-filter');
  initProjectModal();
  initCopyEmail();
})();
