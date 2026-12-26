const drawings = {
  cup: '<path d="M3.5 9h13v4a6.5 6.5 0 0 1-13 0zM16.5 10H18a3 3 0 0 1 0 6h-2M3 21h15M7 3v2m4-3v3"/>',
  bookmark: '<path d="M6 5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16l-6-4-6 4z"/>',
  chevron: '<path d="m6.5 9 5.5 5.5L17.5 9"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.75"/><path d="m16 16 4.75 4.75"/>',
  sliders: '<path d="M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
  map: '<path d="m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15"/>',
  check: '<path d="m4.5 12 5 5L20 6.5"/>',
  locate: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3.5m0 13V22M2 12h3.5m13 0H22"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
};

export function icon(name, filled = false) {
  return '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="' +
    (filled ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' +
    (drawings[name] || '') + '</svg>';
}
