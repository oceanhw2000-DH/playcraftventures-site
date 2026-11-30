/* Runs before the app mounts (classic, non-deferred, tiny).
   - applies the Launch theme class immediately (no purple flash)
   - stops the hero Montage video from loading (the 3D scene replaces it; Montage.mp4 stays in the repo)
   - recolours the podcast particle field to gold / sunrise */
(function () {
  'use strict';
  var d = document.documentElement; d.classList.add('pcv-launch');
  window.ZTS_PARTICLE_COLORS = ['rgba(242, 193, 78,', 'rgba(255, 154, 60,', 'rgba(255, 223, 138,'];
  // skip the old Montage poster image before React sets it (scoped to <video> + that one file only)
  try {
    var vsa = Element.prototype.setAttribute;
    HTMLVideoElement.prototype.setAttribute = function (n, v) { if (n === 'poster' && /hero-poster\.jpg/.test(String(v))) return; return vsa.call(this, n, v); };
  } catch (e) {}
  function kill(v) {
    if (v.__pcvKilled) return; v.__pcvKilled = true;
    try {
      v.autoplay = false; v.preload = 'none'; v.removeAttribute('autoplay'); v.removeAttribute('poster');
      var s = v.querySelectorAll('source'); for (var i = 0; i < s.length; i++) s[i].removeAttribute('src');
      v.removeAttribute('src'); v.load();
    } catch (e) {}
  }
  function scan(root) {
    var vs = (root.querySelectorAll ? root.querySelectorAll('video') : []);
    for (var i = 0; i < vs.length; i++) { var src = vs[i].querySelector('source[src*="Montage"]'); if (src || /Montage/.test(vs[i].getAttribute('src') || '')) kill(vs[i]); }
  }
  new MutationObserver(function (ms) {
    for (var i = 0; i < ms.length; i++) for (var j = 0; j < ms[i].addedNodes.length; j++) { var n = ms[i].addedNodes[j]; if (n.nodeType === 1) { if (n.tagName === 'VIDEO') scan(n.parentNode || n); else scan(n); } }
  }).observe(d, { childList: true, subtree: true });
})();
