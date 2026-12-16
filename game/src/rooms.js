// The twelve rooms of the Night Post Office, in the order the dawn train
// forces you to clear them. Difference counts rise room by room: 93 in all.
export const ROOMS = [
  { name: 'Sorting Hall', diffs: 5, seed: 1103, wall: ['#2b3a67', '#1c2749'], trim: '#c9a45c', floor: '#4a3220', rug: '#7a2e3a', glow: '#ffd98a', sign: 'SORT', motif: 'letters' },
  { name: 'Stamp Vault', diffs: 6, seed: 2207, wall: ['#3d2b5c', '#271b40'], trim: '#d4af6a', floor: '#3c2a1c', rug: '#2e5a6b', glow: '#ffe3a3', sign: 'STAMPS', motif: 'stamps' },
  { name: 'Parcel Loft', diffs: 6, seed: 3311, wall: ['#274d4d', '#173333'], trim: '#c98f4e', floor: '#503722', rug: '#8a5a2b', glow: '#ffcf87', sign: 'PARCELS', motif: 'boxes' },
  { name: 'Map Room', diffs: 7, seed: 4417, wall: ['#31456b', '#1f2e4a'], trim: '#b8c4d4', floor: '#42301e', rug: '#33506e', glow: '#ffe9b0', sign: 'ROUTES', motif: 'maps' },
  { name: 'Clock Landing', diffs: 7, seed: 5521, wall: ['#4d2f3f', '#331e2a'], trim: '#d8b26e', floor: '#46301f', rug: '#5c2e4a', glow: '#ffd98a', sign: 'TIMES', motif: 'clocks' },
  { name: 'Tea Kitchen', diffs: 8, seed: 6637, wall: ['#2f5233', '#1d3621'], trim: '#e0c084', floor: '#54402a', rug: '#94502e', glow: '#fff0b3', sign: 'TEA', motif: 'jars' },
  { name: 'Observatory Desk', diffs: 8, seed: 7741, wall: ['#232a5e', '#151a3d'], trim: '#9fb4e8', floor: '#38291c', rug: '#2b3a7a', glow: '#ffe9a8', sign: 'STARS', motif: 'stars' },
  { name: 'Greenhouse Post', diffs: 8, seed: 8849, wall: ['#24513f', '#153327'], trim: '#cfe0a8', floor: '#4c3a24', rug: '#3f6b4a', glow: '#fff3b0', sign: 'SEEDS', motif: 'plants' },
  { name: 'Music Parcels', diffs: 9, seed: 9953, wall: ['#55264d', '#381733'], trim: '#e3b7d8', floor: '#45301f', rug: '#6b2e5a', glow: '#ffd9ec', sign: 'SONGS', motif: 'music' },
  { name: 'Toy Repair Bench', diffs: 9, seed: 11059, wall: ['#5c3a24', '#3d2616'], trim: '#f0c98a', floor: '#513a26', rug: '#a03d2e', glow: '#ffe3a3', sign: 'MEND', motif: 'toys' },
  { name: 'Night Library', diffs: 10, seed: 12161, wall: ['#2a2f55', '#1a1e38'], trim: '#c9a45c', floor: '#3e2c1c', rug: '#46306e', glow: '#ffdf94', sign: 'BOOKS', motif: 'books' },
  { name: 'Dawn Platform', diffs: 10, seed: 13267, wall: ['#6b3a4a', '#472634'], trim: '#f2c184', floor: '#4a3423', rug: '#7a3a3a', glow: '#ffe8b3', sign: 'DAWN 6:00', motif: 'train' },
];
export const TOTAL_DIFFS = ROOMS.reduce((sum, room) => sum + room.diffs, 0);
