"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(pointer: coarse)";

function subscribe(callback: () => void) {
  const query = window.matchMedia(QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getSnapshot() {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

/**
 * Detects whether the primary pointing device is "coarse" (touch/stylus on
 * phones and tablets) rather than "fine" (mouse/trackpad). Deliberately
 * used instead of a screen-width breakpoint: the thing that actually
 * matters for interaction design here is touch input, not viewport size
 * (a small desktop window should still get the precise, hover-driven
 * experience; a large tablet held in landscape should still get the
 * touch-safe one). Mirrors `usePrefersReducedMotion`'s
 * `useSyncExternalStore` pattern for the same reason: subscribing to a
 * browser media query is exactly what that hook is designed for.
 */
export function useCoarsePointer(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
