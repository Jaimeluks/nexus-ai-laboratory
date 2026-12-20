/* NEXUS PWA bootstrap v0.8.0 */
(() => {
  "use strict";
  const status = document.getElementById("pwaStatus");
  const installButton = document.getElementById("installApp");
  const help = document.getElementById("pwaHelp");
  let installPrompt = null;
  const setStatus = message => { if (status) status.textContent = message; };
  const secure = window.isSecureContext || location.hostname === "localhost" || location.hostname === "127.0.0.1";
  if (!("serviceWorker" in navigator) || !secure) {
    setStatus("Disponível quando aberto por HTTPS ou localhost.");
    if (help) help.textContent = "Para ativar instalação e cache offline, abra o projeto por um endereço HTTPS. O modo de arquivo local não oferece Service Worker.";
    return;
  }
  navigator.serviceWorker.register("./service-worker.js", { scope: "./" })
    .then(() => setStatus("Preparando cache offline…"))
    .catch(() => setStatus("Não foi possível ativar o modo offline neste endereço."));
  navigator.serviceWorker.addEventListener("controllerchange", () => setStatus("Aplicativo pronto para uso offline."));
  if (navigator.serviceWorker.controller) setStatus("Aplicativo pronto para uso offline.");
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    if (installButton) installButton.hidden = false;
    setStatus("Instalação disponível.");
  });
  if (installButton) installButton.addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    installButton.hidden = true;
  });
  window.addEventListener("appinstalled", () => {
    if (installButton) installButton.hidden = true;
    setStatus("NEXUS instalado neste dispositivo.");
  });
  const isAppleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (help && isAppleMobile && !window.navigator.standalone) {
    help.textContent = "No iPhone/iPad: abra pelo Safari, toque em Compartilhar e escolha Adicionar à Tela de Início. O modo offline será ativado após o primeiro carregamento online.";
  } else if (help && !installPrompt) {
    help.textContent = "A instalação depende do navegador. Em navegadores compatíveis, o botão de instalação aparece quando estiver disponível.";
  }
})();