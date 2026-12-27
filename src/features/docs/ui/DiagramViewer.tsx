'use client';

import type { PointerEvent as ReactPointerEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

const SCALE_MIN = 0.5;
const SCALE_MAX = 8;
const SCALE_STEP = 1.2;
const BUTTON_CLASS = 'min-w-8 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted';
const INITIAL_VIEW = { x: 0, y: 0, scale: 1 };

type TPoint = { x: number; y: number };

// Read-only viewer: drag to pan, pinch or Ctrl/Cmd + wheel to zoom (plain wheel in full screen).
export function DiagramViewer({ svg }: Readonly<{ svg: string }>) {
  const [view, setView] = useState(INITIAL_VIEW);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointersRef = useRef(new Map<number, TPoint>());
  // The inline box keeps the diagram's own height, capped so a tall diagram stays on one screen.
  const svgHeight = Number(/viewBox="[\d.-]+ [\d.-]+ [\d.-]+ ([\d.]+)"/.exec(svg)?.[1] ?? 400);

  // Zoom so the content under `point` (measured from the stage centre) stays where it is.
  const zoomBy = useCallback((factor: number, point: TPoint = { x: 0, y: 0 }) => {
    setView((current) => {
      const scale = Math.min(SCALE_MAX, Math.max(SCALE_MIN, current.scale * factor));
      const ratio = scale / current.scale;
      return { scale, x: point.x - (point.x - current.x) * ratio, y: point.y - (point.y - current.y) * ratio };
    });
  }, []);

  function fromCentre(clientX: number, clientY: number): TPoint {
    const box = stageRef.current?.getBoundingClientRect();
    return box ? { x: clientX - box.left - box.width / 2, y: clientY - box.top - box.height / 2 } : { x: 0, y: 0 };
  }

  function toggleFullScreen() {
    setView(INITIAL_VIEW);
    setIsFullScreen(current => !current);
  }

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return undefined;
    }
    // React's onWheel is passive, so preventDefault needs a native listener.
    function handleWheel(event: WheelEvent) {
      // Inline, a plain wheel must keep scrolling the page.
      if (!isFullScreen && !event.ctrlKey && !event.metaKey) {
        return;
      }
      event.preventDefault();
      zoomBy(Math.exp(-event.deltaY * 0.005), fromCentre(event.clientX, event.clientY));
    }
    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, [isFullScreen, zoomBy]);

  useEffect(() => {
    if (!isFullScreen) {
      return undefined;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setView(INITIAL_VIEW);
        setIsFullScreen(false);
      }
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullScreen]);

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const pointers = pointersRef.current;
    const previous = pointers.get(event.pointerId);
    if (!previous) {
      return;
    }
    const next = { x: event.clientX, y: event.clientY };
    pointers.set(event.pointerId, next);
    const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
    if (other) {
      const before = Math.hypot(previous.x - other.x, previous.y - other.y);
      if (before > 0) {
        zoomBy(Math.hypot(next.x - other.x, next.y - other.y) / before, fromCentre((next.x + other.x) / 2, (next.y + other.y) / 2));
      }
      return;
    }
    setView(current => ({ ...current, x: current.x + next.x - previous.x, y: current.y + next.y - previous.y }));
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    pointersRef.current.delete(event.pointerId);
  }

  return (
    <div
      {...(isFullScreen && { 'role': 'dialog', 'aria-modal': true, 'aria-label': 'Diagram viewer' })}
      className={isFullScreen ? 'fixed inset-0 z-50 flex flex-col bg-background' : 'mb-5 rounded-xl border border-foreground/20 bg-background'}
    >
      <div className="flex items-center justify-end gap-1.5 border-b border-foreground/15 p-2">
        <button type="button" aria-label="Zoom out" onClick={() => zoomBy(1 / SCALE_STEP)} className={BUTTON_CLASS}>−</button>
        <span className="min-w-12 text-center text-xs text-muted-foreground">{`${Math.round(view.scale * 100)}%`}</span>
        <button type="button" aria-label="Zoom in" onClick={() => zoomBy(SCALE_STEP)} className={BUTTON_CLASS}>+</button>
        <button type="button" onClick={() => setView(INITIAL_VIEW)} className={BUTTON_CLASS}>Reset</button>
        <button type="button" onClick={toggleFullScreen} className={BUTTON_CLASS}>{isFullScreen ? 'Close' : 'Full screen'}</button>
      </div>
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        style={isFullScreen ? undefined : { height: `clamp(240px, ${svgHeight}px, 70vh)` }}
        // Inline, touch keeps vertical page scrolling; full screen takes every gesture, including pinch.
        className={`cursor-grab overflow-hidden p-4 select-none active:cursor-grabbing ${isFullScreen ? 'flex-1 touch-none' : 'touch-pan-y'}`}
      >
        <div
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
          // The diagram starts at readable size; a tall one runs past the box and is reached by dragging.
          className="h-full w-full [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:max-w-full"
          // eslint-disable-next-line react-dom/no-dangerously-set-innerhtml -- mermaid sanitises this SVG with DOMPurify when securityLevel is 'strict'
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>
    </div>
  );
}
