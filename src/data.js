// Vikashintech portfolio content — real projects, stack, and links.

export const person = {
  name: 'Vikashintech',
  fullName: 'Vikash Kumar',
  short: 'Vikash',
  role: 'Full-stack mobile & web developer',
  email: 'vikashkelly@gmail.com',
  location: 'India, working worldwide',
  availability: 'Available for mobile & web projects',
  socials: [
    { label: 'GitHub', href: 'https://github.com/cypherninjaa' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vikashintech/' },
    { label: 'X', href: 'https://x.com/vikasintech' },
    { label: 'Instagram', href: 'https://www.instagram.com/vikashintech/' },
  ],
};

export const capabilities = [
  { icon: 'phone', title: 'Mobile apps', text: 'Flutter, Dart & Android' },
  { icon: 'window', title: 'Web apps', text: 'React, TypeScript & PWAs' },
  { icon: 'cloud', title: 'Backend & sync', text: 'Node, local-first & APIs' },
  { icon: 'spark', title: 'Motion & 3D', text: 'GSAP, Three.js & craft' },
];

export const projects = [
  {
    id: 'ambry',
    title: 'Ambry',
    kind: 'Private photo backup for Android',
    platform: 'Android (8.0+)',
    year: '2026',
    stack: ['Flutter', 'Dart', 'Kotlin', 'TDLib', 'AES-256-GCM'],
    result: 'Client-side encrypted, zero storage server, AGPL v3',
    url: 'https://ambry.vikashin.tech/',
    repo: 'https://github.com/cypherninjaa/free-storage',
    image: '/images/work-ambry.jpg',
    tint: '#D98A4E',
    summary:
      'Back up Android photos and videos straight to private channels in your own Telegram account. Adapted from Immich’s Flutter app and paired with Telegram’s official TDLib, Ambry processes your library on device with AES-256-GCM encryption on by default—no Ambry storage server in between.',
    did: [
      'Adapted Flutter photo timeline, albums, and on-device media indexing',
      'Integrated Telegram TDLib for direct private-channel media storage',
      'Built client-side AES-256-GCM encryption enabled by default',
    ],
  },
  {
    id: 'study',
    title: 'Study Schedule',
    kind: 'Local-first student productivity OS',
    platform: 'Web, Offline PWA',
    year: '2026',
    stack: ['React 19', 'TypeScript', 'Three.js', 'Tailwind CSS', 'Dexie / PWA'],
    result: 'Offline PWA, 3D textbook reader & GitHub Gist sync',
    url: 'https://study.vikashin.tech/',
    repo: 'https://github.com/cypherninjaa/study_schedule',
    image: '/images/work-study.jpg',
    tint: '#D48753',
    summary:
      'A free, local-first academic workspace to organize semesters, weekly timetables, exam syllabus scope, and daily habits. Ships with a Three.js 3D textbook reader, Picture-in-Picture Pomodoro focus timer, and 24-hour analytics—stored locally in IndexedDB with optional GitHub Gist sync.',
    did: [
      'Engineered offline-first state and storage with Zustand, Dexie, and Gist sync',
      'Built an interactive Three.js 3D flipbook textbook reader and PiP focus timer',
      'Designed study allocation analytics, streaks, exam countdowns, and XP progression',
    ],
  },
];

export const numbers = [
  { label: 'Public GitHub repos', value: 61, suffix: '', decimals: 0 },
  { label: 'Flagship live builds', value: 2, suffix: '', decimals: 0 },
  { label: 'Platforms covered', value: 3, suffix: '', decimals: 0 },
  { label: 'Client-side privacy', value: 100, suffix: '%', decimals: 0 },
];

export const stack = [
  'Flutter',
  'Dart',
  'Kotlin',
  'React',
  'TypeScript',
  'Next.js',
  'Three.js',
  'GSAP',
  'Node.js',
  'Rust',
  'PostgreSQL',
  'MongoDB',
];

export const process = [
  {
    title: 'Listen',
    text: 'Start with the real problem and the people who will open the app every day. Cut everything that gets in the way.',
    detail: 'Scope, user flows, technical plan',
  },
  {
    title: 'Shape',
    text: 'Prototype the layout, motion, and edge cases early on real devices so the interface feels calm before code scales up.',
    detail: 'Interactive prototypes, design system',
  },
  {
    title: 'Build',
    text: 'Ship across mobile, web, and backend together—local-first where it matters, fast on low-end hardware, cleanly structured.',
    detail: 'Flutter, React, APIs, offline sync',
  },
  {
    title: 'Tend',
    text: 'Release early, measure real performance, refine rough corners, and keep the product dependable after launch.',
    detail: 'Testing, releases, ongoing polish',
  },
];

export const experience = [
  { years: 'Mobile', role: 'Android & cross-platform apps', place: 'Flutter, Dart, Kotlin, TDLib' },
  { years: 'Web', role: 'Full-stack & interactive web', place: 'React 19, TypeScript, Three.js, PWAs' },
  { years: 'Systems', role: 'Local-first, APIs & tooling', place: 'Node.js, Rust, MongoDB, PostgreSQL' },
];

export const builds = [
  {
    name: 'BatteryPulse',
    tag: 'Rust · Windows 11',
    text: 'Ultra-lightweight (~296 KB, <1 MB RAM) pure-Rust native Windows 11 taskbar battery monitor for Bluetooth & wireless devices.',
    href: 'https://github.com/cypherninjaa/BatteryPulse',
  },
  {
    name: 'GramSchool Flow',
    tag: 'TypeScript · Offline-first',
    text: 'Offline-first bilingual (Hindi/English) classroom register, weekly lesson planner, school admin & n8n automation platform for rural educators.',
    href: 'https://github.com/cypherninjaa/gramschool-flow',
  },
  {
    name: 'RuralClinic Pharmacy',
    tag: 'React 19 · Express · MongoDB',
    text: 'Smart prescription dispensing, 4-tier inventory matching, and automated stock safety system built for rural clinic pharmacies.',
    href: 'https://github.com/cypherninjaa/ruralclinic-pharmacy',
  },
];
