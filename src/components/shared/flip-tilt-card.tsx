"use client";

import { useCallback, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { useCoarsePointer } from "@/hooks/use-coarse-pointer";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { UnlockGlow } from "@/components/shared/unlock-glow";

/** Number of full extra spins the card does before settling on its unlock face. */
const UNLOCK_SPIN_LAPS = 1;
/** Duration of a single lap (ms), scaled up per lap for a natural spin-down feel. */
const UNLOCK_LAP_MS = 420;
/** Crossfade duration (ms) used for the simplified mobile flip. */
const SIMPLE_FLIP_MS = 220;

export interface FlipCardHelpers {
  /** Silently flips the card by half a turn to reveal the other face (no light show). */
  flip: () => void;
  isFlipped: boolean;
  /**
   * Plays the "legendary card unlock" sequence: spins the card through
   * several full rotations while flashes of escalating brightness pulse
   * on top, then settles on the back face and calls `onDone`. Used for
   * the primary "open this project" interaction so it feels like
   * revealing a rare pack-opening card rather than a plain click.
   *
   * On touch devices this degrades to a quick flash + instant reveal
   * (no spin) - see the component doc comment for why.
   */
  playUnlock: (onDone: () => void) => void;
}

interface FlipTiltCardProps {
  /** Content shown on the front face. Receives flip helpers so the caller can wire its own triggers without any click-target overlap risk. */
  front: (helpers: FlipCardHelpers) => React.ReactNode;
  /** Content shown on the back face (tech stack / extra detail). */
  back: (helpers: FlipCardHelpers) => React.ReactNode;
  className?: string;
  /** Accent color used for the holographic sheen and unlock light show, e.g. "56,189,248". */
  accentRgb?: string;
}

/**
 * A collector-card style component: tilts in 3D toward the cursor
 * (desktop / fine pointers only) and flips to reveal a back face,
 * similar to a physical trading/sports card.
 *
 * MOBILE BEHAVIOR IS INTENTIONALLY DIFFERENT, NOT JUST DEGRADED: on
 * coarse pointers (touch) and for `prefers-reduced-motion`, this renders
 * a plain crossfade between the two faces instead of an actual 3D
 * `rotateY` flip. The 3D flip relies on `backface-visibility: hidden`
 * across the entire transform chain (see `.card-face` etc. in
 * globals.css) to hide the face that's briefly turned toward the viewer
 * mid-flip. That trick is fragile on real mobile browsers/webviews: it
 * can render the OTHER face's (mirrored) text bleeding through during
 * the animation - exactly the "words from the other side, reversed"
 * bug this fixes. Rather than chasing more vendor-prefix edge cases,
 * touch devices skip 3D flipping entirely: there is no in-between frame
 * where the wrong face can show through, because there's no 3D rotation
 * at all. The 3D pointer-tilt (which has no meaning without a hover
 * signal anyway) is skipped for the same audiences.
 */
export function FlipTiltCard({ front, back, className, accentRgb = "56,189,248" }: FlipTiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState(0);
  const [showUnlock, setShowUnlock] = useState(false);
  const [spinLaps, setSpinLaps] = useState(0);
  const prefersReducedMotion = usePrefersReducedMotion();
  const isCoarsePointer = useCoarsePointer();
  const useSimpleFlip = isCoarsePointer || prefersReducedMotion;

  const isFlipped = Math.round(rotation / 180) % 2 !== 0;

  const flip = useCallback(() => {
    setRotation((value) => value + 180);
  }, []);

  const playUnlock = useCallback(
    (onDone: () => void) => {
      // No spin laps on touch/reduced-motion: just a brief flash, then an
      // instant, glitch-free reveal of the back face.
      const laps = useSimpleFlip ? 0 : UNLOCK_SPIN_LAPS;
      setSpinLaps(laps);
      setShowUnlock(true);
      setRotation((value) => value + laps * 360 + 180);
      const totalMs = prefersReducedMotion ? 0 : laps * UNLOCK_LAP_MS + 380;
      window.setTimeout(() => {
        onDone();
        setShowUnlock(false);
        setRotation((value) => value - laps * 360);
      }, totalMs);
    },
    [prefersReducedMotion, useSimpleFlip]
  );

  const helpers: FlipCardHelpers = { flip, isFlipped, playUnlock };

  const pointerX = useMotionValue(0.5);
  const pointerY = useMotionValue(0.5);
  const springConfig = { stiffness: 220, damping: 22, mass: 0.4 };
  const smoothX = useSpring(pointerX, springConfig);
  const smoothY = useSpring(pointerY, springConfig);

  const rotateX = useTransform(smoothY, [0, 1], [10, -10]);
  const rotateY = useTransform(smoothX, [0, 1], [-12, 12]);
  const shineX = useTransform(smoothX, [0, 1], [0, 100]);
  const shineY = useTransform(smoothY, [0, 1], [0, 100]);
  const shineBackground = useTransform([shineX, shineY], ([x, y]: number[]) =>
    `radial-gradient(circle at ${x}% ${y}%, rgba(${accentRgb},0.55), rgba(255,255,255,0.12) 32%, transparent 65%)`
  );

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    // Only fine pointers (mouse) get the tilt: it's a hover-driven effect
    // with no meaning on touch, and this 3D branch is unreachable on
    // coarse pointers anyway (see the early return above), but pen input
    // is excluded here too since it has no natural hover states either.
    if (useSimpleFlip || event.pointerType !== "mouse") return;
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return;
    pointerX.set((event.clientX - bounds.left) / bounds.width);
    pointerY.set((event.clientY - bounds.top) / bounds.height);
  };

  const handlePointerLeave = () => {
    pointerX.set(0.5);
    pointerY.set(0.5);
  };

  const totalDurationSeconds = showUnlock
    ? (spinLaps * UNLOCK_LAP_MS + 380) / 1000
    : prefersReducedMotion
      ? 0
      : 0.6;

  if (useSimpleFlip) {
    return (
      <div ref={ref} className={cn("relative", className)}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={isFlipped ? "back" : "front"}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : SIMPLE_FLIP_MS / 1000, ease: "easeOut" }}
            className="h-full w-full"
          >
            {isFlipped ? back(helpers) : front(helpers)}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence>
          {showUnlock ? <UnlockGlow accentRgb={accentRgb} laps={spinLaps} lapDurationMs={UNLOCK_LAP_MS} /> : null}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn("card-perspective group/card relative", className)}
    >
      <motion.div
        className="card-tilt-layer relative h-full w-full"
        style={{ rotateX, rotateY }}
      >
        <motion.div
          className="card-3d-scene relative h-full w-full"
          animate={{ rotateY: rotation }}
          transition={{
            duration: totalDurationSeconds,
            ease: showUnlock ? [0.15, 0.85, 0.3, 1] : [0.22, 1, 0.36, 1],
          }}
        >
          {/* Front face */}
          <div
            className="card-face relative h-full w-full"
            style={{ pointerEvents: isFlipped ? "none" : "auto" }}
          >
            {front(helpers)}
            {/* Holographic sheen, follows pointer position */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover/card:opacity-100"
              style={{ background: shineBackground }}
            />
          </div>

          {/* Back face */}
          <div
            className="card-face absolute inset-0 h-full w-full"
            style={{ transform: "rotateY(180deg)", pointerEvents: isFlipped ? "auto" : "none" }}
          >
            {back(helpers)}
          </div>
        </motion.div>

        {/* Legendary unlock light show, rendered in card-local space so it spins with the card */}
        <AnimatePresence>
          {showUnlock ? <UnlockGlow accentRgb={accentRgb} laps={spinLaps} lapDurationMs={UNLOCK_LAP_MS} /> : null}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
