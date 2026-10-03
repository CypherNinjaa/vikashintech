"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

/**
 * System-aware, with light as the fallback — light-first is the actual
 * differentiator here, since nearly every developer portfolio is dark-locked.
 *
 * `disableTransitionOnChange` is deliberately OFF: we *want* the transition,
 * and ThemeToggle drives it through the View Transitions API instead.
 */
export function ThemeProvider({
  children,
  ...props
}: ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      enableColorScheme
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}
