const formatCards = [...document.querySelectorAll('#formats-grid .format-card')];
const formatButtons = [...document.querySelectorAll('[data-format-filter]')];
const formatCount = document.querySelector('#format-count');
function filterFormats(group) {
  let shown = 0;
  formatCards.forEach(card => {
    const visible = group === 'all' || card.dataset.formatGroup.split(' ').includes(group);
    card.hidden = !visible;
    if (visible) shown++;
  });
  formatButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.formatFilter === group)));
  formatCount.textContent = window.MTM_I18N.count(shown, formatCards.length);
}
formatButtons.forEach(button => button.addEventListener('click', () => filterFormats(button.dataset.formatFilter)));
document.querySelector('.format-tools').hidden = false;
document.addEventListener('mtm:languagechange', () => {
  formatCount.textContent = window.MTM_I18N.count(formatCards.filter(card => !card.hidden).length, formatCards.length);
});
