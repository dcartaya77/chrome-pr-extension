/**
 * Content Script - Se inyecta en github.com/pulls
 * Lee el DOM después de que React cargue los PRs
 */

// Esperar a que la página cargue completamente
function waitForPRs() {
  return new Promise((resolve) => {
    const checkInterval = setInterval(() => {
      const prLinks = document.querySelectorAll('a[href*="/pull/"]');
      if (prLinks.length > 0) {
        clearInterval(checkInterval);
        resolve();
      }
    }, 500);
    
    // Timeout después de 10 segundos
    setTimeout(() => {
      clearInterval(checkInterval);
      resolve();
    }, 10000);
  });
}

// Extraer PRs del DOM
function extractPRsFromDOM() {
  const prs = [];
  const seenUrls = new Set();
  
  // Buscar todos los links de PRs
  const prLinks = document.querySelectorAll('a[href*="/pull/"]');
  
  prLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (!href || !href.match(/\/pull\/\d+$/)) return;
    if (seenUrls.has(href)) return;
    
    seenUrls.add(href);
    
    const url = href.startsWith('http') ? href : 'https://github.com' + href;
    
    // Parsear owner/repo desde URL completa o path relativo
    let owner, repo, prNumber;
    if (href.startsWith('http')) {
      // URL completa: https://github.com/owner/repo/pull/123
      const urlParts = href.split('/');
      owner = urlParts[3];
      repo = urlParts[4];
      prNumber = urlParts[6];
    } else {
      // Path relativo: /owner/repo/pull/123
      const pathParts = href.split('/');
      owner = pathParts[1];
      repo = pathParts[2];
      prNumber = pathParts[4];
    }
    
    // Buscar el contenedor del PR - intentar con varios niveles
    let container = link.closest('[id*="issue"]');
    if (!container) {
      container = link.closest('[class*="Box-row"]');
    }
    if (!container) {
      container = link.closest('li');
    }
    if (!container) {
      container = link.closest('div[class*="d-flex"]');
    }
    
    let title = link.textContent.trim();
    let author = 'Unknown';
    let status = 'open';
    
    if (container) {
      // Buscar el autor - GitHub lo coloca en .opened-by
      const openedBySpan = container.querySelector('.opened-by');
      if (openedBySpan) {
        const authorLink = openedBySpan.querySelector('a.Link--muted, a[data-hovercard-type="user"]');
        if (authorLink) {
          author = authorLink.textContent.trim();
        }
      }
      
      // Si no se encontró, buscar en todo el container
      if (author === 'Unknown') {
        const anyUserLink = container.querySelector('a[data-hovercard-type="user"]');
        if (anyUserLink) {
          author = anyUserLink.textContent.trim();
        }
      }
      
      // Detectar status del PR
      const draftBadge = container.querySelector('[title*="Draft"], .State--draft');
      const approvedIcon = container.querySelector('[aria-label*="Approved"], [title*="Approved"], .octicon-check');
      const reviewStatus = container.querySelector('[aria-label*="review"], [class*="review"]');
      
      if (draftBadge) {
        status = 'draft';
      } else if (approvedIcon || (reviewStatus && reviewStatus.textContent.toLowerCase().includes('approved'))) {
        status = 'approved';
      } else {
        status = 'open';
      }
      
      // Log solo si no se encontró autor para debug
      if (author === 'Unknown') {
        console.log('⚠️ No se encontró autor para PR', prNumber);
        console.log('Container classes:', container.className);
        const openedBy = container.querySelector('.opened-by');
        if (openedBy) {
          console.log('.opened-by HTML:', openedBy.innerHTML);
        } else {
          console.log('No .opened-by encontrado');
        }
      }
    }
    
    const prData = {
      title,
      url,
      repo: `${owner}/${repo}`,
      author,
      prNumber,
      status,
      comments: 0,
      labels: [],
      hasApprovals: false,
      timestamp: Date.now()
    };
    
    prs.push(prData);
  });
  
  console.log(`✅ Extraídos ${prs.length} PRs`);
  return prs;
}

// Listener para mensajes del popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getPRs') {
    waitForPRs().then(() => {
      const prs = extractPRsFromDOM();
      sendResponse({ prs });
    });
    return true; // Async response
  }
});
