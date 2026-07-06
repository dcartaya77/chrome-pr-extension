/**
 * GitHub Scraper - Extrae datos de PRs desde las páginas HTML de GitHub
 * usando la sesión activa del usuario (sin necesidad de token)
 */

class GitHubScraper {
  constructor() {
    // URLs alternativas que podrían devolver HTML completo
    this.urls = {
      myPRs: 'https://github.com/pulls?q=is%3Aopen+is%3Apr+author%3A%40me',
      reviewRequested: 'https://github.com/pulls?q=is%3Aopen+is%3Apr+review-requested%3A%40me'
    };
    
    // Cargar configuración de organización si existe
    this.loadOrgConfig();
  }

  /**
   * Carga la configuración de organización desde storage
   */
  async loadOrgConfig() {
    try {
      const config = await chrome.storage.local.get(['organization']);
      if (config.organization) {
        console.log(`🏢 Filtro de organización activo: ${config.organization}`);
        this.setOrganizationFilter(config.organization);
      }
    } catch (error) {
      console.warn('No se pudo cargar config de organización:', error);
    }
  }

  /**
   * Configura un filtro para una organización específica
   */
  setOrganizationFilter(orgName) {
    if (orgName) {
      this.urls = {
        myPRs: `https://github.com/pulls?q=is%3Aopen+is%3Apr+author%3A%40me+org%3A${orgName}`,
        reviewRequested: `https://github.com/pulls?q=is%3Aopen+is%3Apr+review-requested%3A%40me+org%3A${orgName}`
      };
      this.organizationFilter = orgName;
      console.log('🔍 URLs actualizadas con filtro de org:', this.urls);
    }
  }

