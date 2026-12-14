// The portable guide embeds its data and maps. The hosted guide loads them on demand.
const bundle = globalThis.document?.getElementById("guide-assets");
const embedded = bundle && JSON.parse(bundle.textContent);

export function localAsset(path) {
  return embedded ? embedded[path] : new URL(path, import.meta.url).href;
}
