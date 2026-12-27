/* Games need a signed-in, explicitly teacher-approved account (18 Dec 2026: strict opt-in via gameAccess/{uid}.games === 'approved').
   Put this FIRST in <head>:
     <script src="/js/game-gate.js"></script>                → restricted: sign-in + explicit games approval, play logged
     <script src="/js/game-gate.js" data-mode="log"></script> → open to everyone, plays logged when signed in
   The real check runs in a hidden frame (/play/check.html) with the site's own Firebase, so it never clashes with
   the Firebase version a game loads. Separate from site login: blocking games never blocks science lessons/homework,
   and existing science students are NOT grandfathered into Elevenstudents games.
   FAILS SAFE: a restricted page stays completely hidden & non-interactive behind "Checking you can play…" until
   /play/check.html confirms live with Firebase; 'deny' or timeout (8 s) redirects immediately to /play/?next=<this page>. */
(function () {
  var host = (location.hostname || '').toLowerCase();
  if (!/^(www\.)?cakebreadscience\.com$/.test(host) && !/[?&]testgate=1(?:&|$)/.test(location.search || '')) return;
  var s = document.currentScript || {};
  var mode = (s.dataset && s.dataset.mode) === 'log' ? 'log' : 'gate';
  var KEY = 'cbs.games.ok2';
  var here = location.pathname + location.search;
  var done = false;
  var toGate = function (why) {
    if (done) return;
    done = true;
    try { localStorage.removeItem(KEY); localStorage.removeItem('cbs.games.ok'); } catch (e) {}
    location.replace('/play/?next=' + encodeURIComponent(here) + (why ? '&why=' + why : ''));
  };

  if (mode === 'gate') {
    var ok = null;
    try { ok = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!ok || !ok.uid) { toGate(); return; }   // never games-approved in this browser: go straight to sign-in / ask-approval page
    var root = document.documentElement;
    root.classList.add('cbs-gating');
    var st = document.createElement('style');
    st.textContent = 'html.cbs-gating{overflow:hidden!important}html.cbs-gating body{visibility:hidden!important;pointer-events:none!important}' +
      'html.cbs-gating::before{content:"Checking you can play…";visibility:visible;pointer-events:auto;position:fixed;inset:0;display:flex;align-items:center;justify-content:center;' +
      'background:#eeeae0;color:#111;font:700 20px Barlow,Arial,sans-serif;z-index:2147483647}';
    (document.head || root).appendChild(st);
    setTimeout(function () { if (!done) toGate('check'); }, 16000);
  }

  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin || !e.data || !e.data.cbsGate || mode !== 'gate' || done) return;
    if (e.data.cbsGate === 'ok') { done = true; document.documentElement.classList.remove('cbs-gating'); }
    else toGate(e.data.cbsGate === 'offline' ? 'check' : '');
  });

  function addFrame() {
    var f = document.createElement('iframe');
    f.src = '/play/check.html?mode=' + mode + '&page=' + encodeURIComponent(location.pathname) + '&title=' + encodeURIComponent(document.title || '');
    f.title = 'Game sign-in check';
    f.setAttribute('aria-hidden', 'true');
    f.tabIndex = -1;
    f.style.cssText = 'position:absolute;width:1px;height:1px;border:0;left:-9999px;top:-9999px;visibility:hidden';
    document.body.appendChild(f);
    if (mode === 'gate') setTimeout(function () { if (!done) toGate('check'); }, 8000);
  }
  if (document.body) addFrame(); else document.addEventListener('DOMContentLoaded', addFrame);
})();
