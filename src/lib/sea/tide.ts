import { SHORE } from "@/data/sea";

export type Tide = { shore: number; wet: number; surge: number };

export function createTide(): Tide {
  return { shore: SHORE.start, wet: SHORE.start + SHORE.damp, surge: 0 };
}
