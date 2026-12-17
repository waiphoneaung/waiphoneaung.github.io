// Apply the saved theme/language before first paint to avoid a flash
  // of the wrong mode; fall back to the system preference / Japanese.
  (function () {
    var savedTheme = null, savedLang = null;
    try {
      savedTheme = window.localStorage.getItem('portfolio-theme');
      savedLang = window.localStorage.getItem('portfolio-lang');
    } catch (e) { /* storage unavailable; use defaults */ }
    var dark = savedTheme === 'dark' ||
      (savedTheme !== 'light' && window.matchMedia &&
       window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = document.getElementById('themeColor');
    if (meta) meta.setAttribute('content', dark ? '#0f1115' : '#f8f9fa');
    var htmlLang = { ja: 'ja', mm: 'my', en: 'en' }[savedLang];
    if (htmlLang) document.documentElement.setAttribute('lang', htmlLang);
  })();
