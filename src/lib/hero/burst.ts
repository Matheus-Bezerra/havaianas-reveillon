const SPIKES = 22;
const POINTS = SPIKES * 2;
const LENGTHS = Array.from({ length: POINTS }, (_, i) =>
  i % 2 === 0 ? 1.12 + 0.2 * Math.sin(i * 2.4) : 0.8 + 0.06 * Math.sin(i * 1.7),
);

export function burstShape(progress: number, reach: number, x: number, y: number): string {
  const spread = 1 - progress * 0.35;
  const points = LENGTHS.map((length, i) => {
    const angle = (i / POINTS) * Math.PI * 2 + progress * 0.35;
    const radius = progress * reach * (1 + (length - 1) * spread);
    return `${(x + Math.cos(angle) * radius).toFixed(1)}px ${(y + Math.sin(angle) * radius).toFixed(1)}px`;
  });
  return `polygon(${points.join(",")})`;
}
