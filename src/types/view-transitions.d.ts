/**
 * View Transitions API — not yet in TypeScript's bundled DOM lib.
 * Only the surface we actually use in `lib/theme-wipe.ts`.
 */

interface ViewTransition {
  readonly ready: Promise<void>;
  readonly finished: Promise<void>;
  readonly updateCallbackDone: Promise<void>;
  skipTransition(): void;
}

interface Document {
  startViewTransition?: (callback: () => void | Promise<void>) => ViewTransition;
}
