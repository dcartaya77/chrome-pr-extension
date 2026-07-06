# ⚡ Solución Rápida para Argus-Enterprise

## Problema: Los PRs no aparecen pero sabes que tienes 4 PRs en Argus-Enterprise

### Solución Inmediata (Opción 1): Configurar Filtro de Organización

**Esta es la forma más fácil:**

1. Haz clic derecho en el icono de la extensión
2. Selecciona **"Opciones"**
3. Baja hasta la sección **"🏢 Filtro de Organización"**
4. En el campo de texto, escribe: `Argus-Enterprise`
5. Haz clic en **"💾 Guardar Configuración"**
6. Cierra las opciones
7. Abre el popup de la extensión de nuevo
8. Haz clic en **"🔄 Actualizar"**

¡Ahora deberías ver tus 4 PRs!

---

### Solución Alternativa (Opción 2): Editar el Código Manualmente

Si prefieres editar el código directamente:

1. Abre el archivo `github-scraper.js`

2. En la línea 3-6, reemplaza:
   ```javascript
   this.urls = {
     myPRs: 'https://github.com/pulls',
     reviewRequested: 'https://github.com/pulls/review-requested'
   };
   ```

   Por:
   ```javascript
   this.urls = {
     myPRs: 'https://github.com/pulls?q=is%3Aopen+is%3Apr+author%3A%40me+org%3AArgus-Enterprise',
     reviewRequested: 'https://github.com/pulls?q=is%3Aopen+is%3Apr+review-requested%3A%40me+org%3AArgus-Enterprise'
   };
   ```

3. Guarda el archivo

4. Ve a `chrome://extensions/`

5. Busca "GitHub PR Dashboard" y haz clic en el icono de **recargar** (⟳)

6. Abre el popup de nuevo

---

### Diagnóstico (Opción 3): Verificar qué está fallando

1. Abre el popup de la extensión

2. Haz clic derecho y selecciona **"Inspeccionar"** (o presiona F12)

3. Ve a la pestaña **"Console"**

4. En el popup, haz clic en **"🔧 Debug"**

5. Revisa los logs. Deberías ver algo como:
   ```
   🔍 Iniciando parseo de PRs...
   Probando selector "...": X elementos encontrados
   ```

6. Si ves **"0 elementos"** en todos los selectores, significa que GitHub cambió su HTML

7. Copia todos los logs y contacta para que actualicemos los selectores

---

### ¿Por qué puede estar fallando?

**Razón 1: Estructura HTML diferente para organizaciones**
- GitHub Enterprise o las organizaciones pueden tener un HTML ligeramente diferente
- Los selectores CSS actuales no capturan ese formato

**Razón 2: GitHub actualizó su interfaz**
- GitHub actualiza su UI frecuentemente (especialmente en 2026 con React)
- Los selectores CSS necesitan actualizarse

**Razón 3: URLs incorrectas**
- Si tus PRs están en pestañas diferentes de GitHub
- Ejemplo: "Assigned" en lugar de "Review Requested"

---

### Verificación Manual

Para confirmar que tus PRs están donde la extensión los busca:

1. Abre estas URLs manualmente en tu navegador:
   - https://github.com/pulls (¿Ves tus 4 PRs aquí?)
   - https://github.com/pulls/review-requested (¿O los ves aquí?)

2. Si **NO** los ves en ninguna de esas páginas, pero sí en otra pestaña:
   - Anota la URL exacta donde SÍ los ves
   - Por ejemplo: `https://github.com/pulls/assigned`
   
3. Edita `github-scraper.js` y agrega esa URL

---

### URLs Útiles de GitHub

Dependiendo de dónde estén tus PRs:

| Ubicación | URL |
|-----------|-----|
| Mis PRs creados | `https://github.com/pulls` |
| Asignados a mí | `https://github.com/pulls/assigned` |
| Me mencionaron | `https://github.com/pulls/mentioned` |
| Para mi revisión | `https://github.com/pulls/review-requested` |
| Solo de Argus-Enterprise | `https://github.com/pulls?q=is:pr+is:open+org:Argus-Enterprise` |

---

### Exportar HTML para Análisis

Si ninguna solución funciona, exporta el HTML de tu página de PRs:

```javascript
// Abre la consola en github.com/pulls y ejecuta:
const html = document.documentElement.outerHTML;
const blob = new Blob([html], {type: 'text/html'});
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'argus-enterprise-prs.html';
a.click();
```

Envía ese archivo para análisis y actualizar los selectores.

---

### Contacto Rápido

Si probaste todas las opciones y aún no funciona:

1. ✅ Confirmaste que estás logueado en GitHub
2. ✅ Ejecutaste el diagnóstico (botón 🔧 Debug)
3. ✅ Copiaste los logs de la consola
4. ✅ Verificaste las URLs manualmente

Abre un issue con:
- Los logs completos
- La URL exacta donde SÍ ves tus PRs
- Captura de pantalla de los 4 PRs en GitHub

---

**Última actualización**: Julio 2026  
**Problema reportado**: PRs de Argus-Enterprise no aparecen  
**Estado**: Configurar filtro de organización debería resolverlo
