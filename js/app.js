// =========================================================
// NAVEGACIÓN Y TEMA 
// =========================================================
function navigateTo(screenId) {
  document.querySelectorAll('.screen').forEach(section => {
    section.classList.remove('active');
  });

  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

function toggleTheme() {
  const html = document.documentElement;
  const isDark = html.getAttribute('data-theme') === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';

  html.setAttribute('data-theme', nextTheme);
  localStorage.setItem('tiendas247_theme', nextTheme);
  updateThemeButtons(nextTheme);
}

function updateThemeButtons(theme) {
  const isDark = theme === 'dark';
  document.querySelectorAll('.theme-icon').forEach(icon => {
    icon.className = isDark
      ? 'bi bi-sun-fill theme-icon'
      : 'bi bi-moon-stars-fill theme-icon';
  });

  document.querySelectorAll('.theme-label').forEach(label => {
    label.textContent = isDark ? 'Día' : 'Noche';
  });
}

let toastTimer;
function showToast(message) {
  const toast = document.getElementById('app-toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2200);
}

// =========================================================
//  INICIO Y ACCESO DEL CLIENTE (index.html)
// =========================================================
function switchAuthTab(mode) {
  const tabLogin = document.getElementById('tab-login');
  const tabRegister = document.getElementById('tab-register');
  const nameGroup = document.getElementById('register-name-group');
  const submitBtn = document.getElementById('btn-auth-submit');
  if (!tabLogin) return;

  if (mode === 'register') {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    nameGroup.classList.remove('d-none');
    submitBtn.textContent = 'Crear Cuenta Gratis';
  } else {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    nameGroup.classList.add('d-none');
    submitBtn.textContent = 'Iniciar Sesión';
  }
}

function togglePassword() {
  const input = document.getElementById('input-password');
  const icon = document.getElementById('eye-icon');
  if (!input) return;
  const isHidden = input.type === 'password';
  input.type = isHidden ? 'text' : 'password';
  icon.className = isHidden ? 'bi bi-eye-slash' : 'bi bi-eye';
}

function handleClientLogin(event) {
  event.preventDefault();
  const customName = document.getElementById('input-name').value.trim();
  enterAsUser(customName || 'Josué');
}

function enterAsUser(name) {
  localStorage.setItem('tiendas247_user', name);
  localStorage.setItem('tiendas247_guest', 'false');
  window.location.href = 'cliente.html';
}

function enterAsGuest() {
  localStorage.setItem('tiendas247_user', 'Invitado');
  localStorage.setItem('tiendas247_guest', 'true');
  window.location.href = 'cliente.html';
}

// =========================================================
// MÓDULO CLIENTE: MAPA EN VIVO Y NOCTURNA IA (cliente.html)
// =========================================================
const STORES_DATA = [
  {
    id: 1,
    name: 'Inkafarma Express 24H',
    category: 'farmacia',
    categoryLabel: 'Farmacia',
    distance: '350 m',
    eta: '4 min caminando',
    address: 'Av. Las Palmeras 1420 (Esq. Grau)',
    mode: 'Ventanilla nocturna',
    updated: 'Confirmado hace 5 min',
    products: ['paracetamol', 'ibuprofeno', 'suero', 'pañales', 'medicamentos', 'farmacia'],
    top: '22%',
    left: '28%'
  },
  {
    id: 2,
    name: 'Minimarket El Sol 24H',
    category: 'minimarket',
    categoryLabel: 'Minimarket',
    distance: '500 m',
    eta: '6 min caminando',
    address: 'Av. Las Palmeras 482, Los Olivos',
    mode: 'Ventanilla con timbre • RUC verificado',
    updated: 'Confirmado hace 2 min',
    products: ['cargador', 'tipo c', 'café', 'hielo', 'agua', 'snacks', 'bebidas'],
    top: '38%',
    left: '70%'
  },
  {
    id: 3,
    name: 'Sanguchería Central 24H',
    category: 'comida',
    categoryLabel: 'Comida 24H',
    distance: '680 m',
    eta: '8 min caminando',
    address: 'Av. Principal 890',
    mode: 'Atención en barra y para llevar',
    updated: 'Confirmado hace 10 min',
    products: ['café', 'sánguche', 'hamburguesa', 'comida', 'caliente'],
    top: '68%',
    left: '26%'
  },
  {
    id: 4,
    name: 'Farmacia San Lucas',
    category: 'farmacia',
    categoryLabel: 'Farmacia',
    distance: '950 m',
    eta: '11 min caminando',
    address: 'Jr. Los Rosales 310',
    mode: 'Ventanilla nocturna',
    updated: 'Confirmado hace 12 min',
    products: ['medicamentos', 'farmacia', 'alcohol', 'termómetro'],
    top: '18%',
    left: '74%'
  },
  {
    id: 5,
    name: 'Ferretería & Cerrajería Guardia',
    category: 'auxilio',
    categoryLabel: 'Auxilio y Grifos',
    distance: '1.1 km',
    eta: '13 min caminando',
    address: 'Av. Las Palmeras 1850',
    mode: 'Guardia nocturna 24h',
    updated: 'Confirmado hace 18 min',
    products: ['cerrajería', 'llaves', 'cable', 'cargador', 'auxilio'],
    top: '80%',
    left: '72%'
  }
];

let currentMapFilter = 'all';
let selectedStoreId = 1;
let mapZoom = 1;

function openMapWithFilter(category) {
  currentMapFilter = category || 'all';
  navigateTo('screen-map');

  document.querySelectorAll('#screen-map .filter-chip').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.cat === currentMapFilter);
  });

  renderMapAndList();
}

