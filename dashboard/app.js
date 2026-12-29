const $ = id => document.getElementById(id);
let mode = 'login';
let token = sessionStorage.getItem('mado_token');


function activateTab(name) {
  document.querySelectorAll('.navTab').forEach(button => {
    button.classList.toggle('active', button.dataset.tab === name);
  });
  document.querySelectorAll('.tabPanel').forEach(panel => {
    panel.hidden = panel.id !== 'tab-' + name;
  });
  sessionStorage.setItem('mado_active_tab', name);
}

document.querySelectorAll('.navTab').forEach(button => {
  button.addEventListener('click', () => activateTab(button.dataset.tab));
});
document.querySelectorAll('[data-open-tab]').forEach(button => {
  button.addEventListener('click', () => activateTab(button.dataset.openTab));
});

function message(id, text) {
  $(id).textContent = text || '';
}

function setMode(next) {
  mode = next;
  $('loginTab').classList.toggle('active', mode === 'login');
  $('registerTab').classList.toggle('active', mode === 'register');
  $('nameLabel').hidden = mode !== 'register';
  $('name').hidden = mode !== 'register';
  $('name').required = mode === 'register';
  $('submitAuth').textContent = mode === 'login' ? 'Se connecter' : 'Créer mon compte';
  $('password').autocomplete = mode === 'login' ? 'current-password' : 'new-password';
  message('authMessage', '');
}

$('loginTab').onclick = () => setMode('login');
$('registerTab').onclick = () => setMode('register');

async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || data.error || 'Erreur serveur');
  return data;
}

