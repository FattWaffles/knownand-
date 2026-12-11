// known & — nav toggle, first-touch attribution, inquiry form. No analytics; form values never leave the form submit.
document.documentElement.classList.remove('no-js');
(function () {
  var t = document.querySelector('.nav-toggle'), n = document.getElementById('site-nav');
  if (t && n) t.addEventListener('click', function () {
    var open = n.classList.toggle('open'); t.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  // First landing page and referrer for this visit (session only, path only: no query strings kept).
  try {
    if (!sessionStorage.getItem('ka_landing')) {
      sessionStorage.setItem('ka_landing', location.pathname);
      var r = document.referrer, ref = 'none (direct, or the browser sent no referrer)';
      if (r) { try { var u = new URL(r); ref = u.host === location.host ? 'internal' : u.origin; } catch (e) { ref = 'unknown'; } }
      sessionStorage.setItem('ka_ref', ref);
    }
  } catch (e) {}

  var f = document.querySelector('form[data-inquiry]');
  if (!f) return;
  var params = new URLSearchParams(location.search), sel = f.querySelector('[name=service]');
  if (sel && params.get('service') && sel.querySelector('option[value="' + params.get('service') + '"]')) sel.value = params.get('service');
  function setHidden(name, v) { var i = f.querySelector('[name=' + name + ']'); if (i) i.value = v; }
  try {
    setHidden('first_landing_page', sessionStorage.getItem('ka_landing') || 'unknown (not captured)');
    setHidden('referrer', sessionStorage.getItem('ka_ref') || 'unknown (not captured)');
  } catch (e) { setHidden('first_landing_page', 'unknown (storage unavailable)'); setHidden('referrer', 'unknown (storage unavailable)'); }
  setHidden('submission_page', location.pathname);

  var status = f.querySelector('.status-slot'), btn = f.querySelector('button[type=submit]');
  function fieldError(input, msg) {
    var id = input.id + '-err', e = document.getElementById(id);
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      if (!e) { e = document.createElement('p'); e.className = 'err'; e.id = id; input.insertAdjacentElement('afterend', e); }
      e.textContent = msg; input.setAttribute('aria-describedby', id);
    } else { input.removeAttribute('aria-invalid'); if (e) e.remove(); }
  }
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var bad = null;
    ['name', 'company', 'email', 'message'].forEach(function (k) {
      var i = f.querySelector('[name=' + k + ']'); if (!i) return;
      var v = i.value.trim(), msg = '';
      if (!v) msg = 'Please fill this in.';
      else if (k === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) msg = 'Please check the email address.';
      fieldError(i, msg); if (msg && !bad) bad = i;
    });
    if (bad) { status.innerHTML = '<p class="status error" role="alert">Some fields need attention. Your other answers are kept.</p>'; bad.focus(); return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch(f.action, { method: 'POST', body: new FormData(f), headers: { Accept: 'application/json' } })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.j && res.j.error || 'not accepted');
        f.outerHTML = '<div class="status" role="status" tabindex="-1" id="sent"><h2 class="h3">Thanks. known &amp; has your project.</h2><p>We will reply by email to the address you gave. Nothing else to do for now.</p></div>';
        var s = document.getElementById('sent'); if (s) s.focus();
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Get a project quote';
        status.innerHTML = '<p class="status error" role="alert" tabindex="-1">Your inquiry was not sent. Everything you typed is still here, so you can try again. If it fails again, please try again later; nothing was sent.</p>';
        status.firstChild.focus();
      });
  });
})();
