# 🔧 Notas Técnicas y Consideraciones

## ⚠️ Importante: Configuración de Formspree

**ACCIÓN REQUERIDA**: Antes de usar la funcionalidad Premium (Fake Door Test), debes configurar tu endpoint de Formspree:

1. Crear cuenta en [Formspree.io](https://formspree.io)
2. Crear un nuevo formulario
3. Copiar tu Form ID
4. Editar `popup.js` línea ~197:
   ```javascript
   // Reemplaza 'YOUR_FORMSPREE_ID' con tu ID real
   const formspreeEndpoint = 'https://formspree.io/f/YOUR_FORMSPREE_ID';
   ```

Sin esta configuración, el botón "Activar Pro" mostrará un error al intentar enviar el email.

---

## 🏗️ Arquitectura Técnica

### Manifest V3
Esta extensión usa Manifest V3, la última versión de extensiones de Chrome:
- **Service Workers** en lugar de background pages persistentes
- **CSP estricto** sin scripts remotos ni eval()
- **Permisos explícitos** para cookies y host permissions

### Estrategia de Scraping

La extensión NO usa la API de GitHub. En su lugar:

1. **Hace fetch** a las páginas HTML de GitHub donde el usuario ya está autenticado
2. **Usa cookies del navegador** para mantener la sesión
3. **Parsea HTML** con DOMParser de forma segura
4. **Extrae datos** de los elementos DOM específicos

**URLs consultadas:**
- `https://github.com/pulls` - Mis PRs abiertos
- `https://github.com/pulls/review-requested` - PRs para revisar

### Ventajas de este Enfoque
- ✅ No requiere tokens de acceso del usuario
- ✅ Funciona igual que Pullwatch
- ✅ Más seguro (no almacena credenciales)
- ✅ Simple para el usuario final

### Desventajas
- ⚠️ Dependiente del HTML de GitHub (puede romperse si GitHub cambia su estructura)
- ⚠️ Menos eficiente que usar la API REST
- ⚠️ Limitado a lo que está visible en las páginas HTML

---

## 🔍 Selectores CSS Usados

La extensión busca elementos PR usando múltiples selectores para compatibilidad:

```javascript
const prSelectors = [
  'div[data-issue-and-pr-hovercards-enabled] > div.d-flex',
  '.js-issue-row',
  '[id^="issue_"]',
  'div.js-navigation-container > div'
];
```

**Nota:** GitHub cambia su HTML frecuentemente. Si la extensión deja de funcionar, revisa estos selectores.

---

## 💾 Almacenamiento Local

La extensión usa `chrome.storage.local` para almacenar:

```javascript
{
  cachedData: {
    myPRs: [...],      // Array de PRs del usuario
    reviewPRs: [...],  // Array de PRs para revisar
    isLoggedIn: true
  },
  lastUpdate: 1234567890,  // Timestamp
  premiumInterests: [      // Emails capturados en Fake Door Test
    { email: "user@example.com", timestamp: 1234567890 }
  ],
  installedAt: 1234567890,
  version: "1.0.0"
}
```

**Límites de storage:**
- chrome.storage.local: 10 MB (más que suficiente)
- Los datos persisten hasta que el usuario desinstale la extensión

---

## 🔄 Flujo de Actualización

1. **Automática**: Cada 5 minutos vía `chrome.alarms`
2. **Manual**: Botón "🔄 Actualizar" en el popup
3. **Al abrir**: El popup refresca datos al abrirse

```javascript
// Configuración de alarma en background.js
chrome.alarms.create('updatePRs', {
  periodInMinutes: 5
});
```

---

## 🎨 Estilos y CSS

### No se usa Tailwind CDN
Por las restricciones de CSP en Manifest V3, no podemos cargar Tailwind desde CDN. En su lugar:

- Todos los estilos están en `styles.css`
- Se simulan utilidades de Tailwind (flex, gap, etc.)
- Variables CSS para temas consistentes

### Modo Oscuro
El tema oscuro está inspirado en:
- GitHub Dark
- VS Code Dark Theme
- Colores de Primer (sistema de diseño de GitHub)

**Variables principales:**
```css
--bg-primary: #0d1117;
--bg-secondary: #161b22;
--accent-blue: #58a6ff;
--accent-green: #3fb950;
```

---

## 🔐 Seguridad y Privacidad

### Permisos Requeridos

```json
{
  "permissions": ["storage", "cookies", "alarms"],
  "host_permissions": ["https://*.github.com/*", "https://formspree.io/*"]
}
```

**¿Por qué necesitamos estos permisos?**

- **storage**: Para caché de PRs y configuración
- **cookies**: Para acceder a la sesión de GitHub del usuario
- **alarms**: Para actualizaciones periódicas
- **github.com**: Para hacer fetch de las páginas de PRs
- **formspree.io**: Para enviar emails del Fake Door Test

### Datos que NO recopilamos

- ❌ No almacenamos tokens de GitHub
- ❌ No enviamos datos a servidores propios
- ❌ No rastreamos actividad del usuario
- ❌ No compartimos datos con terceros (excepto Formspree para el test)

### Content Security Policy

```json
{
  "content_security_policy": {
    "extension_pages": "script-src 'self'; object-src 'self'"
  }
}
```

Esto previene:
- Ejecución de código remoto
- Inyección de scripts maliciosos
- Uso de eval() y similares

---

## 🧪 Fake Door Test

### ¿Qué es un Fake Door Test?

Es una técnica de validación de producto que muestra una funcionalidad "Premium" que aún no existe, para medir el interés real de los usuarios.

### Implementación

1. **Modal atractivo** con características premium
2. **Formulario de email** para capturar leads
3. **Envío a Formspree** para tracking
4. **Storage local** como backup

### Métricas a Analizar

- Tasa de apertura del modal (clicks en "Activar Pro")
- Tasa de conversión (emails enviados)
- Feedback cualitativo de usuarios

### Datos Capturados

```javascript
{
  email: "user@example.com",
  interest: "GitHub PR Dashboard Pro",
  timestamp: "2026-07-02T10:30:00.000Z",
  source: "Chrome Extension Fake Door Test"
}
```

---

## 🐛 Debugging

### Ver logs del Service Worker

1. Ve a `chrome://extensions/`
2. Busca "GitHub PR Dashboard"
3. Haz clic en "Service Worker" (link azul)
4. Se abre DevTools con la consola del background

### Ver logs del Popup

1. Abre el popup de la extensión
2. Clic derecho → "Inspeccionar"
3. Se abre DevTools con la consola del popup

### Limpiar datos de prueba

```javascript
// En la consola de DevTools:
chrome.storage.local.clear().then(() => {
  console.log('Storage limpiado');
});
```

### Ver todos los datos almacenados

```javascript
chrome.storage.local.get(null, (items) => {
  console.log('Todos los datos:', items);
});
```

---

## 📈 Métricas de Rendimiento

### Tiempo de Carga Esperado

- **Primera carga**: 1-3 segundos (depende de red)
- **Desde caché**: < 100ms
- **Actualización**: 1-2 segundos

### Consumo de Memoria

- Service Worker: ~5-10 MB
- Popup abierto: ~10-15 MB
- Total razonable: < 25 MB

---

## 🔮 Roadmap Técnico

### Mejoras Corto Plazo (v1.1)
- [ ] Debouncing en actualizaciones
- [ ] Retry automático en errores de red
- [ ] Indicador de estado de sincronización
- [ ] Tests unitarios con Jest

### Mejoras Medio Plazo (v2.0)
- [ ] Migrar a TypeScript
- [ ] Webpack para bundling
- [ ] Progressive Web App
- [ ] Sincronización cross-browser

### Mejoras Largo Plazo (v3.0)
- [ ] Usar GitHub GraphQL API
- [ ] OAuth flow completo
- [ ] Electron app para desktop

---

## 📞 Contacto y Contribuciones

Si quieres contribuir:

1. Fork el repositorio
2. Crea una rama feature: `git checkout -b feature/nueva-funcionalidad`
3. Commit tus cambios: `git commit -am 'Agrega nueva funcionalidad'`
4. Push a la rama: `git push origin feature/nueva-funcionalidad`
5. Abre un Pull Request

---

**Última actualización**: 2 de julio de 2026  
**Versión**: 1.0.0  
**Autor**: PR Dashboard Team
