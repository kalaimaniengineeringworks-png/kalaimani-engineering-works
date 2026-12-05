(function () {
  'use strict';

  function initMobileNav() {
    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('primary-nav');
    if (!toggle || !nav) {
      return;
    }

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      var nextState = !expanded;
      toggle.setAttribute('aria-expanded', String(nextState));
      nav.classList.toggle('is-open', nextState);
    });
  }

  function initActiveNav() {
    var navLinks = document.querySelectorAll('.site-nav__link');
    if (!navLinks.length) {
      return;
    }

    var path = window.location.pathname || '/';
    var file = path.split('/').pop();
    if (!file) {
      file = 'index.html';
    }

    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      if (href === file) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function initFilterGroup(barId, gridId, itemSelector, attrName, countId) {
    var bar = document.getElementById(barId);
    var grid = document.getElementById(gridId);
    if (!bar || !grid) {
      return;
    }

    var buttons = bar.querySelectorAll('[data-filter]');
    var items = grid.querySelectorAll(itemSelector);
    var countEl = countId ? document.getElementById(countId) : null;

    function applyFilter(filterValue) {
      var visible = 0;
      items.forEach(function (item) {
        var raw = item.getAttribute(attrName) || '';
        var tokens = raw.split(/\s+/);
        var match = filterValue === 'all' || tokens.indexOf(filterValue) !== -1;
        item.classList.toggle('is-hidden', !match);
        if (match) {
          visible += 1;
        }
      });

      buttons.forEach(function (btn) {
        var active = btn.getAttribute('data-filter') === filterValue;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      if (countEl) {
        countEl.textContent = 'Showing ' + visible + ' of ' + items.length + ' items';
      }
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyFilter(btn.getAttribute('data-filter') || 'all');
      });
    });

    applyFilter('all');
  }

  function initSpecToggles() {
    var toggles = document.querySelectorAll('[data-spec-toggle]');
    if (!toggles.length) {
      return;
    }

    toggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) {
          return;
        }
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var nextState = !expanded;
        btn.setAttribute('aria-expanded', String(nextState));
        panel.hidden = !nextState;
        btn.textContent = nextState ? 'Hide Technical Specs' : 'View Technical Specs';
      });
    });
  }

  function initChecklist() {
    var list = document.getElementById('readiness-checklist');
    var counter = document.getElementById('checklist-counter');
    var bar = document.getElementById('checklist-progress-bar');
    var resetBtn = document.getElementById('checklist-reset');
    var statusText = document.getElementById('checklist-status');

    if (!list || !counter || !bar) {
      return;
    }

    var checkboxes = list.querySelectorAll('input[type="checkbox"]');
    var total = checkboxes.length;

    function updateProgress() {
      var checked = 0;
      checkboxes.forEach(function (cb) {
        if (cb.checked) {
          checked += 1;
        }
      });

      var pct = total > 0 ? Math.round((checked / total) * 100) : 0;
      counter.textContent = checked + ' / ' + total + ' checks verified (' + pct + '%)';
      bar.style.width = pct + '%';

      if (statusText) {
        if (checked === total) {
          statusText.textContent = 'All pre-inspection checks verified. Ready for formal AHJ or third-party ITM audit.';
          bar.style.backgroundColor = '#065F46';
        } else if (checked >= Math.ceil(total * 0.6)) {
          statusText.textContent = 'Substantial baseline readiness; address remaining unchecked items prior to scheduled inspection.';
          bar.style.backgroundColor = '#B45309';
        } else {
          statusText.textContent = 'Select each completed facility safety check to calculate inspection readiness.';
          bar.style.backgroundColor = '#B91C1C';
        }
      }
    }

    checkboxes.forEach(function (cb) {
      cb.addEventListener('change', updateProgress);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        checkboxes.forEach(function (cb) {
          cb.checked = false;
        });
        updateProgress();
      });
    }

    updateProgress();
  }

  function initAccordions() {
    var triggers = document.querySelectorAll('.accordion-trigger');
    if (!triggers.length) {
      return;
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var panelId = btn.getAttribute('aria-controls');
        var panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) {
          return;
        }
        var expanded = btn.getAttribute('aria-expanded') === 'true';
        var nextState = !expanded;
        btn.setAttribute('aria-expanded', String(nextState));
        panel.hidden = !nextState;
        var icon = btn.querySelector('.accordion-trigger__icon');
        if (icon) {
          icon.textContent = nextState ? '−' : '+';
        }
      });
    });
  }

  function initScopeBuilder() {
    var form = document.getElementById('scope-builder-form');
    var outputWrap = document.getElementById('scope-summary-output');
    var outputPre = document.getElementById('scope-summary-text');
    var copyBtn = document.getElementById('copy-scope-btn');
    var printBtn = document.getElementById('print-scope-btn');
    var copyFeedback = document.getElementById('copy-feedback');

    if (!form || !outputWrap || !outputPre) {
      return;
    }

    function setFieldError(id, errorId, message) {
      var field = document.getElementById(id);
      var errorEl = document.getElementById(errorId);
      if (field) {
        field.setAttribute('aria-invalid', message ? 'true' : 'false');
      }
      if (errorEl) {
        errorEl.textContent = message || '';
      }
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var orgName = (document.getElementById('facility-org') || {}).value || '';
      var contactName = (document.getElementById('contact-name') || {}).value || '';
      var contactEmail = (document.getElementById('contact-email') || {}).value || '';
      var sector = (document.getElementById('facility-sector') || {}).value || '';
      var sqft = (document.getElementById('facility-sqft') || {}).value || '';
      var notes = (document.getElementById('scope-notes') || {}).value || '';

      var valid = true;
      if (!orgName.trim()) {
        setFieldError('facility-org', 'err-facility-org', 'Enter your facility or organization name.');
        valid = false;
      } else {
        setFieldError('facility-org', 'err-facility-org', '');
      }

      if (!contactName.trim()) {
        setFieldError('contact-name', 'err-contact-name', 'Enter a primary point of contact.');
        valid = false;
      } else {
        setFieldError('contact-name', 'err-contact-name', '');
      }

      var emailTrim = contactEmail.trim();
      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailTrim || !emailPattern.test(emailTrim)) {
        setFieldError('contact-email', 'err-contact-email', 'Enter a valid business email address.');
        valid = false;
      } else {
        setFieldError('contact-email', 'err-contact-email', '');
      }

      if (!sector) {
        setFieldError('facility-sector', 'err-facility-sector', 'Select a facility occupancy sector.');
        valid = false;
      } else {
        setFieldError('facility-sector', 'err-facility-sector', '');
      }

      if (!valid) {
        outputWrap.hidden = true;
        return;
      }

      var checkedSystems = [];
      form.querySelectorAll('input[name="systems"]:checked').forEach(function (box) {
        checkedSystems.push(box.value);
      });
      var systemsLine = checkedSystems.length ? checkedSystems.join(', ') : 'General Life-Safety Site Survey';

      var lines = [
        'AEGIS FIRE & LIFE SAFETY SOLUTIONS — PRE-AUDIT SCOPE SUMMARY',
        '==============================================================',
        'Facility / Organization : ' + orgName.trim(),
        'Primary Contact         : ' + contactName.trim() + ' (' + emailTrim + ')',
        'Occupancy Sector        : ' + sector,
        'Approximate Floor Area  : ' + (sqft.trim() || 'Not specified'),
        'Requested Systems       : ' + systemsLine,
        'Site Notes & Constraints: ' + (notes.trim() || 'None listed'),
        '--------------------------------------------------------------',
        'Next Step: Share this summary with dispatch@aegisfiresafety.com',
        'or call +1 (614) 555-0148 to confirm on-site walk-through scheduling.'
      ];

      outputPre.textContent = lines.join('\n');
      outputWrap.hidden = false;
      if (copyFeedback) {
        copyFeedback.textContent = '';
      }
      outputWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = outputPre.textContent || '';
        if (!text) {
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            if (copyFeedback) {
              copyFeedback.textContent = 'Scope summary copied to clipboard.';
            }
          }, function () {
            if (copyFeedback) {
              copyFeedback.textContent = 'Select and copy the summary text above.';
            }
          });
        } else if (copyFeedback) {
          copyFeedback.textContent = 'Select and copy the summary text above.';
        }
      });
    }

    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileNav();
    initActiveNav();
    initFilterGroup('service-filters', 'services-grid', '.service-card', 'data-category', 'service-filter-count');
    initFilterGroup('solution-filters', 'solutions-grid', '.solution-card', 'data-sector', 'solution-filter-count');
    initSpecToggles();
    initChecklist();
    initAccordions();
    initScopeBuilder();
  });
})();


