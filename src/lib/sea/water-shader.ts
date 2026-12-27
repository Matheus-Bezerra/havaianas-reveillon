export const BODY_COUNT = 4;

export const WATER_VERTEX = `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const WATER_FRAGMENT = `
precision highp float;
uniform vec2 uSize;
uniform float uRatio;
uniform float uTime;
uniform float uShore;
uniform float uSurge;
uniform float uWetMark;
uniform vec3 uWater;
uniform vec3 uDeep;
uniform vec3 uFoam;
uniform vec3 uSand;
uniform vec3 uWet;
uniform vec3 uBodies[${BODY_COUNT}];

float edge(float distance, float width) {
  return 1.0 - smoothstep(width - 1.0, width + 1.0, abs(distance));
}

void main() {
  vec2 p = gl_FragCoord.xy / uRatio;
  p.y = uSize.y - p.y;
  float unit = clamp(min(uSize.x, uSize.y) / 700.0, 0.6, 1.4);

  float swell = sin(p.x / (90.0 * unit) + uTime * 0.6) * 14.0 * unit;
  float band = sin((p.y + swell) / (38.0 * unit) - uTime * 0.8);
  vec3 color = mix(uWater, uDeep, smoothstep(0.55, 0.62, band));

  vec2 cell = vec2(150.0, 92.0) * unit;
  vec2 drifted = p + vec2(uTime * 12.0 * unit, swell * 0.5);
  float row = floor(drifted.y / cell.y);
  drifted.x += row * cell.x * 0.43;
  vec2 local = mod(drifted, cell) - cell * 0.5;
  float seed = fract(sin(dot(floor(drifted / cell), vec2(12.9, 78.2))) * 43758.5);
  float arc = local.y + cos(local.x / (15.0 * unit)) * 5.0 * unit;
  float dash = edge(arc, 2.0 * unit) * (1.0 - smoothstep(20.0 * unit, 26.0 * unit, abs(local.x)));
  color = mix(color, uFoam, dash * step(0.55, seed) * (0.45 + 0.3 * sin(uTime + seed * 20.0)));

  for (int i = 0; i < ${BODY_COUNT}; i++) {
    vec3 body = uBodies[i];
    vec2 q = p - body.xy;
    q.y *= 0.82;
    float wobble = sin(atan(q.y, q.x) * 6.0 + uTime * 2.0 + float(i)) * 4.0 * unit;
    float ring = length(q) - body.z - wobble;
    color = mix(color, uDeep * 0.82, (1.0 - smoothstep(-6.0, 6.0, length(q - vec2(10.0, 18.0) * unit) - body.z * 0.86)) * 0.45);
    color = mix(color, uFoam, edge(ring, 3.5 * unit) * 0.9);
  }

  float tide = sin(p.x / (120.0 * unit) + uTime * 0.9) * 13.0 * unit + sin(p.x / (47.0 * unit) - uTime * 1.3) * 6.0 * unit;
  float shore = uSize.y * uShore + tide + sin(uTime * 0.8) * 10.0 * unit;

  float wetLine = uSize.y * uWetMark + sin(p.x / (150.0 * unit)) * 8.0 * unit;
  vec3 sand = mix(uWet, uSand, smoothstep(wetLine - 1.0, wetLine + 1.0, p.y));
  float grain = fract(sin(dot(floor(p / 3.0), vec2(41.3, 289.1))) * 17341.7);
  sand *= 0.96 + grain * 0.08;
  color = mix(color, sand, smoothstep(shore - 1.0, shore + 1.0, p.y));
  color = mix(color, uFoam, edge(p.y - shore, (7.0 + 16.0 * uSurge) * unit));
  float behind = step(p.y, shore);
  color = mix(color, uFoam, edge(p.y - shore + 52.0 * unit, 6.0 * unit) * uSurge * behind);
  color = mix(color, uFoam, edge(p.y - shore + 96.0 * unit, 3.0 * unit) * uSurge * behind * 0.7);

  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`;
