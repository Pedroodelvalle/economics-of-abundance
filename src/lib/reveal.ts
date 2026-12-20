// Attach to the mounted content, since a route change can precede the new DOM.
// Entries start fully readable, including during hydration and anchor jumps.
function watch(blocks: Iterable<Element>, animation: "section-in" | "reading-in") {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!("IntersectionObserver" in window) || reducedMotion.matches) return;

  const below = new WeakSet<Element>();
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) {
      const bottom = rootBounds?.bottom ?? window.innerHeight;
      if (!isIntersecting) {
        if (boundingClientRect.top >= bottom) below.add(target);
        else observer.unobserve(target);
        continue;
      }
      observer.unobserve(target);
      if (
        reducedMotion.matches ||
        !below.has(target) ||
        boundingClientRect.top <= bottom * 0.65 ||
        target.matches(":target, :focus-within")
      )
        continue;
      // Finishing or interrupting a reveal should leave the same readable text.
      const finish = (event: Event) => {
        if (event.target !== target) return;
        target.classList.remove(animation);
        target.removeEventListener("animationend", finish);
        target.removeEventListener("animationcancel", finish);
      };
      target.addEventListener("animationend", finish);
      target.addEventListener("animationcancel", finish);
      target.classList.add(animation);
    }
  });
  for (const block of blocks) observer.observe(block);
  return () => observer.disconnect();
}

export function revealSection(node: HTMLElement | null) {
  if (node) return watch([node], "section-in");
}

export function revealReading(node: HTMLElement | null) {
  if (!node) return;
  const paragraphs = node.querySelectorAll(
    ".prose > :is(p, h2, h3, blockquote), .endnotes section > p, .question-body > p, .notes section > p, .notes section > div > p",
  );
  return watch(paragraphs, "reading-in");
}
