(() => {
  const dialog = document.getElementById('contact-overlay');
  if (!dialog) return;
  let savedScroll = 0, savedX = 0, previousFocus, originalStyle, locked = false, closing = false;
  const body = document.body, html = document.documentElement;
  function openContact(event) {
    if (dialog.open || locked) return;
    previousFocus = event.currentTarget;
    savedScroll = window.scrollY; savedX = window.scrollX;
    const scrollbar = window.innerWidth - html.clientWidth;
    originalStyle = body.getAttribute('style');
    const currentPadding = parseFloat(getComputedStyle(body).paddingRight) || 0;
    body.style.position = 'fixed';
    body.style.top = '-' + savedScroll + 'px';
    body.style.left = '-' + savedX + 'px';
    body.style.width = '100%';
    body.style.paddingRight = (currentPadding + scrollbar) + 'px';
    html.classList.add('contact-open');
    locked = true;
    try { dialog.showModal(); positionContact(); } catch (error) { unlock(); throw error; }
  }
  function positionContact() {
    if (!dialog.open || !previousFocus) return;
    const rect = previousFocus.getBoundingClientRect();
    const width = dialog.getBoundingClientRect().width;
    const height = dialog.getBoundingClientRect().height;
    const left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8));
    const top = Math.max(8, Math.min(rect.bottom + 12, window.innerHeight - height - 8));
    dialog.style.left = left + 'px';
    dialog.style.top = top + 'px';
  }
  function closeContact() {
    if (!dialog.open || closing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { dialog.close(); return; }
    closing = true;
    dialog.classList.add('contact-closing');
    window.setTimeout(() => { if (dialog.open) dialog.close(); }, 300);
  }
  function unlock() {
    closing = false;
    dialog.classList.remove('contact-closing');
    if (!locked) return;
    locked = false;
    if (originalStyle === null) body.removeAttribute('style');
    else body.setAttribute('style', originalStyle);
    html.classList.remove('contact-open');
    const previousBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = 'auto';
    window.scrollTo(savedX, savedScroll);
    if (previousFocus) previousFocus.focus({preventScroll:true});
    html.style.scrollBehavior = previousBehavior;
  }
  document.querySelectorAll('.contact-trigger').forEach(button => button.addEventListener('click', openContact));
  dialog.querySelector('.contact-close').addEventListener('click', closeContact);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeContact();
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeContact(); });
  window.addEventListener('resize', positionContact);
  dialog.querySelectorAll('button.contact-social[data-url]').forEach(button => {
    button.addEventListener('click', () => window.open(button.dataset.url, '_blank', 'noopener,noreferrer'));
  });
  dialog.addEventListener('close', unlock);
})();
