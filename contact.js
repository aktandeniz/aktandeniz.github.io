(() => {
  const dialog = document.getElementById('contact-overlay');
  if (!dialog) return;
  let savedScroll = 0, savedX = 0, previousFocus, originalStyle, locked = false;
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
    try { dialog.showModal(); } catch (error) { unlock(); throw error; }
  }
  function unlock() {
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
  dialog.querySelector('.contact-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  dialog.addEventListener('close', unlock);
})();
