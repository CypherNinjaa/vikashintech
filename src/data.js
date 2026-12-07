// Vikashintech (Bikash Kumar) portfolio content — verified from live sites & resume.

export const person = {
  name: 'Vikashintech',
  fullName: 'Bikash Kumar',
  short: 'Vikash',
  role: 'Full-stack mobile, web & systems developer',
  email: 'vikashkelly@gmail.com',
  location: 'Patna, Bihar, India',
  resume: './Bikash-Kumar-Resume.pdf',
  contactEndpoint: 'https://contact.vikashin.tech',
  availability: 'Available for projects',
  socials: [
    { label: 'GitHub', href: 'https://github.com/cypherninjaa' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vikashintech/' },
    { label: 'X', href: 'https://x.com/vikasintech' },
    { label: 'Instagram', href: 'https://www.instagram.com/vikashintech/' },
    { label: 'Hashnode', href: 'https://hashnode.com/@vikashintech' },
  ],
};

export const capabilities = [
  { icon: 'phone', title: 'Android & mobile', text: 'Flutter, Kotlin, React Native' },
  { icon: 'window', title: 'Full-stack web', text: 'Next.js, React 19, TypeScript' },
  { icon: 'cloud', title: 'Backend & edge', text: 'Node, Postgres, Cloudflare' },
  { icon: 'spark', title: 'Systems & motion', text: 'Rust, GSAP, Three.js' },
];

export const projects = [
  {
    id: 'ambry',
    title: 'Ambry',
    kind: 'Serverless encrypted photo backup for Android',
    platform: 'Android 8.0+ (Google Play Closed Testing)',
    year: '2026',
    stack: ['Flutter', 'Dart', 'Kotlin / JNI', 'Rust', 'SQLite', 'TDLib', 'AES-256-GCM'],
    result: 'Client-side Argon2id + AES-256-GCM, 0 Ambry servers, AGPL v3',
    url: 'https://ambry.vikashin.tech/',
    repo: 'https://github.com/cypherninjaa/free-storage',
    cta: 'Visit live',
    secondaryCta: 'Source on GitHub',
    image: './images/work-ambry.webp',
    demo: './demos/demo-ambry.webm',
    tint: '#D98A4E',
    artBg: '#F6F2EA',
    summary:
      'An open-source Android photo and video backup app that stores media inside private channels in your own Telegram account with zero backend server. Adapted from Immich’s Flutter client so hashing, EXIF parsing, thumbnails, albums, and search all execute locally on device.',
    problem:
      'Backing up a decade of family photos usually forces a choice between paying cloud storage rent forever or maintaining a self-hosted home server with uptime headaches.',
    arch: {
      caption: 'Direct on-device pipeline — zero Ambry storage servers in the middle',
      nodes: [
        { label: 'Android Roll', sub: 'EXIF · Hash · Thumbs' },
        { label: 'Crypto Core', sub: 'Argon2id + AES-256-GCM' },
        { label: 'Kotlin / JNI', sub: 'TDLib + Range Stream' },
        { label: 'Private Channels', sub: 'User Telegram Vault' },
      ],
    },
    tradeoff:
      'Eliminating the server meant moving indexing, key recovery, and seekable video playback onto the phone. I built a Kotlin/JNI bridge to TDLib with a local HTTP Range streamer for encrypted chunks, Argon2id key derivation backed by a 24-word recovery kit, and daily encrypted index snapshots so restoring on a new phone needs only your Telegram login and recovery phrase.',
    did: [
      'Adapted Immich’s Flutter client for on-device hashing, EXIF parsing, thumbnails, albums, and search',
      'Engineered AES-256-GCM client-side encryption with Argon2id key derivation, Android Keystore, and 24-word recovery kit',
      'Built a Kotlin/JNI bridge to Telegram TDLib with HTTP Range video streaming and daily encrypted index snapshots',
    ],
  },
  {
    id: 'study',
    title: 'Study Schedule',
    kind: 'Local-first student productivity OS',
    platform: 'Web, Offline PWA',
    year: '2026',
    stack: ['React 19', 'TypeScript', 'Three.js', 'Zustand', 'Dexie', 'Tailwind CSS'],
    result: 'Offline PWA, 3D textbook flipbook & GitHub Gist sync',
    url: 'https://study.vikashin.tech/',
    repo: 'https://github.com/cypherninjaa/study_schedule',
    cta: 'Visit live',
    secondaryCta: 'Source on GitHub',
    image: './images/work-study.webp',
    demo: './demos/demo-study.webm',
    tint: '#D48753',
    artBg: '#161413',
    summary:
      'A free, local-first academic command center for organizing semesters, weekly class timetables, exam syllabus scope, and daily habits. Ships with a Three.js 3D textbook reader, Picture-in-Picture Pomodoro timer, and 24-hour study analytics stored locally in one portable JSON model.',
    problem:
      'Student planners either lock study notes behind paid accounts or break completely on campus Wi-Fi—while juggling timetables, PDFs, habits, and Pomodoro timers across four separate tabs.',
    arch: {
      caption: 'Local-first browser OS with zero mandatory backend',
      nodes: [
        { label: 'React 19 UI', sub: '⌘K · Analytics · PiP' },
        { label: 'Three.js Reader', sub: '3D PDF / EPUB Flipbook' },
        { label: 'Dexie + Zustand', sub: 'IndexedDB Single-JSON' },
        { label: 'PWA + Gist Sync', sub: 'Offline SW + Optional Cloud' },
      ],
    },
    tradeoff:
      'Keeping the entire workspace 100% offline-first without an auth database meant designing deterministic JSON snapshots in IndexedDB (Dexie) paired with optional GitHub Gist sync, while isolating the Three.js/PDF.js 3D textbook renderer from core state updates so scrolling and focus timers stay locked at 60 fps.',
    did: [
      'Architected local-first IndexedDB storage (Dexie + Zustand) with portable JSON backup and GitHub Gist sync',
      'Built a Three.js 3D flipbook reader for PDFs/EPUBs alongside a Picture-in-Picture Pomodoro focus timer',
      'Designed 24-hour study allocation charts, exam countdowns, streak tracking, and 35-achievement XP progression',
    ],
  },
  {
    id: 'mys-connect',
    title: 'MYS Connect',
    kind: 'Community Android app & admin portal for MYS Ranchi',
    platform: 'Android (Live on Google Play) + Web Admin',
    year: '2026',
    stack: ['Android', 'Next.js', 'TypeScript', 'PostgreSQL', 'QR Passes', 'Push Notifications'],
    result: 'Live on Google Play · 500+ verified members · 10K+ blood units network',
    url: 'https://admin.mysranchi.in/',
    repo: 'https://play.google.com/store/apps/details?id=com.mysranchi.connect',
    cta: 'Open portal',
    secondaryCta: 'Google Play',
    image: './images/work-mys.webp',
    demo: './demos/demo-mys.webm',
    tint: '#9E1B32',
    artBg: '#240710',
    summary:
      'Published Android community application and web administration platform for Maheshwari Yuva Sangathan, Ranchi. Unites 500+ verified community members across 12 city chapters with a searchable directory, 24×7 emergency blood donor network, event QR entry passes, and broadcast push announcements.',
    problem:
      'Coordinating 500+ members, urgent blood donation requests, and large cultural events across WhatsApp groups caused lost announcements, unverified contacts, and slow manual event check-ins.',
    arch: {
      caption: 'Unified mobile app + role-protected web admin workspace',
      nodes: [
        { label: 'Android App', sub: 'Directory · Blood · QR' },
        { label: 'Web Admin Portal', sub: 'admin.mysranchi.in' },
        { label: 'Verified API', sub: 'RBAC · Member Approval' },
        { label: 'Push & Events', sub: 'Broadcasts · Gate Scan' },
      ],
    },
    tradeoff:
      'Serving non-technical chapter admins alongside hundreds of mobile members required strict member verification without adding signup friction—separating public chapter discovery from verified directory & blood-donor lookup while letting admins publish push alerts and scan QR passes straight from the browser.',
    did: [
      'Published the production MYS Connect Android app on Google Play for Maheshwari Yuva Sangathan, Ranchi',
      'Built the web portal and admin dashboard at admin.mysranchi.in for member verification, drives, and chapters',
      'Implemented the 24×7 emergency blood donor directory, event listings with digital QR passes, and push broadcasts',
    ],
  },
  {
    id: 'essencea',
    title: 'Essencea',
    kind: 'Luxury unisex salon brand & booking web app',
    platform: 'Web (Cloudflare Workers)',
    year: '2026',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Framer Motion', 'Cloudflare'],
    result: 'Edge-deployed salon site with WhatsApp booking & local SEO',
    url: 'https://essencea.in/',
    repo: 'https://github.com/CypherNinjaa/essencea-salon',
    cta: 'Visit live',
    secondaryCta: 'Source on GitHub',
    image: './images/work-essencea.webp',
    demo: './demos/demo-essencea.webm',
    tint: '#C9A45A',
    artBg: '#17130F',
    summary:
      'Production client website for Essencea Unisex Salon on Dak Bungalow Road, Patna. Built for hair styling, skin treatments, HD airbrush bridal makeup, and nail services—combining editorial visuals, specialist showcases, and direct WhatsApp/call appointment booking.',
    problem:
      'Local luxury salons often lose high-intent mobile visitors to slow, generic templates where finding bridal packages or booking on WhatsApp takes too many taps.',
    arch: {
      caption: 'Edge-rendered marketing & conversion flow for mobile-first Patna traffic',
      nodes: [
        { label: 'Next.js 16 App', sub: 'Catalog · Team · Gallery' },
        { label: 'Cloudflare Edge', sub: 'Wrangler Workers Deploy' },
        { label: 'SEO & Maps', sub: 'Schema.org · Open Graph' },
        { label: 'Instant Booking', sub: 'WhatsApp + Direct Call' },
      ],
    },
    tradeoff:
      'Balancing full-bleed bridal photography and Framer Motion choreography with fast load times on Indian 4G networks required aggressive asset sizing, clean edge caching on Cloudflare Workers, and keeping the booking path one tap away at every scroll depth.',
    did: [
      'Designed and built service catalog, bridal showcases, membership, gallery, and specialist pages',
      'Integrated instant WhatsApp appointment booking, Google Maps, and local SEO / Open Graph metadata',
      'Shipped cleanly on Cloudflare Workers with Next.js 16, React 19, and Tailwind CSS 4',
    ],
  },
  {
    id: 'batterypulse',
    title: 'BatteryPulse',
    kind: 'Native Windows 11 taskbar battery monitor',
    platform: 'Windows 11 (x64 native)',
    year: '2026',
    stack: ['Rust', 'Win32 / DWM', 'BLE GATT', 'GDI', 'MIT'],
    result: '~296 KB single executable, ~0.35 MB idle RAM, zero Electron',
    url: 'https://github.com/CypherNinjaa/BatteryPulse/releases/latest',
    repo: 'https://github.com/CypherNinjaa/BatteryPulse',
    cta: 'Download release',
    secondaryCta: 'Source on GitHub',
    image: './images/work-batterypulse.webp',
    demo: './demos/demo-batterypulse.webm',
    tint: '#22C55E',
    artBg: '#111618',
    interactive: 'batterypulse',
    summary:
      'Displays live battery percentages for wireless mice, earbuds, headphones, keyboards, Xbox controllers, and laptops directly on the Windows 11 taskbar—packed into a single ~296 KB pure-Rust native executable consuming under 1 MB of RAM.',
    problem:
      'Windows 11 buries Bluetooth battery levels deep inside Settings, while typical tray utilities ship 100+ MB Electron or WebView2 runtimes just to draw a two-digit number.',
    arch: {
      caption: 'Zero-runtime pure-Rust architecture vs 100+ MB Electron tray apps',
      nodes: [
        { label: 'Device Telemetry', sub: 'BLE GATT · HID · XInput' },
        { label: 'Pure Rust Core', sub: '~0.35 MB Idle · No Runtime' },
        { label: 'Win32 GDI + DWM', sub: 'HiDPI Native Rounding' },
        { label: 'Taskbar + Flyout', sub: 'Direct Pill · 296 KB .exe' },
      ],
    },
    tradeoff:
      'Dropping Electron and Direct2D meant hand-writing HiDPI Win32 GDI rendering, DWM rounded window chrome, and taskbar geometry tracking in Rust (`windows` crate 0.61) with `opt-level = "z"`, fat LTO, and stripped symbols—cutting footprint by >99% compared to web-wrapped tray tools.',
    did: [
      'Engineered direct Windows 11 taskbar pills and a native rounded flyout panel in pure Rust',
      'Unified battery polling across BLE GATT, System Power, USB/2.4G HID, and Xbox controllers',
      'Optimized release compilation to ~296 KB single executable (~0.35 MB idle RAM) with Registry auto-start',
    ],
  },
];

export const numbers = [
  { label: 'Flagship live builds', value: 5, suffix: '', decimals: 0 },
  { label: 'Fest & community reach', value: 10, suffix: 'K+', decimals: 0 },
  { label: 'Public GitHub repos', value: 61, suffix: '', decimals: 0 },
  { label: 'BatteryPulse idle RAM', value: 0.35, suffix: 'MB', decimals: 2 },
];

export const stack = [
  'React.js',
  'Next.js',
  'TypeScript',
  'Flutter',
  'Kotlin',
  'React Native',
  'Node.js',
  'PostgreSQL',
  'Prisma',
  'Supabase',
  'Rust',
  'Three.js',
  'GSAP',
  'Cloudflare',
];

export const process = [
  {
    title: 'Listen',
    text: 'Start with the real bottleneck—whether that is encrypted backups, 10K event check-ins, or mobile booking flows—and strip away everything unnecessary.',
    detail: 'Discovery, constraints, clear technical brief',
  },
  {
    title: 'Shape',
    text: 'Design data models, RBAC flows, and tactile prototypes together so interface craft and system reliability reinforce each other from day one.',
    detail: 'System architecture, prototypes, design tokens',
  },
  {
    title: 'Build',
    text: 'Ship production mobile, web, and native systems cleanly—local-first and edge-fast where it matters, verified on real hardware.',
    detail: 'Flutter, Next.js, Node, Rust, Postgres',
  },
  {
    title: 'Tend',
    text: 'Watch real usage after launch, tighten performance on modest devices, harden security, and refine every rough edge.',
    detail: 'Observability, releases, ongoing craft',
  },
];

export const experience = [
  {
    years: 'Jun 2026 — Present',
    role: 'Independent Freelance Full-Stack Developer',
    place: 'Vikashintech (Remote)',
    detail: 'Partnering directly with founders, local brands, and organizations to design, build, and launch production web and Android apps end-to-end—including MYS Connect (Google Play), Essencea, and custom full-stack platforms.',
  },
  {
    years: 'Feb — May 2026',
    role: 'Software Development Intern',
    place: 'AIIMS Patna · Dept. of Emergency Medicine (Remote)',
    detail: 'Engineered a 46-route RBAC digital residency logbook (Next.js, PostgreSQL, Prisma, Clerk) with real-time review workflows, web push, and PDF/Excel exports.',
  },
  {
    years: 'Sep 2025 — Jan 2026',
    role: 'Freelance Full-Stack Web Developer',
    place: 'Independent (Remote)',
    detail: 'Shipped essencea.in on Cloudflare Workers, built a custom WordPress news theme with Meta Graph auto-sharing, and launched the BCECE College Predictor (Groq LLM + Upstash Redis).',
  },
  {
    years: '2025',
    role: 'MERN Stack Summer Training & Intern',
    place: 'C-DAC Patna',
    detail: 'Full-stack MERN engineering, REST API architecture, and production web deployment.',
  },
  {
    years: '2024 — 2027',
    role: 'BCA (CGPA 7.65) · Tech Head',
    place: 'Amity University Patna · Technocrats Club',
    detail: 'Leading campus engineering builds · 1st Prize, Techphilia 8.0 (Social Media Design).',
  },
];

export const builds = [
  {
    name: 'Amiphoria',
    tag: 'Next.js · Cloud Vision OCR · 10K+ Fest',
    text: 'Registration, Aadhaar OCR + face-api.js liveness checks (salted hashes), emailed QR passes, volunteer gate scanning, and audit logs for a 10K+ audience fest.',
    href: 'https://github.com/cypherninjaa',
    cta: 'View on GitHub',
  },
  {
    name: 'GramSchool Flow',
    tag: 'TypeScript · Offline-first · n8n',
    text: 'Offline-first bilingual (Hindi/English) classroom register, weekly lesson planner, school admin dashboard, and n8n automation platform for rural educators.',
    href: 'https://github.com/cypherninjaa/gramschool-flow',
    cta: 'View on GitHub',
  },
  {
    name: 'Seminar Hall Booking',
    tag: 'React Native · Expo · Supabase RLS',
    text: 'Replaced WhatsApp hall booking at Amity University Patna with buffer-aware conflict detection, Super Admin/Admin/Faculty RBAC via Supabase RLS, and PDF/CSV reports.',
    href: 'https://github.com/cypherninjaa/SeminarHall-booking-App',
    cta: 'View on GitHub',
  },
];
