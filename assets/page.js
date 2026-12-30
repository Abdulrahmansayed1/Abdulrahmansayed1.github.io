/* Page transition between the home page and the case studies.
   A panel wipes up to cover the page, the browser navigates, and the next
   page wipes it away. Reduced motion gets a plain navigation.
   No dependencies, ~2 KB. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var el = null;

  function paper() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return dark ? '#0d0c11' : '#f3efe6';
  }

  function make(origin) {
    var d = document.createElement('div');
    d.setAttribute('aria-hidden', 'true');
    d.style.cssText = [
      'position:fixed', 'inset:0', 'z-index:9999', 'pointer-events:none',
      'background:' + paper(), 'transform-origin:' + origin, 'will-change:transform',
      'transform:scaleY(1)', 'transition:none'
    ].join(';');
    document.body.appendChild(d);
    el = d;
    return d;
  }

  /* arriving: cover instantly, then lift away upward */
  function enter() {
    var d = make('top');
    d.getBoundingClientRect();
    requestAnimationFrame(function () {
      d.style.transition = 'transform .42s cubic-bezier(.76,0,.24,1)';
      d.style.transform = 'scaleY(0)';
      window.setTimeout(function () {
        if (d.parentNode) d.parentNode.removeChild(d);
        if (el === d) el = null;
      }, 460);
    });
  }

  /* leaving: wipe up from the bottom, then navigate */
  function leave(href) {
    var d = make('bottom');
    d.style.transform = 'scaleY(0)';
    d.getBoundingClientRect();
    requestAnimationFrame(function () {
      d.style.transition = 'transform .3s cubic-bezier(.76,0,.24,1)';
      d.style.transform = 'scaleY(1)';
      window.setTimeout(function () { window.location.href = href; }, 290);
    });
  }

  if (!reduce) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', enter);
    } else {
      enter();
    }
  }

  document.addEventListener('click', function (ev) {
    if (reduce || ev.defaultPrevented) return;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
    var a = ev.target.closest ? ev.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || a.target === '_blank') return;
    if (a.hasAttribute('download') || /^https?:|^mailto:|^tel:/i.test(href)) return;
    if (!/\.html?(\?|#|$)/.test(href)) return;
    ev.preventDefault();
    leave(href);
  }, true);

  window.addEventListener('pageshow', function (ev) {
    if (!ev.persisted) return;
    if (el && el.parentNode) el.parentNode.removeChild(el);
    el = null;
  });

  /* The nav mark draws itself with the same dot grid as the intro:
     the element's own text is sampled into a dot mask, the dots light up,
     then the canvas fades out and the crisp text is left behind. */
  function drawMark(el) {
    if (reduce) return;
    var label = (el.getAttribute('aria-label') || el.textContent || '').trim();
    if (!label) return;

    var cs = getComputedStyle(el);
    var rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    var canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2';
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.appendChild(canvas);

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = rect.width, H = rect.height;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    var cell = 3;
    var cols = Math.max(1, Math.floor(W / cell));
    var rows = Math.max(1, Math.floor(H / cell));

    var off = document.createElement('canvas');
    off.width = cols; off.height = rows;
    var octx = off.getContext('2d');
    octx.fillStyle = '#000';
    octx.textBaseline = 'middle';
    octx.textAlign = 'center';
    var size = parseFloat(cs.fontSize) * (rows * cell) / Math.max(1, parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2);
    octx.font = (cs.fontWeight || 700) + ' ' + (rows * 1.05) + 'px ' + (cs.fontFamily || 'sans-serif');
    octx.fillText(label, cols / 2, rows / 2);
    var data = octx.getImageData(0, 0, cols, rows).data;

    var mask = new Float32Array(cols * rows);
    for (var i = 0; i < cols * rows; i++) mask[i] = data[i * 4 + 3] > 110 ? 1 : 0;

    var ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#131110';
    var start = performance.now();
    var DUR = 620;

    function frame(now) {
      var t = Math.min((now - start) / DUR, 1);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = ink;
      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var m = mask[r * cols + c];
          if (!m) continue;
          var d = Math.abs(c / cols - 0.5);
          var p = Math.max(0, Math.min(1, (t - d * 0.5) / 0.5));
          ctx.globalAlpha = p;
          ctx.fillRect(c * cell, r * cell, cell - 0.8, cell - 0.8);
        }
      }
      ctx.globalAlpha = 1;
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        canvas.style.transition = 'opacity .3s ease';
        canvas.style.opacity = '0';
        window.setTimeout(function () {
          if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        }, 340);
      }
    }
    requestAnimationFrame(frame);
  }

  function marks() {
    [].slice.call(document.querySelectorAll('.brand, .logo')).forEach(drawMark);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', marks);
  } else {
    marks();
  }
})();
