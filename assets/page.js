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
})();
