if (window.isSecureContext && "serviceWorker" in navigator) {
  const worker = new URL("../sw.js", document.currentScript.src);
  window.addEventListener("load", () => {
    navigator.serviceWorker.register(worker, { updateViaCache: "none" })
      .catch((error) => console.warn("Offline mode could not start:", error));
  });
}
