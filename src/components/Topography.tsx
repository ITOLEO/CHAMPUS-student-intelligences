import { useEffect, useRef } from "react";

export function Topography() {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, phase = 0, last = 0, pulse = -10;
    let x = -1, y = -1, lift = 0, inside = false, visible = true;
    function draw(now: number) {
      frame = 0;
      const w = canvas!.clientWidth, h = canvas!.clientHeight;
      const ratio = Math.min(devicePixelRatio, 2);
      if (canvas!.width !== Math.round(w * ratio) || canvas!.height !== Math.round(h * ratio)) {
        canvas!.width = Math.round(w * ratio);
        canvas!.height = Math.round(h * ratio);
      }
      ctx!.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx!.clearRect(0, 0, w, h);
      phase += motion.matches ? 0 : Math.min(now - last, 50) * .00025;
      last = now;
      lift += ((inside ? 1 : 0) - lift) * .08;
      for (const side of [-1, 1]) {
        for (let line = 0; line < 22; line++) {
          const major = line % 5 === 0;
          ctx!.beginPath();
          for (let k = 0; k <= 128; k++) {
            const a = k * Math.PI / 64;
            const r = (.13 + line * .021) * (1 + .15 * Math.sin(3*a + phase) + .08 * Math.cos(5*a - phase*.6));
            const px = w * (side < 0 ? .03 : .99) + w*r*Math.cos(a);
            const py = h * (side < 0 ? .8 : .18) + h*r*Math.sin(a)*1.25 + .16*(px-w*(side<0?.03:.99));
            const distance = Math.hypot(px-x, py-y);
            const age = (now - pulse)/1000;
            const ripple = age >= 0 && age < 1.4 ? 13*(1-age/1.4)*Math.exp(-(((distance-age*250)/45)**2)) : 0;
            const offset = motion.matches ? 0 : lift*24*Math.exp(-distance*distance/18000) + ripple;
            if (k === 0) ctx!.moveTo(px,py-offset);
            else ctx!.lineTo(px,py-offset);
          }
          ctx!.closePath();
          ctx!.strokeStyle = major ? "rgba(47,79,232,.36)" : "rgba(52,78,182,.19)";
          ctx!.lineWidth = major ? 1.5 : 1;
          ctx!.stroke();
        }
      }
      if (visible && !motion.matches) frame = requestAnimationFrame(draw);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      x=e.clientX-rect.left; y=e.clientY-rect.top; inside=true;
    }
    function leave() { inside=false; }
    function press(e: PointerEvent) { move(e); pulse=performance.now(); }
    const observer = new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; refresh(); });
    observer.observe(canvas);
    const resize = new ResizeObserver(refresh);
    resize.observe(canvas);
    canvas.addEventListener("pointermove",move);
    canvas.addEventListener("pointerleave",leave);
    canvas.addEventListener("pointerdown",press);
    motion.addEventListener("change",refresh);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect();
      canvas.removeEventListener("pointermove",move);
      canvas.removeEventListener("pointerleave",leave);
      canvas.removeEventListener("pointerdown",press);
      motion.removeEventListener("change",refresh);
    };
  }, []);
  return <canvas ref={surface} className="hero-contours" aria-hidden="true" />;
}
