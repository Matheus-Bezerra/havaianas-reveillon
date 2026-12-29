"use client";

import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import { TextureLoader, Vector2, type BufferGeometry } from "three";
import { SLIPPER_SCAN } from "@/data/slipper-scan";
import type { Rubber } from "@/lib/slipper/rubber";
import { buildSole } from "@/lib/slipper/sole";
import { buildStrap } from "@/lib/slipper/strap";
import { screenTexture } from "@/lib/slipper/textures";

const { colors } = SLIPPER_SCAN;
const TEXTURES = [
  "footbed",
  "footbedNormal",
  "sole",
  "soleNormal",
  "strap",
  "strapNormal",
] as const;
const ANISOTROPY = 8;
const FOOTBED_RELIEF = new Vector2(0.5, 0.5);
const SOLE_RELIEF = new Vector2(0.7, 0.7);
const STRAP_RELIEF = new Vector2(0.4, 0.4);
const STRIPES = { upper: "#1F8A4C", lower: "#F2C230" } as const;

function buildGeometries() {
  return { ...buildSole(), strap: buildStrap() } satisfies Record<string, BufferGeometry>;
}

let built: ReturnType<typeof buildGeometries> | null = null;

function slipperGeometries() {
  return (built ??= buildGeometries());
}

export function SlipperModel({ rubber }: { rubber: Rubber }) {
  const [sources] = useState(() => TEXTURES.map(screenTexture));
  const [footbed, footbedNormal, sole, soleNormal, strap, strapNormal] = useLoader(
    TextureLoader,
    sources,
  );
  const geometries = useMemo(() => slipperGeometries(), []);
  useEffect(
    () => () => {
      for (const geometry of Object.values(geometries)) geometry.dispose();
    },
    [geometries],
  );

  const shared = { customDepthMaterial: rubber.shadow, castShadow: true, receiveShadow: true };

  return (
    <group>
      <mesh geometry={geometries.footbed} {...shared}>
        <meshStandardMaterial
          map={footbed}
          map-anisotropy={ANISOTROPY}
          normalMap={footbedNormal}
          normalMap-anisotropy={ANISOTROPY}
          normalScale={FOOTBED_RELIEF}
          roughness={0.72}
          vertexColors
          onBeforeCompile={rubber.shape}
        />
      </mesh>
      <mesh geometry={geometries.wall} {...shared}>
        <meshStandardMaterial
          color={colors.footbed}
          roughness={0.78}
          onBeforeCompile={rubber.shape}
        />
      </mesh>
      <mesh geometry={geometries.sole} {...shared}>
        <meshStandardMaterial
          map={sole}
          map-anisotropy={ANISOTROPY}
          normalMap={soleNormal}
          normalMap-anisotropy={ANISOTROPY}
          normalScale={SOLE_RELIEF}
          roughness={0.7}
          onBeforeCompile={rubber.shape}
        />
      </mesh>
      <mesh geometry={geometries.strap} {...shared}>
        <meshStandardMaterial
          map={strap}
          map-anisotropy={ANISOTROPY}
          normalMap={strapNormal}
          normalMap-anisotropy={ANISOTROPY}
          normalScale={STRAP_RELIEF}
          roughness={0.48}
          onBeforeCompile={rubber.shape}
        />
      </mesh>
      <mesh geometry={geometries.upperStripe} {...shared}>
        <meshStandardMaterial
          color={STRIPES.upper}
          roughness={0.7}
          onBeforeCompile={rubber.shape}
        />
      </mesh>
      <mesh geometry={geometries.lowerStripe} {...shared}>
        <meshStandardMaterial
          color={STRIPES.lower}
          roughness={0.7}
          onBeforeCompile={rubber.shape}
        />
      </mesh>
    </group>
  );
}
