"use client";

import { useEffect, useRef, useState } from "react";
import type { Globe } from "cobe";
import { RotateCcw } from "lucide-react";
import { useTheme } from "next-themes";
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";
import type { Locale, LocalizedString } from "@/types/portfolio";

interface TravelGlobeProps {
  locale: Locale;
  className?: string;
}

type LocationKey = "morocco" | "dijon" | "evry" | "leiria";
type Orientation = { phi: number; theta: number };

const STOPS: { id: LocationKey; coordinates: [number, number]; name: LocalizedString; context: LocalizedString }[] = [
  { id: "morocco", coordinates: [34.02, -6.84], name: { fr: "Maroc", en: "Morocco" }, context: { fr: "Origines · stage IT en 2023", en: "Roots · IT internship in 2023" } },
  { id: "dijon", coordinates: [47.32, 5.04], name: { fr: "Dijon, France", en: "Dijon, France" }, context: { fr: "Université de Bourgogne · 2021–2024", en: "University of Burgundy · 2021–2024" } },
  { id: "evry", coordinates: [48.63, 2.44], name: { fr: "Évry / Paris, France", en: "Évry / Paris, France" }, context: { fr: "ENSIIE · 2024–2027 / Master · 2026–2027", en: "ENSIIE · 2024–2027 / Master · 2026–2027" } },
  { id: "leiria", coordinates: [39.74, -8.81], name: { fr: "Leiria, Portugal", en: "Leiria, Portugal" }, context: { fr: "WebTales · mobilité professionnelle de 2 mois", en: "WebTales · two-month professional placement" } },
];

function orientationFor([latitude, longitude]: [number, number]): Orientation {
  return { phi: -(longitude * Math.PI) / 180 - Math.PI / 2, theta: (latitude * Math.PI) / 180 };
}

const DEFAULT_ORIENTATION = orientationFor([37, -2]);
const COPY = {
  fr: {
    fallback: "Le parcours reste disponible ci-dessous, sans globe interactif.",
    reset: "Recentrer le globe",
    caption: "Quatre étapes, une perspective internationale.",
    locations: "Étapes de mon parcours international",
  },
  en: {
    fallback: "The journey remains available below without the interactive globe.",
    reset: "Reset globe view",
    caption: "Four places. An international perspective.",
    locations: "International journey locations",
  },
};

