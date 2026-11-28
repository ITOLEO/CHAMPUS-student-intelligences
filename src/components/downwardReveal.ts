// Only arm a reveal after its target is fully below the viewport.
export function downwardReveal(
  play: (target: Element) => void,
  reset?: (target: Element) => void,
) {
  const armed = new WeakMap<Element, number>();
  return new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const bottom = entry.rootBounds?.bottom ?? window.innerHeight;
      if (!entry.isIntersecting) {
        if (entry.boundingClientRect.top >= bottom) {
          armed.set(entry.target, window.scrollY);
        } else {
          armed.delete(entry.target);
        }
        reset?.(entry.target);
      } else {
        const start = armed.get(entry.target);
        armed.delete(entry.target);
        if (start !== undefined && window.scrollY > start) play(entry.target);
      }
    }
  });
}
