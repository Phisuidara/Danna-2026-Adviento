/*
 * Browser compatibility check (FR-27). Deliberately plain ES5 in a classic
 * (non-module) script so that it runs even on browsers too old to parse the
 * app bundle. Loaded before the app module in index.html.
 *
 * 1. Checks required features; if any is missing, shows a friendly message.
 * 2. Watchdog: if the app module never starts (e.g. a syntax error on an old
 *    engine), shows the same message after a few seconds.
 * The app sets window.__ianusBooted = true as soon as it starts.
 */
(function (global) {
  'use strict';

  var MESSAGE =
    'Este navegador no puede abrir el calendario. ' +
    'Actualiza Chrome o abre el enlace en otro navegador. 💫';

  function missingFeatures(w) {
    var missing = [];
    if (!w.isSecureContext) missing.push('secure-context');
    if (!w.crypto || !w.crypto.subtle) missing.push('web-crypto');
    if (!w.indexedDB) missing.push('indexeddb');
    if (typeof w.fetch !== 'function') missing.push('fetch');
    if (typeof w.TextDecoder !== 'function') missing.push('text-decoder');
    if (typeof w.Promise !== 'function') missing.push('promise');
    return missing;
  }

  function showMessage(doc) {
    var app = doc.getElementById('app');
    if (!app) return;
    app.innerHTML = '';
    var p = doc.createElement('p');
    p.className = 'compat-message';
    p.setAttribute('role', 'alert');
    p.appendChild(doc.createTextNode(MESSAGE));
    app.appendChild(p);
  }

  global.__ianusCompat = { missingFeatures: missingFeatures, showMessage: showMessage, message: MESSAGE };

  if (!global.document) return; // loaded in a test environment

  var missing = missingFeatures(global);
  global.__ianusUnsupported = missing.length > 0;

  if (global.__ianusUnsupported) {
    var show = function () {
      showMessage(global.document);
    };
    if (global.document.readyState === 'loading') global.document.addEventListener('DOMContentLoaded', show);
    else show();
    return;
  }

  global.addEventListener('load', function () {
    global.setTimeout(function () {
      if (!global.__ianusBooted) showMessage(global.document);
    }, 4000);
  });
})(typeof window !== 'undefined' ? window : this);
