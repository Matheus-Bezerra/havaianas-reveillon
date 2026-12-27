"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useState, type RefObject } from "react";
import { Color, Vector2, Vector3, type ShaderMaterial } from "three";
import { SEA_COLORS } from "@/data/sea";
import type { Tide } from "@/lib/sea/tide";
import { BODY_COUNT, WATER_FRAGMENT, WATER_VERTEX } from "@/lib/sea/water-shader";

type SurfaceProps = {
  tide: RefObject<Tide>;
  floats: RefObject<(HTMLElement | null)[]>;
};

function createUniforms() {
  return {
    uSize: { value: new Vector2(1, 1) },
    uRatio: { value: 1 },
    uTime: { value: 0 },
    uShore: { value: 1 },
    uSurge: { value: 0 },
    uWetMark: { value: 0 },
    uWater: { value: new Color(SEA_COLORS.water) },
    uDeep: { value: new Color(SEA_COLORS.deep) },
    uFoam: { value: new Color(SEA_COLORS.foam) },
    uSand: { value: new Color(SEA_COLORS.sand) },
    uWet: { value: new Color(SEA_COLORS.wet) },
    uBodies: { value: Array.from({ length: BODY_COUNT }, () => new Vector3(-999, -999, 0)) },
  };
}

function Surface({ tide, floats }: SurfaceProps) {
  const material = useRef<ShaderMaterial>(null);
  const [uniforms] = useState(createUniforms);
  const size = useThree((state) => state.size);
  const viewport = useThree((state) => state.viewport);
  const canvas = useThree((state) => state.gl.domElement);

  useFrame((_, delta) => {
    const live = material.current?.uniforms;
    if (!live) return;
    live.uSize.value.set(size.width, size.height);
    live.uRatio.value = viewport.dpr;
    live.uTime.value += Math.min(delta, 1 / 30);
    live.uSurge.value = tide.current.surge;
    live.uWetMark.value = tide.current.wet;
    live.uShore.value = tide.current.shore;
    const frame = canvas.getBoundingClientRect();
    floats.current.forEach((float, i) => {
      if (!float) return;
      const box = float.getBoundingClientRect();
      const x = box.left + box.width / 2 - frame.left;
      const y = box.top + box.height / 2 - frame.top;
      live.uBodies.value[i].set(x, y, float.offsetWidth * 0.56);
    });
  });

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={WATER_VERTEX}
        fragmentShader={WATER_FRAGMENT}
      />
    </mesh>
  );
}

export function Water({ active, ...surface }: SurfaceProps & { active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.25]}
      flat
      frameloop={active ? "always" : "never"}
      gl={{ antialias: false, depth: false, stencil: false }}
    >
      <Surface {...surface} />
    </Canvas>
  );
}
