/**
 * Popup.js - Lógica principal del Dashboard de PRs
 */

// Elementos del DOM
const elements = {
  mainContainer: document.getElementById('mainContainer'),
  loginNotice: document.getElementById('loginNotice'),
  loadingState: document.getElementById('loadingState'),
  mainContent: document.getElementById('mainContent'),
  myPrsList: document.getElementById('myPrsList'),
  myPrsCount: document.getElementById('myPrsCount'),
  myPrsEmpty: document.getElementById('myPrsEmpty'),
  reviewPrsList: document.getElementById('reviewPrsList'),
  reviewPrsCount: document.getElementById('reviewPrsCount'),
  reviewPrsEmpty: document.getElementById('reviewPrsEmpty'),
  btnRefresh: document.getElementById('btnRefresh'),
  btnOpenGitHub: document.getElementById('btnOpenGitHub'),
  btnPremium: document.getElementById('btnPremium'),
  premiumModal: document.getElementById('premiumModal'),
  btnCloseModal: document.getElementById('btnCloseModal'),
  premiumForm: document.getElementById('premiumForm'),
  emailInput: document.getElementById('emailInput'),
  successMessage: document.getElementById('successMessage')
};

// Instancia del scraper (se inicializa después de cargar config)
let scraper = null;

/**
 * Inicializa el scraper con la configuración guardada
 */
async function initializeScraper() {
  scraper = new GitHubScraper();
  // Esperar a que cargue la configuración de organización
  await scraper.loadOrgConfig();
  return scraper;
}

/**
 * Inicializa el dashboard
 */
async function init() {
  showLoading();
  
  try {
    // Inicializar scraper con configuración
    if (!scraper) {
      await initializeScraper();
    }
    
    await loadPullRequests();
  } catch (error) {
    console.error('Error inicializando:', error);
    if (error.message === 'NOT_LOGGED_IN') {
      showLoginNotice();
    } else if (error.message && error.message.includes('Timeout')) {
      showError('⏱️ Timeout al conectar con GitHub. Por favor, verifica tu conexión a internet e intenta de nuevo.');
    } else if (error.message && error.message.includes('Failed to fetch')) {
      showError('🌐 No se pudo conectar con GitHub. Verifica tu conexión a internet.');
    } else {
      showError('❌ Error al cargar los Pull Requests. Intenta de nuevo.');
    }
  }
}

/**
 * Carga todos los Pull Requests
 */
async function loadPullRequests() {
  try {
    console.log('🔄 Cargando Pull Requests...');
    const data = await scraper.getAllPullRequests();
    
    console.log('📦 Datos recibidos:', {
      myPRs: data.myPRs.length,
      reviewPRs: data.reviewPRs.length
    });

    // Guardar en cache local
    await chrome.storage.local.set({
      cachedData: data,
      lastUpdate: Date.now()
    });

    renderDashboard(data);
  } catch (error) {
    console.error('❌ Error cargando PRs:', error);
    
    // Intentar cargar desde cache si hay error
    const cached = await chrome.storage.local.get(['cachedData', 'lastUpdate']);
    if (cached.cachedData) {
      console.log('📂 Mostrando datos del cache');
      
      // Primero renderizar el dashboard para que el contenedor exista
      renderDashboard(cached.cachedData);
      
      // Luego mostrar mensaje de advertencia de que los datos son del cache
      const container = document.getElementById('pr-container');
      if (container) {
        const warningDiv = document.createElement('div');
        warningDiv.className = 'warning-banner';
        warningDiv.style.cssText = 'background: #fff3cd; border: 1px solid #ffc107; padding: 8px; margin-bottom: 10px; border-radius: 4px; font-size: 12px;';
        
        if (error.message && error.message.includes('Timeout')) {
          warningDiv.textContent = '⚠️ Timeout al conectar con GitHub. Mostrando datos del cache.';
        } else if (error.message === 'NOT_LOGGED_IN') {
          warningDiv.textContent = '⚠️ No estás logueado en GitHub. Mostrando datos del cache.';
        } else {
          warningDiv.textContent = '⚠️ Error de conexión. Mostrando datos del cache.';
        }
        
        container.insertBefore(warningDiv, container.firstChild);
      }
    } else {
      throw error;
    }
  }
}

