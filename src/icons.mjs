const PATHS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
  "arrow-left": '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  "arrow-up-right": '<path d="M7 17 17 7M8 7h9v9"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="1"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>',
  pin: '<path d="M12 21s6.5-5.6 6.5-11A6.5 6.5 0 0 0 5.5 10c0 5.4 6.5 11 6.5 11Z"/><circle cx="12" cy="10" r="2.2"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.3-3.4 2.6-5.5 6-5.5s5.7 2.1 6 5.5"/><path d="M16 5.4a3 3 0 0 1 0 5.7M18.5 14.3c1.5.8 2.4 2.4 2.5 4.4"/>',
  skull: '<path d="M12 3.5c-4.1 0-7 2.7-7 6.7 0 2.5 1.1 4.3 2.5 5.4v2.2c0 1.1.9 2 2 2h5c1.1 0 2-.9 2-2v-2.2c1.4-1.1 2.5-2.9 2.5-5.4 0-4-2.9-6.7-7-6.7Z"/><circle cx="9.2" cy="10.3" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.8" cy="10.3" r="1.3" fill="currentColor" stroke="none"/><path d="M12 13v2.2M9.7 19.8v-2M14.3 19.8v-2"/>',
  flag: '<path d="M5 21V4M5 4c4-2 6 2 10 0v8c-4 2-6-2-10 0"/>',
  cube: '<path d="m12 2.8 8 4.4v9.6l-8 4.4-8-4.4V7.2l8-4.4Z"/><path d="m4 7.2 8 4.5 8-4.5M12 11.7v9.5"/>',
  eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  book: '<path d="M3.5 5.5c3.3-.8 5.9-.2 8.5 1.6 2.6-1.8 5.2-2.4 8.5-1.6v13c-3.3-.8-5.9-.2-8.5 1.6-2.6-1.8-5.2-2.4-8.5-1.6v-13Z"/><path d="M12 7.1v13"/>',
  terminal: '<rect x="3" y="4.5" width="18" height="14" rx="1"/><path d="m6.5 9 3 2.5-3 2.5M12 14h5M8 21h8"/>',
  file: '<path d="M6 3.5h7l5 5v12H6v-17Z"/><path d="M13 3.5v5h5M9 13h6M9 16.5h6"/>',
  map: '<path d="m3 6 6-2.5 6 2.5 6-2.5v14L15 20l-6-2.5L3 20V6Z"/><path d="M9 3.5v14M15 6v14"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  external: '<path d="M14 4h6v6M20 4l-9 9M10 5H5v14h14v-5"/>',
  copy: '<rect x="8" y="8" width="11" height="12" rx="1"/><path d="M16 8V4H5v12h3"/>',
  theme: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  "chevron-right": '<path d="m9 6 6 6-6 6"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.2 3 7.2 7.5 9.5 4.5-2.3 7.5-5.3 7.5-9.5V6L12 3Z"/>',
  warning: '<path d="M12 3.5 21.5 20h-19L12 3.5Z"/><path d="M12 9v5M12 17.2v.2"/>',
  radio: '<circle cx="12" cy="12" r="2.2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.6 4.6a10.4 10.4 0 0 0 0 14.8M19.4 4.6a10.4 10.4 0 0 1 0 14.8"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.3l-1.2 1.2"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1.2-1.2"/>',
  spark: '<path d="M12 2.5 14 9l6.5 3-6.5 3-2 6.5-2-6.5L3.5 12 10 9l2-6.5Z"/>',
  home: '<path d="M3.5 11.5 12 4l8.5 7.5M5.5 10v10h13V10M10 20v-6h4v6"/>',
  archive: '<path d="M3.5 4.5h17v4h-17v-4ZM5 8.5v11h14v-11M9.5 12.5h5"/>',
};

export function icon(name, className = "icon") {
  const body = PATHS[name] || PATHS.file;
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

export function vaultMark(className = "vault-mark") {
  return `<svg class="${className}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
      <path d="M32 3 36 7l5.2-1.6 2 5.1 5.1 2L46.7 18 50 22l-3.3 4 1.6 5.2-5.1 2-2 5.1L36 36.7 32 41l-4-4.3-5.2 1.6-2-5.1-5.1-2L16.9 26 13.6 22l3.3-4-1.6-5.2 5.1-2 2-5.1L28 7l4-4Z"/>
      <circle cx="32" cy="22" r="12"/>
      <circle cx="32" cy="22" r="3.2"/>
      <path d="M32 10v24M20 22h24M23.5 13.5l17 17M40.5 13.5l-17 17"/>
    </g>
    <text x="32" y="57" text-anchor="middle" fill="currentColor" font-family="'Share Tech Mono', monospace" font-size="11" letter-spacing="1">51</text>
  </svg>`;
}
