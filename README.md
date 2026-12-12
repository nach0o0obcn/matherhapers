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

## Edición arcade 0.7.0

- Abre el juego y usa **Pantalla completa** desde el menú o la pausa. En iPhone, abre en Safari y usa **Compartir → Añadir a pantalla de inicio**; gira el móvil al jugar.
- **Instalar app** abre el diálogo cuando el navegador lo permite y, si no, muestra los pasos adecuados. No requiere una cuenta ni una tienda.
- **Compartir juego** abre la hoja de compartir o copia el enlace sin parámetros.
- El Callejón estrena un fondo original de estilo arcade, con una Barcelona de noche, y los luchadores mantienen todas sus caras, movimientos y controles.
- La primera apertura necesita conexión; espera a que se descargue el juego antes de usarlo offline. Al actualizar, cierra las pestañas y ventanas antiguas del juego y vuelve a abrirlo con conexión.

## Retratos arcade (0.7.1)

Los retratos del juego se dibujan en una cuadrícula de 54 × 54 en el navegador; se mantienen los originales, el parpadeo y las variantes de golpe y K.O. El botón **Caras: arcade / foto** permite comparar los dos estilos sin reemplazar archivos. Usa el juego servido por HTTP o HTTPS: algunos navegadores, al abrir index.html con doble clic, bloquean la lectura de píxeles y el juego conserva las caras originales.
