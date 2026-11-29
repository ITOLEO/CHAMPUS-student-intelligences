import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ClipboardList, Layers } from "lucide-react";

type Stat = { label: string; value: number; to: string; icon: typeof BookOpen };
export function StudentStatsOrbit({ courses, tasks, artifacts }: { courses: number; tasks: number; artifacts: number }) {
  const stats: Stat[] = [
    { label: "Courses", value: courses, to: "/plan", icon: BookOpen },
    { label: "Assigned tasks", value: tasks, to: "/plan", icon: ClipboardList },
    { label: "Submitted artifacts", value: artifacts, to: "/portfolio", icon: Layers },
  ];
  const [angle, setAngle] = useState(-Math.PI / 2);
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [width, setWidth] = useState(900);
  const orbitRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; angle: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const resumeTimer = useRef<number | null>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    if (orbitRef.current) observer.observe(orbitRef.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let previous = performance.now();
    const tick = (time: number) => {
      const elapsed = Math.min(time - previous, 50);
      previous = time;
      setAngle((value) => value + elapsed * Math.PI * 2 / 30000);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused]);
  const pointerDown = (event: PointerEvent<HTMLDivElement>) => { drag.current = { x: event.clientX, angle, moved: false }; setPaused(true); event.currentTarget.setPointerCapture(event.pointerId); };
  const pointerMove = (event: PointerEvent<HTMLDivElement>) => { if (!drag.current) return; const delta = event.clientX - drag.current.x; if (Math.abs(delta) > 5) drag.current.moved = true; setAngle(drag.current.angle + delta / Math.max(width, 300) * Math.PI * 2); };
  const pointerUp = () => { suppressClick.current = Boolean(drag.current?.moved); drag.current = null; setPaused(false); };
  useEffect(() => () => { if (resumeTimer.current !== null) window.clearTimeout(resumeTimer.current); }, []);
  const radiusX = Math.max(105, Math.min(340, width * .32));
  const radiusY = width < 650 ? 68 : 83;
  return <section className="stats-orbit panel" aria-label="Student activity snapshot" onMouseEnter={() => setPaused(true)} onMouseLeave={() => { if (!drag.current) setPaused(false); }}>
    <div className="stats-orbit-head"><span className="overline">Your activity</span><h2>Learning in motion</h2><p>Drag to explore your workspace, or choose a card.</p></div>
    <div className="stats-orbit-stage" ref={orbitRef} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp}>
      <div className="stats-orbit-path" aria-hidden="true" />
      {stats.map((item, index) => {
        const position = angle + index * Math.PI * 2 / 3;
        const x = Math.cos(position) * radiusX;
        const y = Math.sin(position) * radiusY;
        const depth = (Math.sin(position) + 1) / 2;
        const Icon = item.icon;
        return <button key={item.label} type="button" className={`stats-orbit-card${selected === index ? " is-selected" : ""}`} style={{ transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(${.85 + depth * .16})`, zIndex: Math.round(depth * 10) + (selected === index ? 12 : 0) }} onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } setSelected(index); setAngle(Math.PI / 2 - index * Math.PI * 2 / 3); setPaused(true); if (resumeTimer.current !== null) window.clearTimeout(resumeTimer.current); resumeTimer.current = window.setTimeout(() => setPaused(false), 2200); }} aria-pressed={selected === index}><Icon size={23} /><b>{item.value}</b><span>{item.label}</span></button>;
      })}
      <div className="stats-orbit-center"><span>CHAMPUS</span><strong>{stats[selected].label}</strong><Link to={stats[selected].to}>Explore <span aria-hidden="true">→</span></Link></div>
    </div>
  </section>;
}
