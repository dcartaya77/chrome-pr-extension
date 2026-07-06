# 🚀 GitHub PR Dashboard - Chrome Extension

Una extensión moderna de Chrome para desarrolladores que muestra tus Pull Requests de GitHub organizados y escaneables, sin necesidad de tokens de acceso.

## ✨ Características

- 📊 **Dashboard Visual**: Vista limpia y organizada de tus PRs
- 🌙 **Modo Oscuro**: Diseño inspirado en VS Code/GitHub Dark
- 🔒 **Sin Tokens**: Usa tu sesión activa de GitHub (como Pullwatch)
- ⚡ **Actualización Automática**: Sincronización cada 5 minutos
- 🎯 **Dos Vistas Principales**:
  - Mis PRs Abiertos
  - PRs Asignados para Revisión
- 🔔 **Badge Contador**: Muestra PRs pendientes de revisión
- 💎 **Fake Door Test**: Validación de modelo Premium integrada

## 📦 Instalación

### Modo Desarrollo (Local)

1. **Clona o descarga este repositorio**
   ```bash
   git clone https://github.com/tu-usuario/github-pr-dashboard.git
   cd github-pr-dashboard
   ```

2. **Abre Chrome y ve a las extensiones**
   - Navega a `chrome://extensions/`
   - Activa el "Modo de desarrollador" (esquina superior derecha)

3. **Carga la extensión**
   - Haz clic en "Cargar extensión sin empaquetar"
   - Selecciona la carpeta del proyecto

4. **¡Listo!** La extensión debería aparecer en tu barra de herramientas

## 🔧 Configuración

### 1. Configurar Formspree (Fake Door Test)

Para que el formulario Premium funcione, necesitas configurar tu endpoint de Formspree:

1. Ve a [Formspree.io](https://formspree.io) y crea una cuenta gratuita
2. Crea un nuevo formulario
3. Copia tu ID de formulario (ejemplo: `mrgwabcd`)
4. Abre el archivo `popup.js`
5. En la línea ~197, reemplaza `YOUR_FORMSPREE_ID` con tu ID:
   ```javascript
   const formspreeEndpoint = 'https://formspree.io/f/mrgwabcd';
   ```

### 2. Iniciar Sesión en GitHub

- Abre [github.com](https://github.com) e inicia sesión
- La extensión usará automáticamente tu sesión activa
- No necesitas configurar tokens de acceso

## 🎯 Uso

1. **Haz clic en el icono de la extensión** en la barra de herramientas
2. La extensión cargará automáticamente tus PRs si estás logueado en GitHub
3. **Navega por tus PRs**:
   - Haz clic en cualquier PR para abrirlo en una nueva pestaña
   - Usa el botón "🔄 Actualizar" para refrescar los datos
4. **Prueba la función Premium**:
   - Haz clic en "⭐ Activar Pro"
   - Verás el modal del Fake Door Test
   - Ingresa un email para registrar interés

## 📁 Estructura del Proyecto

```
pr-extension/
├── manifest.json          # Configuración Manifest V3
├── popup.html             # Dashboard principal
├── popup.js               # Lógica del dashboard
├── github-scraper.js      # Scraping de PRs de GitHub
├── background.js          # Service Worker
├── options.html           # Página de configuración
├── options.js             # Lógica de opciones
├── styles.css             # Estilos (Tailwind-like)
├── icons/                 # Iconos de la extensión
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
└── README.md
```

## 🔐 Privacidad y Seguridad

- ✅ **Todo se procesa localmente** en tu navegador
- ✅ **No enviamos datos** a servidores externos (excepto Formspree para el test)
- ✅ **No guardamos contraseñas** ni tokens
- ✅ **Usa tu sesión de GitHub** de forma segura mediante cookies del navegador
- ✅ **Open Source**: Código completamente auditable

## 🛠️ Tecnologías

- **Manifest V3** (última versión de extensiones de Chrome)
- **Vanilla JavaScript** (sin frameworks)
- **CSS puro** con diseño inspirado en Tailwind
- **DOMParser** para scraping seguro de HTML
- **chrome.storage.local** para caché
- **Formspree** para captura de emails (Fake Door Test)

## 📊 Fake Door Test - Modelo Premium

La extensión incluye un "Fake Door Test" para validar el interés en una versión Premium:

### Funciones Premium Propuestas:
- 🏢 Conectar GitHub Enterprise
- 🤖 Filtros avanzados (Ocultar bots, Dependabot)
- 📊 Métricas y estadísticas de equipo
- ⚡ Notificaciones en tiempo real
- 🎨 Temas y personalización avanzada
- 🔔 Alertas de PRs críticos

**Precio propuesto**: $4 USD/mes  
**Oferta de lanzamiento**: 50% de descuento

Los emails capturados se almacenan en:
- Formspree (para seguimiento)
- `chrome.storage.local` (analytics local)

## 🚀 Próximas Mejoras

- [ ] Soporte para GitHub Enterprise
- [ ] Filtros personalizables
- [ ] Notificaciones push
- [ ] Métricas de equipo
- [ ] Integración con Linear, Jira
- [ ] Atajos de teclado
- [ ] Temas personalizables

## 🐛 Reportar Problemas

Si encuentras algún bug o tienes sugerencias:
1. Ve a la sección [Issues](https://github.com/tu-usuario/github-pr-dashboard/issues)
2. Crea un nuevo issue con detalles
3. Incluye capturas de pantalla si es posible

## 📄 Licencia

MIT License - Siéntete libre de usar, modificar y distribuir.

## 👨‍💻 Autor

Desarrollado con ❤️ por desarrolladores, para desarrolladores.

---

**¿Te gusta el proyecto?** ⭐ Dale una estrella en GitHub

**¿Interesado en la versión Pro?** 💎 Haz clic en "Activar Pro" en la extensión
