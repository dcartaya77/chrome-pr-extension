# 📋 Guía de Instalación Paso a Paso

## Prerrequisitos

- Google Chrome (versión 88 o superior)
- Una cuenta de GitHub activa
- Estar logueado en github.com

## 🚀 Instalación

### Paso 1: Descargar el Código

1. Descarga este repositorio como ZIP o clónalo:
   ```bash
   git clone https://github.com/tu-usuario/github-pr-dashboard.git
   ```

2. Si descargaste el ZIP, descomprímelo en tu escritorio o carpeta de preferencia.

### Paso 2: Generar los Iconos (Opcional pero Recomendado)

1. Abre el archivo `icons/generator.html` en tu navegador Chrome
2. Haz clic en "💾 Descargar" bajo cada icono
3. Los archivos se descargarán automáticamente a tu carpeta de descargas
4. Mueve los tres archivos PNG a la carpeta `icons/`

**Alternativa:** Si no generas los iconos, Chrome usará un icono por defecto (la extensión funcionará igual).

### Paso 3: Configurar Formspree (Para Fake Door Test)

1. Ve a [https://formspree.io](https://formspree.io) y crea una cuenta gratuita
2. Crea un nuevo formulario llamado "PR Dashboard Premium Interest"
3. Copia el ID del formulario (aparece en la URL: `https://formspree.io/f/YOUR_ID`)
4. Abre el archivo `popup.js` en un editor de texto
5. Busca la línea ~197 que dice:
   ```javascript
   const formspreeEndpoint = 'https://formspree.io/f/YOUR_FORMSPREE_ID';
   ```
6. Reemplaza `YOUR_FORMSPREE_ID` con tu ID real
7. Guarda el archivo

**Nota:** Si omites este paso, el formulario Premium no funcionará, pero la extensión seguirá mostrando los PRs correctamente.

### Paso 4: Cargar la Extensión en Chrome

1. Abre Google Chrome
2. Escribe en la barra de direcciones: `chrome://extensions/`
3. Activa el interruptor "Modo de desarrollador" en la esquina superior derecha
4. Haz clic en el botón "Cargar extensión sin empaquetar"
5. Navega hasta la carpeta `pr-extension` y selecciónala
6. Haz clic en "Seleccionar carpeta"

### Paso 5: Verificar la Instalación

1. Deberías ver la extensión listada en `chrome://extensions/`
2. El icono de la extensión aparecerá en la barra de herramientas de Chrome
3. Haz clic en el icono de extensiones (puzzle) y fija la extensión para acceso rápido

### Paso 6: Primera Ejecución

1. Asegúrate de estar logueado en [github.com](https://github.com)
2. Haz clic en el icono de la extensión
3. La extensión cargará automáticamente tus PRs
4. Si no estás logueado, verás un mensaje pidiendo que inicies sesión

## ✅ Verificación

La extensión está funcionando correctamente si:

- ✓ Ves la lista de tus PRs abiertos
- ✓ Ves los PRs asignados para tu revisión
- ✓ El botón "Actualizar" refresca los datos
- ✓ El badge muestra el número de PRs pendientes de revisión

## ⚠️ Solución de Problemas

### La extensión no carga mis PRs

1. Verifica que estás logueado en github.com
2. Refresca la sesión de GitHub:
   - Cierra sesión en GitHub
   - Vuelve a iniciar sesión
   - Recarga la extensión

### El botón "Actualizar" no hace nada

1. Abre la consola de desarrollo:
   - Haz clic derecho en el popup
   - Selecciona "Inspeccionar"
   - Ve a la pestaña "Console"
2. Busca errores en rojo
3. Si ves errores de CORS o fetch, verifica que tienes los permisos correctos en manifest.json

### La extensión dice "Error al cargar PRs"

1. Limpia el caché de la extensión:
   ```javascript
   // Abre la consola en chrome://extensions/
   // Haz clic en "Service Worker" bajo tu extensión
   // En la consola ejecuta:
   chrome.storage.local.clear()
   ```
2. Recarga la extensión haciendo clic en el icono de recargar

### El formulario Premium no envía el email

1. Verifica que configuraste correctamente tu ID de Formspree en `popup.js`
2. Revisa la consola del navegador para ver el error específico
3. Asegúrate de tener conexión a internet

## 🔄 Actualizar la Extensión

Si descargas una nueva versión:

1. Ve a `chrome://extensions/`
2. Busca "GitHub PR Dashboard"
3. Haz clic en el icono de recargar (⟳)
4. Los cambios se aplicarán inmediatamente

## 🗑️ Desinstalar

1. Ve a `chrome://extensions/`
2. Busca "GitHub PR Dashboard"
3. Haz clic en "Quitar"
4. Confirma la desinstalación

**Nota:** Esto NO elimina los archivos del proyecto de tu computadora, solo la extensión del navegador.

## 📞 Soporte

Si tienes problemas no cubiertos aquí:

1. Revisa el archivo [README.md](README.md)
2. Abre un issue en GitHub con:
   - Descripción del problema
   - Versión de Chrome
   - Captura de pantalla de los errores en consola
   - Pasos para reproducir el problema

---

**¡Listo!** Ahora puedes disfrutar de tu dashboard de PRs 🎉