$('authForm').onsubmit = async event => {
  event.preventDefault();
  message('authMessage', 'Chargement...');
  $('submitAuth').disabled = true;
  try {
    const payload = { email: $('email').value, password: $('password').value };
    if (mode === 'register') payload.name = $('name').value;
    const data = await request(mode === 'login' ? '/auth/login' : '/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    token = data.token;
    sessionStorage.setItem('mado_token', token);
    if (data.apiKey) sessionStorage.setItem('new_api_key', data.apiKey);
    await showDashboard();
  } catch (error) {
    message('authMessage', error.message);
  } finally {
    $('submitAuth').disabled = false;
  }
};

async function showDashboard() {
  try {
    const data = await request('/auth/dashboard');
    $('authPanel').hidden = true;
    $('dashboardPanel').hidden = false;
    activateTab(sessionStorage.getItem('mado_active_tab') || 'overview');
    $('userName').textContent = data.user.name;
    $('userEmail').textContent = data.user.email;
    $('plan').textContent = data.user.plan.toUpperCase();
    $('keyCount').textContent = data.statistics.apiKeys;
    $('requestCount').textContent = data.statistics.requestsToday;
    $('dailyLimit').textContent = Number(data.statistics.dailyLimit).toLocaleString('fr-FR');

    const newKey = sessionStorage.getItem('new_api_key');
    if (newKey) {
      message('keyMessage', 'Nouvelle clé API — copie-la maintenant : ' + newKey);
      sessionStorage.removeItem('new_api_key');
    }
    await Promise.all([loadKeys(), loadPlans()]);
  } catch {
    logout();
  }
}

async function loadKeys() {
  const data = await request('/auth/keys');
  $('keyList').replaceChildren();
  if (!data.keys.length) {
    $('keyList').textContent = 'Aucune clé API.';
    return;
  }
  for (const key of data.keys) {
    const row = document.createElement('div');
    row.className = 'key';
    const details = document.createElement('div');
    const prefix = document.createElement('strong');
    prefix.textContent = key.prefix + '••••••';
    const date = document.createElement('small');
    date.textContent = 'Créée le ' + key.created_at;
    details.append(prefix, document.createElement('br'), date);
    const revoke = document.createElement('button');
    revoke.className = 'danger';
    revoke.textContent = 'Révoquer';
    revoke.onclick = async () => {
      if (!confirm('Révoquer cette clé API ?')) return;
      try {
        await request('/auth/keys/' + key.id, { method: 'DELETE' });
        message('keyMessage', 'Clé révoquée.');
        await loadKeys();
        await refreshStats();
      } catch (error) {
        message('keyMessage', error.message);
      }
    };
    row.append(details, revoke);
    $('keyList').append(row);
  }
}

async function loadPlans() {
  const response = await fetch('/billing/plans');
  const data = await response.json();
  if (!response.ok) throw new Error('Impossible de charger les formules.');
  const list = $('planList');
  list.replaceChildren();
  for (const plan of data.plans) {
    const card = document.createElement('article');
    card.className = 'planCard';
    const heading = document.createElement('h3');
    heading.textContent = plan.name;
    const price = document.createElement('p');
    price.className = 'planPrice';
    price.textContent = plan.price === 0 ? 'Gratuit' : `${Number(plan.price).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${plan.currency === 'USD' ? '
    const quota = document.createElement('p');
    quota.textContent = Number(plan.dailyRequests).toLocaleString('fr-FR') + ' requêtes / jour';
    const features = document.createElement('ul');
    for (const feature of plan.features) {
      const item = document.createElement('li');
      item.textContent = feature;
      features.append(item);
    }
    card.append(heading, price, quota, features);
    if (plan.id === 'premium') {
      const methods = document.createElement('p');
      methods.className = 'muted';
      methods.textContent = 'Carte bancaire : Visa et Mastercard';
      card.append(methods);
      const status = document.createElement('span');
      status.className = 'comingSoon';
      status.textContent = 'Bientôt disponible';
      card.append(status);
    } else {
      const current = document.createElement('span');
      current.className = 'comingSoon';
      current.textContent = 'Formule actuelle disponible';
      card.append(current);
    }
    list.append(card);
  }
}

async function refreshStats() {
  const data = await request('/auth/dashboard');
  $('keyCount').textContent = data.statistics.apiKeys;
  $('requestCount').textContent = data.statistics.requestsToday;
}

$('createKey').onclick = async () => {
  try {
    const data = await request('/auth/keys', { method: 'POST' });
    message('keyMessage', 'Nouvelle clé (copie-la maintenant) : ' + data.apiKey);
    await loadKeys();
    await refreshStats();
  } catch (error) {
    message('keyMessage', error.message);
  }
};

function logout() {
  token = null;
  sessionStorage.removeItem('mado_token');
  sessionStorage.removeItem('new_api_key');
  $('dashboardPanel').hidden = true;
  $('authPanel').hidden = false;
}

$('logout').onclick = logout;
if (token) showDashboard();
else setMode('login');
 : plan.currency} / ${plan.interval === 'week' ? 'semaine' : 'mois'}`;
    const quota = document.createElement('p');
    quota.textContent = Number(plan.dailyRequests).toLocaleString('fr-FR') + ' requêtes / jour';
    const features = document.createElement('ul');
    for (const feature of plan.features) {
      const item = document.createElement('li');
      item.textContent = feature;
      features.append(item);
    }
    card.append(heading, price, quota, features);
    if (plan.id === 'premium') {
      const methods = document.createElement('p');
      methods.className = 'muted';
      methods.textContent = 'Carte bancaire : Visa et Mastercard';
      card.append(methods);
      const status = document.createElement('span');
      status.className = 'comingSoon';
      status.textContent = 'Bientôt disponible';
      card.append(status);
    } else {
      const current = document.createElement('span');
      current.className = 'comingSoon';
      current.textContent = 'Formule actuelle disponible';
      card.append(current);
    }
    list.append(card);
  }
}

async function refreshStats() {
  const data = await request('/auth/dashboard');
  $('keyCount').textContent = data.statistics.apiKeys;
  $('requestCount').textContent = data.statistics.requestsToday;
}

$('createKey').onclick = async () => {
  try {
    const data = await request('/auth/keys', { method: 'POST' });
    message('keyMessage', 'Nouvelle clé (copie-la maintenant) : ' + data.apiKey);
    await loadKeys();
    await refreshStats();
  } catch (error) {
    message('keyMessage', error.message);
  }
};

function logout() {
  token = null;
  sessionStorage.removeItem('mado_token');
  sessionStorage.removeItem('new_api_key');
  $('dashboardPanel').hidden = true;
  $('authPanel').hidden = false;
}

$('logout').onclick = logout;
if (token) showDashboard();
else setMode('login');
