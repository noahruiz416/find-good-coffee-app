const drawings = {
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16.6 7.4-3 6.2-6.2 3 3-6.2z"/>',
  bookmark: '<path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4z"/>',
  book: '<path d="M3 5.5c3-1.2 6-1 9 1 3-2 6-2.2 9-1v13c-3-1.2-6-1-9 1-3-2-6-2.2-9-1zM12 6.5v13"/>',
  pin: '<path d="M19.5 10c0 5.4-7.5 11-7.5 11s-7.5-5.6-7.5-11a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  chevron: '<path d="m6.5 9 5.5 5.5L17.5 9"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.75"/><path d="m16 16 4.75 4.75"/>',
  pour: '<path d="M3 4h17l-6.5 9h-4zM7 15h10l2 5H5zM8 6.5l3 4M13 6.5l-1 4"/>',
  bean: '<path d="M18.7 4.7c3.6 2.9 2.6 8.9-2.2 13.2-4.1 3.7-9.4 4.1-12 1-2.8-3.4-1-9.3 3-12.9 3.9-3.6 8.6-4 11.2-1.3Z"/><path d="M18 4.5c-6 2-2.5 5.8-7.5 8.2-3 1.4-4.2 3.4-5 6.5"/>',
  sliders: '<path d="M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  sort: '<path d="M3 6h16M3 12h11M3 18h6m9-7v9m-3-3 3 3 3-3"/>',
  map: '<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
  cup: '<path d="M3.5 9h13v4a6.5 6.5 0 0 1-13 0zM16.5 10H18a3 3 0 0 1 0 6h-2M3 21h15M7 3v2m4-3v3"/>',
  food: '<path d="M5 3v5m3-5v5M3 7c0 5 7 5 7 0M6.5 12v9M19 3c-3 1-5 6-5 10h5m0-10v18"/>',
  leaf: '<path d="M20 3C9 2 3 6 4 13c.7 5 5.5 7 10.2 4.7C19 15 20.5 8.5 20 3Z"/><path d="M3 21 15 9"/>',
  check: '<path d="m4.5 12 5 5L20 6.5"/>',
  locate: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3.5m0 13V22M2 12h3.5m13 0H22"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  external: '<path d="M13 4h7v7m0-7-10 10M9 5H5v14h14v-5"/>',
  directions: '<path d="m12 2 10 10-10 10L2 12zM8 15v-4h8m-3-3 3 3-3 3"/>',
  share: '<path d="M12 15V3m-4 4 4-4 4 4M8 10H5v11h14V10h-3"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'
};

export function icon(name, filled = false) {
  return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="' +
    (filled ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
    (drawings[name] || '') + '</svg>';
}
