# Iconos de la Extensión

Esta carpeta debe contener los iconos de la extensión en los siguientes tamaños:

- **icon16.png** - 16x16px (aparece en la barra de herramientas)
- **icon48.png** - 48x48px (aparece en la página de administración de extensiones)
- **icon128.png** - 128x128px (aparece en Chrome Web Store)

## 🎨 Cómo Generar los Iconos

### Opción 1: Usar Figma o Canva
1. Crea un diseño cuadrado con el logo de GitHub o un símbolo de PR
2. Usa colores que contrasten con el tema oscuro (azul #58a6ff o verde #3fb950)
3. Exporta en los tres tamaños mencionados

### Opción 2: Usar una herramienta online
- [Favicon Generator](https://realfavicongenerator.net/)
- [Icon Converter](https://www.icoconverter.com/)

### Opción 3: Placeholder simple con ImageMagick
```bash
# Crear un icono simple con texto
convert -size 128x128 xc:#58a6ff -fill white -font Arial -pointsize 80 -gravity center -draw "text 0,0 'PR'" icon128.png
convert icon128.png -resize 48x48 icon48.png
convert icon128.png -resize 16x16 icon16.png
```

### Opción 4: Usar SVG como base
Si tienes un SVG del logo, puedes convertirlo:
```bash
inkscape logo.svg --export-width=128 --export-filename=icon128.png
inkscape logo.svg --export-width=48 --export-filename=icon48.png
inkscape logo.svg --export-width=16 --export-filename=icon16.png
```

## 📌 Sugerencias de Diseño

- Usa el logo de GitHub (fork/branch) como referencia
- Mantén el diseño simple y reconocible
- Asegúrate de que se vea bien en fondo claro y oscuro
- Usa formato PNG con transparencia

## ⚠️ Importante

Sin estos iconos, la extensión mostrará el icono por defecto de Chrome. Asegúrate de generar los iconos antes de distribuir la extensión.