// Cursor-reactive shadow/spotlight on buttons and CTA banners
document.querySelectorAll('.btn, .cta-banner').forEach((el) => {
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  });
});


// Custom rotating fire sprinkler cursor
(() => {
  if (!window.matchMedia('(pointer: fine)').matches) return;

  const cursor = document.createElement('div');
  cursor.id = 'sprinkler-cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f8fafc"/>
          <stop offset="45%" stop-color="#94a3b8"/>
          <stop offset="100%" stop-color="#334155"/>
        </linearGradient>
        <linearGradient id="bulb" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#ef4444"/>
          <stop offset="50%" stop-color="#fca5a5"/>
          <stop offset="100%" stop-color="#b91c1c"/>
        </linearGradient>
      </defs>
      <!-- Top escutcheon / mount -->
      <ellipse cx="32" cy="10" rx="18" ry="5" fill="url(#chrome)" stroke="#475569" stroke-width="1.2"/>
      <rect x="25" y="10" width="14" height="7" rx="2" fill="url(#chrome)"/>
      <!-- Frame arms -->
      <path d="M21 13 C18 24, 18 36, 25 46" stroke="url(#chrome)" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M43 13 C46 24, 46 36, 39 46" stroke="url(#chrome)" stroke-width="3.2" stroke-linecap="round"/>
      <!-- Red glass bulb -->
      <rect x="29.5" y="18" width="5" height="22" rx="2.5" fill="url(#bulb)" stroke="#991b1b" stroke-width="0.8"/>
      <!-- Boss & Deflector pointing down -->
      <rect x="27" y="40" width="10" height="6" rx="1.5" fill="url(#chrome)"/>
      <ellipse cx="32" cy="49" rx="15" ry="4" fill="url(#chrome)" stroke="#334155" stroke-width="1.2"/>
      <path d="M18 49 L16 53 M24 50 L23 54 M32 51 L32 55 M40 50 L41 54 M46 49 L48 53" stroke="#64748b" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `;
  document.body.appendChild(cursor);

  const svg = cursor.querySelector('svg');
  let lastScrollY = window.scrollY;
  let facingDown = true;
  let angle = 0;

  document.addEventListener('mousemove', (e) => {
    cursor.style.left = `${e.clientX}px`;
    cursor.style.top = `${e.clientY}px`;
    if (!cursor.classList.contains('is-visible')) {
      cursor.classList.add('is-visible');
    }
  });

  document.addEventListener('mouseleave', () => {
    cursor.classList.remove('is-visible');
  });

  window.addEventListener('scroll', () => {
    const currentY = window.scrollY;
    if (currentY > lastScrollY && !facingDown) {
      facingDown = true;
      angle += 180;
      svg.style.transform = `rotate(${angle}deg)`;
    } else if (currentY < lastScrollY && facingDown) {
      facingDown = false;
      angle += 180;
      svg.style.transform = `rotate(${angle}deg)`;
    }
    lastScrollY = currentY;
  }, { passive: true });
})();


// Dynamic cursor shadow on white headings & brand text
document.querySelectorAll('.hero h1, .page-banner h1, .section--dark h2, .section--dark h3, .brand-link span').forEach((el) => {
  el.style.transition = 'text-shadow 0.15s ease-out';
  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * -14;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * -14;
    el.style.textShadow = `${dx.toFixed(1)}px ${dy.toFixed(1)}px 12px rgba(0, 0, 0, 0.75)`;
  });
  el.addEventListener('mouseleave', () => {
    el.style.textShadow = 'none';
  });
});
