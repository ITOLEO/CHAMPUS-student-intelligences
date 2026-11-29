import { useRef, useState, type CSSProperties, type PointerEvent, type WheelEvent } from "react";
import { useNavigate } from "react-router-dom";
import type { workspaceLinks } from "./workspaces";

type Item = (typeof workspaceLinks)[keyof typeof workspaceLinks][number];

export function OptionWheel({ items, activeIndex }: { items: Item[]; activeIndex: number }) {
  const navigate = useNavigate();
  const [dragOffset, setDragOffset] = useState(0);
  const startY = useRef<number | null>(null);
  const captureTarget = useRef<HTMLElement | null>(null);
  const ignoreClick = useRef(false);
  const wheelLock = useRef(0);
  const choose = (index: number) => {
    const item = items[Math.max(0, Math.min(items.length - 1, index))];
    if (item) navigate(item[0]);
  };
  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;
    startY.current = event.clientY;
    captureTarget.current = (event.target as HTMLElement).closest("button") || event.currentTarget;
    captureTarget.current.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (startY.current === null) return;
    setDragOffset(event.clientY - startY.current);
  };
  const onPointerUp = (event: PointerEvent<HTMLElement>) => {
    if (startY.current === null) return;
    const distance = event.clientY - startY.current;
    startY.current = null;
    setDragOffset(0);
    if (captureTarget.current?.hasPointerCapture(event.pointerId)) captureTarget.current.releasePointerCapture(event.pointerId);
    captureTarget.current = null;
    if (Math.abs(distance) > 12) {
      ignoreClick.current = true;
      choose(activeIndex - Math.round(distance / 55));
      window.setTimeout(() => { ignoreClick.current = false; }, 0);
    }
  };
  const onWheel = (event: WheelEvent<HTMLElement>) => {
    event.preventDefault();
    const now = performance.now();
    if (now - wheelLock.current < 260) return;
    wheelLock.current = now;
    choose(activeIndex + Math.sign(event.deltaY));
  };
  return <nav className="option-wheel" aria-label="Workspace navigation wheel" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onWheel={onWheel} onKeyDown={(event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      choose(activeIndex + (event.key === "ArrowDown" ? 1 : -1));
      event.preventDefault();
    }
  }}>
    {items.map(([to, label, Icon], index) => {
      const distance = index - activeIndex;
      const visible = Math.abs(distance) <= 3;
      return <button key={to} type="button" tabIndex={visible ? 0 : -1} aria-current={index === activeIndex ? "page" : undefined} className={index === activeIndex ? "wheel-active" : ""} style={{ "--wheel-y": `${distance * 55 + dragOffset}px`, "--wheel-tilt": `${Math.max(-3, Math.min(3, distance)) * -9}deg`, "--wheel-opacity": visible ? Math.max(.2, 1 - Math.abs(distance) * .27) : 0, "--wheel-blur": `${Math.max(0, Math.abs(distance) - 1) * 1.2}px` } as CSSProperties} onClick={(event) => { if (ignoreClick.current) { event.preventDefault(); return; } choose(index); }}>
        <Icon size={19} aria-hidden="true" /><span>{label}</span>
      </button>;
    })}
  </nav>;
}
