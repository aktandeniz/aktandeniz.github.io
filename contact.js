(() => {
  // FormSubmit public alias only. Never put an email address or an API key here.
  const formId = '9881bfe60aba8f225d902c2339b66bcc';
  const endpoint = 'https://formsubmit.co/ajax/' + formId;
  const dialog = document.getElementById('contact-overlay');
  if (!dialog) return;
  const get = selector => dialog.querySelector(selector);
  const form = get('form'), scene = get('.scene'), atlas = get('.atlas');
  const button = get('.send'), info = get('output'), motion = matchMedia('(prefers-reduced-motion: reduce)');
  let trigger, busy = false;
  function mapState() {
    if (!dialog.open || motion.matches || busy) atlas.pauseAnimations();
    else atlas.unpauseAnimations();
  }
  mapState();
  motion.addEventListener('change', mapState);
  document.querySelectorAll('.contact-trigger').forEach(el => el.addEventListener('click', () => {
    if (dialog.open) return;
    trigger = el;
    dialog.showModal();
    document.documentElement.classList.add('contact-open');
    dialog.scrollTop = 0;
    mapState();
  }));
  get('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('contact-open');
    mapState();
    trigger?.focus({preventScroll:true});
  });
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  function showError(message) {
    info.textContent = message;
    if (dialog.open) info.scrollIntoView({block:'nearest'});
  }
  form.addEventListener('input', () => { info.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy || !form.reportValidity()) return;
    if (!/^[A-Za-z0-9_-]{12,128}$/.test(formId)) {
      showError('Email delivery is not set up yet. Please contact me on LinkedIn.');
      return;
    }
    const data = new FormData(form);
    if (data.get('_honey')) return;
    for (const name of ['name', 'message']) {
      if (!String(data.get(name) || '').trim()) {
        form.elements.namedItem(name).focus();
        showError('Please complete all fields.');
        return;
      }
    }
    data.set('_subject', 'Deniz Aktan | Website contact');
    data.set('_url', location.origin + location.pathname);
    busy = true;
    mapState();
    info.textContent = '';
    button.disabled = true;
    button.setAttribute('aria-label','Sending');
    for (const field of form.querySelectorAll('input,textarea')) field.readOnly = true;
    scene.className = 'scene busy';
    if (dialog.open) scene.scrollIntoView({block:'nearest'});
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const [response] = await Promise.all([
        fetch(endpoint, {method:'POST', credentials:'omit', body:data, headers:{Accept:'application/json'}, signal:controller.signal}),
        delay(1950)
      ]);
      if (!response.ok) throw new Error('Submission rejected');
      const result = await response.json();
      const accepted = result?.success === true || result?.success === 'true';
      if (!accepted || result.errors || result.error || /activat|confirm your email|captcha/i.test(result.message || '')) {
        throw new Error('Not confirmed');
      }
      form.reset();
      scene.className = 'scene done';
      button.setAttribute('aria-label','Message sent successfully.');
      await delay(5000);
      scene.classList.add('fade');
      await delay(1000);
    } catch (err) {
      showError('Message could not be sent. Please try again.');
    } finally {
      clearTimeout(timer);
      scene.className = 'scene';
      button.disabled = false;
      button.removeAttribute('aria-label');
      for (const field of form.querySelectorAll('input,textarea')) field.readOnly = false;
      busy = false;
      mapState();
    }
  });
  button.disabled = false;
})();