function setMapFilter(category, btnEl) {
  currentMapFilter = category;
  document.querySelectorAll('#screen-map .filter-chip').forEach(c => c.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  closeRouteBanner();
  renderMapAndList();
}

function renderMapAndList() {
  const pinsLayer = document.getElementById('map-pins-layer');
  if (!pinsLayer) return;

  const searchInput = document.getElementById('map-search');
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

  const filtered = STORES_DATA.filter(store => {
    const matchCat = currentMapFilter === 'all' || store.category === currentMapFilter;
    const matchText =
      !query ||
      store.name.toLowerCase().includes(query) ||
      store.categoryLabel.toLowerCase().includes(query) ||
      store.products.some(p => p.includes(query));
    return matchCat && matchText;
  });

  if (filtered.length > 0 && !filtered.some(s => s.id === selectedStoreId)) {
    selectedStoreId = filtered[0].id;
  }

  pinsLayer.innerHTML = filtered
    .map(store => `
      <button
        type="button"
        class="map-pin ${store.id === selectedStoreId ? 'active' : ''}"
        style="top: ${store.top}; left: ${store.left};"
        onclick="selectStore(${store.id})"
      >
        <span class="dot-green"></span>
        <span>${store.name.split(' ')[0]} • ${store.distance}</span>
      </button>
    `)
    .join('');

  const featuredEl = document.getElementById('selected-store-card');
  const activeStore = filtered.find(s => s.id === selectedStoreId);

  if (activeStore) {
    featuredEl.innerHTML = `
      <div class="d-flex justify-content-between align-items-start mb-2">
        <span class="cat-pill pill-green"><span class="dot-green me-1"></span>Abierto ahora</span>
        <span class="xsmall fw-bold text-coral">${activeStore.distance}</span>
      </div>
      <h3 class="h6 fw-bold mb-1">${activeStore.name}</h3>
      <p class="xsmall text-muted-custom mb-1">
        <i class="bi bi-geo-alt me-1"></i>${activeStore.address}
      </p>
      <p class="xsmall text-muted-custom mb-3">
        <i class="bi bi-shield-check text-green me-1"></i>${activeStore.mode} • ${activeStore.updated}
      </p>
      <div class="d-flex gap-2">
        <button type="button" class="btn-coral flex-grow-1 py-2" onclick="activateRoute(${activeStore.id})">
          <i class="bi bi-sign-turn-right me-1"></i>Ruta GPS
        </button>
        <button type="button" class="btn-outline-custom px-3" onclick="goToChatPage('${activeStore.name}', '${activeStore.distance} • ${activeStore.mode}', 'cliente.html?view=map')">
          <i class="bi bi-chat-dots"></i>
        </button>
      </div>
    `;
  } else {
    featuredEl.innerHTML = `<p class="small text-muted-custom mb-0">No se encontraron locales abiertos con ese filtro.</p>`;
  }

  document.getElementById('stores-count').textContent = `${filtered.length} locales`;
  document.getElementById('stores-list').innerHTML = filtered
    .map(store => `
      <div class="store-mini-item ${store.id === selectedStoreId ? 'active' : ''}" onclick="selectStore(${store.id})">
        <div class="d-flex justify-content-between align-items-center">
          <div>
            <div class="small fw-bold">${store.name}</div>
            <div class="xsmall text-muted-custom">${store.categoryLabel} • ${store.eta}</div>
          </div>
          <span class="xsmall fw-semibold text-coral">${store.distance}</span>
        </div>
      </div>
    `)
    .join('');
}

function selectStore(storeId) {
  selectedStoreId = storeId;
  renderMapAndList();
}

function activateRoute(storeId) {
  const store = STORES_DATA.find(s => s.id === storeId);
  if (!store) return;
  document.getElementById('route-text').textContent = `Ruta iluminada hacia ${store.name} (${store.eta})`;
  document.getElementById('route-banner').classList.remove('d-none');
}

function closeRouteBanner() {
  const banner = document.getElementById('route-banner');
  if (banner) banner.classList.add('d-none');
}

function zoomMap(delta) {
  mapZoom = Math.min(1.25, Math.max(0.85, mapZoom + delta));
  const canvas = document.getElementById('live-map-canvas');
  if (canvas) canvas.style.transform = `scale(${mapZoom})`;
}

// Chat Nocturna IA
function handleIaSubmit(event) {
  event.preventDefault();
  const input = document.getElementById('ia-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  sendIaPrompt(text);
}

function sendIaPrompt(text) {
  const chatBox = document.getElementById('ia-chat-box');
  if (!chatBox) return;

  const userBubble = document.createElement('div');
  userBubble.className = 'chat-bubble chat-bubble-user';
  userBubble.textContent = text;
  chatBox.appendChild(userBubble);
  chatBox.scrollTop = chatBox.scrollHeight;

  setTimeout(() => {
    const q = text.toLowerCase();
    let store = STORES_DATA[1];
    let extraNote = 'Stock verificado en tiempo real para tu pedido nocturno.';

    if (q.includes('farmacia') || q.includes('paracetamol') || q.includes('medicamento') || q.includes('suero')) {
      store = STORES_DATA[0];
      extraNote = 'Cuenta con ventanilla nocturna abierta y medicamentos de urgencia en stock.';
    } else if (q.includes('hamburguesa') || q.includes('sánguche') || q.includes('comida')) {
      store = STORES_DATA[2];
      extraNote = 'Cocina activa 24 horas con atención rápida para llevar.';
    } else if (q.includes('llave') || q.includes('cerraj') || q.includes('grifo')) {
      store = STORES_DATA[4];
      extraNote = 'Personal de guardia disponible ahora mismo.';
    } else if (q.includes('cargador') && q.includes('café')) {
      store = STORES_DATA[1];
      extraNote = 'Tiene ambos productos: Cable + Cubo Tipo C (S/ 24.00) y Café Americano caliente (S/ 5.00).';
    }

    const iaBubble = document.createElement('div');
    iaBubble.className = 'chat-bubble chat-bubble-ia';
    iaBubble.innerHTML = `
      <div>Encontré esta opción abierta cerca de ti:</div>
      <div class="ia-result-card">
        <div class="d-flex justify-content-between align-items-center mb-1">
          <strong class="small">${store.name}</strong>
          <span class="cat-pill pill-green">${store.distance}</span>
        </div>
        <p class="xsmall text-muted-custom mb-2">${extraNote}</p>
        <button type="button" class="btn-coral w-100 py-2 xsmall" onclick="goToStoreFromIa(${store.id})">
          <i class="bi bi-geo-alt me-1"></i>Ver en el mapa y trazar ruta
        </button>
      </div>
    `;
    chatBox.appendChild(iaBubble);
    chatBox.scrollTop = chatBox.scrollHeight;
  }, 350);
}

function goToStoreFromIa(storeId) {
  selectedStoreId = storeId;
  openMapWithFilter('all');
  activateRoute(storeId);
}

// =========================================================
// MÓDULO TIENDA (tienda.html)
// =========================================================
function handleTiendaLogin(event) {
  event.preventDefault();
  navigateTo('screen-tienda-dashboard');
  showToast('Sesión de tienda iniciada');
}

function selectTiendaCategory(btnEl) {
  btnEl.parentElement.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');
}

function handleTiendaRegister(event) {
  event.preventDefault();
  const owner = document.getElementById('reg-owner').value.trim().split(' ')[0] || 'Carlos';
  const storeName = document.getElementById('reg-store-name').value.trim() || 'Minimarket El Sol';
  const ruc = document.getElementById('reg-ruc').value.trim() || '20601234567';
  const address = document.getElementById('reg-address').value.trim() || 'Av. Las Palmeras 482, Los Olivos';

  localStorage.setItem('tiendas247_store_name', storeName);

  document.getElementById('verified-owner-name').textContent = owner;
  document.getElementById('verified-store-name').textContent = storeName;
  document.getElementById('verified-ruc').textContent = `RUC ${ruc} • Habido`;
  document.getElementById('verified-address').textContent = address;
  document.getElementById('dash-store-name').textContent = storeName;

  navigateTo('screen-tienda-verified');
}

function toggleStoreVisibility() {
  const isOpen = document.getElementById('visibility-switch').checked;
  updateTiendaStatusUI(isOpen ? 'open' : 'closed');
}

function setQuickStoreStatus(mode) {
  const sw = document.getElementById('visibility-switch');
  if (sw) sw.checked = mode !== 'closed';
  updateTiendaStatusUI(mode);
}

function updateTiendaStatusUI(mode) {
  const card = document.getElementById('tienda-status-card');
  const badge = document.getElementById('tienda-status-badge');
  const title = document.getElementById('tienda-status-title');
  const desc = document.getElementById('tienda-status-desc');
  if (!card) return;

  localStorage.setItem('tiendas247_store_status', mode);

  if (mode === 'open') {
    card.classList.remove('is-closed');
    badge.className = 'status-pill-green';
    badge.innerHTML = '<span class="dot-green"></span> Abierto ahora';
    title.textContent = '¡Atendiendo!';
    desc.textContent = 'Tu local es visible en el mapa nocturno';
  } else if (mode === 'closing') {
    card.classList.remove('is-closed');
    badge.className = 'cat-pill bg-yellow-soft text-yellow';
    badge.textContent = 'Cierra en 30 min';
    title.textContent = 'Últimos minutos';
    desc.textContent = 'Se muestra alerta de cierre próximo en el mapa';
  } else {
    card.classList.add('is-closed');
    badge.className = 'cat-pill';
    badge.textContent = 'Cerrado por hoy';
    title.textContent = 'Local oculto';
    desc.textContent = 'No apareces en el mapa hasta que actives tu turno';
  }
}

let isWindowMode = true;
function toggleSecurityMode() {
  isWindowMode = !isWindowMode;
  const label = document.getElementById('security-mode-label');
  if (label) {
    label.textContent = isWindowMode
      ? '• Ventanilla iluminada activa'
      : '• Atención en puerta con reja';
  }
}

// =========================================================
// MÓDULO CHAT (chat.html)
// =========================================================
const TIENDA_INBOX_DATA = [
  {
    id: 'josue',
    client: 'Josué M.',
    initials: 'JM',
    distance: 'A 350 m (aprox. 4 min)',
    time: '03:42 AM',
    message: '¿Buenas noches, aún tienen hielo de 1kg y agua sin gas de 2L?',
    status: 'unread',
    tag: 'En camino',
    quickReply: 'Sí hay stock'
  },
  {
    id: 'andrea',
    client: 'Andrea S.',
    initials: 'AS',
    distance: 'A 600 m (en auto)',
    time: '03:38 AM',
    message: 'Hola, ¿atienden por ventanilla? Voy en auto por Panamericana.',
    status: 'unread',
    tag: 'Por ventanilla',
    quickReply: 'Ventanilla 24h abierta'
  },
  {
    id: 'renzo',
    client: 'Renzo P.',
    initials: 'RP',
    distance: 'A 1.2 km',
    time: '03:15 AM',
    message: 'Reserva activa: Panetón chico + café instantáneo (15 min restantes).',
    status: 'reserved',
    tag: 'Pedido separado',
    quickReply: 'Listo en mostrador'
  },
  {
    id: 'karla',
    client: 'Karla L.',
    initials: 'KL',
    distance: 'Compra completada',
    time: '02:50 AM',
    message: 'Muchas gracias don Carlos, ya recogí mi pedido.',
    status: 'done',
    tag: 'Venta S/ 24.50',
    quickReply: 'Ver chat'
  }
];

let currentInboxFilter = 'all';
let chatBackUrl = null;

function goToChatPage(name, distanceText, returnUrl) {
  const params = new URLSearchParams({
    view: 'chat',
    name: name,
    dist: distanceText,
    from: returnUrl || 'cliente.html'
  });
  window.location.href = `chat.html?${params.toString()}`;
}

function filterInbox(filter, btnEl) {
  currentInboxFilter = filter;
  btnEl.parentElement.querySelectorAll('.filter-chip').forEach(b => b.classList.remove('active'));
  btnEl.classList.add('active');
  renderTiendaInbox();
}

function renderTiendaInbox() {
  const container = document.getElementById('tienda-inbox-list');
  if (!container) return;

  const items = TIENDA_INBOX_DATA.filter(item => {
    if (currentInboxFilter === 'all') return true;
    return item.status === currentInboxFilter;
  });

  container.innerHTML = items.map(item => `
    <div class="inbox-card">
      <div class="d-flex align-items-start gap-3 mb-2">
        <div class="inbox-avatar">${item.initials}</div>
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between align-items-center">
            <strong class="small">${item.client}</strong>
            <span class="xsmall text-coral fw-semibold">${item.time}</span>
          </div>
          <div class="xsmall text-muted-custom mb-1">${item.distance}</div>
          <p class="small mb-2">${item.message}</p>
          <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
            <span class="cat-pill ${item.status === 'unread' ? 'tag-coral' : 'pill-green'}">${item.tag}</span>
            <button type="button" class="btn-outline-custom py-1 px-3 xsmall" onclick="openTiendaChat('${item.client}', '${item.distance}')">
              ⚡ ${item.quickReply}
            </button>
          </div>
        </div>
      </div>
    </div>
  `).join('');
}

function openTiendaChat(name, distanceText) {
  document.getElementById('chat-client-name').textContent = name || 'Josué M.';
  document.getElementById('chat-client-distance').innerHTML =
    `<i class="bi bi-cursor-fill text-coral me-1"></i>${distanceText || 'A 350 m de tu local (aprox. 4 min)'}`;

  const chatBox = document.getElementById('tienda-chat-box');
  chatBox.innerHTML = `
    <div class="chat-bubble chat-bubble-ia">
      Buenas noches estimado, ¿aún están atendiendo?
    </div>
    <div class="chat-bubble chat-bubble-user">
      ¡Hola! Sí, estamos atendiendo 24/7 por nuestra ventanilla iluminada con timbre.
    </div>
    <div class="chat-bubble chat-bubble-ia">
      Excelente. ¿Tienen hielo de 1kg y agua sin gas? ¿Aceptan Yape?
    </div>
  `;

  navigateTo('screen-tienda-chat');
}

function goBackFromChat() {
  if (chatBackUrl) {
    window.location.href = chatBackUrl;
  } else {
    navigateTo('screen-tienda-inbox');
  }
}

function handleTiendaChatSubmit(event) {
  event.preventDefault();
  const input = document.getElementById('tienda-chat-input');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  sendTiendaReply(text);
}

function sendTiendaReply(text) {
  const chatBox = document.getElementById('tienda-chat-box');
  if (!chatBox) return;
  const bubble = document.createElement('div');
  bubble.className = 'chat-bubble chat-bubble-user';
  bubble.textContent = text;
  chatBox.appendChild(bubble);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// =========================================================
// INICIALIZACIÓN AUTOMÁTICA POR PÁGINA
// =========================================================
document.addEventListener('DOMContentLoaded', () => {
  // 1. Aplicar tema guardado
  const savedTheme = localStorage.getItem('tiendas247_theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeButtons(savedTheme);

  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');

  // 2. Si estamos en cliente.html
  if (document.getElementById('screen-home')) {
    const savedUser = localStorage.getItem('tiendas247_user') || 'Josué';
    const isGuest = localStorage.getItem('tiendas247_guest') === 'true';

    document.getElementById('user-greeting').textContent = savedUser;
    document.getElementById('user-initials').textContent = savedUser.substring(0, 2).toUpperCase();
    document.getElementById('guest-pill').classList.toggle('d-none', !isGuest);

    if (view === 'map') {
      openMapWithFilter('all');
    } else if (view === 'ia') {
      navigateTo('screen-ia');
    }
  }

  // 3. Si estamos en tienda.html
  if (document.getElementById('screen-tienda-dashboard')) {
    const savedStoreName = localStorage.getItem('tiendas247_store_name');
    if (savedStoreName) {
      document.getElementById('dash-store-name').textContent = savedStoreName;
    }

    const savedStatus = localStorage.getItem('tiendas247_store_status') || 'open';
    setQuickStoreStatus(savedStatus);

    if (view === 'dashboard') {
      navigateTo('screen-tienda-dashboard');
    } else if (view === 'register') {
      navigateTo('screen-tienda-register');
    }
  }

  // 4. Si estamos en chat.html
  if (document.getElementById('screen-tienda-inbox')) {
    renderTiendaInbox();
    if (view === 'chat') {
      chatBackUrl = params.get('from') || null;
      openTiendaChat(params.get('name'), params.get('dist'));
    }
  }
});