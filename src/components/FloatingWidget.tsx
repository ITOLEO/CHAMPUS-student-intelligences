import { useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Grip } from "lucide-react";

export function FloatingWidget({ name, className = "", children }: { name: string; className?: string; children: ReactNode }) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; y: number; left: number; right: number; top: number; bottom: number; originX: number; originY: number } | null>(null);
  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    const rect = event.currentTarget.parentElement!.getBoundingClientRect();
    start.current = { x: event.clientX, y: event.clientY, left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom, originX: position.x, originY: position.y };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!start.current) return;
    const drag = start.current;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    const x = drag.originX + Math.max(18 - drag.left, Math.min(window.innerWidth - 18 - drag.right, dx));
    const y = drag.originY + dy;
    setPosition({ x, y });
  };
  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    start.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  return <div className={`floating-widget ${dragging ? "is-dragging" : ""} ${className}`} style={{ transform: `translate(${position.x}px, ${position.y}px)` } as CSSProperties}>
    {children}
    <button type="button" className="floating-widget-handle" aria-label={`Drag ${name}; use arrow keys to move, Home to reset`} title={`Drag ${name} · double-click to reset`} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onDoubleClick={() => setPosition({ x: 0, y: 0 })} onKeyDown={(event) => {
      if (event.key === "Home") { setPosition({ x: 0, y: 0 }); event.preventDefault(); }
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) {
        const step = event.shiftKey ? 40 : 10;
        setPosition((previous) => ({ x: previous.x + (event.key === "ArrowRight" ? step : event.key === "ArrowLeft" ? -step : 0), y: previous.y + (event.key === "ArrowDown" ? step : event.key === "ArrowUp" ? -step : 0) }));
        event.preventDefault();
      }
    }}><Grip size={17} aria-hidden="true" /></button>
  </div>;
}
