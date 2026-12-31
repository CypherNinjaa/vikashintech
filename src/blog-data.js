// Original engineering articles by Bikash Kumar (Vikashintech)
// Written directly from production builds, tradeoffs, and measurements across shipped repos.

export const blogPosts = [
  {
    slug: 'zero-server-encrypted-android-photo-vault',
    seoTitle: 'Zero-Server Encrypted Android Photo Vault | Bikash Kumar',
    title: 'Building a Zero-Server Encrypted Android Photo Vault with Flutter, Kotlin/JNI, and TDLib',
    subtitle: 'How Ambry encrypts photos and seekable videos on the handset using Argon2id, AES-256-GCM, and a localhost HTTP Range proxy.',
    category: 'Android & Security',
    tone: 'cobalt',
    publishedIso: '2026-11-28T09:00:00+05:30',
    publishedHuman: 'November 28, 2026',
    updatedIso: '2026-12-31T13:19:00+05:30',
    readMinutes: 8,
    relatedCaseId: 'ambry',
    tags: ['Flutter', 'Kotlin / JNI', 'AES-256-GCM', 'Argon2id', 'TDLib'],
    summary:
      'How I forked Immich’s Flutter client to run SHA-256 deduplication, EXIF indexing, authenticated encryption, and range-seekable video playback on-device without a storage backend.',
    sections: [
      {
        id: 'why-no-server',
        heading: 'Why I dropped the storage server altogether',
        paragraphs: [
          'Most photo backup setups leave you with two ongoing costs: pay a cloud subscription every month, or run a home server and spend weekends renewing TLS certificates, checking SMART disk warnings, and debugging reverse proxies. With Ambry, I wanted Immich’s timeline UX without asking anyone to rent a VPS or keep a Raspberry Pi running under their desk.',
          'Private Telegram channels already handle durable blob storage if you treat them as dumb ciphertext buckets, provided Telegram never sees plaintext photos, filenames, GPS coordinates, or video frames. That requirement pushed deduplication, EXIF parsing, thumbnail generation, album queries, key wrapping, and video range seeking straight onto the Android phone instead of a backend cluster.',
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
          'Lost phones are the main failure mode for a zero-server vault. Storing the master key only in Android Keystore means a broken handset wipes out years of photos, while keeping a copy on a remote server breaks the zero-knowledge guarantee.',
          'Ambry separates daily unlock from recovery. On setup, Argon2id derives a 256-bit master vault key from the user’s passphrase, tuned so older Android devices finish derivation in about a second without hitting an out-of-memory kill. The app wraps that key inside Android Keystore for fast biometric unlock during normal launches and exports it once as a deterministic 24-word recovery sheet the user can write down or store offline.',
          'File metadata leaks almost as much as the photos themselves, so once a day Ambry snapshots the local SQLite database of albums, EXIF timestamps, and media hashes, compresses and encrypts it with the same AEAD key, and uploads it as one blob to the vault channel. Moving to a new phone takes signing into Telegram and entering the 24 recovery words; Ambry pulls the latest snapshot, checks its GCM tag, and rebuilds the timeline locally.',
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
          'Decrypting a 4 MB JPEG in memory takes a blink, whereas a 400 MB 4K video is a different problem once someone scrubs halfway down the ExoPlayer timeline. Writing decrypted plaintext to a temp file leaks frames onto flash storage, forces the user to wait for the full download, and burns battery.',
          'The Kotlin layer embeds a small loopback HTTP server bound only to 127.0.0.1 with a per-session token. ExoPlayer sends normal HTTP Range requests to that localhost URL. The proxy maps the byte offset to fixed-size encrypted chunk indices, pulls just those slices over the Kotlin/JNI bridge from Telegram TDLib, verifies each 128-bit GCM authentication tag in memory, and writes the plaintext bytes straight to the socket.',
          'If a single bit of ciphertext is altered or truncated in transit, GCM verification fails before corrupted data reaches the decoder. Playback starts in under two seconds on typical mobile connections because ExoPlayer only needs the MP4 moov atom and the first couple of chunks.',
        ],
      },
      {
        id: 'background-sync',
        heading: 'WorkManager deduplication and mid-range handset reality',
        paragraphs: [
          "To check recovery, use a small test album with two different images and a second copy of the first image. Interrupt the connection during upload, restart the app and let it reconnect. Compare the restored files with the originals on a second device. Count both the logical album entries and the stored objects. A progress bar reaching 100% alone cannot tell you whether restore works.",
          'Android aggressively kills background services, and MediaStore routinely re-indexes files when a user renames a folder or restores from WhatsApp. If your uploader keys off file paths, you end up encrypting and uploading the same birthday photo three times.',
          'Ambry hashes candidate files with SHA-256 before encryption and checks the local SQLite index first. Only unseen digests enter the encryption queue. Uploads run inside WorkManager jobs constrained by battery and unmetered network settings chosen by the user, with small resumable chunk checkpoints so a train tunnel or flaky Wi-Fi router does not restart a large video from zero.',
        ],
        bullets: [
          'Keep Argon2id memory limits profiled on 4 GB RAM devices so background key unlocks never crash the OS low-memory killer.',
          'Bind the local HTTP Range proxy strictly to loopback and reject requests missing the random per-launch header/path token.',
          'Never log media filenames, Telegram channel IDs, or key lengths in production crash reports.',
          'Test cold restore on a factory-reset emulator regularly so you catch snapshot format regressions before a user needs recovery.',
        ],
      },
      {
        id: 'lessons',
        heading: 'What I would do differently next time',
        paragraphs: [
          'Forking a mature Flutter codebase like Immich gave me a polished gallery grid immediately, but detangling server assumptions across dozens of Dart providers took almost as much time as writing the JNI bridge itself. If I started a similar client from scratch, I would isolate the media repository interface behind a strict local-first contract on day one and generate Kotlin-Dart Pigeon bindings early instead of wiring manual MethodChannel maps.',
          'Even with that extra refactoring work, mid-range Android phones handled client-side Argon2id derivation, SQLite indexing, and chunked AES-256-GCM video streaming without dropping frames or needing a backend server.',
        ],
      },
    ],
  },
  {
    slug: 'pure-rust-windows-11-taskbar-monitor-under-300kb',
    seoTitle: 'Windows 11 Battery Monitor in Rust (<300 KiB) | Bikash',
    title: 'How I Built a Windows 11 Battery Monitor in Pure Rust Under 300 KiB',
    subtitle: 'Replacing 150 MB Electron tray apps with Win32 GDI, DWM rounded surfaces, BLE GATT 0x2A19, and Cargo size tuning.',
    category: 'Systems & Rust',
    tone: 'gold',
    publishedIso: '2026-11-12T10:30:00+05:30',
    publishedHuman: 'November 12, 2026',
    updatedIso: '2026-12-31T13:19:00+05:30',
    readMinutes: 7,
    relatedCaseId: 'batterypulse',
    tags: ['Rust', 'Win32 API', 'BLE GATT', 'DWM', 'Windows 11'],
    summary:
      'Windows 11 hides Bluetooth battery levels inside Settings, and most tray apps bundle a Chromium runtime just to draw two digits. BatteryPulse pulls four hardware APIs into a 296.5 KiB native Rust binary that idles at ~0.35 MB of RAM.',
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
          'Windows has no single battery endpoint for peripherals. A tool that only reads Bluetooth leaves USB dongles and gamepads invisible, so each device class needs its own reader.',
          'A small Rust polling trait normalizes four sources into one device snapshot struct and sleeps on a configurable interval so CPU usage stays near zero between checks.',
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
        heading: 'Shrinking the release executable to 296.5 KiB',
        paragraphs: [
          "The v1.0.0 release on GitHub lists BatteryPulse.exe at 303,616 bytes. To check your copy in PowerShell, run (Get-Item .\\BatteryPulse.exe).Length / 1KB in the download folder. The result is 296.5 KiB. That distinction matters here because the same file measures 303.616 kB in decimal units. Compare the executable itself, excluding the source archive and debugging symbols.",
          'The release profile below favors a small executable. Keep the target architecture and Rust toolchain fixed when comparing builds. Change one setting at a time and record the resulting file size.',
        ],
        code: {
          lang: 'toml',
          caption: 'Cargo.toml release profile used to hit 296.5 KiB',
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
          text: 'Final standalone x64 executable: 296.5 KiB on disk. Idle private working set in Task Manager: ~0.35 MB RAM in one session. Memory usage varies by device and workload.',
        },
      },
      {
        id: 'tradeoffs',
        heading: 'When native Win32 beats cross-platform toolkits',
        paragraphs: [
          'Custom GDI text alignment, rounded pill hit-testing, and DPI scaling take more boilerplate than dropping a React component into Tauri or Electron, and you give up hot reload and CSS layout. In return, the app cold-starts in under 20 ms, takes 296.5 KiB on disk, and ships without a bundled browser engine to patch.',
          'I would still pick a web UI for a large productivity app, but for a small utility sitting in the taskbar 12 hours a day, writing directly against Win32 in Rust paid off.',
        ],
      },
    ],
  },
  {
    slug: 'local-first-pwa-react-dexie-indexeddb-gist-sync',
    seoTitle: '60 fps Three.js PDF Reader in React 19 PWA | Bikash',
    title: 'Keeping a Three.js 3D PDF Reader at 60 fps Inside a Local-First React 19 PWA',
    subtitle: 'State isolation, Dexie IndexedDB schemas, Document Picture-in-Picture timers, and optional GitHub Gist sync in Study Schedule.',
    category: 'Web & Performance',
    tone: 'mint',
    publishedIso: '2026-10-24T08:30:00+05:30',
    publishedHuman: 'October 24, 2026',
    updatedIso: '2026-12-31T13:19:00+05:30',
    readMinutes: 7,
    relatedCaseId: 'study',
    tags: ['React 19', 'TypeScript', 'Three.js', 'Dexie', 'IndexedDB'],
    summary:
      'Running a ticking Pomodoro clock, live analytics charts, and a WebGL 3D textbook flipbook inside one React app exposes render bottlenecks fast. Study Schedule solves that with ref-isolated WebGL state, separate Dexie IndexedDB tables, Document PiP, and optional GitHub Gist sync.',
    sections: [
      {
        id: 'local-first',
        heading: 'Why student tools should work with zero accounts',
        paragraphs: [
          'Most study apps put a login screen in front of a five-minute revision plan and hang when hostel Wi-Fi drops. Study Schedule opens straight into a working workspace stored 100 percent locally in IndexedDB, backed by a Service Worker for offline loads and no required account.',
          'Dexie wraps IndexedDB with clean Promise-based queries and versioned schema migrations. Binary PDF and EPUB blobs live in their own table separate from fast JSON workspace records (timetable slots, syllabus topics, exam countdowns, study logs, and XP achievements). That separation keeps startup reads under 15 ms even after a student drops several 80 MB textbooks into the library.',
        ],
      },
      {
        id: 'sixty-fps-bug',
        heading: 'The 1 Hz Pomodoro tick that tanked WebGL frame rate',
        paragraphs: [
          "For a repeatable comparison, open the same PDF page twice at the same zoom level. Record ten seconds of page turns with the timer paused, then repeat with it running. In the Performance panel, look for a long frame every second. A repeating spike points toward the timer update. A spike only on the first visit to each page suggests decoding or texture upload instead.",
          'My first integrated build felt sluggish the moment a user opened a textbook while running the Pomodoro timer. Every second, the timer decremented its countdown inside Zustand, which triggered a re-render across the workspace shell, including the container mounting the Three.js WebGL flipbook canvas.',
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
          'Moving the Three.js scene, shader uniforms, and PDF.js page cache into an imperative ref-driven controller fixed the stutter. Page flips stayed at 60 fps while the Pomodoro clock, streak banner, and 24-hour study chart kept updating.',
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
          'Each slice records an updatedAt timestamp and monotonic revision counter so merging changes from two devices follows deterministic conflict rules instead of overwriting yesterday’s exam notes.',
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
    seoTitle: '46-Route RBAC Clinical Logbook in Next.js | Bikash Kumar',
    title: 'Designing a 46-Route RBAC Clinical Residency Logbook with Next.js, Prisma, and PostgreSQL',
    subtitle: 'Lessons from my AIIMS Patna Emergency Medicine internship: role isolation, audit trails, review queues, and zero-error deploys.',
    category: 'Backend & Full-Stack',
    tone: 'coral',
    publishedIso: '2026-10-04T09:15:00+05:30',
    publishedHuman: 'October 4, 2026',
    updatedIso: '2026-12-31T13:19:00+05:30',
    readMinutes: 8,
    relatedCaseId: null,
    tags: ['Next.js', 'PostgreSQL', 'Prisma ORM', 'RBAC', 'TypeScript'],
    summary:
      'During my internship with the Department of Emergency Medicine at AIIMS Patna, I built a 46-route digital residency logbook tracking 300+ medical case types, with server-side RBAC guards, transactional review logs, and PDF/Excel exports.',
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
        heading: 'Enforcing RBAC in server helpers before touching Prisma',
        paragraphs: [
          'With 46 App Router pages and API routes serving Residents, Faculty Supervisors, and Department Admins, hiding buttons in React is not enough, and repeating manual role checks in every handler makes privilege-escalation bugs easy to miss.',
          'Every protected Server Action and API route calls one session-and-role guard at the top before querying Prisma. Residents can create and edit only their own draft or returned entries; Faculty can view and sign off entries assigned to their department or mentee list; Admins control the 300+ case catalog, role assignments, and department-wide audit exports.',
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
          'Different Emergency Medicine rotations record different clinical details: some procedures need airway and sedation fields, while others track supervision level or outcome codes. To avoid putting 60 nullable columns on one table, I normalized the core logbook entry (resident, rotation, category, caseTypeId, date, supervisionLevel, status) and linked optional structured attributes to typed case-category templates.',
          'Database indexes on (residentId, status), (assignedFacultyId, status), and (categoryId, performedAt) kept both the faculty review inbox and Excel/PDF summary generators fast even as thousands of entries accumulated.',
        ],
      },
      {
        id: 'exports-and-push',
        heading: 'PDF/Excel exports and web push during shift changes',
        paragraphs: [
          "A useful regression test uses two fictional residents and one supervisor. Give each resident a unique dummy entry, then export from each account. Compare the exported row IDs with the rows visible in the logbook. Repeat after changing the supervisor assignment. Check the file contents as well as the download status so a successful export cannot hide an incorrect scope.",
          'Hospital departments still need formatted printouts for university audits and accreditation packets. Server-side Excel and PDF generation compiles each resident’s totals per category straight from aggregated PostgreSQL queries so column sums always match the live dashboard.',
          'Adding web push notifications meant faculty did not have to keep refreshing the review inbox after night shifts, while residents got an instant nudge whenever a supervisor requested a correction before submission deadlines.',
        ],
        bullets: [
          'Wrap status changes and audit-log writes inside prisma.$transaction so approval state never drifts from history.',
          'Keep TypeScript strict mode and `next build` green on every PR; catching a schema mismatch in CI beats finding it during a hospital demo.',
          'Paginate and filter admin tables on the server from the start instead of sending every row to the browser.',
        ],
      },
    ],
  },
  {
    slug: 'google-play-community-app-rbac-qr-passes',
    seoTitle: 'Shipping a Community Android App & QR Passes | Bikash',
    title: 'Shipping a Community Android App to Google Play with RBAC Directories and QR Event Passes',
    subtitle: 'What it took to launch MYS Connect for 500+ verified members across 12 Ranchi chapters and pass Play Console review.',
    category: 'Mobile & Product',
    tone: 'butter',
    publishedIso: '2026-09-19T11:00:00+05:30',
    publishedHuman: 'September 19, 2026',
    updatedIso: '2026-12-31T13:19:00+05:30',
    readMinutes: 8,
    relatedCaseId: 'mys-connect',
    tags: ['Android', 'Google Play', 'Next.js', 'PostgreSQL', 'QR Passes'],
    summary:
      'Replacing scattered WhatsApp groups for Maheshwari Yuva Sangathan, Ranchi meant pairing a straightforward Android app with verified donor lookup, signed QR entry passes, and Google Play compliance.',
    sections: [
      {
        id: 'moving-off-whatsapp',
        heading: 'When WhatsApp groups stop working for 500+ members',
        paragraphs: [
          'Before MYS Connect, Maheshwari Yuva Sangathan (Ranchi) ran 12 city chapters mostly over WhatsApp groups. Good-morning forwards buried urgent blood donation requests, newcomers had no reliable directory to verify members, and large community events created slow paper-list bottlenecks at the check-in desk.',
          'We shipped two parts: an Android app published on Google Play for members, and a Next.js web admin dashboard at admin.mysranchi.in for chapter officers managing approvals, events, and announcements. Both talk to the same PostgreSQL database so an approval click in the browser unlocks directory access on the member’s phone seconds later.',
          'Early user interviews with chapter volunteers shaped almost every UI choice. Older family members preferred larger typography and plain Hindi/English labels over icon-only toolbars, while chapter secretaries wanted a single dashboard queue where they could verify new registrations without switching between Google Forms and spreadsheets.',
        ],
      },
      {
        id: 'public-vs-verified',
        heading: 'Separating public discovery from verified donor data',
        paragraphs: [
          'Locking every screen behind login turns away prospective members, while leaving phone numbers and blood-group records public exposes them to scrapers and spam.',
          'In MYS Connect, public screens only show general organization info, public announcements, and upcoming events. The 500+ member directory and the 10K+ emergency blood donor lookup sit strictly behind verified RBAC permissions. New signups land in a pending queue inside admin.mysranchi.in, where chapter admins verify identity before unlocking directory search.',
          'At the database layer, every directory query filters by both membership status and chapter scope on the server. A pending account can edit its own profile and view public notices, but any API call to the member directory or blood-donor phone endpoints returns HTTP 403 until a chapter admin marks the account verified and writes an audit row recording who approved it.',
          'For blood donor lookups, we also added an availability cooldown flag and explicit donor opt-in toggle. When someone donates blood, they can mark themselves unavailable for 90 days so frantic family members calling at 2 AM only see donors who can actually help right now.',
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
          "A gate rehearsal needs two phones and a test pass. Scan the same pass at both entrances while offline, then reconnect in reverse order. Two disconnected devices cannot know what the other has accepted. Decide in advance which scans need a live check and how staff should resolve duplicates after sync. Keep test data separate from actual attendance.",
          'At a crowded community hall, mobile data drops right when 300 attendees arrive in the same 20 minutes. Paper lists cause arguments and duplicate entries; online-only QR lookups stall on loading spinners.',
          'Each digital pass encodes a compact signed token containing the event ID, member ID, pass version, and an HMAC-SHA256 signature. Volunteer gate scanners verify the signature immediately, check a local in-memory set of already-scanned pass IDs to block duplicate entry attempts, and sync check-in timestamps back to PostgreSQL in small batches as signal recovers.',
          'Showing a full-screen green banner for valid entry, amber for an already-used pass with the original check-in timestamp, and red for an invalid token meant volunteers could process a line of 300 guests without squinting at tiny toast alerts or searching spreadsheets.',
        ],
        code: {
          lang: 'ts',
          caption: 'Compact HMAC-signed event pass payload verified at the gate',
          content: `export interface GatePassPayload {
  ev: string;   // event ID (e.g. "holi-milan-2026")
  uid: string;  // verified member ID
  v: number;    // pass revision for re-issue invalidation
}

export function verifyGateToken(raw: string, secret: string): GatePassPayload | null {
  const [bodyB64, sigHex] = raw.split('.');
  if (!bodyB64 || !sigHex) return null;
  const expected = hmacSha256Hex(bodyB64, secret);
  if (!timingSafeEqualHex(expected, sigHex)) return null;
  return JSON.parse(decodeBase64Url(bodyB64)) as GatePassPayload;
}`,
        },
        paragraphsAfter: [
          'Including a pass revision number inside the signed payload also solved a sneaky operational issue: if an admin revokes or re-issues a family pass after a phone change, bumping the revision invalidates old screenshots without requiring a full re-download of the guest list.',
        ],
      },
      {
        id: 'play-console',
        heading: 'Passing Google Play review without surprises',
        paragraphs: [
          'Getting approved on Google Play meant matching our Data Safety declarations to every transitive SDK dependency, adding runtime notification prompts for Android 13+, and hosting a public privacy policy alongside an account-deletion flow.',
          'One lesson that saved us days in review was declaring exact phone-number and profile-photo collection purposes upfront and keeping the account-deletion form reachable both inside the Android settings screen and on the public web domain. Play reviewers test both paths during initial submission and major version updates.',
          'Splitting push notifications into chapter-level and blood-group topics also turned out to be essential. When people only receive alerts that match their city chapter or urgent needs they opted into, they keep notifications enabled instead of muting the entire app.',
        ],
        bullets: [
          'Audit every transitive Android SDK before filling out the Google Play Data Safety form.',
          'Keep both in-app and web-accessible account deletion URLs live before submitting to Play Console.',
          'Use topic-scoped push broadcasts so community members do not suffer alert fatigue.',
          'Give non-technical admins large, unmistakable approval and gate-scan controls in the web console.',
        ],
      },
    ],
  },
  {
    slug: 'interactive-math-simulators-typescript-vite',
    seoTitle: '75 Formula Solvers & Math Simulators in TS | Bikash',
    title: 'Building 75 Bilingual Formula Solvers and Live Math Simulators in TypeScript',
    subtitle: 'How BCA Dojo turns static statistics PDFs into touch-friendly browser labs with Vite code splitting.',
    category: 'EdTech & Frontend',
    tone: 'sky',
    publishedIso: '2026-12-06T09:00:00+05:30',
    publishedHuman: 'December 6, 2026',
    updatedIso: '2026-12-31T13:19:00+05:30',
    readMinutes: 8,
    relatedCaseId: 'bca-dojo',
    tags: ['TypeScript', 'React', 'Vite', 'EdTech', 'Canvas'],
    summary:
      'Most college students revise quantitative subjects from static PDFs. BCA Dojo replaces those PDFs with deterministic browser simulators and 75 English/Hinglish formula solvers split cleanly across Vite chunks.',
    sections: [
      {
        id: 'why-simulators',
        heading: 'Why scanned notes fail quantitative subjects',
        paragraphs: [
          'During BCA coursework, subjects like Data Science, Time Series Analysis, Analytical Visualization, and Quantitative Techniques punish passive reading. You can memorize the formula for ordinary least squares slope β₁ and still have zero intuition for why a single outlier yanks the fitted line sideways or crashes R².',
          'I built BCA Dojo so students can poke directly at the math in their browser with no login wall or fee, even on a phone screen during a bus ride or right before a lab viva. Every chapter pairs short conceptual notes with a live simulator or calculator right beside the derivation so you never have to switch between a PDF viewer and a separate calculator app.',
          'Writing explanations in both standard university English and conversational Hinglish came straight from watching classmates study for semester exams. Students have to write formal English definitions on the answer sheet, but they grasp what variance, autocorrelation, or a p-value actually means much faster when the intuition is explained in everyday Hinglish.',
        ],
      },
      {
        id: 'solver-contract',
        heading: 'One strict contract for 75 bilingual formula solvers',
        paragraphs: [
          'Writing five calculators by hand is manageable, but across 75 solvers covering correlation, moving averages, probability distributions, hypothesis tests, and matrix operations, inconsistent inputs and rounding edge cases quickly get out of hand.',
          'Standardizing a single typed solver interface fixed that. Every solver declares its input fields, validates edge cases upfront (zero variance, empty arrays, mismatched X/Y lengths, negative degrees of freedom), outputs step-by-step intermediate arithmetic in the exact order students write answers in university exams, and pairs clean English definitions with plain Hinglish explanations.',
          'Parsing comma- or space-separated number lists also turned out to be worth centralizing in one helper. On mobile keyboards, students often type trailing commas, extra spaces, or accidental line breaks when copying sample datasets from WhatsApp notes. Normalizing input strings once before validation eliminated almost every false syntax error across all 75 calculators.',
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
        paragraphsAfter: [
          'Every solver also carries a small deterministic test fixture with a known textbook problem and expected intermediate sums (Σx, Σy, Σxy, x̄, and final rounded value). Running those fixtures in Node catches floating-point regressions immediately whenever a shared math helper changes.',
        ],
      },
      {
        id: 'touch-ols',
        heading: 'Keeping the OLS Residual Minimizer smooth on budget phones',
        paragraphs: [
          "Try the points (1, 2), (2, 4) and (3, 6). With slope 2 and intercept 0 the squared error is zero. Move the intercept to 1 and all three predictions overshoot by one, giving a sum of squared errors of 3. If the chart reports 1, it is showing the mean instead of the sum. This tiny dataset checks both the arithmetic and the label.",
          'Dragging a regression line is straightforward with a mouse, but on a mid-range Android phone touch drags often scroll the page instead of moving a scatter point. Setting touch-action: none on the plot surface, listening to unified Pointer Events with setPointerCapture, batching recomputations inside requestAnimationFrame, and drawing onto a DPR-scaled canvas kept squared-error boxes, slope β₁, intercept β₀, and R² running at 60 fps.',
          'Canvas sharpness on high-DPI mobile screens requires multiplying the backing buffer dimensions by window.devicePixelRatio while keeping CSS width and height fixed, then scaling the 2D drawing context once per resize. Without that step, axis ticks and residual labels look blurry on 3x Android screens.',
          'We also gave each draggable scatter point a generous 22 px hit radius on coarse touch pointers even though the drawn dot is only 6 px wide. That small adjustment stopped students from missing points with their thumbs while testing how leverage points distort the fitted slope.',
        ],
      },
      {
        id: 'vite-splitting',
        heading: 'Code-splitting 6 semesters and winning organic search',
        paragraphs: [
          'Bundling six semesters of notes, Python lab walkthroughs, quizzes, and 75 solvers into one JS file would crush first-load time on campus networks. Dynamic imports per semester and subject track in Vite mean a student revising Time Series only downloads the code for that module, keeping the initial shell light even as new semesters and formula labs get added.',
          'Because all math executes locally in TypeScript with zero API round-trips, every solver works offline once the chunk is cached and responds instantaneously as you type new sample values. That also keeps hosting costs at zero on static edge infrastructure.',
          'With clean per-topic URLs, semantic headings, and JSON-LD structured data, students searching for a specific BCA formula land directly on the working solver instead of a PDF download page.',
        ],
        bullets: [
          'Show intermediate steps (Σx, Σy, Σxy, x̄) instead of jumping straight to the final decimal.',
          'Guard every division against zero variance and explain the invalid input in plain language.',
          'Use Pointer Events with touch-action: none and a larger touch hit target on interactive math canvases.',
          'Split subjects at the route level in Vite so adding Semester 6 never slows down Semester 1.',
        ],
      },
    ],
  },
  {
    slug: 'edge-first-nextjs-cloudflare-workers-local-seo',
    seoTitle: 'Edge Next.js on Cloudflare Workers & Local SEO | Bikash',
    title: 'Replacing Slow CMS Sites and 15 MB PDF Menus with Edge-Deployed Next.js and Local SEO',
    subtitle: 'Practical performance and conversion lessons from building Essencea Unisex Salon and Oasis Cafe & Restro in Patna.',
    category: 'Edge & SEO',
    tone: 'mint',
    publishedIso: '2026-10-15T10:00:00+05:30',
    publishedHuman: 'October 15, 2026',
    updatedIso: '2026-12-31T13:19:00+05:30',
    readMinutes: 8,
    relatedCaseId: 'essencea',
    tags: ['Next.js', 'Cloudflare Workers', 'Schema.org', 'Core Web Vitals'],
    summary:
      'Local salons and restaurants lose visitors when Instagram and Google Maps links open slow WordPress templates or huge PDF menus. Edge hosting, strict WebP image budgets, and structured JSON-LD fix the load time and make booking one tap away.',
    sections: [
      {
        id: 'real-local-traffic',
        heading: 'How local customers actually browse your website',
        paragraphs: [
          'Almost every visitor to a local salon or restaurant website arrives from two places: Google Maps directions or an Instagram bio link on their phone. They want three answers in under five seconds: what you offer, roughly how much it costs, and how to book a slot or table right now.',
          'When I built Essencea Unisex Salon (essencea.in) and Oasis Cafe & Restro (oasisrestro.in) in Patna, both businesses were replacing the usual local-site problems: WordPress themes loaded with a dozen unused plugins and 15 MB scanned PDF menus that made visitors pinch-and-zoom on a phone screen until they gave up.',
          'Mobile visitors opening a link from Instagram inside an in-app browser are especially unforgiving. In-app webviews often start with a cold cache, block heavy popups awkwardly, and lose impatient shoppers if the hero section stays blank for three seconds while waiting on an overseas origin server.',
        ],
      },
      {
        id: 'edge-and-assets',
        heading: 'Edge delivery and strict WebP image budgets',
        paragraphs: [
          "To separate image weight from cache effects, open the menu twice with browser caching disabled. Compare the transferred bytes, time to first byte and CF-Cache-Status for the same image URL. A fast second response with an equally large payload still costs a first-time visitor mobile data. Check the image dimensions against the actual menu width before changing cache settings.",
          'Deploying Essencea as a lean Next.js 16 app on Cloudflare Workers serves pages directly from Indian edge locations without origin cold starts. For Oasis Cafe & Restro, keeping the 250+ dish menu as typed client-side data gives instant category switching and search across Tandoor, North Indian, Chinese, South Indian, Pasta, and shakes without loading a single PDF.',
          'Structuring the restaurant menu as clean TypeScript data also makes price updates safe and fast. Instead of asking a designer to re-export a 14-page PDF every time paneer tikka prices change or a seasonal mocktail gets added, updating one data file updates search, category filters, and mobile pricing cards in one deploy.',
          'Unoptimized photography is usually what wrecks Core Web Vitals on local business sites. Every hero photo, bridal look, and overhead dish shot gets resized to its display breakpoints, encoded as WebP, and given explicit width and height attributes in HTML so Cumulative Layout Shift stays at zero while images decode. Above-the-fold hero images get fetchpriority="high", while gallery grids below the fold stay lazy-loaded.',
        ],
      },
      {
        id: 'schema-and-conversion',
        heading: 'LocalBusiness and Restaurant JSON-LD that pays off',
        paragraphs: [
          'Search engines should not have to guess where a business is located or when it opens. Embedding accurate LocalBusiness schema for Essencea and Restaurant schema for Oasis (exact street address on Boring Road, coordinates, opening hours, price range, and service categories) paired with crisp Open Graph preview images gives both Google results and WhatsApp link shares accurate hours, location, and previews.',
          'Consistency between Google Business Profile and on-site JSON-LD matters more than clever copy. Keeping the business name, street address, phone number, and opening hours identical across Maps, footer text, and structured data prevents search engines from splitting local authority across duplicate listings.',
        ],
        code: {
          lang: 'json',
          caption: 'Minimal Restaurant JSON-LD block used for local Boring Road discovery',
          content: `{
  "@context": "https://schema.org",
  "@type": "Restaurant",
  "name": "Oasis Cafe & Restro",
  "url": "https://oasisrestro.in/",
  "servesCuisine": ["North Indian", "Tandoor", "Chinese", "South Indian", "Cafe"],
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Boring Road",
    "addressLocality": "Patna",
    "addressRegion": "BR",
    "addressCountry": "IN"
  }
}`,
        },
        paragraphsAfter: [
          'Essencea skips 10-field booking forms and puts pre-filled WhatsApp and click-to-call buttons right on each service and bridal card. When someone taps a bridal makeup package, WhatsApp opens with the exact package name pre-filled so the salon desk gets a qualified lead in one tap. Oasis keeps Reserve Table and Student/Party offer cards right next to the menu sections people scroll through, making group bookings obvious for college crowds and families.',
        ],
        bullets: [
          'Drop unnecessary third-party scripts; one bloated chat widget can double Time to Interactive on mobile.',
          'Lock explicit width and height attributes on every dish and salon image to keep CLS at 0.',
          'Keep phone number, map directions, and booking CTA reachable in one tap from every viewport.',
          'Treat WhatsApp link previews (og:title, og:description, 1200×630 og:image) as part of the storefront.',
        ],
      },
    ],
  },
  {
    slug: 'migrating-static-portfolio-github-pages-to-cloudflare-pages',
    seoTitle: 'Vite 8 Pre-Rendering & Cloudflare Pages SEO | Bikash',
    title: 'Fixing SPA Indexing Issues in Vite 8 and Migrating from GitHub Pages to Cloudflare Pages',
    subtitle: 'How a custom build-time pre-render plugin, ISO-8601 JSON-LD, and clean trailing-slash URLs solved Google Search Console coverage errors.',
    category: 'DevOps & SEO',
    tone: 'cobalt',
    publishedIso: '2026-12-18T14:00:00+05:30',
    publishedHuman: 'December 18, 2026',
    updatedIso: '2026-12-31T13:19:00+05:30',
    readMinutes: 8,
    relatedCaseId: null,
    tags: ['Vite 8', 'Cloudflare Pages', 'Technical SEO', 'JSON-LD'],
    summary:
      'Client-rendered query-param routes (?project=ambry) leave Googlebot seeing empty duplicate HTML. A Vite closeBundle pre-render plugin, ISO-8601 JSON-LD, and a clean DNS cutover to Cloudflare Pages fixed indexing on vikashin.tech.',
    sections: [
      {
        id: 'gsc-problem',
        heading: 'What Google Search Console actually flagged',
        paragraphs: [
          'Earlier versions of this portfolio served every project case study through a single shell file: /case.html?project=ambry, /case.html?project=study, and so on. That worked visually for humans running JavaScript, but in raw Wave-1 HTML every URL returned the same empty <h1>, the same <title>, and a hardcoded canonical pointing back to /case.html.',
          'Search Console grouped some URLs under "Crawled - currently not indexed" and others under "Discovered - currently not indexed". These labels describe the state of each URL. They do not establish why Google made that decision or whether a page will be indexed later.',
          'On top of that, ProfilePage JSON-LD used date-only strings like "2026-12-08" instead of full ISO-8601 timestamps with timezone offsets, triggering two non-critical structured data errors in the Profile Page enhancement report.',
        ],
      },
      {
        id: 'vite-prerender',
        heading: 'Zero-framework static pre-rendering in Vite closeBundle',
        paragraphs: [
          "For example, fetch /case/ambry/ and /case/study/ directly and compare their HTML before JavaScript runs. Each response should contain its own title, canonical URL and project description. Then request a made-up path and check for a 404. An attractive error screen served with a success status can disguise a routing mistake.",
          'I did not want to rewrite a lightweight Vite portfolio into a heavy SSR framework just to output static HTML. Instead, I wrote a small Node plugin (scripts/seo-prerender.js) that runs in Vite’s closeBundle hook right after asset bundling completes.',
          'In Vite 8 (Rolldown), generating extra HTML files inside generateBundle can collide with asset emission order, whereas running in closeBundle lets the plugin read the final hashed dist/index.html and dist/case.html directly from disk after bundling has finished.',
          'The plugin reads the compiled dist/index.html, injects pre-rendered markup from the same pure renderer functions used in the browser, extracts the hashed /assets/*.css stylesheet tags, and emits standalone HTML pages for every route (/case/<id>/index.html, /about/index.html, /blog/<slug>/index.html, /contact/index.html, and the legal pages). Legacy /case.html?project=<id> stays around strictly as a noindex redirector so old backlinks keep working.',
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
          'I also added a post-build Node verification script to check every file in dist/ before pushing: it confirms zero empty data-render or data-cs slots, parses every JSON-LD script block as strict JSON, verifies every sitemap.xml URL maps to a real file on disk, and checks that AdSense scripts never leak onto noindex, 404, contact, or legal pages.',
        ],
      },
      {
        id: 'cf-pages-cutover',
        heading: 'Moving the apex domain from GitHub Pages to Cloudflare Pages',
        paragraphs: [
          'Switching hosts without breaking subdomains or email routing requires listing every DNS record before deleting anything. On vikashin.tech, only the four GitHub Pages apex A records (185.199.108-111.153) and the www CNAME were replaced with proxied CNAMEs pointing to vikashintech.pages.dev.',
          'All subdomain records (ambry, study, bca, contact), Cloudflare Email Routing MX records, DKIM/DMARC/SPF TXT records, and Google Search Console verification TXT records remained completely untouched. Once the Pages build passed on Node 22 and returned HTTP 200 across valid routes and HTTP 404 on unknown paths, I removed the old GitHub Pages workflow, CNAME, and .nojekyll files and disabled GitHub Pages in the repository settings.',
          'One subtle Cloudflare Pages behavior worth checking right after cutover is automatic .html stripping: requests to /case.html receive an HTTP 308 redirect to /case, while directory routes like /case/ambry/ and /blog/ serve HTTP 200 directly with zero redirect hops. Changing the user agent can reveal differences in responses. Only verified request logs can show what the real crawlers received.',
        ],
        bullets: [
          'Match sitemap.xml trailing slashes exactly to your host’s canonical redirect behavior to avoid 301 chains.',
          'Keep AdSense scripts strictly off noindex redirect stubs, 404 screens, and empty utility pages.',
          'Always snapshot existing MX, SPF, DKIM, and site-verification TXT records before modifying apex DNS.',
          'Verify live HTTP status codes with both Googlebot and Mediapartners-Google user agents right after DNS cutover.',
          'Use cache-busted OG image URLs (?v=3) and LinkedIn Post Inspector whenever redesigning social preview cards.',
        ],
      },
    ],
  },
];

export const getBlogPostBySlug = (slug) => blogPosts.find((p) => p.slug === slug);
