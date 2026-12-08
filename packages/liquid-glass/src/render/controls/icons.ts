// Adapted from bilalgursen/liquid-glass@240f035 (MIT). See ../LICENSE.
export const iconNames = [
  'sun',
  'moon',
  'plus',
  'minus',
  'check',
  'close',
  'search',
  'arrow-right',
  'arrow-left',
  'chevron-down',
  'settings',
  'bell',
  'bell-off',
  'volume',
  'sparkle',
  'archive',
  'flag',
  'clock',
  'ellipsis',
  'mail-open',
  'tag',
  'trash',
  'git-branch',
  'copy',
  'locate',
  'heart',
  'share',
  'download',
  'folder',
] as const

export type IconName = (typeof iconNames)[number]

// 24 × 24 stroke paths; circles are [cx, cy, r]. Shared with canvas drawing (glass/draw.ts).
export const iconShapes: Record<IconName, { paths: string[]; circles?: [number, number, number][] }> = {
  sun: {
    circles: [[12, 12, 4]],
    paths: ['M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4'],
  },
  moon: { paths: ['M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z'] },
  plus: { paths: ['M12 5v14M5 12h14'] },
  minus: { paths: ['M5 12h14'] },
  check: { paths: ['m5 12.5 4.5 4.5L19 7.5'] },
  close: { paths: ['M6 6l12 12M18 6 6 18'] },
  search: { circles: [[11, 11, 6.5]], paths: ['m16 16 4.5 4.5'] },
  'arrow-right': { paths: ['M4.5 12h15M13.5 6l6 6-6 6'] },
  'arrow-left': { paths: ['M19.5 12h-15M10.5 6l-6 6 6 6'] },
  'chevron-down': { paths: ['m6 9 6 6 6-6'] },
  settings: {
    circles: [[12, 12, 3]],
    paths: [
      'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.6 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z',
    ],
  },
  bell: { paths: ['M18 8.5a6 6 0 1 0-12 0c0 7-3 8.5-3 8.5h18s-3-1.5-3-8.5Z', 'M13.7 20.5a2 2 0 0 1-3.4 0'] },
  'bell-off': {
    paths: [
      'M18 8.5a6 6 0 0 0-9.3-5',
      'M6 8.5c0 7-3 8.5-3 8.5h14',
      'M13.7 20.5a2 2 0 0 1-3.4 0',
      'M3 3l18 18',
    ],
  },
  volume: { paths: ['M11 5 6 9H2.5v6H6l5 4V5Z', 'M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13'] },
  sparkle: { paths: ['M12 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7Z'] },
  archive: {
    paths: ['M3 5h18v4H3V5Z', 'M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9', 'M10 13h4'],
  },
  flag: { paths: ['M5 21V4', 'M5 4h11l-2.5 4.5L16 13H5'] },
  clock: { circles: [[12, 12, 9]], paths: ['M12 7v5l3 2'] },
  ellipsis: {
    circles: [
      [5, 12, 1.2],
      [12, 12, 1.2],
      [19, 12, 1.2],
    ],
    paths: [],
  },
  'mail-open': {
    paths: ['M3 9.5 12 4l9 5.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9.5Z', 'M3 9.5l9 5.5 9-5.5'],
  },
  tag: {
    circles: [[8.5, 8.5, 1.2]],
    paths: ['M4 4h6.6a2 2 0 0 1 1.4.6l8 8a2 2 0 0 1 0 2.8l-4.6 4.6a2 2 0 0 1-2.8 0l-8-8a2 2 0 0 1-.6-1.4V4Z'],
  },
  trash: {
    paths: ['M4 6h16', 'M9 6V4h6v2', 'M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14', 'M10 11v6M14 11v6'],
  },
  'git-branch': {
    circles: [
      [6, 6, 2.5],
      [18, 6, 2.5],
      [6, 18, 2.5],
    ],
    paths: ['M6 8.5v7', 'M18 8.5a9 9 0 0 1-9.5 9'],
  },
  copy: {
    paths: [
      'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z',
      'M5 15H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1',
    ],
  },
  locate: {
    circles: [
      [12, 12, 6],
      [12, 12, 1.5],
    ],
    paths: ['M12 2.5v3.5M12 18v3.5M2.5 12H6M18 12h3.5'],
  },
  heart: {
    paths: ['M12 20.5s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.9c0 5.5-7.5 10.2-7.5 10.2Z'],
  },
  share: {
    paths: ['M12 3v12', 'M8 7l4-4 4 4', 'M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6'],
  },
  download: {
    paths: ['M12 3v12', 'M8 11l4 4 4-4', 'M5 19h14'],
  },
  folder: {
    paths: ['M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z'],
  },
}

