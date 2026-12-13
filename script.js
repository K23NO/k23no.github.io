// ---------- Theme (light / dark) ----------
(function () {
  var root = document.documentElement;
  var btn = document.getElementById('theme-toggle');
  if (!btn) return;

  function sync() {
    var dark = root.dataset.theme === 'dark';
    btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  sync();

  btn.addEventListener('click', function () {
    var dark = root.dataset.theme !== 'dark';
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    sync();
  });
})();

// ---------- Result clips: play only while visible ----------
(function () {
  var clips = Array.prototype.slice.call(document.querySelectorAll('.clip video'));
  var toggle = document.querySelector('[data-reel-toggle]');
  if (!clips.length) return;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var paused = reduced;
  var visible = new Set();

  function setToggle() {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', paused ? 'true' : 'false');
    toggle.querySelector('span').textContent = paused ? 'Play clips' : 'Pause clips';
  }

  function update() {
    clips.forEach(function (v) {
      if (!paused && visible.has(v)) {
        if (v.preload === 'none') v.preload = 'auto';
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        v.pause();
      }
    });
  }

  if (!('IntersectionObserver' in window)) {
    clips.forEach(function (v) { visible.add(v); });
    setToggle();
    update();
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          visible.add(e.target);
        } else {
          visible.delete(e.target);
        }
      });
      update();
    }, { threshold: 0.35 });
    clips.forEach(function (v) { io.observe(v); });
  }

  if (toggle) {
    setToggle();
    toggle.addEventListener('click', function () {
      paused = !paused;
      setToggle();
      update();
    });
  }
})();

// ---------- Highlight the current section in the top nav ----------
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll('.masthead__nav a'));
  if (!links.length || !('IntersectionObserver' in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      var a = byId[e.target.id];
      if (a) a.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  Object.keys(byId).forEach(function (id) {
    var s = document.getElementById(id);
    if (s) io.observe(s);
  });
})();
