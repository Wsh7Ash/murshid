const translations = {
  en: { assistant: 'Assistant', send: 'Send', demoData: 'Demo Data', audit: 'Audit' },
  ar: { assistant: 'المساعد', send: 'إرسال', demoData: 'بيانات تجريبية', audit: 'سجل التدقيق' }
};

let locale = 'en';
const messages = document.querySelector('#messages');
const form = document.querySelector('#chatForm');
const input = document.querySelector('#messageInput');
const items = document.querySelector('#items');
const audit = document.querySelector('#audit');
const toggle = document.querySelector('#langToggle');

function renderText() {
  document.documentElement.lang = locale;
  document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  toggle.textContent = locale === 'ar' ? 'EN' : 'AR';
  document.querySelectorAll('[data-i18n]').forEach((node) => {
    node.textContent = translations[locale][node.dataset.i18n];
  });
}

function addMessage(text, role = 'assistant') {
  const node = document.createElement('div');
  node.className = 'message ' + role;
  node.textContent = text;
  messages.append(node);
  messages.scrollTop = messages.scrollHeight;
}

async function loadItems() {
  const response = await fetch('/v1/policyDocuments');
  const data = await response.json();
  items.innerHTML = '';
  for (const item of data.items) {
    const node = document.createElement('div');
    node.className = 'item';
    node.innerHTML = '<strong>' + item.title + '</strong><span>' + (item.titleAr || item.id) + '</span>';
    items.append(node);
  }
}

async function loadAudit() {
  const response = await fetch('/v1/audit-events');
  const data = await response.json();
  audit.textContent = JSON.stringify(data.events.slice(-6), null, 2);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message) return;
  addMessage(message, 'user');
  input.value = '';
  const response = await fetch('/v1/assistant/query', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ message, locale })
  });
  const data = await response.json();
  addMessage(data.message || JSON.stringify(data));
  await loadAudit();
});

toggle.addEventListener('click', () => {
  locale = locale === 'en' ? 'ar' : 'en';
  renderText();
});

renderText();
addMessage('DEMO / بيانات تجريبية - local synthetic data only.');
await loadItems();
await loadAudit();
