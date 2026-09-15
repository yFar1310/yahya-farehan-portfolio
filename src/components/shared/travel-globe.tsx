"use client";

import { useEffect, useRef, useState } from "react";
import createGlobe, { type COBEOptions } from "cobe";
import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import { Minus, Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";
import type { Locale } from "@/types/portfolio";

interface TravelGlobeProps {
  locale: Locale;
  className?: string;
}

type LocationKey = "morocco" | "dijon" | "paris";

/**
 * The three stops of the "France journey": Morocco (home country) to
 * Dijon (University of Burgundy, 2021-2024) to Paris (ENSIIE / Paris-Saclay,
 * 2024-2027). Coordinates use representative capitals/cities rather than an
 * exact address.
 */
const LOCATIONS: Record<
  LocationKey,
  { coords: [number, number]; name: { fr: string; en: string } }
> = {
  morocco: {
    coords: [34.020882, -6.84165],
    name: { fr: "Maroc", en: "Morocco" },
  },
  dijon: {
    coords: [47.322, 5.0415],
    name: { fr: "Dijon", en: "Dijon" },
  },
  paris: {
    coords: [48.8566, 2.3522],
    name: { fr: "Paris", en: "Paris" },
  },
};

const journeySteps: { key: LocationKey; period: { fr: string; en: string } }[] = [
  { key: "morocco", period: { fr: "Jusqu'en 2021", en: "Until 2021" } },
  { key: "dijon", period: { fr: "2021 - 2024", en: "2021 - 2024" } },
  { key: "paris", period: { fr: "2024 - Aujourd'hui", en: "2024 - Present" } },
];

// Radians of rotation per pixel of drag. Higher = more responsive/"grabby".
const ROTATION_SENSITIVITY_X = 1 / 220;
const ROTATION_SENSITIVITY_Y = 1 / 260;
// Minimum combined pixel movement before a drag counts as "real" (vs. a
// click) and clears the currently selected city.
const DRAG_SELECT_THRESHOLD = 2;
// Clamp vertical tilt shy of the poles (±90°) so cobe's projection never
// flips/mirrors, while still allowing near-full Google-Earth-style tilt.
const MAX_TILT = 1.45;
const DEFAULT_THETA = 0.32;
const MARKER_ELEVATION = 0.03;
// cobe projects markers at (unit-sphere radius 0.8 + elevation). This mirrors
// that internal constant so our own hit-target projection lines up with the
// WebGL-rendered dots.
const MARKER_RADIUS = 0.8 + MARKER_ELEVATION;

const MIN_SCALE = 0.55;
const MAX_SCALE = 1.55;
const DEFAULT_SCALE = 1;
const ZOOM_STEP = 0.18;
const WHEEL_SENSITIVITY = 0.0015;
const FOCUS_EASE = 0.08;
const AUTO_ROTATE_SPEED = 0.0025;
const HINT_AUTO_HIDE_MS = 5000;
// How quickly the "flick" momentum after releasing a drag decays, applied
// once per animation frame (closer to 1 = coasts longer).
const INERTIA_FRICTION = 0.94;
// Below this angular speed (rad/frame) inertia is considered settled and
// ambient auto-rotate takes back over.
const INERTIA_MIN_VELOCITY = 0.00006;
// Low-pass filter weight for turning raw per-event drag deltas into a
// smoothed release velocity, so one noisy last pointermove doesn't launch
// an unrepresentative flick.
const VELOCITY_SMOOTHING = 0.35;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Shortest signed angular distance from `from` to `to`, wrapped to [-π, π]. */
function shortestAngleDelta(from: number, to: number) {
  const diff = (to - from) % (Math.PI * 2);
  return ((diff + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
}

/** Converts a [lat, lon] pair (degrees) into the unit vector cobe uses internally. */
function locationToVector([lat, lon]: [number, number]): [number, number, number] {
  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lon * Math.PI) / 180 - Math.PI;
  const cosLat = Math.cos(latRad);
  return [-cosLat * Math.cos(lonRad), Math.sin(latRad), cosLat * Math.sin(lonRad)];
}

/**
 * Projects a 3D point to normalized [0,1] canvas space, replicating cobe's
 * own camera projection (square canvas, no pan offset). cobe doesn't expose
 * marker click/hover events, so this is used to place decorative hit-target
 * buttons directly on top of the WebGL-rendered markers, purely for pointer
 * users. Keyboard/screen-reader users get the always-visible legend below
 * instead (see the accessibility note further down).
 */
function projectToScreen(
  vector: [number, number, number],
  phi: number,
  theta: number,
  scale: number
): { x: number; y: number; visible: boolean } {
  const cosTheta = Math.cos(theta);
  const cosPhi = Math.cos(phi);
  const sinTheta = Math.sin(theta);
  const sinPhi = Math.sin(phi);
  const [vx, vy, vz] = vector;
  const c = cosPhi * vx + sinPhi * vz;
  const s = sinPhi * sinTheta * vx + cosTheta * vy - cosPhi * sinTheta * vz;
  const x = (c * scale + 1) / 2;
  const y = (-s * scale + 1) / 2;
  const facingCamera = -sinPhi * cosTheta * vx + sinTheta * vy + cosPhi * cosTheta * vz >= 0;
  const visible = facingCamera || c * c + s * s >= 0.64;
  return { x, y, visible };
}

/**
 * Small custom cursor (a compass-like ring with two tick marks) used
 * instead of the browser's generic open/closed hand, so the globe reads
 * as its own "drag to spin a planet" control rather than a plain
 * draggable panel. Encoded as inline SVG data URIs (no extra asset
 * requests). The trailing `grab`/`grabbing` keyword is a fallback for
 * browsers that fail to load the custom image.
 */
const GRAB_CURSOR =
  'url(\'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28"><circle cx="14" cy="14" r="10.5" fill="rgba(15,23,42,0.55)" stroke="%230f172a" stroke-width="3.4"/><circle cx="14" cy="14" r="10.5" fill="none" stroke="%237dd3fc" stroke-width="1.6" stroke-dasharray="4 3.2"/><path d="M14 2.4 L17.1 7.4 L10.9 7.4 Z" fill="%237dd3fc" stroke="%230f172a" stroke-width="1"/><path d="M14 25.6 L17.1 20.6 L10.9 20.6 Z" fill="%237dd3fc" stroke="%230f172a" stroke-width="1"/><circle cx="14" cy="14" r="2.3" fill="%23e0f2fe" stroke="%230f172a" stroke-width="1"/></svg>\') 14 14, grab';
const GRABBING_CURSOR =
  'url(\'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28"><circle cx="14" cy="14" r="9.2" fill="rgba(15,23,42,0.75)" stroke="%230f172a" stroke-width="3.4"/><circle cx="14" cy="14" r="9.2" fill="none" stroke="%2338bdf8" stroke-width="2.2"/><path d="M14 4.6 L16.6 8.8 L11.4 8.8 Z" fill="%2338bdf8" stroke="%230f172a" stroke-width="1"/><path d="M14 23.4 L16.6 19.2 L11.4 19.2 Z" fill="%2338bdf8" stroke="%230f172a" stroke-width="1"/><circle cx="14" cy="14" r="3.1" fill="%23f0f9ff" stroke="%230f172a" stroke-width="1"/></svg>\') 14 14, grabbing';

/**
 * Interactive 3D globe (WebGL via cobe) visualizing the move from Morocco
 * to Dijon to Paris. Free-orbit drag in every direction (Google-Earth
 * style: horizontal spin AND vertical tilt), wheel/pinch zoom, and a
 * click-to-focus flow that rotates + tilts the globe to face a city.
 *
 * ROTATION MODEL: `phiRef`/`thetaRef` are the single source of truth for
 * the globe's live orientation. While dragging, every pointermove writes
 * DIRECTLY into them (1:1 with pointer movement, no smoothing/spring
 * layer in between) so the globe never lags behind the pointer - this is
 * what makes manual dragging feel immediate instead of "swimming" after
 * the cursor. `velocityPhiRef`/`velocityThetaRef` track a smoothed drag
 * speed purely for momentum: on release, that velocity keeps spinning the
 * globe and decays via `INERTIA_FRICTION` each frame until it settles,
 * at which point ambient auto-rotate quietly takes back over. A click on
 * a city instead sets `focusTargetRef`, which the same loop eases toward
 * every frame using `shortestAngleDelta` (always the short way around,
 * even after many accumulated rotations) and which takes priority over
 * both dragging state and momentum.
 *
 * ACCESSIBILITY NOTE: the on-globe marker dots are positioned by re-running
 * cobe's own 3D->screen projection every frame (see `projectToScreen`), so
 * their coordinates constantly move and can end up hidden behind the globe.
 * That makes them unsuitable as the *only* way to reach a city: a
 * keyboard/screen-reader user could tab to a control that's currently
 * invisible with no feedback. So the dots are `aria-hidden` + untabbable
 * (pointer-only sugar), while the legend chips are real, stable, labeled
 * buttons that do the same thing and are the ones assistive tech sees.
 *
 * NOTE: the installed `cobe` version is v2, whose public API dropped the
 * `onRender` callback used in most v1-era examples online. Rotation and
 * zoom are driven manually via requestAnimationFrame + `globe.update()`.
 */
export function TravelGlobe({ locale, className }: TravelGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const markerButtonRefs = useRef<Partial<Record<LocationKey, HTMLButtonElement | null>>>({});

  const phiRef = useRef(0);
  const thetaRef = useRef(DEFAULT_THETA);
  const widthRef = useRef(0);

  // Tracks the LAST pointer position during a drag (not the starting one),
  // so every move event contributes a true incremental delta.
  const dragPointRef = useRef<{ x: number; y: number } | null>(null);
  const activePointerCountRef = useRef(0);
  // Smoothed rotation speed (rad/frame) used to coast the globe after the
  // pointer is released, i.e. drag momentum.
  const velocityPhiRef = useRef(0);
  const velocityThetaRef = useRef(0);

  const zoomTargetRef = useRef(DEFAULT_SCALE);
  const zoomCurrentRef = useRef(DEFAULT_SCALE);
  const focusTargetRef = useRef<{ phi: number; theta: number } | null>(null);

  const [selected, setSelected] = useState<LocationKey | null>(null);
  const [hovered, setHovered] = useState<LocationKey | null>(null);
  const [showHint, setShowHint] = useState(true);

  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";
  const prefersReducedMotion = usePrefersReducedMotion();

  const dismissHint = () => setShowHint(false);

  useEffect(() => {
    if (!showHint) return;
    const timeout = window.setTimeout(dismissHint, HINT_AUTO_HIDE_MS);
    return () => window.clearTimeout(timeout);
  }, [showHint]);

  const setCursor = (dragging: boolean) => {
    if (canvasRef.current) {
      canvasRef.current.style.cursor = dragging ? GRABBING_CURSOR : GRAB_CURSOR;
    }
  };

  const applyZoomDelta = (delta: number) => {
    zoomTargetRef.current = clamp(zoomTargetRef.current + delta, MIN_SCALE, MAX_SCALE);
  };

  const resetView = () => {
    dismissHint();
    zoomTargetRef.current = DEFAULT_SCALE;
    velocityPhiRef.current = 0;
    velocityThetaRef.current = 0;
    focusTargetRef.current = { phi: 0, theta: DEFAULT_THETA };
    setSelected(null);
  };

  const focusLocation = (key: LocationKey) => {
    dismissHint();
    const willDeselect = selected === key;
    setSelected(willDeselect ? null : key);
    if (willDeselect) {
      focusTargetRef.current = null;
      return;
    }
    velocityPhiRef.current = 0;
    velocityThetaRef.current = 0;
    const [lat, lon] = LOCATIONS[key].coords;
    focusTargetRef.current = {
      phi: -((lon * Math.PI) / 180) - Math.PI / 2,
      theta: (lat * Math.PI) / 180,
    };
    zoomTargetRef.current = clamp(Math.max(zoomTargetRef.current, 1.15), MIN_SCALE, MAX_SCALE);
  };

  useEffect(() => {
    const onResize = () => {
      if (wrapperRef.current) {
        widthRef.current = wrapperRef.current.offsetWidth;
      }
    };
    window.addEventListener("resize", onResize);
    onResize();

    const palette = isDark
      ? {
          baseColor: [0.12, 0.14, 0.2] as [number, number, number],
          markerColor: [0.42, 0.65, 0.95] as [number, number, number],
          glowColor: [0.32, 0.55, 0.9] as [number, number, number],
          arcColor: [0.55, 0.78, 1] as [number, number, number],
          dark: 1,
          mapBrightness: 3.6,
        }
      : {
          baseColor: [0.85, 0.87, 0.92] as [number, number, number],
          markerColor: [0.24, 0.45, 0.78] as [number, number, number],
          glowColor: [0.6, 0.75, 0.95] as [number, number, number],
          arcColor: [0.3, 0.5, 0.85] as [number, number, number],
          dark: 0,
          mapBrightness: 5,
        };

    const options: COBEOptions = {
      devicePixelRatio: 2,
      width: widthRef.current * 2,
      height: widthRef.current * 2,
      phi: 0,
      theta: DEFAULT_THETA,
      diffuse: 1.2,
      scale: DEFAULT_SCALE,
      mapSamples: 16000,
      baseColor: palette.baseColor,
      markerColor: palette.markerColor,
      glowColor: palette.glowColor,
      dark: palette.dark,
      mapBrightness: palette.mapBrightness,
      markers: [
        { location: LOCATIONS.morocco.coords, size: 0.06 },
        { location: LOCATIONS.dijon.coords, size: 0.06 },
        { location: LOCATIONS.paris.coords, size: 0.075 },
      ],
      arcs: [
        { from: LOCATIONS.morocco.coords, to: LOCATIONS.dijon.coords },
        { from: LOCATIONS.dijon.coords, to: LOCATIONS.paris.coords },
      ],
      arcColor: palette.arcColor,
      arcWidth: 1.1,
      arcHeight: 0.32,
      markerElevation: MARKER_ELEVATION,
    };

    const globe = createGlobe(canvasRef.current!, options);
    setCursor(false);

    let frameId: number;
    const animate = () => {
      const focus = focusTargetRef.current;
      if (focus) {
        phiRef.current += shortestAngleDelta(phiRef.current, focus.phi) * FOCUS_EASE;
        thetaRef.current += shortestAngleDelta(thetaRef.current, focus.theta) * FOCUS_EASE;
        velocityPhiRef.current = 0;
        velocityThetaRef.current = 0;
      } else if (dragPointRef.current !== null) {
        // Actively dragging: phiRef/thetaRef are already being written to
        // directly (1:1) from the pointermove handler below.
      } else if (
        Math.abs(velocityPhiRef.current) > INERTIA_MIN_VELOCITY ||
        Math.abs(velocityThetaRef.current) > INERTIA_MIN_VELOCITY
      ) {
        // Coasting: the flick from the last drag keeps spinning the globe,
        // decaying a little every frame until it settles.
        phiRef.current += velocityPhiRef.current;
        thetaRef.current = clamp(thetaRef.current + velocityThetaRef.current, -MAX_TILT, MAX_TILT);
        velocityPhiRef.current *= INERTIA_FRICTION;
        velocityThetaRef.current *= INERTIA_FRICTION;
      } else if (!prefersReducedMotion) {
        // Ambient idle spin is purely decorative motion, so it's the one
        // thing this component skips for prefers-reduced-motion. Drag,
        // momentum, zoom, and click-to-focus stay fully interactive either way.
        phiRef.current += AUTO_ROTATE_SPEED;
      }

      zoomCurrentRef.current += (zoomTargetRef.current - zoomCurrentRef.current) * 0.12;

      const effectivePhi = phiRef.current;
      const effectiveTheta = clamp(thetaRef.current, -MAX_TILT, MAX_TILT);
      const effectiveScale = zoomCurrentRef.current;

      globe.update({
        phi: effectivePhi,
        theta: effectiveTheta,
        scale: effectiveScale,
        width: widthRef.current * 2,
        height: widthRef.current * 2,
      });

      for (const key of Object.keys(LOCATIONS) as LocationKey[]) {
        const button = markerButtonRefs.current[key];
        if (!button) continue;
        const [vx, vy, vz] = locationToVector(LOCATIONS[key].coords);
        const vector: [number, number, number] = [
          vx * MARKER_RADIUS,
          vy * MARKER_RADIUS,
          vz * MARKER_RADIUS,
        ];
        const { x, y, visible } = projectToScreen(vector, effectivePhi, effectiveTheta, effectiveScale);
        const inBounds = x >= -0.05 && x <= 1.05 && y >= -0.05 && y <= 1.05;
        button.style.left = `${x * 100}%`;
        button.style.top = `${y * 100}%`;
        button.style.opacity = visible && inBounds ? "1" : "0";
        button.style.pointerEvents = visible && inBounds ? "auto" : "none";
      }

      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);

    const revealTimeout = setTimeout(() => {
      if (canvasRef.current) canvasRef.current.style.opacity = "1";
    }, 0);

    // React's onWheel/onTouchMove are passive by default, so preventDefault()
    // (needed to stop page scroll while zooming/pinching the globe) has to go
    // through a manually attached, non-passive native listener instead.
    const canvasEl = canvasRef.current;
    const handleWheel = (event: WheelEvent) => {
      dismissHint();
      event.preventDefault();
      applyZoomDelta(-event.deltaY * WHEEL_SENSITIVITY);
    };

    let pinchStartDistance: number | null = null;
    let pinchStartScale = DEFAULT_SCALE;
    const getTouchDistance = (touches: TouchList) => {
      const a = touches[0];
      const b = touches[1];
      return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    };
    const handleTouchStart = (event: TouchEvent) => {
      dismissHint();
      if (event.touches.length === 2) {
        // A pinch just started: hand off entirely to zoom, stop any drag/momentum.
        dragPointRef.current = null;
        velocityPhiRef.current = 0;
        velocityThetaRef.current = 0;
        pinchStartDistance = getTouchDistance(event.touches);
        pinchStartScale = zoomTargetRef.current;
      }
    };
    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length === 2 && pinchStartDistance) {
        event.preventDefault();
        const distance = getTouchDistance(event.touches);
        const ratio = distance / pinchStartDistance;
        zoomTargetRef.current = clamp(pinchStartScale * ratio, MIN_SCALE, MAX_SCALE);
      }
    };
    const handleTouchEnd = () => {
      pinchStartDistance = null;
    };

    canvasEl?.addEventListener("wheel", handleWheel, { passive: false });
    canvasEl?.addEventListener("touchstart", handleTouchStart, { passive: true });
    canvasEl?.addEventListener("touchmove", handleTouchMove, { passive: false });
    canvasEl?.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(revealTimeout);
      canvasEl?.removeEventListener("wheel", handleWheel);
      canvasEl?.removeEventListener("touchstart", handleTouchStart);
      canvasEl?.removeEventListener("touchmove", handleTouchMove);
      canvasEl?.removeEventListener("touchend", handleTouchEnd);
      globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, [isDark, prefersReducedMotion]);

  // Free-orbit drag (horizontal spin + vertical tilt, any direction at
  // once) via the Pointer Events API, unifying mouse/touch/pen in one
  // path. A second simultaneous pointer (pinch) hands off to the native
  // touch listeners above instead of also spinning the globe.
  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    dismissHint();
    activePointerCountRef.current += 1;
    if (activePointerCountRef.current > 1) {
      dragPointRef.current = null;
      velocityPhiRef.current = 0;
      velocityThetaRef.current = 0;
      return;
    }
    focusTargetRef.current = null;
    velocityPhiRef.current = 0;
    velocityThetaRef.current = 0;
    dragPointRef.current = { x: event.clientX, y: event.clientY };
    canvasRef.current?.setPointerCapture(event.pointerId);
    setCursor(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (activePointerCountRef.current > 1 || !dragPointRef.current) return;
    const last = dragPointRef.current;
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    dragPointRef.current = { x: event.clientX, y: event.clientY };
    if (Math.abs(dx) + Math.abs(dy) > DRAG_SELECT_THRESHOLD) {
      setSelected(null);
    }

    // Direct, 1:1 response: the globe rotates by exactly this drag's worth
    // of angle right now, with no smoothing/spring lag in between.
    const deltaPhi = dx * ROTATION_SENSITIVITY_X;
    const deltaTheta = dy * ROTATION_SENSITIVITY_Y;
    phiRef.current += deltaPhi;
    thetaRef.current = clamp(thetaRef.current + deltaTheta, -MAX_TILT, MAX_TILT);

    // Separately, keep a smoothed running estimate of drag speed purely
    // for the post-release momentum/coast effect.
    velocityPhiRef.current = velocityPhiRef.current * (1 - VELOCITY_SMOOTHING) + deltaPhi * VELOCITY_SMOOTHING;
    velocityThetaRef.current = velocityThetaRef.current * (1 - VELOCITY_SMOOTHING) + deltaTheta * VELOCITY_SMOOTHING;
  };

  const endDrag = (event: React.PointerEvent<HTMLCanvasElement>) => {
    activePointerCountRef.current = Math.max(0, activePointerCountRef.current - 1);
    if (activePointerCountRef.current === 0) {
      dragPointRef.current = null;
      setCursor(false);
    }
    canvasRef.current?.releasePointerCapture(event.pointerId);
  };

  return (
    <div className={className}>
      <p className="sr-only">
        {locale === "fr"
          ? "Globe 3D interactif du trajet Maroc, Dijon, Paris. Glisser dans n'importe quelle direction pour tourner et incliner la vue, molette ou pincement pour zoomer. Utilisez les boutons ci-dessous pour centrer une ville."
          : "Interactive 3D globe of the Morocco, Dijon, Paris journey. Drag in any direction to spin and tilt the view, scroll or pinch to zoom. Use the buttons below to focus a city."}
      </p>

      <div
        ref={wrapperRef}
        className="relative mx-auto aspect-square w-full max-w-[300px]"
      >
        {/* Soft pulsing atmosphere glow behind the globe, static if the user prefers reduced motion. */}
        <div
          aria-hidden
          className={cn(
            "absolute inset-[6%] -z-10 rounded-full bg-primary/35 blur-2xl",
            !prefersReducedMotion && "animate-pulse"
          )}
        />

        <canvas
          ref={canvasRef}
          aria-hidden
          className="size-full touch-none opacity-0 transition-opacity duration-500 [contain:layout_paint_size]"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />

        {/*
          Decorative, pointer-only hit targets that track the WebGL markers.
          Excluded from the tab order and hidden from assistive tech: their
          position is recomputed every animation frame and can currently sit
          off-screen or behind the globe, which would be a broken/confusing
          stop for keyboard and screen-reader users. The legend buttons
          below are the real, stable, accessible way to reach each city.
        */}
        {(Object.keys(LOCATIONS) as LocationKey[]).map((key) => (
          <button
            key={key}
            ref={(el) => {
              markerButtonRefs.current[key] = el;
            }}
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            onClick={() => focusLocation(key)}
            onMouseEnter={() => setHovered(key)}
            onMouseLeave={() => setHovered((current) => (current === key ? null : current))}
            style={{ left: "50%", top: "50%" }}
            className="absolute z-10 flex size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full opacity-0 transition-opacity duration-150"
          >
            <span
              className={cn(
                "absolute -top-8 left-1/2 w-max -translate-x-1/2 rounded-md border border-border/60 bg-popover/95 px-2 py-1 text-xs font-medium whitespace-nowrap text-popover-foreground shadow-sm transition-all duration-200",
                selected === key || hovered === key
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-1 opacity-0"
              )}
            >
              {LOCATIONS[key].name[locale]}
            </span>
            <span
              className={cn(
                "size-3 rounded-full border-2 border-white/70 shadow-[0_0_0_3px_rgba(0,0,0,0.15)] transition-transform duration-200",
                selected === key
                  ? "scale-125 bg-primary"
                  : hovered === key
                    ? "scale-110 bg-primary/85"
                    : "scale-100 bg-primary/70"
              )}
            />
          </button>
        ))}

        {/* First-visit interaction hint: fades on its own or on first touch/drag/zoom/click. */}
        <AnimatePresence>
          {showHint ? (
            <motion.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-none absolute inset-x-0 bottom-1.5 z-20 mx-auto w-fit rounded-full border border-border/60 bg-background/85 px-2.5 py-1 text-[11px] whitespace-nowrap text-muted-foreground backdrop-blur-sm"
            >
              {locale === "fr" ? "Glisser dans tous les sens • molette pour zoomer" : "Drag any direction • scroll to zoom"}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={locale === "fr" ? "Dézoomer" : "Zoom out"}
          onClick={() => {
            dismissHint();
            applyZoomDelta(-ZOOM_STEP);
          }}
        >
          <Minus />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={locale === "fr" ? "Réinitialiser la vue" : "Reset view"}
          onClick={resetView}
        >
          <RotateCcw />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          aria-label={locale === "fr" ? "Zoomer" : "Zoom in"}
          onClick={() => {
            dismissHint();
            applyZoomDelta(ZOOM_STEP);
          }}
        >
          <Plus />
        </Button>
      </div>

      <ol className="mt-4 flex flex-wrap items-center justify-center gap-x-1 gap-y-1.5 text-sm">
        {journeySteps.map((step, index) => (
          <li key={step.key} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => focusLocation(step.key)}
              aria-pressed={selected === step.key}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                selected === step.key ? "bg-primary/10 text-primary" : "text-foreground/90 hover:text-primary"
              )}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
              <span className="font-medium">{LOCATIONS[step.key].name[locale]}</span>
              <span className="text-xs text-muted-foreground">{step.period[locale]}</span>
            </button>
            {index < journeySteps.length - 1 ? (
              <span aria-hidden className="text-primary/60">
                →
              </span>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  );
}
