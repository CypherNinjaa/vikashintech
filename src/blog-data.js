// Original engineering articles by Bikash Kumar (Vikashintech)
// Written directly from production builds, tradeoffs, and measurements across shipped repos.

export const blogPosts = [
  {
    slug: 'zero-server-encrypted-android-photo-vault',
    title: 'Building a Zero-Server Encrypted Android Photo Vault with Flutter, Kotlin/JNI, and TDLib',
    subtitle: 'How Ambry encrypts photos and seekable videos on the handset using Argon2id, AES-256-GCM, and a localhost HTTP Range proxy.',
    category: 'Android & Security',
    tone: 'cobalt',
    publishedIso: '2026-11-28T09:00:00+05:30',
    publishedHuman: 'November 28, 2026',
    updatedIso: '2026-12-22T00:00:00+05:30',
    readMinutes: 8,
    relatedCaseId: 'ambry',
    tags: ['Flutter', 'Kotlin / JNI', 'AES-256-GCM', 'Argon2id', 'TDLib'],
    summary:
      'A practical breakdown of how I forked Immich’s Flutter client to run SHA-256 deduplication, EXIF indexing, authenticated encryption, and range-seekable video playback completely on-device without running a storage backend.',
    sections: [
      {
        id: 'why-no-server',
        heading: 'Why I dropped the storage server altogether',
        paragraphs: [
          'Most photo backup setups trap you between two ongoing costs. You either pay a monthly subscription to a cloud provider forever, or you buy a home server and spend weekends renewing TLS certificates, checking SMART disk errors, and debugging reverse proxies. When I started building Ambry, I wanted the speed and timeline UX of Immich without asking users to lease a VPS or keep a Raspberry Pi running under their desk.',
          'Private Telegram channels already solve durable blob storage if you treat them purely as dumb ciphertext buckets. The catch is that Telegram must never see plaintext photos, filenames, GPS coordinates, or video frames. That constraint forced every single responsibility that usually lives in a backend cluster (deduplication, EXIF parsing, thumbnail generation, album queries, key wrapping, and video range seeking) straight onto an Android phone.',
        ],
        callout: {
          tone: 'butter',
          title: 'Threat model rule',
          text: 'Treat the remote transport as an untrusted object store. Only ciphertext chunks, random opaque IDs, and authenticated GCM tags ever leave the handset.',
        },
      },
      {
        id: 'key-lifecycle',
        heading: 'Key derivation, Android Keystore, and disaster recovery',
        paragraphs: [
          'A zero-server vault lives or dies by how it handles lost phones. If you store the master key only inside Android Keystore, a dropped handset wipes out years of photos permanently. If you keep the key on a remote server, you broke the zero-knowledge promise.',
          'Ambry splits daily unlock from recovery. During onboarding, Argon2id derives a 256-bit master vault key from the user’s passphrase using memory-hard parameters tuned so older Android devices finish derivation in around a second without triggering an out-of-memory kill. That key gets wrapped inside Android Keystore for fast biometric unlock on day-to-day launches, and exported once as a deterministic 24-word recovery sheet that the user writes down or stores offline.',
          'Because file metadata also leaks information, the local SQLite database containing albums, EXIF timestamps, and media hashes is snapshotted once a day, compressed, encrypted with the exact same AEAD key, and uploaded as a single blob to the vault channel. Moving to a new phone only requires signing into Telegram and entering the 24 recovery words; Ambry downloads the latest snapshot, checks its GCM tag, and rebuilds the entire timeline locally.',
        ],
        code: {
          lang: 'kotlin',
          caption: 'Chunked AES-256-GCM envelope layout (conceptual)',
          content: `data class EncryptedChunk(
    val formatVersion: Byte = 1,
    val iv12: ByteArray,        // unique 96-bit nonce per chunk
    val ciphertext: ByteArray,  // encrypted media slice
    val tag16: ByteArray        // 128-bit authentication tag
)

// Every chunk derives its nonce deterministically from:
// chunkNonce = baseFileNonce XOR chunkIndex (big-endian uint64)
// Prevents nonce reuse across random HTTP Range seeks.`,
        },
      },
      {
        id: 'streaming-video',
        heading: 'Seeking inside 400 MB encrypted videos without filling disk',
        paragraphs: [
          'Decrypting a 4 MB JPEG into memory is trivial. Decrypting a 400 MB 4K video is not, especially when a user taps halfway down the scrub bar in ExoPlayer. Writing decrypted plaintext to a temporary file leaks sensitive frames to flash storage, delays playback until the whole download finishes, and wears down battery.',
          'To fix this, the Kotlin layer embeds a lightweight loopback HTTP server bound exclusively to 127.0.0.1 with an ephemeral per-session token. ExoPlayer requests standard HTTP Range headers against that localhost URL. The proxy maps the requested byte offset to exact fixed-size encrypted chunk indices, pulls only those encrypted slices over the Kotlin/JNI bridge from Telegram TDLib, verifies each 128-bit GCM authentication tag in memory, and writes the plaintext bytes straight into the socket stream.',
          'If a single bit of ciphertext was tampered with or truncated in transit, GCM verification fails immediately before corrupted data reaches the decoder. Playback starts in under two seconds on typical mobile connections because ExoPlayer only needs the MP4 moov atom and the first couple of chunks.',
        ],
      },
      {
        id: 'background-sync',
        heading: 'WorkManager deduplication and mid-range handset reality',
        paragraphs: [
          'Android aggressively kills background services, and MediaStore routinely re-indexes files when a user renames a folder or restores from WhatsApp. If your uploader keys off file paths, you end up encrypting and uploading the same birthday photo three times.',
          'Ambry hashes candidate files with SHA-256 before encryption and checks the local SQLite index first. Only unseen digests enter the encryption queue. Uploads run inside WorkManager jobs constrained by battery and unmetered network settings chosen by the user, with small resumable chunk checkpoints so a train tunnel or flaky Wi-Fi router does not restart a large video from zero.',
        ],
        bullets: [
          'Keep Argon2id memory limits profiled on 4 GB RAM devices so background key unlocks never crash the OS low-memory killer.',
          'Bind the local HTTP Range proxy strictly to loopback and reject requests missing the random per-launch header/path token.',
          'Never log media filenames, Telegram channel IDs, or key lengths in production crash reports.',
          'Test cold restore on a factory-reset emulator regularly; a backup flow you have never restored is just a guess.',
        ],
      },
      {
        id: 'lessons',
        heading: 'What I would do differently next time',
        paragraphs: [
          'Forking a mature Flutter codebase like Immich gave me a polished gallery grid immediately, but detangling server assumptions across dozens of Dart providers took almost as much time as writing the JNI bridge itself. If I started a similar client from scratch, I would isolate the media repository interface behind a strict local-first contract on day one and generate Kotlin-Dart Pigeon bindings early instead of wiring manual MethodChannel maps.',
          'Even with those scars, shipping Ambry proved that regular Android phones are fast enough to act as full cryptographic clients. You do not need a cloud server to own a fast, searchable, encrypted photo library.',
        ],
      },
    ],
  },
  {
    slug: 'pure-rust-windows-11-taskbar-monitor-under-300kb',
    title: 'How I Built a Windows 11 Battery Monitor in Pure Rust Under 300 KB',
    subtitle: 'Replacing 150 MB Electron tray apps with Win32 GDI, DWM rounded surfaces, BLE GATT 0x2A19, and Cargo size tuning.',
    category: 'Systems & Rust',
    tone: 'gold',
    publishedIso: '2026-11-12T10:30:00+05:30',
    publishedHuman: 'November 12, 2026',
    updatedIso: '2026-12-22T00:00:00+05:30',
    readMinutes: 7,
    relatedCaseId: 'batterypulse',
    tags: ['Rust', 'Win32 API', 'BLE GATT', 'DWM', 'Windows 11'],
    summary:
      'Windows 11 hides Bluetooth battery levels deep in Settings, while most tray apps ship an entire Chromium runtime just to paint two digits. Here is how BatteryPulse unifies four hardware APIs into a ~296 KB native binary idling at ~0.35 MB of RAM.',
    sections: [
      {
        id: 'the-annoyance',
        heading: 'Why a two-digit number should not cost 150 MB of RAM',
        paragraphs: [
          'Every time my wireless mouse or earbuds were about to die during a coding session, Windows 11 forced me to open Settings, navigate to Bluetooth and devices, wait a second for the list to wake up, and squint at a tiny battery readout. When I looked at existing tray apps, most bundled Electron or WebView2, sitting permanently at 80 MB to 180 MB of idle memory just to draw a percentage in the corner of the screen.',
          'BatteryPulse started as a strict constraint exercise: show laptop, mouse, earbud, keyboard, and Xbox controller battery levels right inside the Windows 11 taskbar, keep the binary under 350 KB, stay under 1 MB of idle RAM, and never inject a DLL into explorer.exe.',
        ],
      },
      {
        id: 'four-apis',
        heading: 'Normalizing four separate Windows battery APIs',
        paragraphs: [
          'The hardest part of writing a universal Windows battery tool is that Microsoft does not expose a single unified endpoint for peripherals. Each hardware class speaks its own language, and a tool that supports only Bluetooth leaves half your desk invisible.',
          'I built a thin Rust polling trait that normalizes four distinct sources into a single device snapshot struct, sleeping quietly on a configurable interval so CPU usage stays effectively zero between polls.',
        ],
        bullets: [
          'Laptop cells via System Power Status (GetSystemPowerStatus) for instant charge percentage, AC state, and battery saver flags.',
          'Modern Bluetooth LE peripherals via GATT Battery Service UUID 0x2A19 (characteristic read plus change notifications where supported).',
          'Wireless 2.4 GHz USB dongles via raw HID feature reports and descriptor parsing for mice and headsets that bypass BLE.',
          'Xbox and compatible gamepads via XInputGetBatteryInformation so controller levels stay visible while gaming.',
        ],
      },
      {
        id: 'taskbar-window',
        heading: 'Living inside the taskbar without hooking Explorer',
        paragraphs: [
          'Injecting code into explorer.exe breaks every time Microsoft pushes a Cumulative Update and trips antivirus heuristics. Instead, BatteryPulse creates a lightweight topmost borderless tool window with WS_EX_TOOLWINDOW so it stays out of Alt+Tab, finds the live HWND of Shell_TrayWnd and TrayNotifyWnd, and positions itself cleanly to the left of the system tray.',
          'Monitor hot-plugs, DPI changes between a 100% external display and a 150% laptop screen, and taskbar auto-hide transitions all fire standard Win32 messages. Listening to those events lets the pill recalculate its exact physical pixel rectangle on the fly without polling geometry at 60 Hz.',
          'Drawing happens with raw Win32 GDI onto a memory DC double-buffer before blitting once to screen, preventing flicker during hover highlights. The flyout panel requests native Windows 11 rounded corners directly via DwmSetWindowAttribute (DWMWA_WINDOW_CORNER_PREFERENCE), matching system light and dark themes automatically by reading the AppsUseLightTheme registry key.',
        ],
      },
      {
        id: 'cargo-size',
        heading: 'Shrinking the release executable to ~296 KB',
        paragraphs: [
          'Default Cargo release builds keep unwinding tables, generous inlining for throughput, and symbol metadata that easily push a Win32 Rust binary past 2 MB. Flipping a handful of Cargo flags cuts that by nearly 85 percent without sacrificing runtime safety or readability.',
        ],
        code: {
          lang: 'toml',
          caption: 'Cargo.toml release profile used to hit ~296 KB',
          content: `[profile.release]
opt-level = "z"      # optimize aggressively for binary size
lto = "fat"          # cross-crate link-time dead code elimination
codegen-units = 1    # single LLVM unit for tighter optimization
panic = "abort"      # drop stack unwinding tables
strip = "symbols"    # remove debug symbols from final .exe`,
        },
        paragraphsAfter: [],
        callout: {
          tone: 'mint',
          title: 'Measured result',
          text: 'Final standalone x64 executable: ~296 KB on disk. Idle private working set in Task Manager: ~0.35 MB RAM with zero external DLLs or WebView2 dependency.',
        },
      },
      {
        id: 'tradeoffs',
        heading: 'When native Win32 beats cross-platform toolkits',
        paragraphs: [
          'Writing custom GDI text alignment, rounded pill hit-testing, and DPI scaling takes more boilerplate than dropping a React component inside Tauri or Electron. You lose hot-reload convenience and CSS flexboxes. What you gain is instant cold start (under 20 ms), tiny disk footprint, and zero security surface from a bundled browser engine.',
          'For complex productivity apps, web UI wins every time. For a single-purpose utility that runs silently for 12 hours a day in the corner of your screen, pure Rust on Win32 is genuinely worth the extra afternoon.',
        ],
      },
    ],
  },
  {
    slug: 'local-first-pwa-react-dexie-indexeddb-gist-sync',
    title: 'Keeping a Three.js 3D PDF Reader at 60 fps Inside a Local-First React 19 PWA',
    subtitle: 'State isolation, Dexie IndexedDB schemas, Document Picture-in-Picture timers, and optional GitHub Gist sync in Study Schedule.',
    category: 'Web & Performance',
    tone: 'mint',
    publishedIso: '2026-10-24T08:30:00+05:30',
    publishedHuman: 'October 24, 2026',
    updatedIso: '2026-12-22T00:00:00+05:30',
    readMinutes: 7,
    relatedCaseId: 'study',
    tags: ['React 19', 'TypeScript', 'Three.js', 'Dexie', 'IndexedDB'],
    summary:
      'Mixing a ticking Pomodoro clock, live analytics charts, and a WebGL 3D textbook flipbook inside one React app exposes render bottlenecks fast. Here is the architecture behind Study Schedule.',
    sections: [
      {
        id: 'local-first',
        heading: 'Why student tools should work with zero accounts',
        paragraphs: [
          'Most study apps put a login screen between you and a five-minute revision plan, then hang whenever hostel Wi-Fi drops. When I built Study Schedule, the rule was simple: opening the URL should land you straight inside a working workspace stored 100 percent locally in IndexedDB, with zero mandatory servers and full offline caching via a Service Worker.',
          'Dexie wraps IndexedDB with clean Promise-based queries and versioned schema migrations. Binary PDF and EPUB blobs live in their own table separate from fast JSON workspace records (timetable slots, syllabus topics, exam countdowns, study logs, and XP achievements). That separation keeps startup reads under 15 ms even after a student drops several 80 MB textbooks into the library.',
        ],
      },
      {
        id: 'sixty-fps-bug',
        heading: 'The 1 Hz Pomodoro tick that tanked WebGL frame rate',
        paragraphs: [
          'My first integrated build felt sluggish the moment a user opened a textbook while running the Pomodoro timer. Every single second, the timer decremented its countdown inside Zustand, which triggered a re-render across the workspace shell, including the container mounting the Three.js WebGL flipbook canvas.',
          'Even though the PDF textures had not changed, React reconciled the viewer wrapper, recomputed props, and pushed unnecessary layout checks right in the middle of a page-flip animation. On laptops running on battery saver mode, page turns visibly stuttered.',
        ],
        code: {
          lang: 'ts',
          caption: 'Decoupling high-frequency UI ticks from the Three.js loop',
          content: `// Keep WebGL state inside a ref-owned controller, never React state.
const viewerRef = useRef<FlipbookController | null>(null);

// Narrow Zustand selector prevents timer ticks from re-rendering the canvas.
const activeBookId = useStudyStore((s) => s.reader.activeBookId);

useEffect(() => {
  if (!canvasRef.current || !activeBookId) return;
  const ctrl = createFlipbookController(canvasRef.current, activeBookId);
  viewerRef.current = ctrl;
  return () => ctrl.dispose(); // frees WebGL textures & PDF.js workers
}, [activeBookId]);`,
        },
        paragraphsAfter: [
          'Moving the Three.js scene, shader uniforms, and PDF.js page cache into an imperative ref-driven controller completely eliminated the stutter. Page flips locked back to 60 fps while the Pomodoro clock, streak banner, and 24-hour study chart updated smoothly around it.',
        ],
      },
      {
        id: 'document-pip',
        heading: 'Floating the Pomodoro clock with Document Picture-in-Picture',
        paragraphs: [
          'A browser-tab timer is useless the moment you maximize VS Code or lecture slides. Using the Document Picture-in-Picture API lets Study Schedule pop out a compact, always-on-top mini window showing the active subject, remaining countdown, and pause/resume controls.',
          'Because older browsers and some mobile webviews lack Document PiP, the button checks window.documentPictureInPicture safely and falls back to updating document.title with the remaining minutes and seconds so the tab itself stays readable in the strip.',
        ],
      },
      {
        id: 'gist-sync',
        heading: 'Portable backups and optional GitHub Gist sync',
        paragraphs: [
          'Local-first software needs an escape hatch for switching laptops. Study Schedule exports the entire JSON state graph (excluding multi-megabyte PDFs) as a single schema-validated file, and offers optional sync to a private GitHub Gist using a user-provided personal access token stored only in local storage.',
          'Each slice records an updatedAt timestamp and monotonic revision counter so merging changes from two devices follows deterministic conflict rules instead of silently clobbering yesterday’s exam notes.',
        ],
        bullets: [
          'Always separate large binary blobs (PDF/EPUB) from frequently serialized metadata tables in IndexedDB.',
          'Dispose WebGL renderers, geometries, and PDF.js worker tasks on unmount to avoid leaking GPU memory across book switches.',
          'Validate imported JSON backups with explicit version guards before mutating live Dexie tables.',
        ],
      },
    ],
  },
  {
    slug: 'rbac-clinical-logbook-nextjs-prisma-postgresql',
    title: 'Designing a 46-Route RBAC Clinical Residency Logbook with Next.js, Prisma, and PostgreSQL',
    subtitle: 'Lessons from my AIIMS Patna Emergency Medicine internship: role isolation, audit trails, review queues, and zero-error deploys.',
    category: 'Backend & Full-Stack',
    tone: 'coral',
    publishedIso: '2026-10-04T09:15:00+05:30',
    publishedHuman: 'October 4, 2026',
    updatedIso: '2026-12-22T00:00:00+05:30',
    readMinutes: 8,
    relatedCaseId: null,
    tags: ['Next.js', 'PostgreSQL', 'Prisma ORM', 'RBAC', 'TypeScript'],
    summary:
      'During my internship with the Department of Emergency Medicine at AIIMS Patna, I built a 46-route digital residency logbook tracking 300+ medical case types. Here is how I kept role boundaries, review workflows, and exports clean.',
    sections: [
      {
        id: 'clinical-problem',
        heading: 'Paper logbooks do not scale across busy hospital shifts',
        paragraphs: [
          'Postgraduate residents in Emergency Medicine have to document hundreds of clinical procedures, trauma cases, and diagnostics across strict curriculum categories, then get faculty supervisors to review and sign off on each entry. On paper, entries get smudged, totals have to be added manually at semester end, and program directors have no quick way to spot which resident is falling short on a required procedure.',
          'The goal for the digital logbook at AIIMS Patna was to replace that stack of binders with a role-gated Next.js web application backed by PostgreSQL and Prisma ORM covering 300+ case types, real-time review notifications, web push reminders, and clean PDF/Excel compliance exports.',
        ],
      },
      {
        id: 'rbac-boundaries',
        heading: 'Enforcing RBAC at the database helper layer, not just the UI',
        paragraphs: [
          'Hiding a button in React never counts as security. With 46 App Router pages and API routes serving Residents, Faculty Supervisors, and Department Admins, repeating manual role checks in every route handler invites subtle privilege-escalation bugs.',
          'Instead, every protected Server Action and API route calls a single session-and-role guard right at the top before touching Prisma. Residents can create and edit only their own draft or returned entries; Faculty can view and sign off entries assigned to their department or mentee list; Admins control the 300+ case catalog, role assignments, and department-wide audit exports.',
        ],
        code: {
          lang: 'ts',
          caption: 'Centralized server guard pattern for App Router handlers',
          content: `export async function requireRole<T extends Role>(
  allowed: readonly T[]
): Promise<AuthorizedSession<T>> {
  const session = await getVerifiedClerkSession();
  if (!session) throw new AppError(401, 'Authentication required');

  const user = await prisma.user.findUnique({
    where: { clerkId: session.userId },
    select: { id: true, role: true, departmentId: true, active: true },
  });

  if (!user || !user.active || !allowed.includes(user.role as T)) {
    throw new AppError(403, 'Insufficient permissions for this action');
  }
  return { ...user, role: user.role as T };
}`,
        },
        paragraphsAfter: [
          'Every approval, rejection, or revision note writes an immutable review-event row in the same Prisma transaction that updates the logbook entry status. That way the department keeps a complete audit history of who signed off on what and when.',
        ],
      },
      {
        id: 'schema-design',
        heading: 'Modeling 300+ clinical case types without rigid columns',
        paragraphs: [
          'Different Emergency Medicine rotations track slightly different details (some procedures need airway/sedation fields, others record supervision level or outcome codes). Rather than cramming 60 nullable columns onto one giant table, I normalized the core logbook entry (resident, rotation, category, caseTypeId, date, supervisionLevel, status) and linked optional structured attributes against typed case-category templates.',
          'Database indexes on (residentId, status), (assignedFacultyId, status), and (categoryId, performedAt) kept both the faculty review inbox and Excel/PDF summary generators fast even as thousands of entries accumulated.',
        ],
      },
      {
        id: 'exports-and-push',
        heading: 'PDF/Excel exports and web push during shift changes',
        paragraphs: [
          'Hospital departments still need formatted printouts for university audits and accreditation packets. Server-side Excel and PDF generation compiles each resident’s totals per category straight from aggregated PostgreSQL queries so column sums always match the live dashboard.',
          'Adding web push notifications meant faculty did not have to keep refreshing the review inbox after night shifts, while residents got an instant nudge whenever a supervisor requested a correction before submission deadlines.',
        ],
        bullets: [
          'Wrap status changes and audit-log writes inside prisma.$transaction so approval state never drifts from history.',
          'Keep TypeScript strict mode and `next build` green on every PR; catching a schema mismatch in CI beats finding it during a hospital demo.',
          'Paginate and filter admin tables on the server from day one rather than shipping every row to the browser.',
        ],
      },
    ],
  },
  {
    slug: 'google-play-community-app-rbac-qr-passes',
    title: 'Shipping a Community Android App to Google Play with RBAC Directories and QR Event Passes',
    subtitle: 'What it took to launch MYS Connect for 500+ verified members across 12 Ranchi chapters and pass Play Console review.',
    category: 'Mobile & Product',
    tone: 'butter',
    publishedIso: '2026-09-19T11:00:00+05:30',
    publishedHuman: 'September 19, 2026',
    updatedIso: '2026-12-22T00:00:00+05:30',
    readMinutes: 7,
    relatedCaseId: 'mys-connect',
    tags: ['Android', 'Google Play', 'Next.js', 'PostgreSQL', 'QR Passes'],
    summary:
      'Replacing chaotic WhatsApp threads for Maheshwari Yuva Sangathan, Ranchi meant pairing a dead-simple Android app with strict donor verification, signed QR entry passes, and clean Play Store compliance.',
    sections: [
      {
        id: 'moving-off-whatsapp',
        heading: 'When WhatsApp groups stop working for 500+ members',
        paragraphs: [
          'Before MYS Connect, Maheshwari Yuva Sangathan (Ranchi) ran 12 city chapters mostly over WhatsApp groups. Good-morning forwards buried urgent blood donation requests, newcomers had no reliable directory to verify members, and large community events created slow paper-list bottlenecks at the check-in desk.',
          'We shipped two tightly connected pieces: a native-feeling Android app published on Google Play for members, and a Next.js web admin dashboard at admin.mysranchi.in for chapter officers managing approvals, events, and announcements.',
        ],
      },
      {
        id: 'public-vs-verified',
        heading: 'Separating public discovery from verified donor data',
        paragraphs: [
          'Community apps face an awkward tension. If you lock every screen behind login, prospective members bounce. If you leave phone numbers and blood-group records public, scrapers and spammers abuse them immediately.',
          'In MYS Connect, public screens only show general organization info, public announcements, and upcoming events. The 500+ member directory and the 10K+ emergency blood donor lookup sit strictly behind verified RBAC permissions. New signups land in a pending queue inside admin.mysranchi.in, where chapter admins verify identity before unlocking directory search.',
        ],
        callout: {
          tone: 'sky',
          title: 'Design rule for non-technical users',
          text: 'Multi-generational families use this app in emergencies. Every critical action (blood-group filter, call button, QR pass) stays at most two taps from the home screen with high-contrast labels.',
        },
      },
      {
        id: 'qr-passes',
        heading: 'Event QR passes that hold up under crowded venue signal',
        paragraphs: [
          'At a crowded community hall, mobile data drops right when 300 attendees arrive in the same 20 minutes. Paper lists cause arguments and duplicate entries; naive API-only QR lookups stall on loading spinners.',
          'Each digital pass encodes a compact signed token containing the event ID and attendee record. Volunteer gate scanners verify the signature immediately, record the check-in timestamp with duplicate-scan rejection, and show a clear green or red result banner so lines keep moving without manual spreadsheet searches.',
        ],
      },
      {
        id: 'play-console',
        heading: 'Passing Google Play review without surprises',
        paragraphs: [
          'Shipping code is only half the work on Android. Play Console checks Data Safety declarations against every SDK dependency, requires runtime notification permission prompts on Android 13+, and expects a publicly hosted privacy policy and clear account-deletion path.',
          'Splitting push notifications into chapter-level and blood-group topics also turned out to be essential. When people only receive alerts that match their city chapter or urgent needs they opted into, they keep notifications enabled instead of muting the entire app.',
        ],
        bullets: [
          'Audit every transitive Android SDK before filling out the Google Play Data Safety form.',
          'Use topic-scoped push broadcasts so community members do not suffer alert fatigue.',
          'Give non-technical admins large, unmistakable approval and gate-scan controls in the web console.',
        ],
      },
    ],
  },
  {
    slug: 'interactive-math-simulators-typescript-vite',
    title: 'Building 75 Bilingual Formula Solvers and Live Math Simulators in TypeScript',
    subtitle: 'How BCA Dojo turns static statistics PDFs into touch-friendly browser labs with Vite code splitting.',
    category: 'EdTech & Frontend',
    tone: 'sky',
    publishedIso: '2026-12-06T09:00:00+05:30',
    publishedHuman: 'December 6, 2026',
    updatedIso: '2026-12-22T00:00:00+05:30',
    readMinutes: 7,
    relatedCaseId: 'bca-dojo',
    tags: ['TypeScript', 'React', 'Vite', 'EdTech', 'Canvas'],
    summary:
      'Most college students revise quantitative subjects from static PDFs. Here is how I designed deterministic browser simulators and 75 English/Hinglish formula solvers for BCA Dojo without bloating mobile bundles.',
    sections: [
      {
        id: 'why-simulators',
        heading: 'Why scanned notes fail quantitative subjects',
        paragraphs: [
          'During BCA coursework, subjects like Data Science, Time Series Analysis, Analytical Visualization, and Quantitative Techniques punish passive reading. You can memorize the formula for ordinary least squares slope β₁ and still have zero intuition for why a single outlier yanks the fitted line sideways or crashes R².',
          'I built BCA Dojo to let students poke directly at the math in their browser—free, no login wall, and readable on a phone screen during a bus ride or right before a lab viva.',
        ],
      },
      {
        id: 'solver-contract',
        heading: 'One strict contract for 75 bilingual formula solvers',
        paragraphs: [
          'When you write five calculators by hand, every component looks fine. When you write 75 covering correlation, moving averages, probability distributions, hypothesis tests, and matrix operations, inconsistent inputs and rounding bugs turn maintenance into a nightmare.',
          'Standardizing a single typed solver interface fixed that. Every solver declares its input fields, validates edge cases upfront (zero variance, empty arrays, mismatched X/Y lengths), outputs step-by-step intermediate arithmetic in the exact order students write answers in university exams, and pairs clean English definitions with plain Hinglish explanations.',
        ],
        code: {
          lang: 'ts',
          caption: 'Typed solver contract keeping 75 calculators predictable',
          content: `export interface FormulaSolver {
  id: string;
  track: 'data-science' | 'time-series' | 'visualization' | 'qt';
  title: string;
  validate: (raw: Record<string, string>) => string | null;
  solve: (raw: Record<string, string>) => {
    stepsEn: string[];
    stepsHi: string[];
    result: string;
    takeaway: string;
  };
}`,
        },
      },
      {
        id: 'touch-ols',
        heading: 'Keeping the OLS Residual Minimizer smooth on budget phones',
        paragraphs: [
          'On desktop, dragging a regression line feels easy. On a mid-range Android phone, touch events can trigger page scrolling right while a student tries to move a scatter point. Setting touch-action: none on the interactive plot surface, batching recomputations inside requestAnimationFrame, and drawing straight onto a DPR-scaled canvas kept squared-error boxes, slope β₁, intercept β₀, and R² updating smoothly at 60 fps.',
        ],
      },
      {
        id: 'vite-splitting',
        heading: 'Code-splitting 6 semesters and winning organic search',
        paragraphs: [
          'Bundling six semesters of notes, Python lab walkthroughs, quizzes, and 75 solvers into one JS file would crush first-load time on campus networks. Dynamic imports per semester and subject track in Vite mean a student revising Time Series only downloads the code for that module.',
          'Pair that fast load with clean per-topic URLs, semantic headings, and JSON-LD structured data, and students searching for a specific BCA formula land directly on the working interactive solver instead of a PDF download button.',
        ],
        bullets: [
          'Show intermediate steps (Σx, Σy, Σxy, x̄) instead of jumping straight to the final decimal.',
          'Guard every division against zero variance and explain the invalid input in plain language.',
          'Split subjects at the route level in Vite so adding Semester 6 never slows down Semester 1.',
        ],
      },
    ],
  },
  {
    slug: 'edge-first-nextjs-cloudflare-workers-local-seo',
    title: 'Replacing Slow CMS Sites and 15 MB PDF Menus with Edge-Deployed Next.js and Local SEO',
    subtitle: 'Practical performance and conversion lessons from building Essencea Unisex Salon and Oasis Cafe & Restro in Patna.',
    category: 'Edge & SEO',
    tone: 'mint',
    publishedIso: '2026-10-15T10:00:00+05:30',
    publishedHuman: 'October 15, 2026',
    updatedIso: '2026-12-22T00:00:00+05:30',
    readMinutes: 6,
    relatedCaseId: 'essencea',
    tags: ['Next.js', 'Cloudflare Workers', 'Schema.org', 'Core Web Vitals'],
    summary:
      'Local hospitality businesses lose customers when Instagram clicks hit sluggish WordPress templates or giant PDF menus. Here is how edge hosting, WebP budgets, and structured JSON-LD turn visits into bookings.',
    sections: [
      {
        id: 'real-local-traffic',
        heading: 'How local customers actually browse your website',
        paragraphs: [
          'Almost every visitor to a local salon or restaurant website arrives from two places: Google Maps directions or an Instagram bio link on their phone. They want three answers in under five seconds: what you offer, roughly how much it costs, and how to book a slot or table right now.',
          'When I built Essencea Unisex Salon (essencea.in) and Oasis Cafe & Restro (oasisrestro.in) in Patna, the competition was not fancy animations. It was bloated CMS templates packed with 12 unused plugins and 15 MB scanned PDF menus that forced hungry or hurried visitors to pinch-and-zoom before giving up.',
        ],
      },
      {
        id: 'edge-and-assets',
        heading: 'Edge delivery and strict WebP image budgets',
        paragraphs: [
          'Deploying Essencea as a lean Next.js 16 app on Cloudflare Workers serves pages directly from Indian edge locations without origin cold starts. For Oasis Cafe & Restro, keeping the 250+ dish menu as typed client-side data gives instant category switching and search across Tandoor, North Indian, Chinese, South Indian, Pasta, and shakes without loading a single PDF.',
          'Photography is where local brand sites quietly ruin Core Web Vitals. Every hero photo, bridal look, and overhead dish shot goes through three checks: resize to exact display breakpoints, encode as WebP, and lock explicit width/height attributes in HTML so Cumulative Layout Shift stays at zero while images decode.',
        ],
      },
      {
        id: 'schema-and-conversion',
        heading: 'LocalBusiness and Restaurant JSON-LD that pays off',
        paragraphs: [
          'Search engines should not have to guess where a business is located or when it opens. Embedding accurate LocalBusiness schema for Essencea and Restaurant schema for Oasis (exact street address on Boring Road, coordinates, opening hours, price range, and service categories) paired with crisp Open Graph preview images makes both Google results and WhatsApp link shares look trustworthy.',
          'Conversion matters just as much as speed. Instead of forcing mobile visitors through a 10-field booking form, Essencea puts pre-filled one-tap WhatsApp and click-to-call actions directly on service and bridal cards, while Oasis keeps Reserve Table and Student/Party offers anchored where people actually scroll.',
        ],
        bullets: [
          'Cut third-party scripts ruthlessly; one bloated chat widget can double Time to Interactive on mobile.',
          'Keep phone number, map directions, and booking CTA reachable in one tap from every viewport.',
          'Treat WhatsApp link previews (og:title, og:description, 1200×630 og:image) as part of the storefront.',
        ],
      },
    ],
  },
  {
    slug: 'migrating-static-portfolio-github-pages-to-cloudflare-pages',
    title: 'Fixing SPA Indexing Issues in Vite 8 and Migrating from GitHub Pages to Cloudflare Pages',
    subtitle: 'How a custom build-time pre-render plugin, ISO-8601 JSON-LD, and clean trailing-slash URLs solved Google Search Console coverage errors.',
    category: 'DevOps & SEO',
    tone: 'cobalt',
    publishedIso: '2026-12-18T14:00:00+05:30',
    publishedHuman: 'December 18, 2026',
    updatedIso: '2026-12-22T00:00:00+05:30',
    readMinutes: 7,
    relatedCaseId: null,
    tags: ['Vite 8', 'Cloudflare Pages', 'Technical SEO', 'JSON-LD'],
    summary:
      'Client-rendered query-param routes (?project=ambry) leave Googlebot looking at empty duplicate HTML. Here is the exact Vite closeBundle pre-render pipeline and DNS cutover that fixed vikashin.tech.',
    sections: [
      {
        id: 'gsc-problem',
        heading: 'What Google Search Console actually flagged',
        paragraphs: [
          'Earlier versions of this portfolio served every project case study through a single shell file: /case.html?project=ambry, /case.html?project=study, and so on. That worked visually for humans running JavaScript, but in raw Wave-1 HTML every URL returned the exact same empty <h1>, the exact same <title>, and a hardcoded canonical pointing back to /case.html.',
          'Search Console promptly filed those pages under "Crawled - currently not indexed" and "Discovered - currently not indexed". On top of that, ProfilePage JSON-LD used date-only strings like "2026-12-08" instead of full ISO-8601 timestamps with timezone offsets, triggering two non-critical structured data errors.',
        ],
      },
      {
        id: 'vite-prerender',
        heading: 'Zero-framework static pre-rendering in Vite closeBundle',
        paragraphs: [
          'I did not want to rewrite a lightweight Vite portfolio into a heavy SSR framework just to output static HTML. Instead, I wrote a small Node plugin (scripts/seo-prerender.js) that runs in Vite’s closeBundle hook right after asset bundling completes.',
          'It reads the compiled dist/index.html, injects pre-rendered markup from the exact same pure renderer functions used in the browser, extracts the hashed /assets/*.css stylesheet tags, and emits standalone HTML pages for every route (/case/<id>/index.html, /about/index.html, /blog/<slug>/index.html, /contact/index.html, and the legal pages). Legacy /case.html?project=<id> stays around strictly as a noindex redirector so old backlinks keep working.',
        ],
        code: {
          lang: 'js',
          caption: 'Minimal Vite closeBundle hook pattern for static route generation',
          content: `export function seoPrerenderPlugin() {
  let distPath = 'dist';
  return {
    name: 'static-seo-prerender',
    enforce: 'post',
    configResolved(cfg) { distPath = resolve(cfg.root, cfg.build.outDir); },
    closeBundle() {
      const html = readFileSync(join(distPath, 'index.html'), 'utf8');
      const cssLinks = extractStylesheetLinks(html);
      // Emit standalone HTML per case study, legal page, and blog article
      emitStandalonePages(distPath, cssLinks);
    },
  };
}`,
        },
        paragraphsAfter: [
          'In the browser, client-side renderers check if a container already has SSR child nodes before writing, preventing flashes or duplicate markup during hydration. Every indexable page also receives a valid ISO-8601 DateTime (for example, 2026-12-22T00:00:00+05:30), a self-referencing trailing-slash canonical matching sitemap.xml, and an accurate wordCount on TechArticle and BlogPosting schemas.',
        ],
      },
      {
        id: 'cf-pages-cutover',
        heading: 'Moving the apex domain from GitHub Pages to Cloudflare Pages',
        paragraphs: [
          'Switching hosts without breaking subdomains or email routing requires listing every DNS record before deleting anything. On vikashin.tech, only the four GitHub Pages apex A records (185.199.108-111.153) and the www CNAME were replaced with proxied CNAMEs pointing to vikashintech.pages.dev.',
          'All subdomain records (ambry, study, bca, contact), Cloudflare Email Routing MX records, DKIM/DMARC/SPF TXT records, and Google Search Console verification TXT records remained completely untouched. Once the Pages build passed on Node 22 and returned HTTP 200 across valid routes and HTTP 404 on unknown paths, I removed the old GitHub Pages workflow, CNAME, and .nojekyll files and disabled GitHub Pages in the repository settings.',
        ],
        bullets: [
          'Match sitemap.xml trailing slashes exactly to your host’s canonical redirect behavior to avoid 301 chains.',
          'Keep AdSense scripts strictly off noindex redirect stubs, 404 screens, and empty utility pages.',
          'Always snapshot existing MX, SPF, DKIM, and site-verification TXT records before modifying apex DNS.',
          'Use cache-busted OG image URLs (?v=3) and LinkedIn Post Inspector whenever redesigning social preview cards.',
        ],
      },
    ],
  },
];

export const getBlogPostBySlug = (slug) => blogPosts.find((p) => p.slug === slug);