  /**
   * Fetch con timeout para evitar esperas indefinidas
   */
  async fetchWithTimeout(url, options = {}, timeoutMs = 5000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error(`Timeout al conectar con ${url}`);
      }
      throw error;
    }
  }

  /**
   * Verifica si el usuario está logueado en GitHub
   */
  async isLoggedIn() {
    try {
      // Intentar con un endpoint más ligero y timeout corto
      const response = await this.fetchWithTimeout('https://github.com/favicon.ico', {
        method: 'HEAD',
        credentials: 'include',
        redirect: 'manual'
      }, 3000);
      
      // Si responde, asumimos que hay conexión
      // La verificación real se hará al intentar obtener los PRs
      return true;
    } catch (error) {
      console.warn('No se pudo verificar login (sin conexión o timeout):', error.message);
      // No fallar aquí, intentar obtener PRs de todos modos
      return true;
    }
  }

  async getCurrentUsername() {
    try {
      const response = await this.fetchWithTimeout('https://github.com/', {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'text/html'
        }
      }, 5000);

      const html = await response.text();
      const match =
        html.match(/<meta name="user-login" content="([^"]+)"/) ||
        html.match(/"actor_login":"([^"]+)"/) ||
        html.match(/"login":"([^"]+)"/);

      return match?.[1] || null;
    } catch (error) {
      console.warn('No se pudo obtener el usuario actual:', error);
      return null;
    }
  }

  /**
   * Obtiene todos los PRs del usuario (abiertos)
   */
  async getMyPullRequests() {
    try {
      const response = await this.fetchWithTimeout(this.urls.myPRs, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'text/html',
          'Cache-Control': 'no-cache'
        }
      }, 10000); // 10 segundos para obtener PRs

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const html = await response.text();
      let prs = this.parsePullRequests(html);
      
      return prs;
    } catch (error) {
      console.error('Error obteniendo mis PRs:', error);
      throw error;
    }
  }

  /**
   * Obtiene los PRs asignados para revisión
   */
  async getReviewRequestedPullRequests() {
    try {
      const response = await this.fetchWithTimeout(this.urls.reviewRequested, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'text/html'
        }
      }, 10000);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const html = await response.text();
      let prs = this.parsePullRequests(html);
      
      return prs;
    } catch (error) {
      console.error('Error obteniendo PRs para revisar:', error);
      throw error;
    }
  }

  /**
   * Diagnóstico: Analiza la estructura HTML para debugging
   */
  diagnoseHTML(doc) {
    console.log('🔬 === DIAGNÓSTICO DE ESTRUCTURA HTML ===');
    
    // Contar diferentes tipos de elementos comunes
    const diagnostics = {
      'divs con "Box"': doc.querySelectorAll('div[class*="Box"]').length,
      'divs con "issue"': doc.querySelectorAll('div[class*="issue"]').length,
      'links con /pull/': doc.querySelectorAll('a[href*="/pull/"]').length,
      'links con data-hovercard': doc.querySelectorAll('a[data-hovercard-type]').length,
      'elementos li': doc.querySelectorAll('li').length,
      'elementos article': doc.querySelectorAll('article').length
    };
    
    console.table(diagnostics);
    
    // Mostrar las primeras 3 clases de divs principales
    const mainDivs = doc.querySelectorAll('body > div, main > div, [role="main"] > div');
    console.log('📦 Clases de contenedores principales:');
    Array.from(mainDivs).slice(0, 5).forEach((div, i) => {
      console.log(`  ${i + 1}. ${div.className || '(sin clase)'}`);
    });
    
    console.log('🔗 Primeros links de PR encontrados:');
    const prLinks = doc.querySelectorAll('a[href*="/pull/"]');
    Array.from(prLinks).slice(0, 3).forEach((link, i) => {
      let href = link.getAttribute('href') || link.href;
      // Limpiar URL si es de chrome-extension
      if (href && href.includes('chrome-extension://')) {
        const match = href.match(/chrome-extension:\/\/[^\/]+\/(.+)/);
        if (match) href = '/' + match[1];
      }
      console.log(`  ${i + 1}. ${href} - Clases: ${link.className || '(sin clase)'}`);
      console.log(`      Padre: ${link.parentElement?.tagName}.${link.parentElement?.className || ''}`);
    });
    
    console.log('🔬 === FIN DIAGNÓSTICO ===');
  }

  /**
   * Parsea el HTML de GitHub y extrae los datos de los PRs
   */
  parsePullRequests(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    // Verificación rápida: ¿hay links de PR en el documento?
    const quickCheck = doc.querySelectorAll('a[href*="/pull/"]');
    if (quickCheck.length > 0) {
      console.log(`🔍 ${quickCheck.length} links de PR encontrados, extrayendo...`);
      return this.parseAllPullRequestLinksFromDoc(doc);
    }

    // Si no hay links, intentar con regex en HTML crudo
    console.log('⚠️ No se encontraron links de PR en el documento');
    return this.parseRawPullRequestLinks(html);
  }

  /**
   * Extrae los datos de un elemento PR individual
   */
  extractPRData(element) {
    try {
      // Múltiples selectores para encontrar el link del PR
      const titleSelectors = [
        'a.Link--primary',
        'a[data-hovercard-type="pull_request"]',
        'a.js-navigation-open',
        'a.v-align-middle',
        'a[id*="issue"]',
        'a.Link',
        'a[class*="Link"]',
        // Selectores más específicos
        'a[href*="/pull/"][class*="Link"]',
        'a[href*="/pull/"][id]',
        // Último recurso: cualquier link con /pull/
        'a[href*="/pull/"]'
      ];

      let titleLink = null;
      for (const selector of titleSelectors) {
        const links = element.querySelectorAll(selector);
        for (const link of links) {
          const href = link.getAttribute('href');
          if (href && href.includes('/pull/')) {
            titleLink = link;
            break;
          }
        }
        if (titleLink) break;
      }

      // Si aún no encontramos, buscar CUALQUIER link dentro del elemento
      if (!titleLink) {
        const allLinks = element.querySelectorAll('a');
        for (const link of allLinks) {
          const href = link.getAttribute('href');
          if (href && href.includes('/pull/')) {
            titleLink = link;
            break;
          }
        }
      }

      if (!titleLink) {
        // No hay link de PR en este elemento
        return null;
      }

      let href = titleLink.getAttribute('href');
      if (!href || !href.includes('/pull/')) return null;
      
      // Limpiar URLs que fueron resueltas como chrome-extension://
      if (href.includes('chrome-extension://')) {
        const match = href.match(/chrome-extension:\/\/[^\/]+\/(.+)/);
        if (match) {
          href = '/' + match[1];
        } else {
          // URL inválida, no se puede limpiar
          return null;
        }
      }
      
      // Normalizar href
      if (!href.startsWith('http') && !href.startsWith('/')) {
        href = '/' + href;
      }

      // Extraer título - limpiando espacios y saltos de línea
      let title = titleLink.textContent.trim().replace(/\s+/g, ' ');
      
      // Si el título está vacío o es muy corto, intentar obtenerlo de aria-label o title
      if (!title || title.length < 3) {
        title = titleLink.getAttribute('aria-label') || 
                titleLink.getAttribute('title') || 
                titleLink.textContent.trim();
      }
      
      // Último recurso: usar el texto del PR
      if (!title || title.length < 3) {
        const prNumberMatch = href.match(/\/pull\/(\d+)/);
        if (prNumberMatch) {
          title = `PR #${prNumberMatch[1]}`;
        } else {
          // No se pudo obtener título válido
          return null;
        }
      }

      const url = href.startsWith('http') ? href : 'https://github.com' + href;

      // Extraer owner/repo del href
      // Formato: /owner/repo/pull/123 o https://github.com/owner/repo/pull/123
      const cleanHref = href.replace(/^https:\/\/github\.com/, '').replace(/^\/+/, '/');
      const pathParts = cleanHref.replace(/^\//, '').split('/');
      const owner = pathParts[0];
      const repoName = pathParts[1];
      
      // Validar que se extrajeron correctamente
      if (!owner || !repoName || owner === 'pull' || repoName === 'pull') {
        // No se pudo parsear correctamente
        return null;
      }
      
      const repo = `${owner}/${repoName}`;

      // Buscar el autor con múltiples selectores
      let author = 'Unknown';
      const authorSelectors = [
        'a[data-hovercard-type="user"]',
        '.opened-by a',
        'a[href^="/"][href*="?"]',
        '.text-bold a'
      ];
      
      for (const selector of authorSelectors) {
        const authorLink = element.querySelector(selector);
        if (authorLink && authorLink.textContent) {
          const authorText = authorLink.textContent.trim();
          if (authorText && authorText.length < 50) { // Evitar textos largos
            author = authorText;
            break;
          }
        }
      }

      // Buscar comentarios con múltiples estrategias
      let comments = 0;
      const commentSelectors = [
        'a[aria-label*="comment"]',
        'a[href*="#issuecomment"]',
        '.octicon-comment'
      ];

      for (const selector of commentSelectors) {
        const commentElement = element.querySelector(selector);
        if (commentElement) {
          const commentText = commentElement.textContent.trim();
          const commentMatch = commentText.match(/\d+/);
          if (commentMatch) {
            comments = parseInt(commentMatch[0], 10);
            break;
          }
        }
      }

      // Buscar labels
      const labels = [];
      const labelElements = element.querySelectorAll('.IssueLabel, .Label, [class*="label"]');
      labelElements.forEach(label => {
        const labelText = label.textContent.trim();
        if (labelText && labelText.length < 50) {
          labels.push(labelText);
        }
      });

      // Verificar estado (aprobaciones, checks, etc.)
      let hasApprovals = false;
      const approvalSelectors = [
        '[class*="octicon-check"]',
        '.octicon-check',
        '.color-fg-success',
        '[aria-label*="approved"]'
      ];
      
      for (const selector of approvalSelectors) {
        if (element.querySelector(selector)) {
          hasApprovals = true;
          break;
        }
      }

      // Extraer número del PR
      const prNumberMatch = href.match(/\/pull\/(\d+)/);
      const prNumber = prNumberMatch ? prNumberMatch[1] : '';

      return {
        title,
        url,
        repo,
        author,
        comments,
        labels,
        hasApprovals,
        prNumber,
        timestamp: Date.now()
      };
    } catch (error) {
      console.warn('Error extrayendo datos del PR:', error);
      return null;
    }
  }

  /**
   * Obtiene todos los PRs (tanto propios como para revisar)
   */
  async getPRsFromSearch(query, fallbackAuthor = null) {
    const fullQuery = this.organizationFilter
      ? `${query} org:${this.organizationFilter}`
      : query;
    const url = `https://github.com/search?q=${encodeURIComponent(fullQuery)}&type=pullrequests`;

    const response = await this.fetchWithTimeout(url, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Accept': 'text/html',
        'Cache-Control': 'no-cache'
      }
    }, 10000);

    if (!response.ok) {
      console.warn('GitHub Search fallo:', response.status);
      return [];
    }

    const html = await response.text();
    let prs = this.parsePullRequests(html);

    if (fallbackAuthor && prs.length > 0) {
      prs = prs.map(pr => ({
        ...pr,
        author: pr.author === 'Unknown' ? fallbackAuthor : pr.author
      }));
    }

    return prs;
  }

  async getAllPullRequests() {
    // Nota: Removemos la verificación de login aquí porque:
    // 1. Puede causar timeouts innecesarios
    // 2. Si no está logueado, el fetch de PRs fallará de todos modos
    // 3. Mejor dejar que el usuario vea el error real al intentar obtener PRs
    
    try {
      const username = await this.getCurrentUsername();
      const authorFilter = username ? `author:${username}` : 'author:@me';
      const reviewFilter = username ? `review-requested:${username}` : 'review-requested:@me';
      
      const [myPRs, reviewPRs] = await Promise.all([
        this.getPRsFromSearch(`is:open is:pr ${authorFilter}`, username),
        this.getPRsFromSearch(`is:open is:pr ${reviewFilter}`)
      ]);

      console.log('✅ PRs obtenidos:', { myPRs: myPRs.length, reviewPRs: reviewPRs.length });

      return { myPRs, reviewPRs, isLoggedIn: true };
    } catch (error) {
      console.error('❌ Error:', error);
      throw error;
    }
  }

  async getPRsFromMinimizedTab(url) {
    const response = await this.fetchWithTimeout(url, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Accept': 'text/html',
        'Cache-Control': 'no-cache'
      }
    }, 10000);

    if (!response.ok) {
      return [];
    }

    const html = await response.text();
    let prs = this.parsePullRequests(html);
    if (prs.length === 0) {
      prs = this.parseAllPullRequestLinks(html);
    }

    return prs;

    return new Promise((resolve) => {
      // Crear ventana fuera de pantalla; se minimiza despues si Chrome lo permite.
      chrome.windows.create({
        url,
        focused: false,
        left: -10000,
        top: -10000,
        width: 1,
        height: 1,
        type: 'popup'
      }, async (window) => {
        let responded = false;
        if (chrome.runtime.lastError || !window) {
          console.warn('Error creando ventana para scraping:', chrome.runtime.lastError?.message);
          resolve([]);
          return;
        }

        const windowId = window.id;
        let tabId = window.tabs?.[0]?.id;

        if (!tabId) {
          try {
            const tabs = await chrome.tabs.query({ windowId });
            tabId = tabs?.[0]?.id;
          } catch (error) {
            console.warn('Error buscando la tab de scraping:', error);
          }
        }

        if (!tabId) {
          console.warn('No se pudo obtener la tab para scraping');
          chrome.windows.remove(windowId).catch(() => {});
          resolve([]);
          return;
        }

        chrome.windows.update(windowId, { state: 'minimized' }, () => {
          if (chrome.runtime.lastError) {
            console.warn('No se pudo minimizar la ventana de scraping:', chrome.runtime.lastError.message);
          }
        });
        
        const requestPRs = () => {
          if (responded) return;

          chrome.tabs.sendMessage(tabId, { action: 'getPRs' }, (response) => {
            if (responded) return;
            responded = true;

            chrome.tabs.onUpdated.removeListener(listener);

            // Cerrar ventana completa
            chrome.windows.remove(windowId).catch(() => {});

            if (chrome.runtime.lastError) {
              console.warn('Error enviando mensaje:', chrome.runtime.lastError.message);
              resolve([]);
            } else {
              resolve(response?.prs || []);
            }
          });
        };

        const listener = (updatedTabId, changeInfo) => {
          if (updatedTabId === tabId && changeInfo.status === 'complete') {
            setTimeout(requestPRs, 4000);
          }
        };
        
        chrome.tabs.onUpdated.addListener(listener);

        chrome.tabs.get(tabId, (tab) => {
          if (!chrome.runtime.lastError && tab?.status === 'complete') {
            setTimeout(requestPRs, 4000);
          }
        });
        
        // Timeout de seguridad - más largo para review-requested
        const timeout = url.includes('review-requested') ? 20000 : 15000;
        setTimeout(() => {
          if (!responded) {
            responded = true;
            chrome.tabs.onUpdated.removeListener(listener);
            chrome.windows.remove(windowId).catch(() => {});
            console.log('⏱️ Timeout (puede que no haya PRs en esta categoría):', url);
            resolve([]);
          }
        }, timeout);
      });
    });
  }

  /**
   * Método alternativo: Usar la API de GitHub (requiere estar logueado para cookies)
   */
  async getPullRequestsFromAPI() {
    try {
      console.log('🔌 Usando API de GitHub...');
      
      // GitHub API - Buscar PRs del usuario autenticado
      // La API usa las cookies de sesión, no requiere token explícito
      let searchQuery = 'is:open is:pr author:@me';
      if (this.organizationFilter) {
        searchQuery += ` org:${this.organizationFilter}`;
        console.log(`🏢 Aplicando filtro de organización: ${this.organizationFilter}`);
      }
      
      const apiUrl = `https://api.github.com/search/issues?q=${encodeURIComponent(searchQuery)}&per_page=100`;
      console.log('🌐 URL de API:', apiUrl);
      
      const response = await this.fetchWithTimeout(apiUrl, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'application/vnd.github.v3+json'
        }
      }, 10000);

      console.log('📡 Respuesta de API:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API request failed:', response.status, errorText.substring(0, 200));
        
        // Si la API falla, mostrar mensaje útil
        if (response.status === 401 || response.status === 403) {
          console.error('🔒 La API de GitHub requiere autenticación.');
          console.error('💡 Necesitas crear un Personal Access Token en GitHub.');
          console.error('💡 Ve a: GitHub Settings → Developer settings → Personal access tokens');
        }
        
        return { myPRs: [], reviewPRs: [] };
      }

      const data = await response.json();
      console.log('📊 API devolvió:', data.total_count, 'PRs');
      
      const myPRs = this.parseAPIResponse(data.items || []);

      // Buscar PRs para revisión
      let reviewQuery = 'is:open is:pr review-requested:@me';
      if (this.organizationFilter) {
        reviewQuery += ` org:${this.organizationFilter}`;
      }
      
      const reviewUrl = `https://api.github.com/search/issues?q=${encodeURIComponent(reviewQuery)}&per_page=100`;
      console.log('🌐 URL de API (review):', reviewUrl);
      
      const reviewResponse = await this.fetchWithTimeout(reviewUrl, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'application/vnd.github.v3+json'
        }
      }, 10000);

      console.log('📡 Respuesta de API (review):', reviewResponse.status);

      let reviewPRs = [];
      if (reviewResponse.ok) {
        const reviewData = await reviewResponse.json();
        console.log('📊 API devolvió:', reviewData.total_count, 'PRs para revisar');
        reviewPRs = this.parseAPIResponse(reviewData.items || []);
      }

      console.log(`✅ API devolvió: ${myPRs.length} mis PRs, ${reviewPRs.length} para revisar`);

      return { myPRs, reviewPRs };
    } catch (error) {
      console.error('❌ Error usando API:', error);
      return { myPRs: [], reviewPRs: [] };
    }
  }

  /**
   * Parsea la respuesta de la API de GitHub
   */
  parseAPIResponse(items) {
    return items.map(item => {
      const urlParts = item.repository_url.split('/');
      const owner = urlParts[urlParts.length - 2];
      const repo = urlParts[urlParts.length - 1];
      
      return {
        title: item.title,
        url: item.html_url,
        repo: `${owner}/${repo}`,
        author: item.user?.login || 'Unknown',
        comments: item.comments || 0,
        labels: item.labels?.map(l => l.name) || [],
        hasApprovals: false,
        prNumber: item.number.toString(),
        timestamp: Date.now()
      };
    });
  }

  /**
   * Función de debugging para analizar el HTML actual
   */
  async debugHTMLStructure() {
    try {
      const response = await this.fetchWithTimeout(this.urls.myPRs, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Accept': 'text/html'
        }
      }, 10000);

      const html = await response.text();
      
      console.log('=== DEBUG: Análisis de HTML ===');
      console.log('Longitud del HTML:', html.length);
      
      // Buscar todos los posibles contenedores de PRs
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      const testSelectors = [
        'div.Box-row',
        '.js-issue-row',
        '[id^="issue_"]',
        'a[href*="/pull/"]',
        'div[data-hovercard-type="pull_request"]',
        'li.js-navigation-item'
      ];

      testSelectors.forEach(selector => {
        const elements = doc.querySelectorAll(selector);
        console.log(`Selector "${selector}": ${elements.length} elementos`);
        if (elements.length > 0) {
          console.log('Primer elemento:', elements[0].outerHTML.substring(0, 200));
        }
      });

      // Buscar todos los links que contengan /pull/
      const pullLinks = doc.querySelectorAll('a[href*="/pull/"]');
      console.log(`\nTotal de links con /pull/: ${pullLinks.length}`);
      pullLinks.forEach((link, i) => {
        if (i < 5) { // Mostrar solo los primeros 5
          console.log(`Link ${i + 1}:`, link.getAttribute('href'), '|', link.textContent.trim().substring(0, 50));
        }
      });

      // Si no hay links con /pull/, buscar posibles contenedores alternativos
      if (pullLinks.length === 0) {
        console.warn('⚠️ No se encontraron links con /pull/ en el HTML');
        console.log('Buscando estructura alternativa...');
        
        // Intentar buscar por otros patrones
        const issueContainers = doc.querySelectorAll('[data-id]');
        console.log(`Contenedores con data-id: ${issueContainers.length}`);
        
        const reactComponents = doc.querySelectorAll('[data-component]');
        console.log(`Componentes React: ${reactComponents.length}`);
      }

      return { html, doc };
    } catch (error) {
      console.error('Error en debug:', error);
      return null;
    }
  }

  /**
   * Método alternativo: Extrae PRs del HTML completo sin contenedores específicos
   */
  parseRawPullRequestLinks(html) {
    const normalizedHtml = html
      .replace(/\\u002F/g, '/')
      .replace(/\\\//g, '/')
      .replace(/&#x2F;/g, '/')
      .replace(/&quot;/g, '"');
    const regex = /(?:https:\/\/github\.com)?\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/pull\/(\d+)/g;
    const prs = [];
    const seen = new Set();
    let match;

    while ((match = regex.exec(normalizedHtml)) !== null) {
      const [, owner, repoName, prNumber] = match;
      const url = `https://github.com/${owner}/${repoName}/pull/${prNumber}`;
      if (seen.has(url)) continue;

      seen.add(url);
      prs.push({
        title: `${owner}/${repoName}#${prNumber}`,
        url,
        repo: `${owner}/${repoName}`,
        author: 'Unknown',
        comments: 0,
        labels: [],
        hasApprovals: false,
        prNumber,
        timestamp: Date.now()
      });
    }

    console.log(`PRs encontrados en HTML crudo: ${prs.length}`);
    return prs;
  }

  parseAllPullRequestLinks(html) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    return this.parseAllPullRequestLinksFromDoc(doc);
  }

  parseAllPullRequestLinksFromDoc(doc) {
    const prs = [];

    // Buscar TODOS los links que contengan /pull/
    const pullLinks = doc.querySelectorAll('a[href*="/pull/"]');
    
    if (pullLinks.length === 0) {
      return [];
    }

    const seenUrls = new Set();

    pullLinks.forEach((link) => {
      let href = link.getAttribute('href');
      if (!href) return;
      
      // Limpiar URLs que fueron resueltas como chrome-extension://
      if (href.includes('chrome-extension://')) {
        // Extraer la parte después del dominio de la extensión
        const match = href.match(/chrome-extension:\/\/[^\/]+\/(.+)/);
        if (match) {
          href = '/' + match[1];
        } else {
          return;
        }
      }
      
      // Normalizar href para asegurar que comienza con /
      if (!href.startsWith('http') && !href.startsWith('/')) {
        href = '/' + href;
      }
      
      if (seenUrls.has(href)) return;

      
      // Verificar que sea un link válido de PR (no comentarios, archivos, etc)
      // Permitir /pull/123 o /pull/123#issuecomment-xxx
      if (!href.match(/\/pull\/\d+/)) return;
      // Excluir links a archivos o comentarios específicos
      if (href.includes('/files') || href.includes('/commits')) return;

      seenUrls.add(href);
      
      // Limpiar href de https://github.com si viene incluido
      const cleanHref = href.replace(/^https:\/\/github\.com/, '').replace(/^\/(\/)*/g, '/');
      const fullUrl = cleanHref.startsWith('http') ? cleanHref : 'https://github.com' + cleanHref;

      const pathParts = cleanHref.replace(/^\//g, '').split('/');
      const owner = pathParts[0];
      const repoName = pathParts[1];
      const prNumberMatch = cleanHref.match(/\/pull\/(\d+)/);
      
      if (!owner || !repoName || !prNumberMatch) {
        // Link inválido, saltar silenciosamente
        return;
      }

      const title = link.textContent.trim() || `PR #${prNumberMatch[1]}`;
      
      // Buscar el contenedor padre para más información
      const container = link.closest('[class*="Box"], [class*="issue"], div, li');
      let author = 'Unknown';
      
      if (container) {
        const authorLink = container.querySelector('a[data-hovercard-type="user"]');
        if (authorLink) {
          author = authorLink.textContent.trim();
        }
      }

      prs.push({
        title,
        url: fullUrl,
        repo: `${owner}/${repoName}`,
        author,
        comments: 0,
        labels: [],
        hasApprovals: false,
        prNumber: prNumberMatch[1],
        timestamp: Date.now()
      });
    });

    console.log(`✅ PRs extraídos: ${prs.length}`);
    return prs;
  }
}

// Exportar la clase para uso en otros scripts
window.GitHubScraper = GitHubScraper;
