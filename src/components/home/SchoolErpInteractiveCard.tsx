"use client";

import { useState, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Lock, ShieldCheck } from "lucide-react";
import { APPLE_SPRING_CRISP, EASE_OUT_STRONG, prefersReducedMotion } from "@/lib/motion";
import { playClickSound } from "@/lib/sound";

type ErpRoleId = "admin" | "teacher" | "student" | "parent";

interface RoleData {
  id: ErpRoleId;
  label: string;
  route: string;
  scope: string;
  attendanceHeadline: string;
  attendancePct: string;
  bars: readonly { day: string; pct: number }[];
  scheduleTitle: string;
  schedule: readonly { time: string; title: string; meta: string }[];
  permissions: readonly { label: string; allowed: boolean }[];
}

const ROLE_VIEWS: readonly RoleData[] = [
  {
    id: "admin",
    label: "Admin",
    route: "/admin",
    scope: "Full campus",
    attendanceHeadline: "Campus attendance",
    attendancePct: "94.2%",
    bars: [
      { day: "Mon", pct: 95 },
      { day: "Tue", pct: 92 },
      { day: "Wed", pct: 96 },
      { day: "Thu", pct: 91 },
      { day: "Fri", pct: 97 },
    ],
    scheduleTitle: "Operations queue",
    schedule: [
      { time: "08:30", title: "Staff roster sync", meta: "42 active" },
      { time: "11:00", title: "Mid-term exam lock", meta: "Grades 8–12" },
      { time: "14:15", title: "Fee & notice dispatch", meta: "Prisma TX" },
    ],
    permissions: [
      { label: "Users CRUD", allowed: true },
      { label: "Classes & Exams", allowed: true },
      { label: "Attendance Audit", allowed: true },
      { label: "Zod Mutations", allowed: true },
    ],
  },
  {
    id: "teacher",
    label: "Teacher",
    route: "/teacher",
    scope: "Assigned classes",
    attendanceHeadline: "Grade 10-A attendance",
    attendancePct: "96.0%",
    bars: [
      { day: "Mon", pct: 98 },
      { day: "Tue", pct: 94 },
      { day: "Wed", pct: 97 },
      { day: "Thu", pct: 95 },
      { day: "Fri", pct: 96 },
    ],
    scheduleTitle: "Today's lessons",
    schedule: [
      { time: "08:45", title: "Mathematics · 10-A", meta: "Room 204" },
      { time: "10:30", title: "Physics Lab · 11-B", meta: "Lab 02" },
      { time: "13:15", title: "Quiz grading batch", meta: "28 scripts" },
    ],
    permissions: [
      { label: "Mark Attendance", allowed: true },
      { label: "Grade Exams", allowed: true },
      { label: "Class Roster", allowed: true },
      { label: "Admin Settings", allowed: false },
    ],
  },
  {
    id: "student",
    label: "Student",
    route: "/student",
    scope: "Self-scoped",
    attendanceHeadline: "Term attendance",
    attendancePct: "92.5%",
    bars: [
      { day: "Mon", pct: 100 },
      { day: "Tue", pct: 100 },
      { day: "Wed", pct: 80 },
      { day: "Thu", pct: 100 },
      { day: "Fri", pct: 82 },
    ],
    scheduleTitle: "Class timetable",
    schedule: [
      { time: "08:45", title: "Mathematics", meta: "Room 204" },
      { time: "09:45", title: "Computer Science", meta: "Lab 01" },
      { time: "11:30", title: "History Seminar", meta: "Hall B" },
    ],
    permissions: [
      { label: "View Timetable", allowed: true },
      { label: "Exam Results", allowed: true },
      { label: "Assignments", allowed: true },
      { label: "Edit Records", allowed: false },
    ],
  },
  {
    id: "parent",
    label: "Parent",
    route: "/parent",
    scope: "Ward-scoped",
    attendanceHeadline: "Ward attendance",
    attendancePct: "95.0%",
    bars: [
      { day: "Mon", pct: 100 },
      { day: "Tue", pct: 95 },
      { day: "Wed", pct: 90 },
      { day: "Thu", pct: 100 },
      { day: "Fri", pct: 90 },
    ],
    scheduleTitle: "Ward updates",
    schedule: [
      { time: "09:00", title: "Morning check-in", meta: "Present" },
      { time: "12:00", title: "Term 2 Math score", meta: "91 / 100" },
      { time: "15:30", title: "PTM schedule slot", meta: "Confirmed" },
    ],
    permissions: [
      { label: "Ward Attendance", allowed: true },
      { label: "Report Cards", allowed: true },
      { label: "School Notices", allowed: true },
      { label: "Class Rosters", allowed: false },
    ],
  },
];

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  return prefersReducedMotion();
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export function SchoolErpInteractiveCard() {
  const [activeId, setActiveId] = useState<ErpRoleId>("admin");
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const activeRole = ROLE_VIEWS.find((r) => r.id === activeId) ?? ROLE_VIEWS[0];

  const handleSelect = (id: ErpRoleId) => {
    if (id === activeId) return;
    playClickSound("tick");
    setActiveId(id);
  };

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-frame)] overflow-hidden">
      {/* Browser chrome */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] px-3.5 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-strong)]" />
        </div>

        <div className="type-mono-telemetry truncate rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] text-[var(--text-muted)]">
          school-erp<span className="text-[var(--text-primary)]">{activeRole.route}</span>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent)]">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" />
          <span className="hidden sm:inline">Clerk RBAC</span>
        </span>
      </div>

      {/* Role segmented tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3.5 py-2.5">
        <div
          role="tablist"
          aria-label="School ERP role preview"
          className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] p-0.5"
        >
          {ROLE_VIEWS.map((role) => {
            const isSelected = role.id === activeRole.id;
            return (
              <button
                key={role.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelect(role.id)}
                className={`pressable relative rounded-md px-2.5 py-1 text-[12px] font-medium transition-[color] duration-150 ${
                  isSelected
                    ? "text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--text-primary)]"
                }`}
              >
                {isSelected ? (
                  <motion.span
                    layoutId="school-erp-role"
                    transition={reducedMotion ? { duration: 0 } : APPLE_SPRING_CRISP}
                    className="absolute inset-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                  />
                ) : null}
                <span className="relative z-10">{role.label}</span>
              </button>
            );
          })}
        </div>

        <span className="type-mono-telemetry text-[11px] text-[var(--text-muted)]">
          Scope: <span className="text-[var(--text-secondary)]">{activeRole.scope}</span>
        </span>
      </div>

      {/* Main dashboard content */}
      <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-[1.08fr_1fr]">
        {/* Attendance bars (Recharts-inspired) */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[12px] font-medium text-[var(--text-secondary)]">
              {activeRole.attendanceHeadline}
            </span>
            <span className="type-mono-telemetry text-[13px] font-semibold text-[var(--text-primary)]">
              {activeRole.attendancePct}
            </span>
          </div>

          <div
            role="img"
            aria-label={`${activeRole.attendanceHeadline}: ${activeRole.attendancePct}`}
            className="mt-3.5 grid h-[92px] grid-cols-5 items-end gap-2.5 pt-2"
          >
            {activeRole.bars.map((bar) => (
              <div key={bar.day} className="flex h-full flex-col items-center justify-end gap-1.5">
                <div className="relative flex h-full w-full items-end overflow-hidden rounded-md bg-[var(--border-subtle)]/55">
                  <div
                    className="h-full w-full origin-bottom rounded-md bg-[var(--accent)]"
                    style={{
                      transform: `scaleY(${bar.pct / 100})`,
                      opacity: bar.pct >= 94 ? 0.92 : 0.65,
                      transitionProperty: "transform, opacity",
                      transitionDuration: reducedMotion ? "0ms" : "280ms",
                      transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
                    }}
                  />
                </div>
                <span className="type-mono-telemetry text-[10px] text-[var(--text-muted)]">
                  {bar.day}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Schedule rows (Big Calendar-inspired) */}
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-[var(--text-secondary)]">
              {activeRole.scheduleTitle}
            </span>
            <span className="type-mono-telemetry text-[10.5px] text-[var(--text-muted)]">
              PostgreSQL
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={activeRole.id}
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 1 } : { opacity: 0, y: -3 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { duration: 0.16, ease: EASE_OUT_STRONG }
              }
              className="mt-2.5 space-y-1.5"
            >
              {activeRole.schedule.map((item) => (
                <li
                  key={`${activeRole.id}-${item.time}`}
                  className="flex items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5"
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="type-mono-telemetry shrink-0 text-[10.5px] text-[var(--text-muted)]">
                      {item.time}
                    </span>
                    <span className="truncate text-[12px] font-medium text-[var(--text-primary)]">
                      {item.title}
                    </span>
                  </div>
                  <span className="type-mono-telemetry shrink-0 text-[10.5px] text-[var(--text-muted)]">
                    {item.meta}
                  </span>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </div>
      </div>

      {/* RBAC permission pills strip */}
      <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]/40 px-4 py-2.5">
        <span className="type-mono-telemetry mr-1 text-[10.5px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
          RBAC
        </span>
        {activeRole.permissions.map((perm) => (
          <span
            key={`${activeRole.id}-${perm.label}`}
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-[background-color,border-color,color] duration-150 ${
              perm.allowed
                ? "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                : "border-transparent bg-[var(--bg-surface-subtle)] text-[var(--text-muted)] line-through decoration-[var(--border-strong)]"
            }`}
          >
            {perm.allowed ? (
              <Check className="h-3 w-3 text-[var(--status-live)]" aria-hidden="true" />
            ) : (
              <Lock className="h-2.5 w-2.5 text-[var(--text-muted)]" aria-hidden="true" />
            )}
            {perm.label}
          </span>
        ))}
      </div>
    </div>
  );
}
