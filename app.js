const i18n = window.MTM_I18N;
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');
function closeMenu() { navigation.classList.remove('open'); menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', i18n.t('openMenu')); }
menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', i18n.t(open ? 'closeMenu' : 'openMenu')); navigation.classList.toggle('open', open); });
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
document.querySelector('#year').textContent = new Date().getFullYear();
const form = document.querySelector('#brief-form');
const result = document.querySelector('#form-result');
const output = document.querySelector('#brief-output');
function createBrief() {
  const data = new FormData(form);
  const select = document.querySelector('#service-select');
  const service = select.options[select.selectedIndex].textContent.trim();
  const identity = [data.get('name').trim() ? `${i18n.t('name')}: ${data.get('name').trim()}` : '', data.get('contact').trim() ? `${i18n.t('contact')}: ${data.get('contact').trim()}` : ''].filter(Boolean).join('\n');
  const body = `${i18n.t('greeting')}\n\n${identity}${identity ? '\n' : ''}${i18n.t('format')}: ${service}\n\n${i18n.t('task')}:\n${data.get('message').trim()}\n\n${i18n.t('signoff')}`;
  return {body,subject:`${i18n.t('subject')} — ${service}`};
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const message = form.querySelector('[name=message]');
  if (!message.value.trim()) { message.setCustomValidity(i18n.t('emptyMessage')); message.reportValidity(); return; }
  const brief = createBrief();
  output.value = brief.body;
  result.hidden = false;
  document.querySelector('#copy-status').textContent = '';
  result.focus({preventScroll:true});
  result.scrollIntoView({block:'nearest',behavior:reducedMotion.matches?'auto':'smooth'});
});
document.querySelector('#brief-fields').disabled = false;
form.addEventListener('input', () => { form.querySelector('[name=message]').setCustomValidity(''); result.hidden = true; output.value = ''; });
form.addEventListener('change', () => { result.hidden = true; output.value = ''; });
document.querySelector('#open-email').addEventListener('click', () => {
  const brief = createBrief();
  window.location.href = `mailto:luil300692@him-mail.ch?subject=${encodeURIComponent(brief.subject)}&body=${encodeURIComponent(output.value)}`;
});
document.querySelector('#copy-brief').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try { await navigator.clipboard.writeText(output.value); status.textContent = i18n.t('copied'); }
  catch { output.focus(); output.select(); status.textContent = i18n.t('copyFallback'); }
});

const motionToggle = document.querySelector('.motion-toggle');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function setMotion(enabled) {
  document.body.classList.toggle('motion-paused', !enabled);
  motionToggle.setAttribute('aria-pressed', String(enabled));
  motionToggle.textContent = i18n.t(enabled ? 'motionOn' : 'motionOff');
}
setMotion(!reducedMotion.matches);
motionToggle.addEventListener('click', () => setMotion(motionToggle.getAttribute('aria-pressed') !== 'true'));
reducedMotion.addEventListener('change', event => setMotion(!event.matches));
document.addEventListener('mtm:languagechange', () => {
  menuButton.setAttribute('aria-label', i18n.t(menuButton.getAttribute('aria-expanded') === 'true' ? 'closeMenu' : 'openMenu'));
  setMotion(motionToggle.getAttribute('aria-pressed') === 'true');
  if (!result.hidden) {
    output.value = createBrief().body;
    document.querySelector('#copy-status').textContent = '';
  }
});
// Embedded scenes also work in local file previews; switching never changes src.
const serviceDetails = [...document.querySelectorAll('.service-list details')];
const serviceFigures = [...document.querySelectorAll('[data-service-scene]')];
function showServiceScene(index) {
  serviceFigures.forEach(figure => {
    figure.hidden = Number(figure.dataset.serviceScene) !== index;
  });
}
showServiceScene(Math.max(0, serviceDetails.findIndex(item => item.open)));
serviceDetails.forEach((item, index) => item.addEventListener('toggle', () => {
  if (!item.open) return;
  serviceDetails.forEach(other => { if (other !== item) other.open = false; });
  showServiceScene(index);
}));

// Every enquiry action shares one accessible dialog and the existing draft form.
// Move the real form, preserving its inputs, handlers and translation bindings.
const contactDialog = document.querySelector('#contact-dialog');
const serviceSelect = document.querySelector('#service-select');
const contactChoices = document.querySelector('#contact-choices');
const contactBriefPanel = document.querySelector('#contact-brief-panel');
const contactBriefButton = document.querySelector('#contact-show-brief');
const contactNotice = document.querySelector('#data-note');
const formHome = {parent:form.parentNode, next:form.nextSibling};
const noticeHome = {parent:contactNotice.parentNode, next:contactNotice.nextSibling};
let contactOpener = null;
function updateContactLabel() {
  document.querySelector('#contact-service-label').textContent = serviceSelect.options[serviceSelect.selectedIndex].textContent.trim();
}
function showContactChoices() {
  contactChoices.hidden = false;
  contactBriefPanel.hidden = true;
  contactBriefButton.setAttribute('aria-expanded', 'false');
  contactDialog.scrollTop = 0;
}
function openContact(link) {
  const service = link.dataset.service;
  if (service && [...serviceSelect.options].some(option => option.value === service)) {
    if (serviceSelect.value !== service) { result.hidden = true; output.value = ''; }
    serviceSelect.value = service;
  }
  updateContactLabel();
  if (typeof contactDialog.showModal !== 'function') return false;
  contactOpener = link;
  document.querySelector('#contact-form-slot').append(form);
  document.querySelector('#contact-notice-slot').append(contactNotice);
  showContactChoices();
  contactDialog.showModal();
  document.body.classList.add('contact-open');
  document.querySelector('#contact-dialog-title').focus({preventScroll:true});
  return true;
}
document.querySelectorAll('a[href="#contact"]').forEach(link => link.addEventListener('click', event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (openContact(link)) event.preventDefault();
}));
contactBriefButton.addEventListener('click', () => {
  contactChoices.hidden = true;
  contactBriefPanel.hidden = false;
  contactBriefButton.setAttribute('aria-expanded', 'true');
  form.querySelector('[name="name"]').focus({preventScroll:true});
  contactDialog.scrollTop = 0;
});
document.querySelector('#contact-back').addEventListener('click', () => {
  showContactChoices();
  contactBriefButton.focus({preventScroll:true});
});
document.querySelector('.contact-dialog-close').addEventListener('click', () => contactDialog.close());
contactDialog.addEventListener('click', event => {
  const rect = contactDialog.getBoundingClientRect();
  if (event.target === contactDialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) contactDialog.close();
});
contactDialog.addEventListener('close', () => {
  formHome.parent.insertBefore(form, formHome.next);
  noticeHome.parent.insertBefore(contactNotice, noticeHome.next);
  document.body.classList.remove('contact-open');
  const target = contactOpener?.getClientRects().length ? contactOpener : menuButton;
  target?.focus({preventScroll:true});
});
serviceSelect.addEventListener('change', updateContactLabel);
document.addEventListener('mtm:languagechange', updateContactLabel);
form.querySelector('a[href="#data-note"]').addEventListener('click', event => {
  if (!contactDialog.open) return;
  event.preventDefault();
  contactNotice.open = true;
  contactNotice.querySelector('summary').focus({preventScroll:true});
  contactNotice.scrollIntoView({block:'nearest',behavior:reducedMotion.matches?'auto':'smooth'});
});
updateContactLabel();
