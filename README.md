# MATHERHAPERS 🥊

Juego de lucha 2D entre colegas. Funciona en móvil y en PC, se instala como app y no cuesta nada.

## Probarlo en tu PC
- Rápido: doble clic en `index.html`.
- Como servidor (necesario para probar la instalación como app):
  ```powershell
  python -m http.server 8080
  ```
  y abre http://localhost:8080

## Publicarlo gratis para tus amigos (GitHub Pages)
1. Crea una cuenta en https://github.com (gratis).
2. Crea un repositorio nuevo **público** llamado `matherhapers`.
3. Sube todos los archivos de esta carpeta (botón "Add file → Upload files" o con git).
4. En el repositorio: **Settings → Pages → Branch: `main` / carpeta `/ (root)` → Save**.
5. En un par de minutos estará en `https://TU_USUARIO.github.io/matherhapers/`.

Manda ese enlace por WhatsApp:
- **iPhone:** abrir en Safari → botón Compartir → *Añadir a pantalla de inicio*.
- **Android:** abrir en Chrome → menú ⋮ → *Instalar aplicación*.

## Publicar una actualización
1. Cambia la versión en `js/config.js` (`version`), en `sw.js` (`CACHE`) y en los `?v=` de `index.html`.
2. Sube los archivos cambiados al repositorio.
3. Tus amigos recibirán la versión nueva la próxima vez que abran el juego con conexión.

## Añadir o cambiar luchadores
Todo está en `js/config.js` → `CHARACTERS`. Ver `DISEÑO.md` para las reglas y la hoja de ruta.
