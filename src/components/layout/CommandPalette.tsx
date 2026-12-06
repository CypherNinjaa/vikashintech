"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  FlaskConical,
  FolderKanban,
  Home,
  Layers,
  Palette,
  Search,
  Terminal,
  User,
  Volume2,
  VolumeX,
} from "lucide-react";
import { site } from "@/lib/site";
import { projects } from "@/lib/projects";
import {
  applyThemeWithTransition,
  readStoredTheme,
  THEME_ORDER,
  type ThemeMode,
} from "@/lib/motion";
import {
  isSoundEnabled,
  playClickSound,
  setSoundEnabled,
} from "@/lib/sound";

const navigateItems = [
  { label: "Home", href: "/", icon: Home, keywords: ["index", "start"] },
  {
    label: "Projects",
    href: "/work",
    icon: FolderKanban,
    keywords: ["work", "portfolio", "case studies"],
  },
  {
    label: "Interactive Lab",
    href: "/lab",
    icon: FlaskConical,
    keywords: ["experiments", "demos", "sandbox"],
  },
  {
    label: "About",
    href: "/about",
    icon: User,
    keywords: ["bio", "stack", "profile"],
  },
  {
    label: "Plain-text brief",
    href: "/md",
    icon: Terminal,
    keywords: ["markdown", "llms", "raw", "plain text"],
  },
  {
    label: "Resume",
    href: "/resume",
    icon: FileText,
    keywords: ["cv", "print", "pdf"],
  },
] as const;

