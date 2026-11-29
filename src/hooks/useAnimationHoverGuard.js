import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const interactionLockDepth = new WeakMap();

export function lockSectionInteractions(element) {
  if (!element) return;

  const depth = (interactionLockDepth.get(element) || 0) + 1;
  interactionLockDepth.set(element, depth);
  element.classList.add("animation-in-progress");
}

export function unlockSectionInteractions(element) {
  if (!element) return;

  const depth = Math.max((interactionLockDepth.get(element) || 0) - 1, 0);
  interactionLockDepth.set(element, depth);

  if (depth === 0) {
    element.classList.remove("animation-in-progress");
  }
}

export function useAnimationHoverGuard(
  containerRef,
  { trigger, start = "top 50%", end = "top 20%" } = {}
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const target = typeof trigger === "string"
      ? container.querySelector(trigger)
      : trigger || container;

    if (!target) return;

    const guardTrigger = ScrollTrigger.create({
      trigger: target,
      start,
      end,
      onEnter: () => lockSectionInteractions(container),
      onEnterBack: () => lockSectionInteractions(container),
      onLeave: () => unlockSectionInteractions(container),
      onLeaveBack: () => unlockSectionInteractions(container),
      onUpdate: (self) => {
        if (self.progress >= 0.995) {
          unlockSectionInteractions(container);
        }
      },
    });

    return () => {
      guardTrigger.kill();
      interactionLockDepth.delete(container);
      container.classList.remove("animation-in-progress");
    };
  }, [containerRef, trigger, start, end]);
}
