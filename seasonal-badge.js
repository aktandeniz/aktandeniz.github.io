(() => {
  const header = document.querySelector('body > header.wrap');
  if (!header) return;
  const ns = 'http://www.w3.org/2000/svg';
  const badge = document.createElementNS(ns, 'svg');
  badge.setAttribute('class', 'seasonal-badge');
  badge.setAttribute('viewBox', '0 0 180 52');
  badge.setAttribute('role', 'img');
  badge.setAttribute('lang', 'en');
  badge.setAttribute('focusable', 'false');
  const leaf = `<g fill="var(--ornament)">
    <path d="M12 41 Q-6 28 10 7" fill="none" stroke="var(--ornament)" stroke-width=".8"/>
    ${[[9,38,-35],[5,31,-19],[4,23,4],[6,16,25]].map(([x,y,a]) =>
      `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0Q-6 -1 -6 -8 Q0 -5 0 0 M0 0Q1 -7 7 -8 Q6 -2 0 0"/>`).join('')}
  </g>`;
  const star = '<path fill="var(--ornament)" d="M0 -9 Q1 -1 8 0 Q1 1 0 9 Q-1 1 -8 0 Q-1 -1 0 -9"/>';
  badge.innerHTML = `<g transform="translate(8 2)">${leaf}</g>
    <g transform="translate(172 2) scale(-1 1)">${leaf}</g>
    <g transform="translate(43 34) scale(.65)">${star}</g>
    <g transform="translate(137 34) scale(.65)">${star}</g>
    <g text-anchor="middle" font-family="Georgia,serif">
      <text x="90" y="17" fill="var(--title)" letter-spacing=".25"></text>
      <text x="91" y="43" fill="currentColor" font-size="26" letter-spacing="2"></text>
    </g>`;
  const [title, year] = badge.querySelectorAll('text');
  function sync() {
    const now = new Date();
    const day = (now.getMonth()+1)*100 + now.getDate();
    if (day > 115 && day < 1215) {
      badge.remove();
      return;
    }
    const greeting = day === 101 || day === 1231 ? 'Happy New Year'
      : day <= 115 ? 'Happy'
      : day >= 1225 ? 'Merry Christmas' : 'Season’s Greetings';
    const target = now.getFullYear() + (day >= 1215 ? 1 : 0);
    const label = greeting + ' ' + target;
    if (badge.getAttribute('aria-label') !== label) {
      badge.setAttribute('aria-label',label);
      title.textContent = greeting;
      title.setAttribute('font-size', greeting.length > 16 ? 14 : 15);
      year.textContent = target;
    }
    if (!badge.isConnected) header.append(badge);
  }
  sync();
  setInterval(sync,15000);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pageshow',sync);
})();
