"use client";

import { useCallback, useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Command } from "cmdk";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Folder,
  Moon,
  Sun,
} from "lucide-react";

import {
  GitHubMark,
  LinkedInMark,
  XMark,
} from "@/components/icons/brands";

import { navigation, site } from "@/data/site";
import { projects } from "@/data/projects";
import { wipeTheme } from "@/lib/theme-wipe";

/**
 * ⌘K palette.
 *
 * Keyboard-driven navigation across pages, projects and actions. The point is
 * not decoration — it is genuinely the fastest way to move around the site, and
 * an engineer who lands here will try it.
 */

const ICON = "size-3.5 shrink-0 text-faint";

export function CommandPalette() {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  /* ── Shortcuts ─────────────────────────────────────────────────────────── */

  useEffect(() => {
    function isTypingTarget(target: EventTarget | null) {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable
      );
    }

    function onKeyDown(event: KeyboardEvent) {
      // ⌘K / Ctrl+K — works even from inside an input.
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((prev) => !prev);
        return;
      }

      // `/` is a convenience, so it must not hijack actual typing.
      if (event.key === "/" && !isTypingTarget(event.target)) {
        event.preventDefault();
        setOpen(true);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  /* ── Actions ───────────────────────────────────────────────────────────── */

  // Each action closes the palette first, so focus returns before we navigate.
  const run = useCallback((action: () => void) => {
    setOpen(false);
    action();
  }, []);

  /**
   * Navigate. This is a single-page site, so most targets are in-page anchors —
   * `router.push("#projects")` does not reliably scroll, so hashes are handled
   * with `scrollIntoView` instead and the URL updated separately.
   */
  const go = useCallback(
    (href: string) =>
      run(() => {
        if (href.startsWith("#")) {
          const id = href.slice(1);
          const node =
            id === "top" ? document.body : document.getElementById(id);
          node?.scrollIntoView({ behavior: "smooth", block: "start" });
          // Keep the address bar honest without triggering a navigation.
          window.history.replaceState(null, "", href === "#top" ? "/" : href);
          return;
        }
        router.push(href);
      }),
    [router, run],
  );

  const openExternal = useCallback(
    (href: string) =>
      run(() => window.open(href, "_blank", "noopener,noreferrer")),
    [run],
  );

  const toggleTheme = useCallback(() => {
    const isDark = resolvedTheme === "dark";
    setOpen(false);
    // Centre-origin wipe: a keyboard action has no cursor position to expand from.
    wipeTheme(null, () => flushSync(() => setTheme(isDark ? "light" : "dark")));
  }, [resolvedTheme, setTheme]);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can be blocked by permissions; fall back to a mail client
      // rather than failing silently with no feedback.
      window.location.href = `mailto:${site.email}`;
    }
  }, []);

  return (
    <Command.Dialog
      open={open}
      onOpenChange={setOpen}
      label="Command palette"
      // cmdk filters on an item's text; `value` keeps matches stable per item.
      className="fixed inset-0 z-100 flex items-start justify-center p-4 pt-[12vh]"
    >
      {/* Overlay. Clicking it closes, so it is a button for pointer users and
          hidden from the a11y tree — Escape is the keyboard affordance. */}
      <button
        type="button"
        aria-hidden
        tabIndex={-1}
        onClick={() => setOpen(false)}
        className="fixed inset-0 cursor-default bg-bg/70 backdrop-blur-sm"
      />

      <div className="relative w-full max-w-lg overflow-hidden rounded border border-line bg-card shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4">
          <Command.Input
            placeholder="Search pages, work, actions…"
            className="h-12 w-full bg-transparent text-sm text-text outline-none placeholder:text-faint"
          />
          <kbd className="shrink-0 font-mono text-[0.625rem] uppercase tracking-[0.1em] text-faint">
            Esc
          </kbd>
        </div>

        <Command.List className="max-h-[min(60vh,24rem)] overflow-y-auto overscroll-contain p-2">
          <Command.Empty className="px-3 py-8 text-center text-sm text-muted">
            No matches.
          </Command.Empty>

          <Group heading="Pages">
            {navigation.map((item) => (
              <Item
                key={item.href}
                value={`page ${item.label}`}
                onSelect={() => go(item.href)}
              >
                <FileText className={ICON} aria-hidden />
                {item.label}
              </Item>
            ))}
            <Item value="page home" onSelect={() => go("/")}>
              <FileText className={ICON} aria-hidden />
              Home
            </Item>
          </Group>

          <Group heading="Projects">
            {projects.map((project) => {
              // Single-page site — every project opens its live site or repo.
              // Projects with neither are private and have nothing to open.
              const href = project.links.live ?? project.links.repo;
              if (!href) return null;

              return (
                <Item
                  key={project.slug}
                  value={`project ${project.name} ${project.stack.join(" ")}`}
                  onSelect={() => openExternal(href)}
                >
                  <Folder className={ICON} aria-hidden />
                  <span className="truncate">{project.name}</span>
                  <ArrowUpRight
                    className="ml-auto size-3 shrink-0 text-faint"
                    aria-hidden
                  />
                </Item>
              );
            })}
          </Group>

          <Group heading="Actions">
            <Item value="action toggle theme dark light" onSelect={toggleTheme}>
              <Moon className={`${ICON} dark:hidden`} aria-hidden />
              <Sun className={`${ICON} hidden dark:block`} aria-hidden />
              Toggle theme
            </Item>

            <Item value="action copy email" onSelect={copyEmail}>
              {copied ? (
                <Check className="size-3.5 shrink-0 text-accent" aria-hidden />
              ) : (
                <Copy className={ICON} aria-hidden />
              )}
              {copied ? "Copied" : "Copy email"}
            </Item>

            <Item
              value="action github"
              onSelect={() => openExternal(site.socials.github.url)}
            >
              <GitHubMark className={ICON} />
              GitHub
              <ArrowUpRight
                className="ml-auto size-3 shrink-0 text-faint"
                aria-hidden
              />
            </Item>

            <Item
              value="action linkedin"
              onSelect={() => openExternal(site.socials.linkedin.url)}
            >
              <LinkedInMark className={ICON} />
              LinkedIn
              <ArrowUpRight
                className="ml-auto size-3 shrink-0 text-faint"
                aria-hidden
              />
            </Item>

            <Item
              value="action x twitter"
              onSelect={() => openExternal(site.socials.x.url)}
            >
              <XMark className={ICON} />
              X
              <ArrowUpRight
                className="ml-auto size-3 shrink-0 text-faint"
                aria-hidden
              />
            </Item>
          </Group>
        </Command.List>
      </div>
    </Command.Dialog>
  );
}

function Group({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <Command.Group
      heading={heading}
      className="mb-1 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-badge [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:text-faint"
    >
      {children}
    </Command.Group>
  );
}

function Item({
  value,
  onSelect,
  children,
}: {
  value: string;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <Command.Item
      value={value}
      onSelect={onSelect}
      // The selected row is one of the five sanctioned accent uses.
      className="flex cursor-pointer items-center gap-3 rounded px-3 py-2 text-sm text-muted data-[selected=true]:bg-accent-soft data-[selected=true]:text-text"
    >
      {children}
    </Command.Item>
  );
}
