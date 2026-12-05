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
