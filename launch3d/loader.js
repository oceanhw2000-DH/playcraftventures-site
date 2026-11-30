/* PlayCraft "Launch" scroll-story (preview/launch-3d).
   Adds a fixed WebGL backdrop behind the existing site plus three short story interludes between sections.
   No existing section, copy, or media is removed or changed. v2: the 3D scene is the hero backdrop (the Montage video is no longer loaded, see early.js);
   a static poster (hero-poster-3d.jpg) shows until the first WebGL frame and stays for no-WebGL. */
(function () {
  'use strict';
  var BASE = 'launch3d/';
  var capture = /[?&]capture/.test(location.search);
  function hasWebGL() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

  function interlude(id, label, text, extra) {
    var d = document.createElement('div');
    d.className = 'pcv-interlude ' + (extra || ''); d.id = id; d.setAttribute('aria-hidden', 'false');
    d.innerHTML = '<div class="pcv-interlude-inner"><p class="pcv-chap">' + label + '</p><p class="pcv-line">' + text + '</p></div>';
    return d;
  }

  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }

  function setup() {
    var vision = document.getElementById('vision'), news = document.getElementById('news'), podcast = document.getElementById('podcast'), contact = document.getElementById('contact');
    var footer = document.querySelector('#root footer');
    if (!vision || !news || !podcast || !contact || !footer) return false;
    var wrap = vision.parentNode, hero = wrap.querySelector('section');
    var strengths = vision.nextElementSibling;
    document.documentElement.classList.add('pcv-launch');
    hero.classList.add('pcv-hero');
    vision.classList.add('pcv-dim', 'pcv-dim-vision'); strengths.classList.add('pcv-dim', 'pcv-dim-strengths');
    news.classList.add('pcv-dim', 'pcv-dim-news'); contact.classList.add('pcv-dim', 'pcv-dim-contact'); footer.classList.add('pcv-dim', 'pcv-dim-footer');
    podcast.classList.add('pcv-dim-podcast');

    // Key Strengths: bento layout + one animated 3D figure per strength (figure slots replace the photos)
    var ksCards = [];
    var ksGrid = strengths.querySelector('.grid');
    if (ksGrid) {
      strengths.classList.add('pcv-ks-section'); ksGrid.classList.add('pcv-ks-grid');
      Array.prototype.forEach.call(ksGrid.children, function (card, i) {
        var slot = card.firstElementChild, text = card.children[1];
        if (!slot || !text) return;
        card.classList.add('pcv-ks-card', 'pcv-ks-' + i); slot.classList.add('pcv-ks-slot', 'pcv-ks-slot-' + i); text.classList.add('pcv-ks-text');
        // header row: icon badge + number (a static copy of React's badge; the original stays hidden in the slot)
        if (!text.querySelector('.pcv-ks-head')) {
          var head = document.createElement('div'); head.className = 'pcv-ks-head';
          var badge = slot.querySelector('.absolute.bottom-4 > div');
          if (badge) { var b = badge.cloneNode(true); b.removeAttribute('style'); b.className = 'pcv-ks-badge'; head.appendChild(b); }
          var num = document.createElement('span'); num.className = 'pcv-ks-num'; num.textContent = ('0' + (i + 1)) + ' / 0' + ksGrid.children.length; head.appendChild(num);
          text.insertBefore(head, text.firstChild);
        }
        ksCards.push({ card: card, slot: slot });
      });
    }

    // Story interludes, real site copy only
    var i1 = interlude('pcv-capital', '01 — Capital', 'Both capital and industry insight.', 'pcv-first');
    var i2 = interlude('pcv-founders', '02 — Founders', 'Visionary founders in gaming and entertainment.');
    var i3 = interlude('pcv-launch', '03 — Launch', 'Building the Next Era of AI-Powered Experiences.', 'pcv-right');
    wrap.insertBefore(i1, vision); wrap.insertBefore(i2, news); wrap.insertBefore(i3, contact);

    var canvas = document.createElement('canvas'); canvas.id = 'pcv-launch-canvas'; canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);

    if (!hasWebGL()) { document.documentElement.classList.add('pcv-no-webgl'); return true; }

    var started = false;
    function boot() {
      if (started) return; started = true;
            loadScript(BASE + 'gsap.min.js').then(function () { return loadScript(BASE + 'ScrollTrigger.min.js'); })
        .then(function () { return import('./launch-bg.min.js?v=preview4'); })
        .then(function (m) {
          m.start({ canvas: canvas, hero: hero, strengths: { section: strengths, cards: ksCards }, chapters: [
            { el: hero, from: 0.0, to: 0.1, start: 'top top' }, { el: i1, from: 0.1, to: 0.17 }, { el: vision, from: 0.17, to: 0.3 }, { el: strengths, from: 0.3, to: 0.4 },
            { el: i2, from: 0.4, to: 0.52 }, { el: news, from: 0.52, to: 0.6 }, { el: podcast, from: 0.6, to: 0.72 },
            { el: i3, from: 0.72, to: 0.86 }, { el: contact, from: 0.86, to: 0.97 }, { el: footer, from: 0.97, to: 1.0 }] });
        })
        .catch(function (e) { console.warn('Launch backdrop unavailable', e); document.documentElement.classList.add('pcv-no-webgl'); });
    }
    // v2: the 3D scene is the hero, so boot as soon as the app has mounted (poster image shows until the first frame)
    boot();
    return true;
  }

  function wait() {
    if (setup()) return;
    var mo = new MutationObserver(function () { if (setup()) mo.disconnect(); });
    mo.observe(document.getElementById('root') || document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wait); else wait();
})();
