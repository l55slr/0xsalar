"use client";

import { ImageIcon } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { ProjectItem } from "@/config/site";
import { cn } from "@/lib/utils";

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeMediaQuery(query: string, callback: () => void) {
  const mql = window.matchMedia(query);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

const subscribeHoverCapability = (callback: () => void) =>
  subscribeMediaQuery(HOVER_QUERY, callback);
const getHoverSnapshot = () => window.matchMedia(HOVER_QUERY).matches;

const subscribeReducedMotion = (callback: () => void) =>
  subscribeMediaQuery(REDUCED_MOTION_QUERY, callback);
const getReducedMotionSnapshot = () =>
  window.matchMedia(REDUCED_MOTION_QUERY).matches;

const getServerSnapshot = () => false;

const PREVIEW_WIDTH = 300;
const PREVIEW_HEIGHT = 240;
const SPRING_STIFFNESS = 260;
const SPRING_DAMPING = 26;
const SPRING_MASS = 0.6;
const PAPER_EDGE =
  "polygon(1% 2%, 12% 0.5%, 25% 1.5%, 38% 0%, 54% 1%, 69% 0.5%, 83% 1.5%, 98% 0%, 99% 14%, 98.5% 31%, 100% 48%, 99% 65%, 99.5% 82%, 98% 99%, 84% 98%, 70% 100%, 55% 98.5%, 40% 99.5%, 25% 98%, 11% 99.5%, 0% 98%, 1% 82%, 0% 65%, 1.5% 48%, 0.5% 31%, 1% 15%)";
const PAPER_TEXTURE = {
  backgroundImage:
    "radial-gradient(var(--foreground, #171717) 0.45px, transparent 0.65px)",
  backgroundSize: "3px 3px",
};

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function isGitHubUrl(url: string): boolean {
  const domain = getDomain(url).toLowerCase();
  return domain === "github.com" || domain.endsWith(".github.com");
}

function isSameOriginUrl(url: string): boolean {
  try {
    return new URL(url, window.location.href).origin === window.location.origin;
  } catch {
    // Fail closed: an invalid URL should never be embedded as a live preview.
    return true;
  }
}

export function ProjectList({ projects }: { projects: ProjectItem[] }) {
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [renderedProject, setRenderedProject] = useState<ProjectItem | null>(
    null,
  );
  const [previewVisible, setPreviewVisible] = useState(false);

  const previewRef = useRef<HTMLDivElement>(null);
  const exitTimerRef = useRef<number | null>(null);
  const enterFrameRef = useRef<number | null>(null);
  const springRef = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    vx: 0,
    vy: 0,
    rafId: 0,
    lastTime: 0,
    initialized: false,
  });

  const canHover = useSyncExternalStore(
    subscribeHoverCapability,
    getHoverSnapshot,
    getServerSnapshot,
  );
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerSnapshot,
  );

  const stepSpring = useCallback(function tick(now: number) {
    const s = springRef.current;
    const dt = Math.min(0.05, Math.max(0.001, (now - s.lastTime) / 1000));
    s.lastTime = now;

    const ax =
      (-SPRING_STIFFNESS * (s.x - s.tx) - SPRING_DAMPING * s.vx) / SPRING_MASS;
    const ay =
      (-SPRING_STIFFNESS * (s.y - s.ty) - SPRING_DAMPING * s.vy) / SPRING_MASS;
    s.vx += ax * dt;
    s.vy += ay * dt;
    s.x += s.vx * dt;
    s.y += s.vy * dt;

    if (previewRef.current) {
      previewRef.current.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
    }

    const settled =
      Math.abs(s.x - s.tx) < 0.25 &&
      Math.abs(s.y - s.ty) < 0.25 &&
      Math.abs(s.vx) < 0.5 &&
      Math.abs(s.vy) < 0.5;

    if (settled) {
      s.x = s.tx;
      s.y = s.ty;
      s.vx = 0;
      s.vy = 0;
      if (previewRef.current) {
        previewRef.current.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
      }
      s.rafId = 0;
    } else {
      s.rafId = window.requestAnimationFrame(tick);
    }
  }, []);

  const setSpringTarget = useCallback(
    (tx: number, ty: number, snap = false) => {
      const s = springRef.current;
      s.tx = tx;
      s.ty = ty;
      if (snap || !s.initialized) {
        s.x = tx;
        s.y = ty;
        s.vx = 0;
        s.vy = 0;
        s.initialized = true;
        if (previewRef.current) {
          previewRef.current.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
        }
        return;
      }
      if (!s.rafId) {
        s.lastTime = performance.now();
        s.rafId = window.requestAnimationFrame(stepSpring);
      }
    },
    [stepSpring],
  );

  const handlePreviewEnd = useCallback(() => {
    setActiveProject(null);
    setPreviewVisible(false);
    if (enterFrameRef.current) {
      window.cancelAnimationFrame(enterFrameRef.current);
      enterFrameRef.current = null;
    }
    if (exitTimerRef.current) {
      window.clearTimeout(exitTimerRef.current);
    }
    exitTimerRef.current = window.setTimeout(() => {
      setRenderedProject(null);
      springRef.current.initialized = false;
      exitTimerRef.current = null;
    }, 180);
  }, []);

  useEffect(() => {
    const spring = springRef.current;
    window.addEventListener("scroll", handlePreviewEnd, { passive: true });
    return () => {
      window.removeEventListener("scroll", handlePreviewEnd);
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      if (enterFrameRef.current)
        window.cancelAnimationFrame(enterFrameRef.current);
      if (spring.rafId) {
        window.cancelAnimationFrame(spring.rafId);
      }
    };
  }, [handlePreviewEnd]);

  const computePointerTarget = (clientX: number, clientY: number) => {
    const flip = clientX > window.innerWidth - PREVIEW_WIDTH - 48;
    return {
      x: clientX + (flip ? -(PREVIEW_WIDTH + 24) : 24),
      y: Math.max(
        16,
        Math.min(
          clientY - PREVIEW_HEIGHT / 2,
          window.innerHeight - PREVIEW_HEIGHT - 24,
        ),
      ),
    };
  };

  const handleMouseMove = useCallback(
    (event: React.MouseEvent) => {
      if (!activeProject) return;
      const target = computePointerTarget(event.clientX, event.clientY);
      setSpringTarget(target.x, target.y);
    },
    [setSpringTarget, activeProject],
  );

  const handlePreviewStart = useCallback(
    (
      project: ProjectItem,
      pointer?: { x: number; y: number },
      anchor?: DOMRect,
    ) => {
      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      if (enterFrameRef.current) {
        window.cancelAnimationFrame(enterFrameRef.current);
        enterFrameRef.current = null;
      }

      const wasHidden = !activeProject;
      setActiveProject(project);
      setRenderedProject(project);

      if (anchor) {
        const flip = anchor.right > window.innerWidth - PREVIEW_WIDTH - 48;
        setSpringTarget(
          flip ? anchor.left - PREVIEW_WIDTH - 16 : anchor.right + 16,
          Math.max(
            16,
            Math.min(anchor.top, window.innerHeight - PREVIEW_HEIGHT - 24),
          ),
          wasHidden,
        );
      } else if (pointer) {
        const target = computePointerTarget(pointer.x, pointer.y);
        setSpringTarget(target.x, target.y, wasHidden);
      }

      if (wasHidden) {
        setPreviewVisible(false);
        enterFrameRef.current = window.requestAnimationFrame(() => {
          enterFrameRef.current = null;
          if (previewRef.current) {
            const s = springRef.current;
            previewRef.current.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
          }
          setPreviewVisible(true);
        });
      } else {
        setPreviewVisible(true);
      }
    },
    [activeProject, setSpringTarget],
  );

  const allowPreview = canHover && !prefersReducedMotion;
  const previewItem = allowPreview ? renderedProject : null;
  const showLiveSite =
    previewItem &&
    !isGitHubUrl(previewItem.url) &&
    !previewItem.previewImage &&
    !isSameOriginUrl(previewItem.url);

  return (
    <>
      <ul
        aria-label="Projects"
        onMouseMove={handleMouseMove}
        onMouseLeave={handlePreviewEnd}
        className="mb-4 list-none text-[13px] leading-[1.6] text-[#555] dark:text-[#a1a1a1]"
      >
        {projects.map((project) => (
          <li key={project.url} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-[3px] w-[3px] shrink-0 rounded-full bg-[#bbb] dark:bg-[#555]"
            />
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={(event) =>
                handlePreviewStart(project, {
                  x: event.clientX,
                  y: event.clientY,
                })
              }
              onMouseLeave={handlePreviewEnd}
              onFocus={(event) =>
                handlePreviewStart(
                  project,
                  undefined,
                  event.currentTarget.getBoundingClientRect(),
                )
              }
              onBlur={handlePreviewEnd}
              className="text-[#111] transition-colors duration-150 hover:text-black dark:text-[#ededed] dark:hover:text-white"
            >
              {project.title}
            </a>
          </li>
        ))}
      </ul>

      {previewItem ? (
        <div
          ref={previewRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-50 w-[300px] drop-shadow-[2px_4px_6px_var(--border)] will-change-transform"
        >
          <div
            className={cn(
              "relative isolate bg-card p-3 text-card-foreground transition-[opacity,transform] duration-180 ease-[cubic-bezier(0.22,1,0.36,1)]",
              previewVisible
                ? "scale-100 rotate-[1.5deg] opacity-100"
                : "scale-[0.92] -rotate-2 opacity-0",
            )}
            style={{ clipPath: PAPER_EDGE }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 opacity-[0.08]"
              style={PAPER_TEXTURE}
            />
            <div className="relative overflow-hidden bg-muted/40">
              {previewItem.previewImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewItem.previewImage}
                  alt={previewItem.title}
                  className="aspect-video w-full object-cover saturate-[0.7]"
                />
              ) : showLiveSite ? (
                <div className="relative aspect-video w-full overflow-hidden">
                  <iframe
                    src={previewItem.url}
                    title={previewItem.title}
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin"
                    tabIndex={-1}
                    className="pointer-events-none h-[720px] w-[1280px] origin-top-left scale-[0.215625] border-0 bg-white"
                  />
                </div>
              ) : (
                <div className="flex aspect-video w-full items-center justify-center text-muted-foreground">
                  <ImageIcon
                    aria-hidden="true"
                    className="size-8 stroke-[1.25]"
                  />
                </div>
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.12] mix-blend-multiply dark:mix-blend-screen"
                style={PAPER_TEXTURE}
              />
            </div>
            <div className="flex items-start gap-3 pt-2">
              <div className="line-clamp-2 min-w-0 flex-1 font-serif text-lg italic leading-5">
                {previewItem.title}
              </div>
              <span className="shrink-0 pt-1 font-mono text-[10px] text-muted-foreground">
                {getDomain(previewItem.url)}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
