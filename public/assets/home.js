/* Home: the "Follow the papers" form, sent to Formspree. No tracking, no cookies. */
(function () {
  'use strict';
  var form = document.getElementById('follow-form');
  if (!form) return;
  var email = document.getElementById('f-email'), btn = document.getElementById('f-submit'), label = btn.innerHTML;
  var err = form.querySelector('.form-error'), done = document.getElementById('follow-done');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    err.hidden = true;
    if (!email.checkValidity()) { err.textContent = 'Please enter a valid email address.'; err.hidden = false; email.focus(); return; }
    if (form.querySelector('[name=_gotcha]').value) return;
    btn.disabled = true; btn.innerHTML = 'Sending…';
    var data = new FormData(form);
    data.append('submitted_at', new Date().toISOString());
    fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (json) {
          if (!res.ok) throw new Error(json && json.errors && json.errors.length ? json.errors.map(function (x) { return x.message; }).join(' ') : 'Your address could not be sent.');
        });
      })
      .then(function () { form.hidden = true; done.hidden = false; done.focus(); })
      .catch(function (x) { err.textContent = (x && x.message ? x.message : 'Something went wrong.') + ' Please try again.'; err.hidden = false; })
      .then(function () { btn.disabled = false; btn.innerHTML = label; });
  });
})();
