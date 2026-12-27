"use client";

import { useEffect, useState, type RefObject } from "react";

export function useInView(target: RefObject<Element | null>, margin = "0px"): boolean {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const element = target.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: margin,
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target, margin]);

  return inView;
}
