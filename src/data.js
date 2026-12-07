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
  { icon: 'window', title: 'Web apps', text: 'Next.js, React & PWAs' },
  { icon: 'cloud', title: 'Systems & sync', text: 'Rust, Node & local-first' },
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
    cta: 'Visit live',
    image: './images/work-ambry.jpg',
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
    cta: 'Visit live',
    image: './images/work-study.jpg',
    tint: '#D48753',
    summary:
      'A free, local-first academic workspace to organize semesters, weekly timetables, exam syllabus scope, and daily habits. Ships with a Three.js 3D textbook reader, Picture-in-Picture Pomodoro focus timer, and 24-hour analytics—stored locally in IndexedDB with optional GitHub Gist sync.',
    did: [
      'Engineered offline-first state and storage with Zustand, Dexie, and Gist sync',
      'Built an interactive Three.js 3D flipbook textbook reader and PiP focus timer',
      'Designed study allocation analytics, streaks, exam countdowns, and XP progression',
    ],
  },
  {
    id: 'essencea',
    title: 'Essencea',
    kind: 'Luxury unisex salon brand & booking web app',
    platform: 'Web (Cloudflare Workers)',
    year: '2026',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Framer Motion'],
    result: 'Edge-deployed brand site, service catalog & instant booking',
    url: 'https://essencea.in/',
    repo: 'https://github.com/CypherNinjaa/essencea-salon',
    cta: 'Visit live',
    image: './images/work-essencea.jpg',
    tint: '#C9A45A',
    summary:
      'Flagship web experience for Essencea Unisex Salon on Dak Bungalow Road, Patna. Crafted for precision hair styling, skin treatments, HD airbrush bridal makeup, and nail care—pairing a warm luxury aesthetic with smooth Framer Motion transitions and one-tap call or WhatsApp booking.',
    did: [
      'Designed and engineered the brand showcase, signature service carousels, and specialist directory',
      'Built responsive appointment, membership, gallery, and WhatsApp booking flows',
      'Deployed on Cloudflare Workers with Next.js 16, React 19, and Tailwind CSS 4',
    ],
  },
  {
    id: 'batterypulse',
    title: 'BatteryPulse',
    kind: 'Native Windows 11 taskbar battery monitor',
    platform: 'Windows 11 (x64 native)',
    year: '2026',
    stack: ['Rust', 'Win32 / DWM', 'BLE GATT', 'GDI', 'MIT'],
    result: '~296 KB single executable, <1 MB idle RAM, zero Electron',
    url: 'https://github.com/CypherNinjaa/BatteryPulse/releases/latest',
    repo: 'https://github.com/CypherNinjaa/BatteryPulse',
    cta: 'Download release',
    image: './images/work-batterypulse.jpg',
    tint: '#22C55E',
    summary:
      'See live battery percentages of your wireless mouse, earbuds, headphones, keyboard, controller, and laptop directly on the Windows 11 taskbar. Built in pure Rust with native Win32/DWM rendering and a rounded quick flyout—no WebView2, no Electron, and no installer required.',
    did: [
      'Engineered direct Windows 11 taskbar pills and a native rounded flyout panel in pure Rust',
      'Integrated BLE GATT, System Power, HID, and Xbox controller battery telemetry',
      'Optimized release binary to ~296 KB and ~0.35 MB idle RAM with Windows auto-start',
    ],
  },
];

export const numbers = [
  { label: 'Public GitHub repos', value: 61, suffix: '', decimals: 0 },
  { label: 'Featured shipped builds', value: 4, suffix: '', decimals: 0 },
  { label: 'Platforms covered', value: 4, suffix: '', decimals: 0 },
  { label: 'Client-side privacy', value: 100, suffix: '%', decimals: 0 },
];

export const stack = [
  'Flutter',
  'Dart',
  'Kotlin',
  'Next.js',
  'React',
  'TypeScript',
  'Three.js',
  'GSAP',
  'Rust',
  'Node.js',
  'Cloudflare',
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
    text: 'Ship across mobile, web, and native systems—local-first where it matters, fast on low-end hardware, cleanly structured.',
    detail: 'Flutter, Next.js, Rust, offline sync',
  },
  {
    title: 'Tend',
    text: 'Release early, measure real performance, refine rough corners, and keep the product dependable after launch.',
    detail: 'Testing, releases, ongoing polish',
  },
];

export const experience = [
  { years: 'Mobile', role: 'Android & cross-platform apps', place: 'Flutter, Dart, Kotlin, TDLib' },
  { years: 'Web', role: 'Full-stack & interactive web', place: 'Next.js 16, React 19, Three.js, Cloudflare' },
  { years: 'Systems', role: 'Native, local-first & APIs', place: 'Rust, Win32, Node.js, MongoDB, PostgreSQL' },
];

export const builds = [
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
  {
    name: 'BCECE College Predictor',
    tag: 'TypeScript · AI Counseling',
    text: 'Rank-based engineering & pharmacy college admission predictor for Bihar BCECE aspirants with category cutoffs and Groq LLM counseling.',
    href: 'https://github.com/CypherNinjaa/BCECE-college-predictor',
  },
];
