/* site.js — shared, dependency-free behavior for design2.
 * Mobile menu, language switch that keeps the current section, scroll reveals, print buttons.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- Mobile menu ---------------- */
  var toggle = document.querySelector('[data-nav-toggle]');
  var menu = document.getElementById('mobile-menu');
  var header = document.querySelector('[data-header]');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
    var label = toggle.querySelector('[data-nav-toggle-label]');
    if (label) {
      label.textContent = open ? toggle.getAttribute('data-label-close') || label.textContent : toggle.getAttribute('data-label-open') || label.textContent;
    }
  }

  if (toggle && menu) {
    var labelEl = toggle.querySelector('[data-nav-toggle-label]');
    if (labelEl) {
      toggle.setAttribute('data-label-open', labelEl.textContent);
      var lang = root.getAttribute('data-lang');
      toggle.setAttribute('data-label-close', lang === 'hi' ? 'मेन्यू बंद करें' : 'Close menu');
    }
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', function (event) {
      if (!menu.hidden && header && !header.contains(event.target)) setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080 && !menu.hidden) setMenu(false);
    });
  }

  /* ---------------- Language switch keeps the current section ---------------- */
  document.querySelectorAll('[data-lang-link]').forEach(function (link) {
    link.addEventListener('click', function () {
      var hash = window.location.hash;
      if (hash && hash.length > 1) {
        /* Update the link's own href before the browser follows it, so the
           hash is kept (setting location.href here would be overridden by the
           link's default navigation) and modifier-clicks still work. */
        var base = link.getAttribute('href').split('#')[0];
        link.setAttribute('href', base + hash);
      }
    });
  });

  /* ---------------- Reveal on scroll (never hides content without JS) ---------------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  function showAll() {
    revealItems.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }
  if (!revealItems.length) {
    /* nothing to do */
  } else if (reduceMotion || !('IntersectionObserver' in window)) {
    showAll();
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
    );
    revealItems.forEach(function (el) {
      io.observe(el);
    });
    /* Safety net: if something goes wrong, content must never stay hidden. */
    window.setTimeout(function () {
      revealItems.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.5) el.classList.add('is-visible');
      });
    }, 900);
  }
  window.addEventListener('beforeprint', showAll);

  /* ---------------- Print buttons ---------------- */
  document.querySelectorAll('[data-print]').forEach(function (button) {
    button.addEventListener('click', function () {
      window.print();
    });
  });
})();
