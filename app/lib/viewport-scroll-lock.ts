// A fixed body prevents iPad Safari from chaining a modal swipe to the page.
export function lockViewportScroll(view: Window) {
  const { body, documentElement } = view.document;
  const { scrollX, scrollY } = view;
  const before = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    width: body.style.width,
    overflow: body.style.overflow,
  };
  const rootOverflow = documentElement.style.overflow;
  Object.assign(body.style, {
    position: "fixed", top: `-${scrollY}px`, left: `-${scrollX}px`, width: "100%", overflow: "hidden",
  });
  documentElement.style.overflow = "hidden";
  return () => {
    Object.assign(body.style, before);
    documentElement.style.overflow = rootOverflow;
    view.scrollTo({ top: scrollY, left: scrollX, behavior: "instant" });
  };
}
