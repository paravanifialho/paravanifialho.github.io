(() => {
  'use strict';
  if (!window.fetch || !window.FormData) return;
  document.querySelectorAll('form[data-mpf-contact]').forEach((form) => {
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[data-mpf-status]');
    if (!button || !status) return;
    let sending = false;
    const message = (value) => { status.hidden = !value; status.textContent = value; };
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (sending) return;
      sending = true;
      button.disabled = true;
      form.setAttribute('aria-busy', 'true');
      message('Enviando sua solicitação…');

      try {
        const payload = new FormData(form);
        payload.delete('_next');
        const response = await window.fetch(form.action, {
          method: 'POST',
          body: payload,
          headers: { Accept: 'application/json' }
        });
        if (!response.ok) throw new Error('Formspree não aceitou o envio');
        const result = await response.json();
        if (!result || result.ok === false || (Array.isArray(result.errors) && result.errors.length)) {
          throw new Error('Formspree não confirmou o envio');
        }
      } catch {
        form.removeAttribute('aria-busy');
        button.disabled = false;
        sending = false;
        message('Não foi possível confirmar o envio. Se o problema continuar, use o e-mail do escritório no rodapé.');
        return;
      }

      form.removeAttribute('aria-busy');
      message('Solicitação recebida. Abrindo a confirmação…');
      let redirected = false;
      const finish = () => {
        if (redirected) return;
        redirected = true;
        window.location.assign('obrigado.html');
      };
      if (typeof window.gtag !== 'function') { finish(); return; }
      window.setTimeout(finish, 1200);
      try {
        window.gtag('event', 'generate_lead', {
          form_name: form.dataset.mpfContact,
          event_callback: finish,
          event_timeout: 1000
        });
      } catch {
        finish();
      }
    });
  });
})();