/**
 * Renderiza el dashboard con los datos de PRs
 */
function renderDashboard(data) {
  hideLoading();
  elements.mainContent.classList.remove('hidden');

  // Renderizar "Mis PRs"
  renderPRList(data.myPRs, elements.myPrsList, elements.myPrsCount, elements.myPrsEmpty);

  // Renderizar "PRs para Revisión"
  renderPRList(data.reviewPRs, elements.reviewPrsList, elements.reviewPrsCount, elements.reviewPrsEmpty);
}

/**
 * Renderiza una lista de PRs
 */
function renderPRList(prs, container, countElement, emptyElement) {
  // Actualizar contador
  countElement.textContent = prs.length;

  // Limpiar contenedor
  container.innerHTML = '';

  if (prs.length === 0) {
    container.classList.add('hidden');
    emptyElement.classList.remove('hidden');
    return;
  }

  container.classList.remove('hidden');
  emptyElement.classList.add('hidden');

  // Agrupar PRs por repositorio
  const groupedByRepo = {};
  prs.forEach(pr => {
    if (!groupedByRepo[pr.repo]) {
      groupedByRepo[pr.repo] = [];
    }
    groupedByRepo[pr.repo].push(pr);
  });
  
  console.log('📊 Repositorios encontrados:', Object.keys(groupedByRepo).length);

  // Renderizar cada grupo de repositorio
  Object.keys(groupedByRepo).sort().forEach(repo => {
    const repoGroup = document.createElement('div');
    repoGroup.className = 'repo-group';
    
    const repoHeader = document.createElement('div');
    repoHeader.className = 'repo-header';
    repoHeader.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
        <path d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.714 1.7.75.75 0 1 1-1.072 1.05A2.495 2.495 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.708A2.486 2.486 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.087a.249.249 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z"/>
      </svg>
      <span>${escapeHtml(repo)}</span>
      <span class="repo-count">${groupedByRepo[repo].length}</span>
    `;
    repoGroup.appendChild(repoHeader);
    
    groupedByRepo[repo].forEach(pr => {
      const card = createPRCard(pr);
      repoGroup.appendChild(card);
    });
    
    container.appendChild(repoGroup);
  });
}

/**
 * Crea un card de PR
 */
function createPRCard(pr) {
  const card = document.createElement('div');
  card.className = 'pr-card';
  card.onclick = () => openPR(pr.url);
  
  const statusConfig = {
    'open': { label: 'Open', class: 'status-open', icon: '●' },
    'draft': { label: 'Draft', class: 'status-draft', icon: '○' },
    'approved': { label: 'Approved', class: 'status-approved', icon: '✓' }
  };
  
  const status = statusConfig[pr.status] || statusConfig['open'];

  card.innerHTML = `
    <div class="pr-header">
      <span class="pr-icon ${status.class}">${status.icon}</span>
      <div class="pr-title">${escapeHtml(pr.title)}</div>
    </div>
    <div class="pr-meta">
      <span class="pr-repo">${escapeHtml(pr.repo)}</span>
      <span class="pr-status status-badge ${status.class}">${status.label}</span>
      <span class="pr-author">
        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
          <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10z"/>
        </svg>
        ${escapeHtml(pr.author)}
      </span>
      ${pr.comments > 0 ? `
        <span style="display: flex; align-items: center; gap: 4px;">
          💬 ${pr.comments}
        </span>
      ` : ''}
      ${pr.hasApprovals ? '<span>✅</span>' : ''}
    </div>
  `;

  return card;
}

/**
 * Abre un PR en una nueva pestaña
 */
function openPR(url) {
  chrome.tabs.create({ url });
}

/**
 * Escapa HTML para prevenir XSS
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Muestra el estado de carga
 */
function showLoading() {
  elements.loadingState.classList.remove('hidden');
  elements.loginNotice.classList.add('hidden');
  elements.mainContent.classList.add('hidden');
}

/**
 * Oculta el estado de carga
 */
function hideLoading() {
  elements.loadingState.classList.add('hidden');
}

/**
 * Muestra el aviso de login
 */
function showLoginNotice() {
  hideLoading();
  elements.loginNotice.classList.remove('hidden');
  elements.mainContent.classList.add('hidden');
}

/**
 * Muestra un error
 */
function showError(message) {
  hideLoading();
  elements.mainContent.innerHTML = `
    <div class="empty-state">
      <div class="empty-state-icon">⚠️</div>
      <p>${message}</p>
      <button class="btn btn-primary mt-4" id="btnRetry">
        Reintentar
      </button>
    </div>
  `;
  document.getElementById('btnRetry')?.addEventListener('click', () => {
    location.reload();
  });
  elements.mainContent.classList.remove('hidden');
}

/**
 * Abre el modal Premium (Fake Door Test)
 */
function openPremiumModal() {
  elements.premiumModal.classList.add('active');
  elements.emailInput.value = '';
  elements.successMessage.classList.add('hidden');
  elements.premiumForm.classList.remove('hidden');
}

/**
 * Cierra el modal Premium
 */
function closePremiumModal() {
  elements.premiumModal.classList.remove('active');
}

/**
 * Envía el email a Formspree (Fake Door Test)
 */
async function submitPremiumInterest(event) {
  event.preventDefault();

  const email = elements.emailInput.value.trim();
  if (!email) return;

  const btnSubmit = document.getElementById('btnSubmitEmail');
  btnSubmit.disabled = true;
  btnSubmit.textContent = 'Enviando...';

  try {
    // IMPORTANTE: Reemplaza 'YOUR_FORMSPREE_ID' con tu ID real de Formspree
    // Ejemplo: https://formspree.io/f/mrgwabcd
    const formspreeEndpoint = 'https://formspree.io/f/YOUR_FORMSPREE_ID';

    const response = await fetch(formspreeEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email,
        interest: 'GitHub PR Dashboard Pro',
        timestamp: new Date().toISOString(),
        source: 'Chrome Extension Fake Door Test'
      })
    });

    if (response.ok) {
      // Guardar en analytics local
      await chrome.storage.local.get(['premiumInterests'], (result) => {
        const interests = result.premiumInterests || [];
        interests.push({
          email,
          timestamp: Date.now()
        });
        chrome.storage.local.set({ premiumInterests: interests });
      });

      // Mostrar mensaje de éxito
      elements.premiumForm.classList.add('hidden');
      elements.successMessage.classList.remove('hidden');

      // Cerrar modal después de 3 segundos
      setTimeout(() => {
        closePremiumModal();
      }, 3000);
    } else {
      throw new Error('Error en el envío');
    }
  } catch (error) {
    console.error('Error enviando formulario:', error);
    alert('Hubo un error al enviar tu correo. Por favor intenta de nuevo.');
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.textContent = '🚀 Notificarme';
  }
}

// Event Listeners
elements.btnRefresh.addEventListener('click', () => {
  init();
});

elements.btnOpenGitHub.addEventListener('click', () => {
  chrome.tabs.create({ url: 'https://github.com/login' });
});

// Botón de Debug
const btnDebug = document.getElementById('btnDebug');
if (btnDebug) {
  btnDebug.addEventListener('click', async () => {
    console.log('🔧 Ejecutando diagnóstico...');
    alert('Abre la consola de desarrollador (F12) para ver los logs de diagnóstico.');
    await scraper.debugHTMLStructure();
  });
}

elements.btnPremium.addEventListener('click', openPremiumModal);
elements.btnCloseModal.addEventListener('click', closePremiumModal);

elements.premiumModal.addEventListener('click', (e) => {
  if (e.target === elements.premiumModal) {
    closePremiumModal();
  }
});

elements.premiumForm.addEventListener('submit', submitPremiumInterest);

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', init);
