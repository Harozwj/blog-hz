(function () {
  var params = new URLSearchParams(window.location.search);
  var utm = params.get('utm_campaign') || '';

  document.querySelectorAll('.captura-form').forEach(function (form) {
    var msg = form.querySelector('.captura-msg');
    var botao = form.querySelector('button');
    var textoBotao = botao.textContent;
    var idioma = form.getAttribute('data-idioma') || 'pt';
    function texto(nome, padrao) { return form.getAttribute('data-msg-' + nome) || padrao; }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var dados = new FormData(form);
      var email = String(dados.get('email') || '').trim();
      if (!email || email.indexOf('@') < 1) { msg.textContent = texto('email', 'Confira o seu e-mail.'); return; }
      if (!dados.get('perfil')) { msg.textContent = texto('perfil', 'Escolha quem você é no tênis.'); return; }
      if (!dados.get('consentimento')) { msg.textContent = texto('consentimento', 'Marque a autorização para receber os e-mails.'); return; }

      botao.disabled = true;
      botao.textContent = texto('enviando', 'Enviando...');
      var corpo = {
        nome: dados.get('nome') || '',
        email: email,
        perfil: dados.get('perfil'),
        origem: 'blog-' + (form.getAttribute('data-origem') || 'home') + ':' + window.location.pathname,
        idioma: idioma,
        utm_campaign: utm,
        consentimento: 'sim'
      };

      fetch(window.HRZ_LEAD_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(corpo)
      }).then(function (r) {
        if (!r.ok) { throw new Error('falha'); }
        var ok = document.createElement('p');
        ok.className = 'captura-ok';
        ok.textContent = texto('ok', 'Pronto! Confira o seu e-mail agora: a primeira mensagem já está chegando. 🙌🎾');
        form.innerHTML = '';
        form.appendChild(ok);
        if (window.hrzMedir) { window.hrzMedir('Lead', { content_name: idioma === 'en' ? 'Carta de Quadra (EN)' : 'Carta de Quadra', perfil: corpo.perfil }); }
      }).catch(function () {
        botao.disabled = false;
        botao.textContent = textoBotao;
        msg.textContent = texto('erro', 'Não consegui enviar agora. Tente de novo em instantes.');
      });
    });
  });
})();
