  var HTML_LANG = { ja: 'ja', mm: 'my', en: 'en' };
  var currentLang = 'ja';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  var themeToggle = document.getElementById('themeToggle');
  var backTop = document.getElementById('backTop');

  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }
  function syncToggleLabels() {
    var t = I18N[currentLang];
    themeToggle.setAttribute('aria-label', isDark() ? t.themeToLight : t.themeToDark);
    var open = links.classList.contains('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? t.menuClose : t.menuOpen);
    backTop.setAttribute('aria-label', t.backTop);
  }

  function setLanguage(lang) {
    if (!I18N[lang]) lang = 'ja';
    currentLang = lang;
    var t = I18N[lang];
    document.documentElement.setAttribute('lang', HTML_LANG[lang]);
    document.title = t.docTitle;
    document.getElementById('metaDesc').setAttribute('content', t.metaDesc);
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (t[key] != null) el.textContent = t[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      if (t[key] != null) el.innerHTML = t[key];
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      if (t[key] != null) el.setAttribute('aria-label', t[key]);
    });
    document.querySelectorAll('[data-i18n-alt]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-alt');
      if (t[key] != null) el.setAttribute('alt', t[key]);
    });
    document.querySelectorAll('.lang-switch button').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    try { window.localStorage.setItem('portfolio-lang', lang); } catch (e) {}
    syncToggleLabels();
  }

  document.querySelectorAll('.lang-switch button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLanguage(btn.getAttribute('data-lang'));
    });
  });

  themeToggle.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    document.getElementById('themeColor').setAttribute('content', next === 'dark' ? '#0f1115' : '#f8f9fa');
    try { window.localStorage.setItem('portfolio-theme', next); } catch (e) {}
    syncToggleLabels();
  });

  // Mobile nav
  function closeMenu() {
    links.classList.remove('open');
    syncToggleLabels();
  }
  toggle.addEventListener('click', function () {
    links.classList.toggle('open');
    syncToggleLabels();
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) closeMenu();
  });
  document.addEventListener('click', function (e) {
    if (links.classList.contains('open') && !e.target.closest('nav')) closeMenu();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && links.classList.contains('open')) {
      closeMenu();
      toggle.focus();
    }
  });

  // Back to top
  window.addEventListener('scroll', function () {
    backTop.hidden = window.scrollY <= 600;
  }, { passive: true });
  backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // Animate skill bars when visible
  function fillBars(scope) {
    scope.querySelectorAll('.bar i').forEach(function (bar) {
      bar.style.width = bar.getAttribute('data-w') + '%';
    });
  }
  if (reduced || !('IntersectionObserver' in window)) {
    fillBars(document);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          fillBars(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
    setTimeout(function () { fillBars(document); }, 800);
  }

  // Highlight the nav link for the section in view
  if ('IntersectionObserver' in window) {
    var navBySection = {};
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      navBySection[a.getAttribute('data-nav')] = a;
    });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && navBySection[entry.target.id]) {
          document.querySelectorAll('[data-nav]').forEach(function (a) {
            a.classList.remove('active');
            a.removeAttribute('aria-current');
          });
          navBySection[entry.target.id].classList.add('active');
          navBySection[entry.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    ['home', 'about', 'projects', 'qualifications', 'contact'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  var savedLang = null;
  try { savedLang = window.localStorage.getItem('portfolio-lang'); } catch (e) {}
  setLanguage(I18N[savedLang] ? savedLang : 'ja');