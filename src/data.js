// Vikashintech (Bikash Kumar) portfolio content — verified from live systems & resume.

export const person = {
  name: 'Vikashintech',
  fullName: 'Bikash Kumar',
  short: 'Vikash',
  role: 'Full-Stack, Android & Systems Engineer',
  email: 'vikashkelly@gmail.com',
  location: 'Patna, Bihar, India',
  resume: './Bikash-Kumar-Resume.pdf',
  contactEndpoint: 'https://contact.vikashin.tech',
  availability: 'Open to SWE roles & freelance',
  socials: [
    { label: 'GitHub', href: 'https://github.com/cypherninjaa' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vikashintech/' },
    { label: 'X', href: 'https://x.com/vikasintech' },
    { label: 'Instagram', href: 'https://www.instagram.com/vikashintech/' },
    { label: 'Hashnode', href: 'https://hashnode.com/@vikashintech' },
  ],
};

export const capabilities = [
  { icon: 'phone', title: 'Mobile Architecture', text: 'Flutter, Kotlin, React Native' },
  { icon: 'window', title: 'Full-Stack Web', text: 'Next.js 16, React 19, TypeScript' },
  { icon: 'cloud', title: 'Backend & Edge', text: 'Node.js, PostgreSQL, Cloudflare' },
  { icon: 'spark', title: 'Systems & Native', text: 'Rust, Win32, BLE GATT, WebGL' },
];

export const projects = [
  {
    id: 'ambry',
    title: 'Ambry',
    kind: 'Zero-server encrypted Android photo vault',
    platform: 'Android 8.0+ (Google Play Closed Testing)',
    year: '2026',
    stack: ['Flutter', 'Dart', 'Kotlin / JNI', 'Rust', 'SQLite', 'TDLib', 'AES-256-GCM'],
    result: 'Client-side Argon2id + AES-256-GCM · 0 backend servers · AGPL v3',
    url: 'https://ambry.vikashin.tech/',
    repo: 'https://github.com/cypherninjaa/free-storage',
    cta: 'Live site',
    secondaryCta: 'Source on GitHub',
    image: './images/work-ambry.webp',
    imageSm: './images/work-ambry-sm.webp',
    widthSm: 480,
    width: 900,
    height: 1100,
    demo: './demos/demo-ambry.webm',
    tint: '#D98A4E',
    artBg: '#F6F2EA',
    summary:
      'Open-source Android photo and video backup client that persists end-to-end encrypted media inside private Telegram channels with zero intermediary servers. Adapted Immich’s Flutter codebase so cryptographic hashing, EXIF indexing, thumbnail generation, albums, and local search all execute directly on-device.',
    problem:
      'Long-term media backup typically forces a tradeoff between recurring proprietary cloud subscriptions or maintaining a self-hosted server with storage, TLS, and uptime overhead.',
    arch: {
      caption: 'Zero-knowledge on-device pipeline — no Ambry storage backend in the critical path',
      nodes: [
        { label: 'On-Device Index', sub: 'EXIF · SHA · SQLite' },
        { label: 'AEAD Crypto Core', sub: 'Argon2id + AES-256-GCM' },
        { label: 'Kotlin / JNI Bridge', sub: 'TDLib + HTTP Range' },
        { label: 'Private Channels', sub: 'User Telegram Vault' },
      ],
    },
    tradeoff:
      'Eliminating the backend shifted media indexing, key recovery, and seekable video streaming entirely onto the handset. I engineered a Kotlin/JNI bridge to TDLib paired with a local HTTP Range proxy for on-the-fly chunk decryption, Argon2id key derivation backed by Android Keystore and a 24-word recovery kit, and daily encrypted SQLite index snapshots so full restores on a new device require only Telegram auth and the recovery phrase.',
    did: [
      'Forked and re-architected Immich’s Flutter client to run SHA deduplication, EXIF parsing, thumbnails, albums, and search entirely on-device',
      'Implemented client-side AES-256-GCM authenticated encryption with Argon2id key derivation, Android Keystore wrapping, and a 24-word recovery kit',
      'Engineered a Kotlin/JNI bridge to Telegram TDLib with a local HTTP Range video streamer and daily encrypted index snapshots for disaster recovery',
    ],
  },
  {
    id: 'study',
    title: 'Study Schedule',
    kind: 'Local-first offline PWA & academic workspace',
    platform: 'Web · Offline-First PWA',
    year: '2026',
    stack: ['React 19', 'TypeScript', 'Three.js', 'Zustand', 'Dexie / IndexedDB', 'Tailwind CSS'],
    result: '100% offline PWA · WebGL 3D PDF reader · Deterministic Gist sync',
    url: 'https://study.vikashin.tech/',
    repo: 'https://github.com/cypherninjaa/study_schedule',
    cta: 'Live app',
    secondaryCta: 'Source on GitHub',
    image: './images/work-study.webp',
    imageSm: './images/work-study-sm.webp',
    widthSm: 480,
    width: 760,
    height: 820,
    demo: './demos/demo-study.webm',
    tint: '#D48753',
    artBg: '#161413',
    summary:
      'Local-first productivity web application for managing academic semesters, recurring timetables, syllabus coverage, and habit telemetry. Features a custom Three.js WebGL 3D textbook reader, Picture-in-Picture Pomodoro focus timer, ⌘K command palette, and 24-hour analytics persisted inside a single portable IndexedDB JSON store.',
    problem:
      'Conventional student planners gate personal notes behind cloud accounts and degrade on unreliable campus networks, while fragmenting PDFs, timers, and schedules across separate browser tabs.',
    arch: {
      caption: 'Local-first browser runtime with zero mandatory auth server',
      nodes: [
        { label: 'React 19 SPA', sub: '⌘K · Analytics · PiP' },
        { label: 'Three.js WebGL', sub: '3D PDF / EPUB Flipbook' },
        { label: 'Dexie + Zustand', sub: 'IndexedDB Single-JSON' },
        { label: 'Service Worker', sub: 'Offline Cache + Gist Sync' },
      ],
    },
    tradeoff:
      'Guaranteeing instant offline reads and conflict-free portability without a managed database required modeling the entire workspace as a deterministic JSON state graph in IndexedDB (Dexie) with optional GitHub Gist synchronization, while isolating the Three.js / PDF.js WebGL rendering loop from Zustand store mutations to sustain 60 fps during active timer and chart updates.',
    did: [
      'Architected a local-first IndexedDB persistence layer (Dexie + Zustand) with schema-validated JSON export and optional GitHub Gist sync',
      'Built an interactive Three.js 3D flipbook renderer for PDF/EPUB documents alongside a Document Picture-in-Picture Pomodoro timer',
      'Implemented 24-hour study allocation charts, exam countdown telemetry, streak tracking, and a 35-achievement XP state machine',
    ],
  },
  {
    id: 'mys-connect',
    title: 'MYS Connect',
    kind: 'Production Android community app & RBAC web portal',
    platform: 'Android (Google Play) + Next.js Admin',
    year: '2026',
    stack: ['Android', 'Next.js', 'TypeScript', 'PostgreSQL', 'QR Verification', 'Push Broadcasts'],
    result: 'Live on Google Play · 500+ verified members · 10K+ blood donor network',
    url: 'https://admin.mysranchi.in/',
    repo: 'https://play.google.com/store/apps/details?id=com.mysranchi.connect',
    cta: 'Admin portal',
    secondaryCta: 'Google Play',
    image: './images/work-mys.webp',
    imageSm: './images/work-mys-sm.webp',
    widthSm: 480,
    width: 764,
    height: 862,
    demo: './demos/demo-mys.webm',
    tint: '#9E1B32',
    artBg: '#240710',
    summary:
      'Production Android application and web administration console built for Maheshwari Yuva Sangathan, Ranchi. Connects 500+ verified members across 12 city chapters with a searchable member directory, 24×7 emergency blood donor lookup, QR-verified event passes, and targeted push broadcasts.',
    problem:
      'Coordinating 500+ members, time-critical blood requests, and large community events over ad-hoc WhatsApp threads led to dropped alerts, unverified contacts, and bottlenecked manual event check-ins.',
    arch: {
      caption: 'Unified Android client + role-guarded web operations console',
      nodes: [
        { label: 'Android Client', sub: 'Directory · Blood · QR' },
        { label: 'Next.js Console', sub: 'admin.mysranchi.in' },
        { label: 'RBAC API Layer', sub: 'Member Verification' },
        { label: 'Events & Push', sub: 'Broadcasts · Gate Scan' },
      ],
    },
    tradeoff:
      'Balancing low-friction onboarding for community members against strict directory and donor verification required separating public chapter discovery from RBAC-gated directory and blood-group queries, while giving non-technical chapter admins single-click push broadcasts and browser-based QR gate verification.',
    did: [
      'Shipped and published the MYS Connect Android application to Google Play for Maheshwari Yuva Sangathan, Ranchi',
      'Engineered the Next.js web portal and admin dashboard at admin.mysranchi.in for member verification, chapters, and community drives',
      'Built the 24×7 blood-group donor lookup, digital QR event entry passes, and broadcast push notification pipeline',
    ],
  },
  {
    id: 'essencea',
    title: 'Essencea',
    kind: 'Edge-deployed Next.js commerce & booking platform',
    platform: 'Web · Cloudflare Workers Edge',
    year: '2026',
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Framer Motion', 'Cloudflare Workers'],
    result: 'Cloudflare Edge deployment · Structured Local SEO · Instant booking',
    url: 'https://essencea.in/',
    repo: 'https://github.com/CypherNinjaa/essencea-salon',
    cta: 'Live site',
    secondaryCta: 'Source on GitHub',
    image: './images/work-essencea.webp',
    imageSm: './images/work-essencea-sm.webp',
    widthSm: 480,
    width: 764,
    height: 860,
    demo: './demos/demo-essencea.webm',
    tint: '#C9A45A',
    artBg: '#17130F',
    summary:
      'Production web platform for Essencea Unisex Salon (Patna), engineered with Next.js 16, React 19, and Tailwind CSS 4 and deployed to Cloudflare Workers. Combines structured service catalogs, bridal showcases, local Schema.org SEO, and zero-friction WhatsApp and click-to-call conversion flows.',
    problem:
      'Local hospitality brands commonly suffer high mobile bounce rates on bloated CMS templates where service pricing, bridal packages, and direct booking take excessive load time and taps on 4G connections.',
    arch: {
      caption: 'Edge-cached Next.js 16 frontend optimized for mobile 4G conversion',
      nodes: [
        { label: 'Next.js 16 App', sub: 'Catalog · Team · Gallery' },
        { label: 'Cloudflare Edge', sub: 'Wrangler Workers Runtime' },
        { label: 'Technical SEO', sub: 'Schema.org · Open Graph' },
        { label: 'Conversion Flow', sub: 'WhatsApp + Direct Call' },
      ],
    },
    tradeoff:
      'Delivering high-resolution editorial photography and Framer Motion transitions without degrading LCP on Indian mobile 4G networks required strict image compression budgets, edge delivery on Cloudflare Workers, and keeping direct WhatsApp booking reachable within one tap at every scroll depth.',
    did: [
      'Engineered modular service catalog, bridal showcase, membership, gallery, and specialist routes in Next.js 16 + TypeScript',
      'Implemented structured LocalBusiness Schema.org markup, Open Graph metadata, Google Maps embeds, and instant WhatsApp booking',
      'Configured automated Cloudflare Workers edge deployment with Tailwind CSS 4 and optimized mobile Core Web Vitals',
    ],
  },
  {
    id: 'batterypulse',
    title: 'BatteryPulse',
    kind: 'Pure-Rust native Windows 11 taskbar telemetry monitor',
    platform: 'Windows 11 (x64 Native Binary)',
    year: '2026',
    stack: ['Rust', 'Win32 API / DWM', 'BLE GATT', 'GDI', 'MIT'],
    result: '~296 KB native binary · ~0.35 MB idle RAM · Zero Electron/WebView',
    url: 'https://github.com/CypherNinjaa/BatteryPulse/releases/latest',
    repo: 'https://github.com/CypherNinjaa/BatteryPulse',
    cta: 'Latest release',
    secondaryCta: 'Source on GitHub',
    image: './images/work-batterypulse.webp',
    imageSm: './images/work-batterypulse-sm.webp',
    widthSm: 440,
    width: 636,
    height: 936,
    demo: './demos/demo-batterypulse.webm',
    tint: '#22C55E',
    artBg: '#111618',
    interactive: 'batterypulse',
    summary:
      'Native Windows 11 taskbar utility written in pure Rust that surfaces real-time battery telemetry for Bluetooth mice, earbuds, keyboards, Xbox controllers, and laptops directly inside the taskbar—compiled down to a single ~296 KB binary running in ~0.35 MB of RAM.',
    problem:
      'Windows 11 buries Bluetooth battery levels inside nested Settings panels, while mainstream tray utilities bundle 100+ MB Electron or WebView2 runtimes just to render a two-digit percentage.',
    arch: {
      caption: 'Zero-runtime pure-Rust Win32 stack vs 100+ MB web-wrapped tray apps',
      nodes: [
        { label: 'Hardware Buses', sub: 'BLE GATT · HID · XInput' },
        { label: 'Pure Rust Core', sub: '~0.35 MB RAM · No Runtime' },
        { label: 'Win32 GDI + DWM', sub: 'HiDPI Native Surfaces' },
        { label: 'Taskbar + Flyout', sub: 'Direct Pill · 296 KB .exe' },
      ],
    },
    tradeoff:
      'Eliminating Electron and Direct2D required writing custom HiDPI Win32 GDI drawing routines, DWM rounded window chrome, and live taskbar geometry tracking directly against the `windows` 0.61 crate—compiled with `opt-level = "z"`, fat LTO, and stripped symbols to slash memory and disk footprint by >99%.',
    did: [
      'Implemented native Windows 11 taskbar indicator pills and a DWM-rounded flyout panel directly on Win32 GDI in pure Rust',
      'Unified battery telemetry polling across BLE GATT profiles, System Power APIs, USB/2.4G HID descriptors, and XInput controllers',
      'Tuned Cargo release profiles (`opt-level = "z"`, fat LTO) to ship a ~296 KB single executable (~0.35 MB idle RAM) with Registry auto-start',
    ],
  },
];

export const numbers = [
  { label: 'Users & Event Attendance', value: 10, suffix: 'K+', decimals: 0 },
  { label: 'Production RBAC Routes', value: 46, suffix: '', decimals: 0 },
  { label: 'Shipped Production Systems', value: 8, suffix: '+', decimals: 0 },
  { label: 'Open-Source Repositories', value: 61, suffix: '', decimals: 0 },
];

export const stack = [
  { id: 'react', name: 'React.js' },
  { id: 'nextjs', name: 'Next.js' },
  { id: 'typescript', name: 'TypeScript' },
  { id: 'flutter', name: 'Flutter' },
  { id: 'kotlin', name: 'Kotlin' },
  { id: 'reactnative', name: 'React Native' },
  { id: 'nodejs', name: 'Node.js' },
  { id: 'postgresql', name: 'PostgreSQL' },
  { id: 'prisma', name: 'Prisma' },
  { id: 'supabase', name: 'Supabase' },
  { id: 'rust', name: 'Rust' },
  { id: 'threejs', name: 'Three.js' },
  { id: 'gsap', name: 'GSAP' },
  { id: 'cloudflare', name: 'Cloudflare' },
];

export const process = [
  {
    title: 'Scope',
    text: 'Decompose product requirements into concrete system boundaries, threat models, and latency budgets before writing a single line of code.',
    detail: 'Technical RFC · Constraints · API Surface',
  },
  {
    title: 'Architect',
    text: 'Design normalized relational schemas, RBAC boundaries, and type-safe API contracts alongside responsive UI states so backend integrity and UX align.',
    detail: 'Data Modeling · RBAC · Type Contracts',
  },
  {
    title: 'Implement',
    text: 'Deliver strongly typed, maintainable code across mobile, web, and native runtimes—local-first where offline resilience matters, edge-deployed where latency counts.',
    detail: 'TypeScript · Next.js · Flutter · Rust · PostgreSQL',
  },
  {
    title: 'Harden',
    text: 'Profile memory, Core Web Vitals, and failure modes on real devices—tightening security headers, error boundaries, and CI/CD pipelines for production uptime.',
    detail: 'Profiling · Security · CI/CD · Observability',
  },
];

export const experience = [
  {
    years: 'Jun 2026 — Present',
    role: 'Independent Full-Stack & Mobile Software Engineer',
    place: 'Vikashintech (Remote · Open to Full-Time SWE Roles)',
    detail: 'Architecting and shipping end-to-end production Android and web platforms—including MYS Connect (Google Play), Ambry (zero-server encrypted vault), and custom TypeScript/Next.js systems.',
  },
  {
    years: 'Feb — May 2026',
    role: 'Software Development Intern',
    place: 'AIIMS Patna · Dept. of Emergency Medicine (Remote)',
    detail: 'Engineered a 46-route RBAC PG Residency Digital Logbook (Next.js, TypeScript, PostgreSQL, Prisma ORM, Clerk, Railway) with zero build errors, real-time review inbox, web push, and PDF/Excel exports across 300+ case types.',
  },
  {
    years: 'Sep 2025 — Jan 2026',
    role: 'Freelance Full-Stack Web Developer',
    place: 'Independent (Remote)',
    detail: 'Deployed essencea.in on Cloudflare Workers, engineered a custom PHP/JS WordPress news platform with AJAX search, Schema.org SEO & Meta Graph auto-publishing, and built the BCECE College Predictor (Next.js, PostgreSQL, Groq LLM, Upstash Redis).',
  },
  {
    years: '2025',
    role: 'MERN Stack Summer Training & Intern',
    place: 'C-DAC Patna',
    detail: 'Built production MERN stack applications covering REST API design, JWT authentication, database modeling, and cloud deployment.',
  },
  {
    years: '2024 — 2027',
    role: 'BCA (CGPA 7.65) · Tech Head',
    place: 'Amity University Patna · Technocrats Club',
    detail: 'Leading campus engineering initiatives and flagship event software · 1st Prize, Techphilia 8.0.',
  },
];

export const builds = [
  {
    name: 'Amiphoria',
    tag: 'Next.js · Cloud Vision OCR · 10K+ Audience',
    text: 'High-throughput registration and QR gate-verification platform for a 10K+ attendee fest featuring Google Cloud Vision Aadhaar OCR, face-api.js liveness checks with salted ID hashing, volunteer scanner rate limits, and audit exports.',
    href: 'https://github.com/cypherninjaa',
    cta: 'View on GitHub',
  },
  {
    name: 'GramSchool Flow',
    tag: 'TypeScript · Offline-First · n8n Workflows',
    text: 'Offline-first bilingual (Hindi/English) school operations platform with local-first attendance registers, weekly lesson planners, administrative analytics, and automated n8n notification workflows.',
    href: 'https://github.com/cypherninjaa/gramschool-flow',
    cta: 'View on GitHub',
  },
  {
    name: 'Seminar Hall Booking',
    tag: 'React Native · Expo · Supabase RLS',
    text: 'Cross-platform Android and web scheduling system with buffer-aware interval conflict detection, Super Admin/Admin/Faculty Row-Level Security policies in Supabase PostgreSQL, and automated PDF/CSV reports.',
    href: 'https://github.com/cypherninjaa/SeminarHall-booking-App',
    cta: 'View on GitHub',
  },
];
