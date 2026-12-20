(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbyVPEBE9Hen2LNH8TdU2xmvhx-PLfT91m8cOwyDEaECeFQkEL4XNXtJWJa8QmQn-ucl/exec';
  let pending;
  function newId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, n => n.toString(16).padStart(2,'0')).join('');
    return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
  }
  const dialog = document.getElementById('contact-overlay');
  if (!dialog) return;
  const get = selector => dialog.querySelector(selector);
  const form = get('form'), scene = get('.scene'), atlas = get('.atlas');
  const button = get('.send'), info = get('output'), motion = matchMedia('(prefers-reduced-motion: reduce)');
  const linkedin = get('.linkedin');
  if (linkedin) {
    const openProfile = () => window.open('https://www.linkedin.com/in/denizaktan', '_blank', 'noopener,noreferrer');
    linkedin.addEventListener('click', openProfile);
    linkedin.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.repeat) {
        event.preventDefault();
        openProfile();
      }
    });
  }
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
    const data = new URLSearchParams(new FormData(form));
    if (data.get('_honey')) {
      showError('Please check autofill and try again.');
      return;
    }
    for (const field of ['name','email','message']) {
      const value = data.get(field).trim();
      if (!value || (field === 'email' && !/^[^@\s<>;,]+@[^@\s<>;,]+\.[^@\s<>;,]+$/.test(value))) {
        form.elements.namedItem(field).focus();
        showError('Please check your ' + field + '.');
        return;
      }
      data.set(field, value);
    }
    // Reuse the same reference if the server saved the message but the response was lost.
    const key = data.toString();
    if (pending?.key !== key) pending = {key, id:newId()};
    data.set('id', pending.id);
    busy = true;
    mapState();
    info.textContent = '';
    button.disabled = true;
    button.setAttribute('aria-label','Sending');
    for (const field of form.querySelectorAll('input,textarea')) field.readOnly = true;
    scene.className = 'scene busy';
    if (dialog.open) scene.scrollIntoView({block:'nearest'});
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    try {
      const [response] = await Promise.all([
        fetch(endpoint, {method:'POST', credentials:'omit', body:data, headers:{Accept:'application/json'}, signal:controller.signal}),
        delay(1950)
      ]);
      if (!response.ok) throw new Error('Submission rejected');
      const result = await response.json();
      if (result?.ok !== true || result.code !== 'saved' || result.id !== pending.id) {
        throw new Error('Unconfirmed');
      }
      pending = null;
      form.reset();
      scene.className = 'scene done';
      button.setAttribute('aria-label','Message sent successfully.');
      await delay(5000);
      scene.classList.add('fade');
      await delay(1000);
    } catch (err) {
      showError('Submission not confirmed. Please try again.');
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
