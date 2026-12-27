/* Cakebread Science — Shared UI & formatting helpers (zero dependencies).
   Exposes window.CBSUI = { esc, strip, fmtDate, ago, within, toast, shuffle, nuc }. */
(function () {
  if (window.CBSUI) return;
  const DAY = 864e5;
  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ESC_MAP[c]);
  }

  function strip(s) {
    return String(s || '').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
  }

  function shuffle(a) {
    const out = Array.isArray(a) ? a.slice() : [];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function nuc(h) {
    return String(h || '').replace(/<span class="nuc"><sup>(.*?)<\/sup><sub>(.*?)<\/sub>/g, '<span class="nuc"><span class="ns"><i>$1</i><i>$2</i></span>');
  }

  function fmtDate(t) {
    if (!t) return '';
    try { return new Date(t).toLocaleDateString('en-GB'); } catch (e) { return ''; }
  }

  function ago(t) {
    if (!t) return 'never';
    const d = (Date.now() - t) / DAY;
    if (d < 1 / 24) return 'just now';
    if (d < 1) return Math.round(d * 24) + 'h ago';
    if (d < 2) return 'yesterday';
    if (d < 30) return Math.floor(d) + ' days ago';
    return fmtDate(t);
  }

  function within(p, ms) {
    return new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error('timeout')), ms);
      Promise.resolve(p).then(
        v => { clearTimeout(t); ok(v); },
        e => { clearTimeout(t); no(e); }
      );
    });
  }

  let toastTimer = null, hideTimer = null;
  function toast(msg, opts) {
    if (typeof document === 'undefined') return;
    let el = document.getElementById('cbs-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'cbs-toast';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;right:18px;bottom:18px;z-index:2147482600;max-width:360px;background:#111;color:#fff;border:2px solid #111;box-shadow:0 4px 0 rgba(0,0,0,.35);padding:10px 14px;font:600 14px/1.35 Barlow,Arial,sans-serif;transition:opacity .2s';
      document.body.appendChild(el);
    }
    el.textContent = String(msg || '');
    el.style.opacity = '1';
    el.style.display = 'block';
    clearTimeout(toastTimer);
    clearTimeout(hideTimer);
    const dur = (opts && opts.ms) || 3200;
    toastTimer = setTimeout(() => { el.style.opacity = '0'; hideTimer = setTimeout(() => { el.style.display = 'none'; }, 220); }, dur);
  }

  window.CBSUI = { esc, strip, fmtDate, ago, within, toast, shuffle, nuc };
})();
