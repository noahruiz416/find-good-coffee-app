// Paths are relative to index.html. The portable guide embeds its data and maps. The hosted guide loads them on demand.
const bundle = globalThis.document?.getElementById("guide-assets");
const embedded = bundle && JSON.parse(bundle.textContent);

export function localAsset(path) {
  return embedded ? embedded[path] : new URL(path, new URL("../", import.meta.url)).href;
}
