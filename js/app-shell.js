/* Native browser actions from deliberate taps, with Safari and desktop fallbacks. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const titleStatus = byId('app-status');
  const pauseStatus = byId('pause-status');
  const fullButtons = [byId('m-full'), byId('p-full')];
  const install = byId('m-install');
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () => navigator.standalone ||
    matchMedia('(display-mode: standalone)').matches ||
    matchMedia('(display-mode: fullscreen)').matches;
  const full = () => document.fullscreenElement || document.webkitFullscreenElement;
  let installEvent;

  const say = (target, message) => {
    target.textContent = message;
    target.hidden = !message;
  };

  function updateFull() {
    fullButtons.forEach((button, index) => {
      button.textContent = full() ? '⛶ Salir de pantalla completa' : '⛶ Pantalla completa';
      button.setAttribute('aria-pressed', String(Boolean(full())));
      if (index === 0) say(titleStatus, '');
      else say(pauseStatus, '');
    });
  }

  fullButtons.forEach((button, i) => button.addEventListener('click', async () => {
    const target = i ? pauseStatus : titleStatus;
    const root = document.documentElement;
    const enter = root.requestFullscreen || root.webkitRequestFullscreen;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (ios && standalone() && !full()) {
      say(target, 'Ya estás jugando como app. Gira el iPhone o iPad para ocupar toda la pantalla.');
      return;
    }
    try {
      if (full() && exit) { await exit.call(document); return; }
      if (!full() && enter) { await enter.call(root); return; }
    } catch { /* browser declined fullscreen */ }
    if (ios) say(target, 'En Safari: Compartir → Añadir a pantalla de inicio. Abre el icono y gira el móvil.');
    else if (matchMedia('(pointer: coarse)').matches) {
      say(target, 'Abre el enlace en Chrome y usa Instalar aplicación para jugar sin barras del navegador.');
    } else say(target, 'Tu navegador no activó la pantalla completa. Prueba F11 en Windows o ⌃⌘F en Mac.');
  }));
  document.addEventListener('fullscreenchange', updateFull);
  document.addEventListener('webkitfullscreenchange', updateFull);

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installEvent = event;
  });
  const updateInstall = () => { install.hidden = Boolean(standalone()); };
  window.addEventListener('appinstalled', () => {
    installEvent = null;
    install.hidden = true;
    say(titleStatus, 'Matherhapers ya está instalado.');
  });
  updateInstall();
  install.addEventListener('click', async () => {
    if (ios) {
      say(titleStatus, 'Abre en Safari → Compartir → Añadir a pantalla de inicio → Añadir.');
      return;
    }
    if (installEvent) {
      const offer = installEvent;
      installEvent = null;
      try { await offer.prompt(); return; } catch { /* show browser instructions */ }
    }
    say(titleStatus, 'Abre en Chrome o Edge → menú del navegador → Instalar aplicación o Añadir a pantalla de inicio.');
  });

  byId('m-share').addEventListener('click', async () => {
    const url = new URL('./', location.href).href;
    try {
      if (navigator.share) {
        try {
          await navigator.share({ title: 'MATHERHAPERS', text: '¿Echamos un combate?', url });
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
      await navigator.clipboard.writeText(url);
      say(titleStatus, 'Enlace copiado. Ya puedes pegarlo en WhatsApp.');
    } catch {
      say(titleStatus, 'Copia este enlace para pasarlo: ' + url);
    }
  });
})();
