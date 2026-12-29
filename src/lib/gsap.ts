"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
  desktop: "(min-width: 900px)",
  mobile: "(max-width: 899px)",
  spread: "(min-width: 900px), (orientation: landscape) and (max-height: 500px)",
} as const;

export { gsap, ScrollTrigger, useGSAP };
