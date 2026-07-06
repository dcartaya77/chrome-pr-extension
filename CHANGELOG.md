# 📝 Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

El formato está basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.0.0/),
y este proyecto adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [1.0.0] - 2026-07-02

### ✨ Agregado
- Dashboard principal con vista de PRs organizados
- Sección "Mis PRs Abiertos"
- Sección "PRs Asignados para Revisión"
- Scraping de GitHub sin necesidad de tokens (usa sesión activa)
- Interfaz de modo oscuro inspirada en VS Code/GitHub Dark
- Actualización automática cada 5 minutos
- Badge contador de PRs pendientes de revisión
- Página de configuración (options.html)
- Estadísticas de PRs en tiempo real
- Modal Premium con Fake Door Test
- Integración con Formspree para captura de emails
- Caché local de datos con chrome.storage.local
- Verificación automática de sesión de GitHub
- Botón de actualización manual
- Service Worker (Manifest V3)
- Iconos personalizables de la extensión

### 🔒 Seguridad
- Implementado CSP (Content Security Policy) estricto
- Sin uso de eval() o código remoto
- Procesamiento local de todos los datos
- No se almacenan tokens ni contraseñas
- Uso seguro de cookies de sesión de GitHub

### 🎨 Interfaz
- Diseño responsive adaptado al popup de Chrome
- Animaciones suaves y transiciones
- Estados de carga, vacío y error
- Tooltips y feedback visual
- Estilos personalizados similares a Tailwind CSS

### 📚 Documentación
- README completo con instrucciones
- Guía de instalación paso a paso (INSTALL.md)
- Documentación de estructura del proyecto
- Comentarios en código para facilitar mantenimiento

---

## [Próximas Versiones]

### 🚀 Planeado para v1.1.0
- [ ] Soporte para GitHub Enterprise
- [ ] Filtros avanzados (ocultar bots, Dependabot)
- [ ] Búsqueda de PRs por texto
- [ ] Ordenamiento personalizable
- [ ] Atajos de teclado
- [ ] Exportar datos a CSV/JSON

### 💎 Planeado para v2.0.0 (Premium)
- [ ] Notificaciones push en tiempo real
- [ ] Métricas y estadísticas de equipo
- [ ] Dashboard multi-organización
- [ ] Integración con Slack/Discord
- [ ] Temas personalizables
- [ ] Widgets de productividad
- [ ] API para integraciones custom

### 🔮 Ideas Futuras
- Integración con Linear, Jira, Asana
- Vista de calendario de PRs
- Recordatorios automáticos
- Análisis de tiempo de review
- Gamificación (badges, streaks)
- Sincronización cross-device
- Modo offline mejorado

---

## Formato de Versiones

### [X.Y.Z] - AAAA-MM-DD

Donde:
- **X (Major)**: Cambios incompatibles con versiones anteriores
- **Y (Minor)**: Nueva funcionalidad compatible con versiones anteriores
- **Z (Patch)**: Corrección de bugs y mejoras menores

### Categorías
- **Agregado**: Nueva funcionalidad
- **Cambiado**: Cambios en funcionalidad existente
- **Deprecado**: Funcionalidad que será removida en futuras versiones
- **Removido**: Funcionalidad eliminada
- **Corregido**: Corrección de bugs
- **Seguridad**: Cambios relacionados con vulnerabilidades

---

**Última actualización**: 2 de julio de 2026
