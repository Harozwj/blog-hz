// Mede o blog com o pixel da Meta só depois de o visitante aceitar.
// A escolha vale na hora, inclusive em outras abas abertas.
(function () {
  var id = document.currentScript.getAttribute('data-pixel');
  var aviso = document.getElementById('aviso-cookies');
  var CHAVE = 'hrz_blog_cookies';
  var memoria = null;
  var ligado = false;

  function ler() {
    try { return localStorage.getItem(CHAVE) || memoria; } catch (e) { return memoria; }
  }
  function guardar(v) {
    memoria = v;
    try { localStorage.setItem(CHAVE, v); } catch (e) { /* fica só nesta página */ }
  }
  function ligar() {
    if (ligado || !id) { return; }
    ligado = true;
    var n = window.fbq = window._fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    window.fbq('init', id);
    window.fbq('track', 'PageView');
  }

  window.hrzMedir = function (evento, dados) {
    if (ler() === 'sim' && window.fbq) { window.fbq('track', evento, dados); }
  };

  function responder(v) {
    guardar(v);
    aviso.hidden = true;
    if (v === 'sim') { ligar(); } else if (ligado) { window.location.reload(); }
  }

  if (!aviso) { return; }
  aviso.querySelectorAll('[data-cookies]').forEach(function (b) {
    b.addEventListener('click', function () { responder(b.getAttribute('data-cookies')); });
  });
  document.querySelectorAll('[data-abrir-cookies]').forEach(function (b) {
    b.addEventListener('click', function () {
      aviso.hidden = false;
      aviso.querySelector('[data-cookies]').focus();
    });
  });
  window.addEventListener('storage', function (e) {
    if (e.key === CHAVE && e.newValue !== 'sim' && ligado) { window.location.reload(); }
  });

  if (ler() === 'sim') { ligar(); } else if (!ler()) { aviso.hidden = false; }
})();
