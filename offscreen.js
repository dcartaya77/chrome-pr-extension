// Offscreen document para hacer fetch sin abrir tabs visibles
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'fetchPRs') {
    console.log('🎯 Offscreen recibió petición:', request.url);
    fetchPRsFromURL(request.url).then(prs => {
      console.log(`✅ Offscreen devolviendo ${prs.length} PRs`);
      sendResponse({ prs });
    }).catch(err => {
      console.error('❌ Error en offscreen:', err);
      sendResponse({ prs: [] });
    });
    return true;
  }
});

async function fetchPRsFromURL(url) {
  try {
    console.log('🌐 Fetching:', url);
    
    const response = await fetch(url, {
      credentials: 'include',
      headers: { 
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });
    
    const html = await response.text();
    console.log(`📄 HTML recibido: ${html.length} chars`);
    
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    const prs = [];
    const seenUrls = new Set();
    
    // Estrategia 1: Buscar en <turbo-frame> o <div id="js-issues-search">
    const containers = doc.querySelectorAll('turbo-frame, [id*="issue"], [class*="issue"]');
    console.log(`🔍 Encontrados ${containers.length} contenedores`);
    
    // Estrategia 2: Todos los links /pull/ en el documento
    const prLinks = doc.querySelectorAll('a[href*="/pull/"]');
    console.log(`🔗 Encontrados ${prLinks.length} links de PRs`);
    
    prLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (!href || !href.match(/\/pull\/\d+$/)) return;
      if (seenUrls.has(href)) return;
      
      seenUrls.add(href);
      
      const fullUrl = href.startsWith('http') ? href : 'https://github.com' + href;
      const pathParts = href.split('/');
      const owner = pathParts[1];
      const repo = pathParts[2];
      const prNumber = href.match(/\/pull\/(\d+)/)[1];
      
      let title = link.textContent.trim() || `PR #${prNumber}`;
      let author = 'Unknown';
      
      // Intentar encontrar autor en el contexto
      const container = link.closest('[id*="issue"], [class*="Box"], li, div[class*="issue"]');
      if (container) {
        const authorLink = container.querySelector('a[data-hovercard-type="user"], a.Link--muted, a[itemprop="author"]');
        if (authorLink) author = authorLink.textContent.trim();
      }
      
      prs.push({
        title, url: fullUrl,
        repo: `${owner}/${repo}`,
        author, prNumber,
        comments: 0, labels: [], hasApprovals: false,
        timestamp: Date.now()
      });
    });
    
    console.log(`✅ Parseados ${prs.length} PRs únicos`);
    
    // Si no encontramos nada, loguear parte del HTML para debug
    if (prs.length === 0) {
      console.warn('⚠️ No se encontraron PRs. Primeros 1000 chars del HTML:');
      console.log(html.substring(0, 1000));
      console.log('...búsqueda "turbo-frame":', html.includes('turbo-frame'));
      console.log('...búsqueda "react":', html.toLowerCase().includes('react'));
    }
    
    return prs;
  } catch (error) {
    console.error('❌ Error en offscreen:', error);
    return [];
  }
}
