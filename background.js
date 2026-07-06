/**
 * Background Service Worker - Manifest V3
 * Gestiona eventos de la extensión y sincronización periódica
 */

// Instalación de la extensión
chrome.runtime.onInstalled.addListener((details) => {
  console.log('GitHub PR Dashboard instalado');

  if (details.reason === 'install') {
    // Primera instalación
    chrome.storage.local.set({
      installedAt: Date.now(),
      version: chrome.runtime.getManifest().version
    });

    // Abrir página de bienvenida (opcional)
    chrome.tabs.create({
      url: 'https://github.com'
    });
  } else if (details.reason === 'update') {
    // Actualización
    console.log('Extensión actualizada');
  }
});

// Configurar alarma para actualización periódica (cada 5 minutos)
chrome.alarms.create('updatePRs', {
  periodInMinutes: 5
});

// Listener para la alarma
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'updatePRs') {
    updatePRsInBackground();
  }
});

/**
 * Actualiza los PRs en segundo plano
 */
async function updatePRsInBackground() {
  try {
    console.log('Actualizando PRs en segundo plano...');

    // Verificar si el usuario está logueado
    const response = await fetch('https://github.com/', {
      method: 'GET',
      credentials: 'include'
    });

    if (!response.ok) {
      console.log('Usuario no logueado, omitiendo actualización');
      return;
    }

    // Actualizar badge con número de PRs pendientes
    const cached = await chrome.storage.local.get(['cachedData']);
    if (cached.cachedData) {
      const totalPRs = (cached.cachedData.reviewPRs || []).length;
      
      if (totalPRs > 0) {
        chrome.action.setBadgeText({ text: String(totalPRs) });
        chrome.action.setBadgeBackgroundColor({ color: '#f85149' });
      } else {
        chrome.action.setBadgeText({ text: '' });
      }
    }

    console.log('Actualización completada');
  } catch (error) {
    console.error('Error actualizando PRs en background:', error);
  }
}

// Listener para mensajes desde popup o content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateNow') {
    updatePRsInBackground().then(() => {
      sendResponse({ success: true });
    });
    return true; // Mantener el canal abierto para respuesta asíncrona
  }

  if (request.action === 'getStats') {
    chrome.storage.local.get(['premiumInterests'], (result) => {
      sendResponse({
        totalInterests: (result.premiumInterests || []).length
      });
    });
    return true;
  }
});

// Actualizar badge al iniciar
chrome.runtime.onStartup.addListener(() => {
  console.log('Service Worker iniciado');
  updatePRsInBackground();
});

// Logs de depuración
console.log('GitHub PR Dashboard Service Worker cargado');
