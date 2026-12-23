// Deep links also open the relevant service, including on direct page entry.
function revealService(id) {
  const target = document.getElementById(id);
  if (target && target.matches('.service-list details')) {
    document.querySelectorAll('.service-list details').forEach(item => {
      item.open = item === target;
    });
  }
}
document.querySelectorAll('[data-open-service]').forEach(link => {
  link.addEventListener('click', () => revealService(link.dataset.openService));
});
function revealHashService() { revealService(window.location.hash.slice(1)); }
window.addEventListener('hashchange', revealHashService);
revealHashService();

// A direct link to the data notice also reveals its contents.
const dataNotice = document.querySelector('#data-note');
document.querySelectorAll('a[href="#data-note"]').forEach(link => link.addEventListener('click', () => { dataNotice.open = true; }));
window.addEventListener('hashchange', () => { if (window.location.hash === '#data-note') dataNotice.open = true; });
if (window.location.hash === '#data-note') dataNotice.open = true;
