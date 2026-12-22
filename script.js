/* EZ Concrete LLC — estimate form handling */
(function () {
  'use strict';

  var form = document.getElementById('estimate-form');
  var pageField = document.getElementById('page-field');
  var successBox = document.getElementById('form-success');
  var errorBox = document.getElementById('form-error');
  var submitBtn = document.getElementById('submit-btn');

  // Always stamp the current page URL so plain submissions return here.
  if (pageField) pageField.value = window.location.href;

  function showSuccess() {
    if (successBox) successBox.hidden = false;
    if (errorBox) errorBox.hidden = true;
    if (form) form.hidden = true;
  }

  function showError(msg) {
    if (!errorBox) return;
    errorBox.textContent = msg;
    errorBox.hidden = false;
  }

  // Confirmation after a plain (no-JS) HTML submission.
  try {
    var params = new URLSearchParams(window.location.search);
    if (params.get('submitted') === '1') {
      showSuccess();
      var target = document.getElementById('estimate');
      if (target && !window.location.hash) {
        window.setTimeout(function () {
          target.scrollIntoView({ block: 'start', behavior: 'auto' });
        }, 50);
      }
    }
  } catch (e) { /* no-op */ }

  if (!form || !window.fetch) return;

  var submitting = false;
  var done = false;

  form.addEventListener('submit', function (ev) {
    // Guard against duplicate submission.
    if (submitting || done) {
      ev.preventDefault();
      return;
    }

    if (!form.checkValidity()) {
      return; // let the browser show its own messages
    }

    var phone = (form.elements['phone'] && form.elements['phone'].value || '').trim();
    var email = (form.elements['email'] && form.elements['email'].value || '').trim();
    if (!phone && !email) {
      ev.preventDefault();
      showError('Please add a phone number or an email address so we have a way to reach you.');
      if (form.elements['phone']) form.elements['phone'].focus();
      return;
    }

    ev.preventDefault();

    if (pageField) pageField.value = window.location.href;

    var payload = {};
    var data = new FormData(form);
    data.forEach(function (value, key) {
      payload[key] = typeof value === 'string' ? value : String(value);
    });
    payload._page = window.location.href;

    submitting = true;
    if (errorBox) errorBox.hidden = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending\u2026';
    }

    fetch(form.getAttribute('action'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return null; }).then(function (json) {
          return { ok: res.ok, json: json };
        });
      })
      .then(function (result) {
        // Only confirm on confirmed receipt.
        if (result.ok && result.json && result.json.ok === true) {
          done = true;
          showSuccess();
        } else {
          throw new Error('Submission was not confirmed');
        }
      })
      .catch(function () {
        submitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Get a free estimate';
        }
        showError('That didn\u2019t go through. Please try sending it once more.');
      });
  });
})();