/** A text-first journey. WebGL loads on visibility and renders only on interaction. */
export function TravelGlobe({ locale, className }: TravelGlobeProps) {
  const visualRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const orientationRef = useRef<Orientation>({ ...DEFAULT_ORIENTATION });
  const targetRef = useRef<Orientation | null>(null);
  const dragRef = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const [selected, setSelected] = useState<LocationKey | null>(null);
  const [status, setStatus] = useState<"idle" | "ready" | "fallback">("idle");
  const { resolvedTheme } = useTheme();
  const reducedMotion = usePrefersReducedMotion();
  const isDark = resolvedTheme === "dark";
  const copy = COPY[locale];

  useEffect(() => {
    const canvas = canvasRef.current;
    const visual = visualRef.current;
    if (!canvas || !visual) return;

    let disposed = false;
    let visible = false;
    let loading = false;
    let globe: Globe | undefined;
    let frame = 0;
    let width = visual.clientWidth;
    const canvasParent = canvas.parentElement;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

    const stopFrame = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const draw = () => {
      frame = 0;
      if (disposed || !globe || !visible || document.hidden) return;
      const target = targetRef.current;
      if (target) {
        const current = orientationRef.current;
        const fullTurn = Math.PI * 2;
        const deltaPhi = (((target.phi - current.phi + Math.PI) % fullTurn + fullTurn) % fullTurn) - Math.PI;
        const deltaTheta = target.theta - current.theta;
        if (reducedMotion || Math.abs(deltaPhi) + Math.abs(deltaTheta) < 0.002) {
          orientationRef.current = { ...target };
          targetRef.current = null;
        } else {
          current.phi += deltaPhi * 0.18;
          current.theta += deltaTheta * 0.18;
        }
      }
      globe.update({ ...orientationRef.current, width, height: width });
      if (targetRef.current) frame = requestAnimationFrame(draw);
    };
    const requestDraw = () => {
      if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    requestRenderRef.current = requestDraw;

    const loadGlobe = async () => {
      if (loading || globe || disposed) return;
      loading = true;
      try {
        const { default: createGlobe } = await import("cobe");
        if (disposed) return;
        // COBE returns a no-op instance without WebGL; detect that case for a useful fallback.
        if (!canvas.getContext("webgl2") && !canvas.getContext("webgl")) {
          setStatus("fallback");
          return;
        }
        globe = createGlobe(canvas, {
          width,
          height: width,
          devicePixelRatio: pixelRatio,
          ...orientationRef.current,
          dark: isDark ? 1 : 0,
          diffuse: 1.2,
          mapSamples: 10000,
          mapBrightness: isDark ? 4 : 5,
          baseColor: isDark ? [0.26, 0.31, 0.35] : [0.79, 0.81, 0.78],
          markerColor: isDark ? [0.6, 0.72, 0.81] : [0.16, 0.29, 0.39],
          glowColor: isDark ? [0.08, 0.1, 0.12] : [0.96, 0.96, 0.94],
          markers: STOPS.map((stop) => ({ location: stop.coordinates, size: 0.045 })),
          markerElevation: 0.04,
          scale: 1.05,
        });
        setStatus("ready");
        requestDraw();
      } catch {
        if (!disposed) setStatus("fallback");
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        void loadGlobe();
        requestDraw();
      } else {
        stopFrame();
      }
    }, { threshold: 0.01 });
    observer.observe(visual);
    const resizeObserver = new ResizeObserver(() => {
      width = visual.clientWidth;
      requestDraw();
    });
    resizeObserver.observe(visual);
    const onVisibilityChange = () => document.hidden ? stopFrame() : requestDraw();
    const onContextLost = (event: Event) => {
      event.preventDefault();
      stopFrame();
      setStatus("fallback");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    canvas.addEventListener("webglcontextlost", onContextLost);

    return () => {
      disposed = true;
      stopFrame();
      requestRenderRef.current = () => {};
      observer.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      globe?.destroy();
      // COBE v2 wraps the canvas for marker anchors; restore React’s DOM ownership.
      const wrapper = canvas.parentElement;
      if (canvasParent && wrapper && wrapper !== canvasParent && wrapper.parentElement === canvasParent) {
        canvasParent.insertBefore(canvas, wrapper);
        wrapper.remove();
      }
    };
  }, [isDark, reducedMotion]);

  const focusLocation = (key: LocationKey) => {
    const stop = STOPS.find((item) => item.id === key);
    if (!stop) return;
    setSelected(key);
    targetRef.current = orientationFor(stop.coordinates);
    requestRenderRef.current();
  };

  return (
    <div className={cn("journey-globe", className)}>
      <div ref={visualRef} className="journey-globe-visual relative mx-auto aspect-square w-full max-w-[360px]">
        <canvas
          ref={canvasRef}
          className={cn("journey-globe-canvas size-full touch-pan-y", status === "fallback" && "invisible")}
          aria-hidden="true"
          style={{ cursor: status === "ready" ? "grab" : "default", touchAction: "pan-y pinch-zoom" }}
          onPointerDown={(event) => {
            if (status !== "ready" || event.button !== 0 || !event.isPrimary) return;
            targetRef.current = null;
            dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
            event.currentTarget.style.cursor = "grabbing";
          }}
          onPointerMove={(event) => {
            const previous = dragRef.current;
            if (!previous || previous.pointerId !== event.pointerId) return;
            orientationRef.current.phi += (event.clientX - previous.x) / 220;
            // Touch keeps vertical page scrolling; mouse and pen can also tilt the globe.
            if (event.pointerType !== "touch") orientationRef.current.theta = Math.max(-1.3, Math.min(1.3, orientationRef.current.theta + (event.clientY - previous.y) / 260));
            dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
            setSelected(null);
            requestRenderRef.current();
          }}
          onPointerUp={(event) => {
            dragRef.current = null;
            event.currentTarget.style.cursor = "grab";
          }}
          onPointerCancel={(event) => {
            dragRef.current = null;
            event.currentTarget.style.cursor = "grab";
          }}
        />
        {status === "fallback" && <p className="absolute inset-0 flex items-center justify-center px-8 text-center text-sm text-muted-foreground" role="status">{copy.fallback}</p>}
        <div className="journey-globe-toolbar absolute bottom-0 right-0">
          <button
            type="button"
            className="flex size-11 items-center justify-center border border-border bg-background text-foreground transition-colors hover:bg-secondary"
            aria-label={copy.reset}
            disabled={status !== "ready"}
            onClick={() => {
              setSelected(null);
              targetRef.current = { ...DEFAULT_ORIENTATION };
              requestRenderRef.current();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>
      <p className="journey-globe-note mt-2 text-center text-xs text-muted-foreground">{copy.caption}</p>
      <div className="journey-globe-stops mt-6 grid grid-cols-1 gap-1 sm:grid-cols-2" role="group" aria-label={copy.locations}>
        {STOPS.map((stop) => {
          const content = <>
            <span className="block text-sm font-medium text-foreground">{stop.name[locale]}</span>
            <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{stop.context[locale]}</span>
          </>;
          return status === "fallback" ? (
            <div key={stop.id} className="journey-globe-stop min-h-16 border-l-2 border-border px-3 py-2">{content}</div>
          ) : (
            <button key={stop.id} type="button" className="journey-globe-stop min-h-16 border-l-2 border-border px-3 py-2 text-left transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-secondary" aria-pressed={selected === stop.id} onClick={() => focusLocation(stop.id)}>{content}</button>
          );
        })}
      </div>
    </div>
  );
}
