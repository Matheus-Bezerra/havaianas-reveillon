const TILE = "M0 34 C30 6 90 6 120 34 S210 62 240 34";
const TILES = 16;

export const CREST = `${TILE} ${Array.from({ length: TILES - 1 }, (_, i) => {
  const x = (i + 1) * 240;
  return `C${x + 30} 6 ${x + 90} 6 ${x + 120} 34 S${x + 210} 62 ${x + 240} 34`;
}).join(" ")}`;

export const CREST_WIDTH = TILES * 240;