async function copyEmailToClipboard(email: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(email);
      return true;
    } catch {
      // Fallback below
    }
  }

  if (typeof document === "undefined") return false;

  const textarea = document.createElement("textarea");
  textarea.value = email;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "-9999px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);

  try {
    textarea.focus();
    textarea.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

function subscribeTheme(callback: () => void) {
  window.addEventListener("vikash:theme-changed", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("vikash:theme-changed", callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot(): ThemeMode {
  return readStoredTheme();
}

function getServerThemeSnapshot(): ThemeMode {
  return "light";
}

function subscribeSound(callback: () => void) {
  window.addEventListener("vikash:sound-changed", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("vikash:sound-changed", callback);
    window.removeEventListener("storage", callback);
  };
}

function getSoundSnapshot(): boolean {
  return isSoundEnabled();
}

function getServerSoundSnapshot(): boolean {
  return false;
}

const itemClassName =
  "flex cursor-pointer select-none items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-sm text-[var(--text-secondary)] transition-[background-color,color] duration-75 data-[selected=true]:bg-[var(--accent-soft)] data-[selected=true]:text-[var(--accent)]";

const groupClassName =
  "[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-[var(--text-muted)]";

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [copiedFeedback, setCopiedFeedback] = useState(false);

  const currentTheme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  const soundEnabled = useSyncExternalStore(
    subscribeSound,
    getSoundSnapshot,
    getServerSoundSnapshot,
  );

  const copyTimerRef = useRef<number | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const closePalette = useCallback(() => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
    setCopiedFeedback(false);
    setOpen(false);
    setSearch("");
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => {
          if (!prev) {
            previouslyFocusedRef.current =
              document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
            return true;
          }
          setSearch("");
          setCopiedFeedback(false);
          return false;
        });
      }
    };

    const handleOpenEvent = () => {
      previouslyFocusedRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setOpen(true);
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    window.addEventListener("vikash:open-cmdk", handleOpenEvent);

    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
      window.removeEventListener("vikash:open-cmdk", handleOpenEvent);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) {
      previouslyFocusedRef.current?.focus();
      previouslyFocusedRef.current = null;
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePalette();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [open, closePalette]);

  const handleNavigate = useCallback(
    (href: string) => {
      playClickSound("tick");
      closePalette();
      router.push(href);
    },
    [closePalette, router],
  );

  const handleCopyEmail = useCallback(async () => {
    const ok = await copyEmailToClipboard(site.email);
    if (!ok) return;

    playClickSound("confirm");
    setCopiedFeedback(true);

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedFeedback(false);
      closePalette();
      copyTimerRef.current = null;
    }, 700);
  }, [closePalette]);

  const handleCycleTheme = useCallback(() => {
    const active = readStoredTheme();
    const index = THEME_ORDER.indexOf(active);
    const next = THEME_ORDER[(index + 1) % THEME_ORDER.length];

    playClickSound("soft");
    applyThemeWithTransition(next, {
      x: window.innerWidth / 2,
      y: Math.min(window.innerHeight * 0.2, 160),
    });
    closePalette();
  }, [closePalette]);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled(!soundEnabled);
    closePalette();
  }, [soundEnabled, closePalette]);

  const handleOpenExternal = useCallback(
    (url: string) => {
      playClickSound("tick");
      window.open(url, "_blank", "noopener,noreferrer");
      closePalette();
    },
    [closePalette],
  );

  if (!open) return null;

  const nextTheme =
    THEME_ORDER[(THEME_ORDER.indexOf(currentTheme) + 1) % THEME_ORDER.length];

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh] sm:pt-[14vh]"
      role="presentation"
    >
      <div
        aria-hidden="true"
        onClick={closePalette}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-[560px] overflow-hidden rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-dialog)]"
      >
        <Command label="Command palette" loop>
          <div className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-4">
            <Search
              className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <Command.Input
              autoFocus
              value={search}
              onValueChange={setSearch}
              placeholder="Jump to a page, project, or action..."
              className="h-12 w-full bg-transparent text-[0.9375rem] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            <button
              type="button"
              onClick={closePalette}
              aria-label="Close command palette"
              className="pressable type-mono-telemetry shrink-0 cursor-pointer rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-1.5 py-0.5 text-[11px] leading-none text-[var(--text-muted)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--border-strong)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
            >
              <span aria-hidden="true">Esc</span>
            </button>
          </div>

          <Command.List className="max-h-[min(60vh,420px)] overflow-y-auto p-2">
            <Command.Empty className="py-10 text-center text-sm text-[var(--text-muted)]">
              No matching pages, projects, or actions.
            </Command.Empty>

            <Command.Group heading="Navigate" className={groupClassName}>
              {navigateItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Command.Item
                    key={item.href}
                    value={item.label}
                    keywords={[...item.keywords, item.href]}
                    onSelect={() => handleNavigate(item.href)}
                    className={itemClassName}
                  >
                    <span className="flex items-center gap-2.5 font-medium">
                      <Icon
                        className="h-4 w-4 shrink-0 opacity-80"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </span>
                    <span className="type-mono-telemetry text-xs opacity-70">
                      {item.href}
                    </span>
                  </Command.Item>
                );
              })}
            </Command.Group>

            <Command.Group heading="Projects" className={groupClassName}>
              {projects.map((project) => (
                <Command.Item
                  key={project.slug}
                  value={`${project.name} ${project.shortName}`}
                  keywords={[
                    project.slug,
                    project.platform,
                    ...(project.liveDomain ? [project.liveDomain] : []),
                    ...project.stack,
                  ]}
                  onSelect={() => handleNavigate(`/work/${project.slug}`)}
                  className={itemClassName}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Layers
                      className="h-4 w-4 shrink-0 opacity-80"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span className="truncate font-medium">{project.name}</span>
                  </span>
                  <span className="type-mono-telemetry shrink-0 text-xs opacity-70">
                    {project.liveDomain ?? project.commitsLabel}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Actions" className={groupClassName}>
              <Command.Item
                value="Copy email"
                keywords={["email", "contact", "mail", site.email]}
                onSelect={handleCopyEmail}
                className={itemClassName}
              >
                <span className="flex items-center gap-2.5 font-medium">
                  {copiedFeedback ? (
                    <Check
                      className="h-4 w-4 shrink-0 text-[var(--status-live)]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy
                      className="h-4 w-4 shrink-0 opacity-80"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                  <span>{copiedFeedback ? "Copied email" : "Copy email"}</span>
                </span>
                <span className="type-mono-telemetry text-xs opacity-70">
                  {copiedFeedback ? "copied!" : site.email}
                </span>
              </Command.Item>

              <Command.Item
                value="Cycle theme"
                keywords={[
                  "theme",
                  "light",
                  "dark",
                  "blue",
                  "blueprint",
                  "appearance",
                  "mode",
                ]}
                onSelect={handleCycleTheme}
                className={itemClassName}
              >
                <span className="flex items-center gap-2.5 font-medium">
                  <Palette
                    className="h-4 w-4 shrink-0 opacity-80"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Cycle theme ({currentTheme} → {nextTheme})</span>
                </span>
                <span className="type-mono-telemetry text-xs opacity-70">
                  light / dark / blue
                </span>
              </Command.Item>

              <Command.Item
                value="Toggle sound effects"
                keywords={["sound", "audio", "mute", "click", "sfx"]}
                onSelect={handleToggleSound}
                className={itemClassName}
              >
                <span className="flex items-center gap-2.5 font-medium">
                  {soundEnabled ? (
                    <Volume2
                      className="h-4 w-4 shrink-0 opacity-80"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : (
                    <VolumeX
                      className="h-4 w-4 shrink-0 opacity-80"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                  <span>Toggle sound effects</span>
                </span>
                <span className="type-mono-telemetry text-xs opacity-70">
                  {soundEnabled ? "on" : "off"}
                </span>
              </Command.Item>

              <Command.Item
                value="Open GitHub"
                keywords={[
                  "github",
                  "code",
                  "repos",
                  site.socials.github.handle,
                ]}
                onSelect={() => handleOpenExternal(site.socials.github.url)}
                className={itemClassName}
              >
                <span className="flex items-center gap-2.5 font-medium">
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 opacity-80"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Open GitHub</span>
                </span>
                <span className="type-mono-telemetry text-xs opacity-70">
                  {site.socials.github.handle}
                </span>
              </Command.Item>

              <Command.Item
                value="Open LinkedIn"
                keywords={[
                  "linkedin",
                  "profile",
                  "social",
                  site.socials.linkedin.handle,
                ]}
                onSelect={() => handleOpenExternal(site.socials.linkedin.url)}
                className={itemClassName}
              >
                <span className="flex items-center gap-2.5 font-medium">
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 opacity-80"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Open LinkedIn</span>
                </span>
                <span className="type-mono-telemetry text-xs opacity-70">
                  {site.socials.linkedin.handle}
                </span>
              </Command.Item>

              <Command.Item
                value="Open X"
                keywords={["x", "twitter", "social", site.socials.x.handle]}
                onSelect={() => handleOpenExternal(site.socials.x.url)}
                className={itemClassName}
              >
                <span className="flex items-center gap-2.5 font-medium">
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 opacity-80"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Open X</span>
                </span>
                <span className="type-mono-telemetry text-xs opacity-70">
                  {site.socials.x.handle}
                </span>
              </Command.Item>
            </Command.Group>
          </Command.List>

          <div className="flex items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-4 py-2 text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <kbd className="type-mono-telemetry rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 py-0.5 text-[10px] leading-none">
                  ↑↓
                </kbd>
                <span>Navigate</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <kbd className="type-mono-telemetry rounded-[5px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 py-0.5 text-[10px] leading-none">
                  ↵
                </kbd>
                <span>Select</span>
              </span>
            </div>
            <span role="status" aria-live="polite">
              {copiedFeedback ? `Copied ${site.email}` : site.brand}
            </span>
          </div>
        </Command>
      </div>
    </div>
  );
}
