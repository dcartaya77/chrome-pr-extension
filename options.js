/**
 * Options.js - Página de configuración
 */

// Elementos del DOM
const btnCheckStatus = document.getElementById('btnCheckStatus');
const connectionStatus = document.getElementById('connectionStatus');
const statMyPRs = document.getElementById('statMyPRs');
const statReviewPRs = document.getElementById('statReviewPRs');
const statLastUpdate = document.getElementById('statLastUpdate');
const btnDebug = document.getElementById('btnDebug');
const linkPrivacy = document.getElementById('linkPrivacy');
const linkSupport = document.getElementById('linkSupport');

// Elementos de organización
const orgInput = document.getElementById('orgInput');
const btnSaveOrg = document.getElementById('btnSaveOrg');
const btnClearOrg = document.getElementById('btnClearOrg');
const orgStatus = document.getElementById('orgStatus');

/**
 * Verifica el estado de la conexión con GitHub
 */
async function checkConnectionStatus() {
  btnCheckStatus.disabled = true;
  btnCheckStatus.textContent = 'Verificando...';
  
  connectionStatus.innerHTML = '';

  try {
    const response = await fetch('https://github.com/', {
      method: 'GET',
      credentials: 'include'
    });

    const html = await response.text();
    const isLoggedIn = !html.includes('Sign in to GitHub');

    if (isLoggedIn) {
      connectionStatus.innerHTML = `
        <div class="status-indicator connected">
          <span>✓</span> Conectado a GitHub
        </div>
      `;
    } else {
      connectionStatus.innerHTML = `
        <div class="status-indicator disconnected">
          <span>✗</span> No conectado. <a href="https://github.com/login" target="_blank" style="color: var(--accent-blue); text-decoration: underline;">Iniciar sesión</a>
        </div>
      `;
    }
  } catch (error) {
    console.error('Error verificando conexión:', error);
    connectionStatus.innerHTML = `
      <div class="status-indicator disconnected">
        <span>✗</span> Error al verificar conexión
      </div>
    `;
  } finally {
    btnCheckStatus.disabled = false;
    btnCheckStatus.textContent = 'Verificar Conexión';
  }
}

/**
 * Carga las estadísticas desde el storage
 */
async function loadStatistics() {
  try {
    const data = await chrome.storage.local.get(['cachedData', 'lastUpdate']);

    if (data.cachedData) {
      const myPRsCount = (data.cachedData.myPRs || []).length;
      const reviewPRsCount = (data.cachedData.reviewPRs || []).length;

      statMyPRs.textContent = myPRsCount;
      statReviewPRs.textContent = reviewPRsCount;
    } else {
      statMyPRs.textContent = '0';
      statReviewPRs.textContent = '0';
    }

    if (data.lastUpdate) {
      const timeAgo = getTimeAgo(data.lastUpdate);
      statLastUpdate.textContent = timeAgo;
    } else {
      statLastUpdate.textContent = 'Nunca';
    }
  } catch (error) {
    console.error('Error cargando estadísticas:', error);
  }
}

/**
 * Calcula tiempo transcurrido desde una fecha
 */
function getTimeAgo(timestamp) {
  const now = Date.now();
  const diff = now - timestamp;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Ahora';
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  return `${days}d`;
}

/**
 * Abre el modal Premium en el popup
 */
function openPremiumInfo() {
  // Abrir el popup con el modal premium activado
  chrome.runtime.openOptionsPage();
  alert('Para activar la versión Pro, haz clic en el botón "⭐ Activar Pro" desde el popup de la extensión.');
}

/**
 * Carga la versión de la extensión
 */
function loadVersion() {
  const manifest = chrome.runtime.getManifest();
  versionElement.textContent = manifest.version;
}

/**
 * Guarda la configuración de organización
 */
async function saveOrganization() {
  const orgName = orgInput.value.trim();
  
  if (!orgName) {
    alert('Por favor ingresa el nombre de una organización');
    return;
  }

  try {
    await chrome.storage.local.set({ organization: orgName });
    
    orgStatus.innerHTML = `
      <div class="status-indicator connected" style="margin-top: 12px;">
        <span>✓</span> Organización guardada: ${orgName}
      </div>
    `;
    
    setTimeout(() => {
      orgStatus.innerHTML = '';
    }, 3000);
    
    console.log('✅ Organización guardada:', orgName);
  } catch (error) {
    console.error('Error guardando organización:', error);
    alert('Error al guardar la configuración');
  }
}

/**
 * Limpia el filtro de organización
 */
async function clearOrganization() {
  try {
    await chrome.storage.local.remove('organization');
    orgInput.value = '';
    
    orgStatus.innerHTML = `
      <div class="status-indicator" style="margin-top: 12px; background: rgba(88, 166, 255, 0.1); color: var(--accent-blue);">
        <span>ℹ️</span> Filtro de organización eliminado
      </div>
    `;
    
    setTimeout(() => {
      orgStatus.innerHTML = '';
    }, 3000);
    
    console.log('🗑️ Filtro de organización eliminado');
  } catch (error) {
    console.error('Error limpiando organización:', error);
  }
}

/**
 * Carga la configuración de organización actual
 */
async function loadOrganizationConfig() {
  try {
    const config = await chrome.storage.local.get(['organization']);
    if (config.organization) {
      orgInput.value = config.organization;
      console.log('📂 Organización cargada:', config.organization);
    }
  } catch (error) {
    console.error('Error cargando organización:', error);
  }
}

// Event Listeners
btnCheckStatus.addEventListener('click', checkConnectionStatus);
btnLearnMore.addEventListener('click', openPremiumInfo);

// Event listeners de organización
if (btnSaveOrg) {
  btnSaveOrg.addEventListener('click', saveOrganization);
}

if (btnClearOrg) {
  btnClearOrg.addEventListener('click', clearOrganization);
}

linkPrivacy.addEventListener('click', (e) => {
  e.preventDefault();
  alert('Esta extensión no recopila ni comparte datos personales. Todo se procesa localmente en tu navegador.');
});

linkSupport.addEventListener('click', (e) => {
  e.preventDefault();
  chrome.tabs.create({ url: 'https://github.com/your-repo/issues' });
});

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
  loadVersion();
  loadStatistics();
  loadOrganizationConfig();
  checkConnectionStatus();
});

// Actualizar estadísticas cada 30 segundos
setInterval(loadStatistics, 30000);
