// Handbook pages register the same worker but don't have a status line.
const statusLine = document.getElementById("offline-status");
const workerURL = new URL("../sw.js", document.currentScript.src);

function showOfflineStatus(message) {
  if (statusLine && statusLine.textContent !== message) statusLine.textContent = message;
}

async function registerGuide() {
  if (!window.isSecureContext) {
    showOfflineStatus("Offline use needs HTTPS or localhost.");
    return;
  }
  const workers = navigator.serviceWorker;
  if (!workers) {
    showOfflineStatus("Offline storage unavailable in this browser.");
    return;
  }

  const registration = await workers.register(workerURL, { updateViaCache: "none" });
  if (!statusLine) return;

  // An installing or waiting release can't serve this page. Check the worker
  // in control, even on a return visit where the browser may have evicted data.
  let check = 0;
  function refresh() {
    const current = ++check;
    const controller = workers.controller;
    if (!controller || controller.scriptURL !== workerURL.href) {
      if (registration.installing) showOfflineStatus("Saving guide for offline use…");
      else if (registration.waiting) showOfflineStatus("Close all guide windows to finish installing.");
      else if (registration.active) showOfflineStatus("Checking offline access…");
      else showOfflineStatus("Offline setup failed. Reload while online.");
      return;
    }
    const { port1, port2 } = new MessageChannel();
    const timer = setTimeout(() => {
      port1.close();
      if (current === check) showOfflineStatus("Could not verify offline access.");
    }, 10000);
    port1.onmessage = ({ data }) => {
      clearTimeout(timer);
      port1.close();
      if (current !== check) return;
      if (!data) showOfflineStatus("Offline copy incomplete. Stay online.");
      else if (registration.waiting) showOfflineStatus("Ready offline. Close all guide windows to update.");
      else showOfflineStatus("Ready offline");
    };
    controller.postMessage("check-offline", [port2]);
  }

  function watchInstall() {
    registration.installing?.addEventListener("statechange", refresh);
    refresh();
  }
  registration.addEventListener("updatefound", watchInstall);
  workers.addEventListener("controllerchange", refresh);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  watchInstall();
}

window.addEventListener("load", () => {
  registerGuide().catch(error => {
    showOfflineStatus("Offline setup unavailable. Reload while online.");
    console.warn("Offline mode could not start:", error);
  });
});
