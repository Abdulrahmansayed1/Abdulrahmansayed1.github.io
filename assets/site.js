/* =========================================================================
   Abdulrahman Sayed — portfolio 2026
   Intro, theme, nav, reveal, filters, compare, modals.
   No dependencies.
   ========================================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches || (navigator.maxTouchPoints || 0) === 0;

  function heroIn() {
    var hero = document.querySelector('.hero');
    if (hero) hero.classList.add('is-ready');
  }

  /* ---------------------------------------------------------------------
     1. Intro: a grid of cells that assembles his initials, then gets out
        of the way. Runs once per session, skippable, ~1s, never blocks the
        page behind it (the page is already painted).
     --------------------------------------------------------------------- */
  (function intro() {
    if (reduceMotion) { heroIn(); return; }

    try {
      if (sessionStorage.getItem('introSeen') === '1') { heroIn(); return; }
      sessionStorage.setItem('introSeen', '1');
    } catch (e) { heroIn(); return; }

    var wrap = document.createElement('div');
    wrap.id = 'intro';
    var canvas = document.createElement('canvas');
    var skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'intro__skip';
    skip.textContent = 'Skip intro';
    var line = document.createElement('span');
    line.className = 'intro__line';
    wrap.appendChild(canvas);
    wrap.appendChild(line);
    wrap.appendChild(skip);
    document.body.appendChild(wrap);

    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = window.innerWidth;
    var H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.scale(dpr, dpr);

    var cell = Math.max(13, Math.round(Math.min(W, H) / 20));
    var cols = Math.ceil(W / cell) + 1;
    var rows = Math.ceil(H / cell) + 1;

    // mask of the initials, sampled at grid resolution
    var off = document.createElement('canvas');
    off.width = cols;
    off.height = rows;
    var octx = off.getContext('2d');
    octx.fillStyle = '#000';
    octx.textAlign = 'center';
    octx.textBaseline = 'middle';
    var size = Math.min(rows * 0.58, cols * 0.62);
    octx.font = '900 ' + size + 'px Helvetica, Arial, sans-serif';
    octx.fillText('AS', cols / 2, rows / 2 + size * 0.04);
    var data = octx.getImageData(0, 0, cols, rows).data;

    var mask = new Float32Array(cols * rows);
    for (var i = 0; i < cols * rows; i++) {
      mask[i] = data[i * 4 + 3] > 120 ? 1 : 0;
    }

    var ink = getComputedStyle(root).getPropertyValue('--ink').trim() || '#131110';
    var start = performance.now();
    var DURATION = 640;
    var lineOn = false;
    var raf = 0;
    var done = false;

    function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

    function draw(now) {
      var t = Math.min((now - start) / DURATION, 1);
      if (t > 0.52 && !lineOn) { lineOn = true; wrap.classList.add('is-line'); }
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = ink;

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var m = mask[r * cols + c];
          var x = c * cell;
          var y = r * cell;

          if (!m) {
            ctx.globalAlpha = 0.075;
            var s0 = cell * 0.34;
            ctx.fillRect(x + (cell - s0) / 2, y + (cell - s0) / 2, s0, s0);
            continue;
          }

          var dx = (c - cols / 2) / (cols / 2);
          var dy = (r - rows / 2) / (rows / 2);
          var dist = Math.min(1, Math.sqrt(dx * dx + dy * dy) / 1.25);
          var p = (t - dist * 0.42) / 0.5;
          p = p < 0 ? 0 : p > 1 ? 1 : p;
          var e = easeOut(p);
          var s = cell * (0.34 + 0.62 * e);
          ctx.globalAlpha = 0.075 + 0.925 * e;
          ctx.fillRect(x + (cell - s) / 2, y + (cell - s) / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;

      if (t < 1) {
        raf = requestAnimationFrame(draw);
      } else {
        finish();
      }
    }

    function finish() {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      wrap.classList.add('is-out');
      heroIn();
      window.setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, 520);
    }

    wrap.addEventListener('click', finish);
    skip.addEventListener('click', finish);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') finish();
    });

    raf = requestAnimationFrame(draw);
  })();

  /* ---------------------------------------------------------------------
     2. Theme
     --------------------------------------------------------------------- */
  (function theme() {
    var toggle = document.getElementById('themeToggle');
    if (!toggle) return;
    var meta = document.querySelector('meta[name="theme-color"]');

    function apply(mode) {
      root.setAttribute('data-theme', mode);
      toggle.setAttribute('aria-pressed', mode === 'dark' ? 'true' : 'false');
      toggle.setAttribute('aria-label', mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      if (meta) meta.setAttribute('content', mode === 'dark' ? '#0d0c11' : '#f3efe6');
    }

    apply(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

    function persist(mode) {
      try { localStorage.setItem('theme', mode); } catch (e) {}
    }

    toggle.addEventListener('click', function (ev) {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      var box = toggle.getBoundingClientRect();
      var x = ev.clientX || box.left + box.width / 2;
      var y = ev.clientY || box.top + box.height / 2;
      var r = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y)));

      if (reduceMotion || !document.startViewTransition) {
        apply(next);
        persist(next);
        return;
      }

      var vt = document.startViewTransition(function () {
        apply(next);
        persist(next);
      });

      vt.ready.then(function () {
        document.documentElement.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 560, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () {});
    });
  })();

  /* ---------------------------------------------------------------------
     3. Mobile nav
     --------------------------------------------------------------------- */
  (function nav() {
    var toggle = document.getElementById('menuToggle');
    var panel = document.getElementById('mobileNav');
    if (!toggle || !panel) return;

    function set(open) {
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      toggle.innerHTML = open
        ? '<svg aria-hidden="true"><use href="#i-close"/></svg>'
        : '<svg aria-hidden="true"><use href="#i-menu"/></svg>';
    }

    toggle.addEventListener('click', function () {
      set(!document.body.classList.contains('nav-open'));
    });

    panel.addEventListener('click', function (ev) {
      if (ev.target.closest('a')) set(false);
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') set(false);
    });
  })();

  /* ---------------------------------------------------------------------
     4. Scroll reveal
     --------------------------------------------------------------------- */
  (function reveal() {
    [].slice.call(document.querySelectorAll('[data-reveal-group]')).forEach(function (g) {
      [].slice.call(g.children).forEach(function (c) {
        if (!c.hasAttribute('data-reveal')) c.setAttribute('data-reveal', '');
      });
    });

    var items = [].slice.call(document.querySelectorAll('[data-reveal]'));
    if (!items.length) return;

    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el) {
      var i = 0, sib = el;
      while ((sib = sib.previousElementSibling)) {
        if (sib.hasAttribute('data-reveal')) i++;
      }
      el.style.setProperty('--d', Math.min(i, 6) * 90 + 'ms');
      io.observe(el);
    });

    // section hairlines draw in as the section arrives
    var rules = [].slice.call(document.querySelectorAll('.section--rule'));
    if (rules.length) {
      var rio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          rio.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -12% 0px' });
      rules.forEach(function (el) { rio.observe(el); });
    }
  })();

  /* ---------------------------------------------------------------------
     5. Project filter
     --------------------------------------------------------------------- */
  (function filters() {
    var buttons = [].slice.call(document.querySelectorAll('.filters button'));
    var cards = [].slice.call(document.querySelectorAll('.card[data-cat]'));
    if (!buttons.length || !cards.length) return;

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');
        buttons.forEach(function (b) {
          b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
        });
        cards.forEach(function (card) {
          var show = filter === 'all' || card.getAttribute('data-cat') === filter;
          card.hidden = !show;
        });
        document.dispatchEvent(new Event('hz:measure'));
      });
    });
  })();

  /* ---------------------------------------------------------------------
     6. Compare: baseline vs final
     --------------------------------------------------------------------- */
  (function compare() {
    var box = document.getElementById('compare');
    if (!box) return;

    var rows = [].slice.call(box.querySelectorAll('.cmp__row'));
    var buttons = [].slice.call(box.querySelectorAll('[data-state-btn]'));

    rows.forEach(function (row) {
      var base = parseFloat(row.getAttribute('data-base'));
      var final = parseFloat(row.getAttribute('data-final'));
      var min = parseFloat(row.getAttribute('data-min'));
      var max = parseFloat(row.getAttribute('data-max'));
      var span = max - min || 1;
      var p1 = Math.max(0, Math.min(100, ((base - min) / span) * 100));
      var p2 = Math.max(0, Math.min(100, ((final - min) / span) * 100));
      row.style.setProperty('--x1', p1.toFixed(2));
      row.style.setProperty('--x2', p2.toFixed(2));
      row.style.setProperty('--xa', Math.min(p1, p2).toFixed(2));
      row.style.setProperty('--xb', Math.max(p1, p2).toFixed(2));
    });

    function setState(state) {
      box.setAttribute('data-state', state);
      buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-state-btn') === state ? 'true' : 'false');
      });
    }

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setState(btn.getAttribute('data-state-btn'));
      });
    });

    setState('after');

    if (!reduceMotion && 'IntersectionObserver' in window) {
      var seen = false;
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting || seen) return;
          seen = true;
          cio.disconnect();
          setState('baseline');
          window.setTimeout(function () { setState('after'); }, 460);
        });
      }, { threshold: 0.4 });
      cio.observe(box);
    }
  })();

  /* ---------------------------------------------------------------------
     7. Modals: demo video and certificates
     --------------------------------------------------------------------- */
  (function modals() {
    var demoModal = document.getElementById('demoModal');
    var demoPlayer = document.getElementById('demoPlayer');
    var demoTitle = document.getElementById('demoTitle');
    var certModal = document.getElementById('certModal');
    var certImage = document.getElementById('certImage');
    var certTitle = document.getElementById('certTitle');
    var certOpen = document.getElementById('certOpen');
    var lastFocus = null;

    function open(modal) {
      lastFocus = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      var closeBtn = modal.querySelector('[data-close-modal]');
      if (closeBtn) closeBtn.focus();
    }

    function close(modal) {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
      if (modal === demoModal && demoPlayer) {
        demoPlayer.pause();
        demoPlayer.removeAttribute('src');
        demoPlayer.load();
      }
    }

    document.querySelectorAll('[data-demo-video]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        if (!demoModal || !demoPlayer) return;
        demoPlayer.src = trigger.getAttribute('data-demo-video');
        if (demoTitle) demoTitle.textContent = trigger.getAttribute('data-demo-title') || 'Project demo';
        open(demoModal);
        var play = demoPlayer.play();
        if (play && play.catch) play.catch(function () {});
      });
    });

    document.querySelectorAll('[data-cert-image]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        if (document.documentElement.classList.contains('flip-certs')) return;
        if (!certModal || !certImage) return;
        var src = trigger.getAttribute('data-cert-image');
        certImage.src = src;
        certImage.alt = trigger.getAttribute('data-cert-title') || 'Certificate';
        if (certTitle) certTitle.textContent = trigger.getAttribute('data-cert-title') || 'Certificate';
        if (certOpen) certOpen.href = src;
        open(certModal);
      });
    });

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var modal = btn.closest('.modal');
        if (modal) close(modal);
      });
    });

    document.querySelectorAll('.modal').forEach(function (modal) {
      modal.addEventListener('click', function (ev) {
        if (ev.target === modal) close(modal);
      });
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key !== 'Escape') return;
      document.querySelectorAll('.modal.is-open').forEach(close);
    });
  })();

  /* ---------------------------------------------------------------------
     8. Nav links: mark the section you are in
     --------------------------------------------------------------------- */
  (function activeSection() {
    if (!('IntersectionObserver' in window)) return;
    var links = [].slice.call(document.querySelectorAll('.topnav a'));
    var map = {};
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1);
      var section = document.getElementById(id);
      if (section) map[id] = a;
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = map[entry.target.id];
        if (!link) return;
        link.style.color = entry.isIntersecting ? 'var(--ink)' : '';
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Object.keys(map).forEach(function (id) {
      io.observe(document.getElementById(id));
    });
  })();

  /* ---------------------------------------------------------------------
     9. Motion: scroll progress, parallax layers, counters, card spotlight
        Everything below writes translate / opacity only, on a single rAF
        loop, and only for elements the observer says are near the viewport.
     --------------------------------------------------------------------- */
  (function motion() {
    var bar = document.querySelector('.progress__bar');

    function fmt(v, dec, pre, suf, group) {
      var out = v.toFixed(dec);
      if (group) {
        var parts = out.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        out = parts.join('.');
      }
      return pre + out + suf;
    }

    /* ---- counters ---- */
    var counters = [].slice.call(document.querySelectorAll('[data-count]'));

    function settings(el) {
      return {
        target: parseFloat(el.getAttribute('data-count')),
        dec: parseInt(el.getAttribute('data-dec') || '0', 10),
        pre: el.getAttribute('data-prefix') || '',
        suf: el.getAttribute('data-suffix') || '',
        group: el.getAttribute('data-group') === '1'
      };
    }

    function zero(el) {
      var c = settings(el);
      return fmt(0, c.dec, c.pre, c.suf, c.group);
    }

    function final(el) {
      var c = settings(el);
      return fmt(c.target, c.dec, c.pre, c.suf, c.group);
    }

    /* scramble: the digits churn for a moment, then lock onto the real value */
    function count(el) {
      var c = settings(el);
      var t0 = 0;
      var last = 0;
      var DUR = 780;
      function step(now) {
        if (!t0) t0 = now;
        var t = (now - t0) / DUR;
        if (t < 1) {
          if (now - last > 55) {
            last = now;
            var j = c.target * (0.45 + Math.random() * 1.05);
            el.textContent = fmt(j, c.dec, c.pre, c.suf, c.group);
          }
          requestAnimationFrame(step);
        } else {
          el.textContent = final(el);
        }
      }
      requestAnimationFrame(step);
    }

    if (counters.length) {
      // hold the final width so the digits never reflow the card
      counters.forEach(function (el) {
        el.style.minWidth = Math.ceil(el.getBoundingClientRect().width) + 'px';
      });

      if (reduceMotion || !('IntersectionObserver' in window)) {
        counters.forEach(function (el) { el.textContent = final(el); });
      } else {
        counters.forEach(function (el) { el.textContent = zero(el); });
        var cio = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            cio.unobserve(entry.target);
            count(entry.target);
          });
        }, { threshold: 0.55 });
        counters.forEach(function (el) { cio.observe(el); });
      }
    }

    /* ---- parallax ---- */
    var down = [], across = [], lift = [], media = [];
    if (!reduceMotion) {
      [].slice.call(document.querySelectorAll('[data-plx]')).forEach(function (el) {
        down.push({ el: el, r: parseFloat(el.getAttribute('data-plx')) || 60 });
      });
      [].slice.call(document.querySelectorAll('[data-plx-x]')).forEach(function (el) {
        across.push({ el: el, r: parseFloat(el.getAttribute('data-plx-x')) || 60 });
      });
      [].slice.call(document.querySelectorAll('[data-plx-scroll]')).forEach(function (el) {
        lift.push({ el: el, k: parseFloat(el.getAttribute('data-plx-scroll')) || 0.1 });
      });
      [].slice.call(document.querySelectorAll('[data-plx-img]')).forEach(function (el) {
        media.push({ el: el, box: el.closest('.card__media') || el, r: parseFloat(el.getAttribute('data-plx-img')) || 18 });
      });
    }

    var tracked = down.concat(across, media);
    var vh = window.innerHeight;
    var span = 0;
    var visible = null;
    var wasScrolled = null;

    function remeasure() {
      vh = window.innerHeight;
      span = document.documentElement.scrollHeight - vh;
    }

    function measure() {
      remeasure();
      tracked.forEach(function (it) { it.el.style.translate = ''; });
      tracked.forEach(function (it) {
        var r = (it.box || it.el).getBoundingClientRect();
        it.top = r.top + window.pageYOffset;
        it.h = r.height;
      });
    }

    if (tracked.length) {
      measure();
      if ('IntersectionObserver' in window) {
        visible = new WeakSet();
        var vio = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) visible.add(entry.target);
            else visible.delete(entry.target);
          });
          tick();
        }, { rootMargin: '140px 0px 140px 0px' });
        tracked.forEach(function (it) { vio.observe(it.el); });
      }
    }

    var queued = false;
    function tick() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(frame);
    }

    function frame() {
      queued = false;
      var y = window.pageYOffset;

      if (bar) {
        bar.style.transform = 'scaleX(' + (span > 0 ? Math.min(1, y / span) : 0).toFixed(4) + ')';
      }
      var sc = y > 8;
      if (sc !== wasScrolled) {
        wasScrolled = sc;
        document.body.classList.toggle('is-scrolled', sc);
      }

      var i, it, p;
      for (i = 0; i < down.length; i++) {
        it = down[i];
        if (visible && !visible.has(it.el)) continue;
        p = (y + vh - (it.top + it.h / 2)) / (vh + it.h);
        it.el.style.translate = '0 ' + ((0.5 - p) * it.r).toFixed(1) + 'px';
      }
      for (i = 0; i < across.length; i++) {
        it = across[i];
        if (visible && !visible.has(it.el)) continue;
        p = (y + vh - (it.top + it.h / 2)) / (vh + it.h);
        it.el.style.translate = ((0.5 - p) * it.r).toFixed(1) + 'px 0';
      }
      for (i = 0; i < media.length; i++) {
        it = media[i];
        if (visible && !visible.has(it.el)) continue;
        p = (y + vh - (it.top + it.h / 2)) / (vh + it.h);
        it.el.style.translate = '0 ' + ((0.5 - p) * it.r).toFixed(1) + 'px';
      }
      for (i = 0; i < lift.length; i++) {
        it = lift[i];
        it.el.style.translate = '0 ' + (-y * it.k).toFixed(1) + 'px';
      }
    }

    if (down.length || across.length || lift.length || media.length || bar) {
      window.addEventListener('scroll', tick, { passive: true });
      window.addEventListener('resize', function () {
        if (tracked.length) measure(); else remeasure();
        tick();
      });
      window.addEventListener('load', function () { remeasure(); tick(); });
      tick();
    }

    /* ---- card spotlight follows the pointer ---- */
    if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
      [].slice.call(document.querySelectorAll('.card')).forEach(function (card) {
        var box = null, queued = false, mx = 50, my = 0;
        card.addEventListener('pointerenter', function () { box = card.getBoundingClientRect(); });
        card.addEventListener('pointermove', function (ev) {
          if (!box) box = card.getBoundingClientRect();
          mx = ((ev.clientX - box.left) / box.width) * 100;
          my = ((ev.clientY - box.top) / box.height) * 100;
          if (queued) return;
          queued = true;
          requestAnimationFrame(function () {
            queued = false;
            card.style.setProperty('--mx', mx.toFixed(1) + '%');
            card.style.setProperty('--my', my.toFixed(1) + '%');
          });
        }, { passive: true });
        card.addEventListener('pointerleave', function () { box = null; });
      });
    }
  })();

  /* ---------------------------------------------------------------------
     10. Horizontal work section (desktop only). The cards live inside a
         sticky pin; scroll progress across the section translates the
         track. Phones keep the plain vertical grid: the pin never applies
         below 900px, and reduced motion keeps it vertical everywhere.
     --------------------------------------------------------------------- */
  (function horizontalWork() {
    var work = document.querySelector('.work');
    if (!work) return;
    var cards = work.querySelector('.cards');
    if (!cards) return;

    var wrap = document.createElement('div');
    wrap.className = 'cards-h';
    var pin = document.createElement('div');
    pin.className = 'cards-h__pin';
    cards.parentNode.insertBefore(wrap, cards);
    wrap.appendChild(pin);
    pin.appendChild(cards);

    var mq = window.matchMedia('(min-width: 900px)');
    var dist = 0;
    var queued = false;

    function on() { return mq.matches && !reduceMotion; }

    function frame() {
      queued = false;
      if (!on() || !dist) return;
      var rect = wrap.getBoundingClientRect();
      var travel = wrap.offsetHeight - window.innerHeight;
      var p = travel > 0 ? (-rect.top) / travel : 0;
      p = p < 0 ? 0 : p > 1 ? 1 : p;
      cards.style.transform = 'translate3d(' + (-(p * dist)).toFixed(1) + 'px,0,0)';
    }

    function measure() {
      if (!on()) {
        work.classList.remove('is-hz');
        wrap.style.height = '';
        cards.style.transform = '';
        dist = 0;
        return;
      }
      work.classList.add('is-hz');
      cards.style.transform = '';
      wrap.style.height = 'auto';
      dist = Math.max(0, cards.scrollWidth - pin.clientWidth);
      wrap.style.height = (pin.clientHeight + dist) + 'px';
      frame();
    }

    function tick() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(frame);
    }

    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    document.addEventListener('hz:measure', measure);
    measure();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  })();

  /* ---------------------------------------------------------------------
     11. Cursor peek: hovering a card's text half floats that project's
         image under the pointer. Desktop pointers only, so it never
         duplicates the image already sitting inside the card on touch.
     --------------------------------------------------------------------- */
  (function cursorPeek() {
    if (reduceMotion || !window.matchMedia('(min-width: 900px)').matches) return;
    var bodies = [].slice.call(document.querySelectorAll('.card__body'));
    if (!bodies.length) return;

    var peek = document.createElement('div');
    peek.className = 'cursor-peek';
    var img = document.createElement('img');
    img.alt = '';
    var cap = document.createElement('span');
    cap.className = 'cursor-peek__cap';
    peek.appendChild(img);
    peek.appendChild(cap);
    document.body.appendChild(peek);

    var tx = 0, ty = 0, cx = 0, cy = 0, on = false, raf = 0;

    function loop() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      peek.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      raf = (on || Math.abs(tx - cx) > 0.4 || Math.abs(ty - cy) > 0.4) ? requestAnimationFrame(loop) : 0;
    }

    function wake() { if (!raf) raf = requestAnimationFrame(loop); }

    bodies.forEach(function (body) {
      var card = body.closest('.card');
      var source = card ? card.querySelector('.card__media img') : null;
      if (!source) return;
      body.addEventListener('pointerenter', function (ev) {
        img.src = source.currentSrc || source.src;
        var title = card.querySelector('.card__title');
        cap.textContent = title ? title.textContent.trim() : '';
        tx = cx = ev.clientX + 26;
        ty = cy = Math.min(ev.clientY + 26, window.innerHeight - 210);
        on = true;
        peek.classList.add('is-on');
        wake();
      });
      body.addEventListener('pointermove', function (ev) {
        tx = ev.clientX + 26;
        ty = Math.min(ev.clientY + 26, window.innerHeight - 210);
        wake();
      }, { passive: true });
      body.addEventListener('pointerleave', function () {
        on = false;
        peek.classList.remove('is-on');
      });
    });

    function hide() {
      on = false;
      peek.classList.remove('is-on');
    }
    document.addEventListener('pointerdown', hide, { passive: true });
    window.addEventListener('scroll', hide, { passive: true });
  })();

  /* ---------------------------------------------------------------------
     12. Magnetic buttons: the button leans a few pixels toward the
         pointer. Uses the translate property so existing hover transforms
         are untouched.
     --------------------------------------------------------------------- */
  (function magnetic() {
    if (reduceMotion || !window.matchMedia('(min-width: 900px)').matches) return;
    [].slice.call(document.querySelectorAll('.btn, .filters button')).forEach(function (el) {
      var box = null;
      el.addEventListener('pointerenter', function () { box = el.getBoundingClientRect(); });
      el.addEventListener('pointermove', function (ev) {
        if (!box) box = el.getBoundingClientRect();
        var dx = ev.clientX - (box.left + box.width / 2);
        var dy = ev.clientY - (box.top + box.height / 2);
        var x = Math.max(-9, Math.min(9, dx * 0.28));
        var y = Math.max(-9, Math.min(9, dy * 0.28));
        el.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      }, { passive: true });
      el.addEventListener('pointerleave', function () {
        box = null;
        el.style.translate = '';
      });
    });
  })();

  /* ---------------------------------------------------------------------
     12b. The footer wordmark is the last thing on the page, so the usual
          reveal margin never reaches it. Give it its own trigger.
     --------------------------------------------------------------------- */
  (function footerMark() {
    var mark = document.querySelector('.site-foot__mark');
    if (!mark) return;
    if (reduceMotion) {
      mark.classList.add('is-in');
      return;
    }
    function check() {
      var r = mark.getBoundingClientRect();
      if (r.top < window.innerHeight - 30) {
        mark.classList.add('is-in');
        window.removeEventListener('scroll', check);
        window.removeEventListener('resize', check);
      }
    }
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();
  })();

  /* ---------------------------------------------------------------------
     13. Hero dot grid: a field of dots that light up around the pointer.
         Canvas on fine pointers only; touch gets a static CSS dot pattern.
     --------------------------------------------------------------------- */
  (function heroDots() {
    var hero = document.querySelector('.hero');
    if (!hero) return;

    var layer = document.createElement('div');
    layer.className = 'hero__dots';
    hero.insertBefore(layer, hero.firstChild);
    if (reduceMotion || !finePointer) return;

    var cv = document.createElement('canvas');
    layer.appendChild(cv);

    var ctx = cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, gap = 26;
    var mx = -9999, my = -9999;
    var raf = 0;

    function size() {
      var r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function ink() {
      var v = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
      return v || '#131110';
    }

    function draw() {
      raf = 0;
      ctx.clearRect(0, 0, W, H);
      var color = ink();
      var R = 130;
      for (var y = gap; y < H; y += gap) {
        for (var x = gap; x < W; x += gap) {
          var d = Math.hypot(x - mx, y - my);
          var lit = d < R ? 1 - d / R : 0;
          var a = 0.12 + lit * lit * 0.7;
          var s = 1.6 + lit * 1.8;
          ctx.globalAlpha = a;
          ctx.fillStyle = color;
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    }

    function wake() { if (!raf) raf = requestAnimationFrame(draw); }

    hero.addEventListener('pointermove', function (ev) {
      var r = hero.getBoundingClientRect();
      mx = ev.clientX - r.left;
      my = ev.clientY - r.top;
      wake();
    }, { passive: true });
    hero.addEventListener('pointerleave', function () {
      mx = -9999; my = -9999; wake();
    });
    window.addEventListener('resize', size);
    size();
  })();

  /* ---------------------------------------------------------------------
     14. The name types itself in on load.
     --------------------------------------------------------------------- */
  (function typing() {
    var words = [].slice.call(document.querySelectorAll('.hero__word'));
    if (!words.length || reduceMotion) return;

    var all = [];
    words.forEach(function (w) {
      var text = w.textContent.trim();
      var caret = document.createElement('span');
      caret.className = 'caret';
      caret.setAttribute('aria-hidden', 'true');
      w.setAttribute('aria-label', text);
      w.textContent = '';
      var chars = text.split('').map(function (c) {
        var sp = document.createElement('span');
        sp.className = 'ch';
        sp.textContent = c;
        w.appendChild(sp);
        all.push(sp);
        return sp;
      });
      if (chars.length) chars[chars.length - 1].parentNode.appendChild(caret);
    });

    var carets = [].slice.call(document.querySelectorAll('.hero__word .caret'));
    var i = 0;
    function next() {
      if (i >= all.length) {
        carets.forEach(function (c) { c.classList.remove('is-on'); });
        return;
      }
      all[i].classList.add('is-on');
      i++;
      window.setTimeout(next, 46);
    }
    window.setTimeout(function () {
      carets.forEach(function (c) { c.classList.add('is-on'); });
      next();
    }, 120);
  })();

  /* ---------------------------------------------------------------------
     15. Cards tilt toward the pointer.
     --------------------------------------------------------------------- */
  (function tilt() {
    if (reduceMotion || !finePointer) return;
    [].slice.call(document.querySelectorAll('.card')).forEach(function (card) {
      var box = null, queued = false, rx = 0, ry = 0;
      card.addEventListener('pointerenter', function () {
        box = card.getBoundingClientRect();
        card.classList.add('is-tilting');
      });
      card.addEventListener('pointermove', function (ev) {
        if (!box) box = card.getBoundingClientRect();
        var px = (ev.clientX - box.left) / box.width - 0.5;
        var py = (ev.clientY - box.top) / box.height - 0.5;
        rx = (-py * 3.2).toFixed(2);
        ry = (px * 3.6).toFixed(2);
        if (queued) return;
        queued = true;
        requestAnimationFrame(function () {
          queued = false;
          card.style.setProperty('--tx', rx + 'deg');
          card.style.setProperty('--ty', ry + 'deg');
        });
      }, { passive: true });
      card.addEventListener('pointerleave', function () {
        box = null;
        card.classList.remove('is-tilting');
        card.style.setProperty('--tx', '0deg');
        card.style.setProperty('--ty', '0deg');
      });
    });
  })();

  /* ---------------------------------------------------------------------
     16. Results draw themselves: each row's bar grows, then its dots land.
     --------------------------------------------------------------------- */
  (function resultsDraw() {
    var box = document.getElementById('compare');
    if (!box || reduceMotion || !('IntersectionObserver' in window)) return;

    [].slice.call(box.querySelectorAll('.cmp__row')).forEach(function (row, i) {
      row.style.setProperty('--i', i);
    });
    box.classList.add('is-draw');

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.disconnect();
        requestAnimationFrame(function () { box.classList.add('is-drawn'); });
      });
    }, { threshold: 0.25 });
    io.observe(box);
  })();

  /* ---------------------------------------------------------------------
     17. Certificates flip to show the certificate itself.
     --------------------------------------------------------------------- */
  (function certFlip() {
    var certs = [].slice.call(document.querySelectorAll('.cert'));
    if (!certs.length) return;

    certs.forEach(function (cert) {
      var img = cert.querySelector('[data-cert-image]');
      if (!img) return;
      var src = img.getAttribute('data-cert-image');
      var title = img.getAttribute('data-cert-title') || 'Certificate';

      var inner = document.createElement('div');
      inner.className = 'cert__inner';
      var front = document.createElement('div');
      front.className = 'cert__face cert__face--front';
      while (cert.firstChild) front.appendChild(cert.firstChild);

      var back = document.createElement('div');
      back.className = 'cert__face cert__face--back';
      var el = document.createElement('img');
      el.src = src;
      el.alt = title;
      el.loading = 'lazy';
      back.appendChild(el);

      inner.appendChild(front);
      inner.appendChild(back);
      cert.appendChild(inner);
      cert.classList.add('is-flip');

      var trigger = cert.querySelector('[data-cert-image]');
      if (trigger) {
        trigger.setAttribute('aria-pressed', 'false');
        trigger.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          var on = cert.classList.toggle('is-flipped');
          trigger.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }
    });
    document.documentElement.classList.add('flip-certs');
  })();

  /* ---------------------------------------------------------------------
     18. Icons draw themselves in as they arrive.
     --------------------------------------------------------------------- */
  (function iconDraw() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    var icons = [].slice.call(document.querySelectorAll('a svg, button svg')).filter(function (svg) {
      return svg.querySelector('use');
    });
    if (!icons.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);
        el.classList.add('is-in');
      });
    }, { threshold: 0.6 });
    icons.forEach(function (svg, i) {
      svg.classList.add('icon-draw');
      svg.style.transitionDelay = Math.min(i, 8) * 45 + 'ms';
      io.observe(svg);
    });
  })();

  /* ---------------------------------------------------------------------
     19. Grain layer and 20. custom cursor.
     --------------------------------------------------------------------- */
  (function grain() {
    var g = document.createElement('div');
    g.className = 'grain';
    g.setAttribute('aria-hidden', 'true');
    document.body.appendChild(g);
  })();

  (function cursorRing() {
    if (reduceMotion || !finePointer) return;
    var ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);

    var tx = -100, ty = -100, cx = -100, cy = -100, raf = 0, on = false;

    function loop() {
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      ring.style.translate = cx.toFixed(1) + 'px ' + cy.toFixed(1) + 'px';
      if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) {
        raf = requestAnimationFrame(loop);
      } else {
        raf = 0;
      }
    }

    document.addEventListener('pointermove', function (ev) {
      tx = ev.clientX;
      ty = ev.clientY;
      if (!on) {
        on = true;
        document.documentElement.classList.add('has-cursor');
        ring.classList.add('is-on');
        cx = tx; cy = ty;
      }
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });

    document.addEventListener('pointerover', function (ev) {
      var t = ev.target;
      var big = t.closest && t.closest('a, button, .card');
      ring.classList.toggle('is-big', !!big);
    });

    document.addEventListener('pointerleave', function () {
      ring.classList.remove('is-on');
      document.documentElement.classList.remove('has-cursor');
      on = false;
    });
  })();


  /* 21. scroll-written prose -------------------------------------------------
     Section intros and About prose write themselves word by word,
     driven by scroll position (not a timer) so scrolling back rewinds them.
     Only opacity changes; every word keeps its place in the line. */
  (function () {
    if (reduceMotion) return;
    var SEL = '.section__note, .compare__copy, .certs__note, .about__prose p';
    var els = [].slice.call(document.querySelectorAll(SEL));
    if (!els.length) return;

    function wrap(el) {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var nodes = [], n, i = 0;
      while ((n = walker.nextNode())) if (/\S/.test(n.nodeValue)) nodes.push(n);
      for (var k = 0; k < nodes.length; k++) {
        var parts = nodes[k].nodeValue.split(/(\s+)/);
        var frag = document.createDocumentFragment();
        for (var j = 0; j < parts.length; j++) {
          var part = parts[j];
          if (!part) continue;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); continue; }
          var s = document.createElement('span');
          s.className = 'w';
          s.style.setProperty('--i', String(i));
          s.textContent = part;
          frag.appendChild(s);
          i++;
        }
        nodes[k].parentNode.replaceChild(frag, nodes[k]);
      }
      el.style.setProperty('--n', String(i));
      el.classList.add('rw');
      return i;
    }

    var items = els.map(function (el) { return { el: el, p: -1 }; });
    items.forEach(function (it) { wrap(it.el); });

    var ticking = false;

    function measure() {
      ticking = false;
      var vh = window.innerHeight || 0;
      var start = vh * 0.95, end = vh * 0.58, span = start - end;
      for (var k = 0; k < items.length; k++) {
        var it = items[k], r = it.el.getBoundingClientRect();
        var denom = r.height + span;
        var p = denom > 0 ? (start - r.top) / denom : 1;
        p = p < 0 ? 0 : p > 1 ? 1 : p;
        if (Math.abs(p - it.p) < 0.002) continue;
        it.p = p;
        it.el.style.setProperty('--p', p.toFixed(3));
      }
    }

    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(measure); } }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', measure);
    measure();
    setTimeout(measure, 350);
  })();

})();
