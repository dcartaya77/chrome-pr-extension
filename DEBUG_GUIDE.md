# 🔧 Guía de Debugging

## Problema: La lista de PRs aparece vacía

Si la extensión muestra listas vacías pero sabes que tienes PRs abiertos, sigue estos pasos:

### Paso 1: Abrir las Herramientas de Desarrollo

1. Haz clic en el icono de la extensión para abrir el popup
2. Haz clic derecho en cualquier parte del popup
3. Selecciona **"Inspeccionar"** o presiona **F12**
4. Ve a la pestaña **"Console"**

### Paso 2: Ejecutar el Diagnóstico

1. En el popup, haz clic en el botón **"🔧 Debug"**
2. Revisa la consola, deberías ver:
   ```
   🔧 Ejecutando diagnóstico...
   === DEBUG: Análisis de HTML ===
   Longitud del HTML: [número]
   Selector "...": [cantidad] elementos
   ```

### Paso 3: Analizar los Resultados

#### Si ves "0 elementos" en todos los selectores:

**Causa probable**: GitHub ha cambiado su estructura HTML.

**Solución**:
1. Abre manualmente https://github.com/pulls en una pestaña nueva
2. Haz clic derecho en uno de tus PRs
3. Selecciona "Inspeccionar elemento"
4. Observa la estructura del HTML
5. Busca el contenedor principal del PR (generalmente un `<div>` o `<li>`)
6. Anota las clases CSS del elemento

**Reporta el problema**:
- En la consola, deberías ver el HTML de los primeros elementos
- Copia esa información
- Abre un issue en el repositorio con esa información

#### Si ves elementos pero los PRs no se muestran:

**Causa probable**: Los selectores internos (título, autor, etc.) no están encontrando los datos.

**Solución**:
1. Revisa los logs en la consola que dicen "✅ PR X extraído"
2. Si no aparece ninguno, el problema está en `extractPRData`
3. Mira el log que dice "Primer elemento: ..." 
4. Compara con la estructura real en GitHub

### Paso 3: Verificación Manual

**Verifica tu sesión de GitHub**:

```javascript
// En la consola del popup, ejecuta:
fetch('https://github.com/pulls', {credentials: 'include'})
  .then(r => r.text())
  .then(html => console.log('Logueado:', !html.includes('Sign in')))
```

Si dice `Logueado: false`, cierra sesión en GitHub y vuelve a iniciar sesión.

### Paso 4: Limpiar Caché

```javascript
// En la consola del popup:
chrome.storage.local.clear()
  .then(() => {
    console.log('✅ Caché limpiado');
    location.reload();
  })
```

### Paso 5: Revisar la URL de los PRs

Asegúrate de que tus PRs realmente estén en:
- https://github.com/pulls (tus PRs)
- https://github.com/pulls/review-requested (PRs para revisar)

Si tus PRs están en:
- https://github.com/pulls/assigned (asignados a ti)
- https://github.com/pulls/mentioned (donde te mencionaron)

Necesitarás modificar las URLs en `github-scraper.js`:

```javascript
this.urls = {
  myPRs: 'https://github.com/pulls',
  reviewRequested: 'https://github.com/pulls/review-requested',
  assigned: 'https://github.com/pulls/assigned', // Agregar esta
};
```

## Solución Rápida para Organizaciones

Si tus PRs están todos en una organización específica, usa estas URLs:

```javascript
// En github-scraper.js, líneas 3-6:
this.urls = {
  myPRs: 'https://github.com/pulls?q=is%3Aopen+is%3Apr+author%3A%40me+org%3AArgus-Enterprise',
  reviewRequested: 'https://github.com/pulls?q=is%3Aopen+is%3Apr+review-requested%3A%40me+org%3AArgus-Enterprise'
};
```

Reemplaza `Argus-Enterprise` con el nombre de tu organización.

## Selectores CSS Actualizados (2026)

Si GitHub cambió su estructura, prueba estos selectores modernos:

```javascript
const prSelectors = [
  // React-based GitHub UI (más reciente)
  '[data-testid="issue-row"]',
  '[data-component="IssueList"] > div',
  
  // Selectores clásicos
  'div.Box-row',
  '.js-issue-row',
  'li.js-navigation-item',
  
  // Último recurso: cualquier link a /pull/
  'a[href*="/pull/"]'
];
```

## Herramientas Adicionales

### Exportar HTML para análisis:

```javascript
// En la consola:
fetch('https://github.com/pulls', {credentials: 'include'})
  .then(r => r.text())
  .then(html => {
    const blob = new Blob([html], {type: 'text/html'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'github-pulls.html';
    a.click();
  });
```

Esto descargará el HTML actual de tu página de PRs para analizarlo localmente.

### Ver datos en storage:

```javascript
// Ver qué hay guardado:
chrome.storage.local.get(null, items => {
  console.log('📦 Storage completo:', items);
});
```

## Contacto

Si ninguna de estas soluciones funciona:

1. Ejecuta el debug completo
2. Copia todos los logs de la consola
3. Exporta el HTML de tu página de PRs
4. Abre un issue en GitHub con:
   - Los logs
   - Tu versión de Chrome
   - Descripción de tu organización/configuración

---

**Última actualización**: Julio 2026  
**Versión de la extensión**: 1.0.0
