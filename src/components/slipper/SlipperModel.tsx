"use client";

import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { TextureLoader, Vector2 } from "three";
import { SLIPPER_SCAN } from "@/data/slipper-scan";
import { buildSole } from "@/lib/slipper/sole";
import { buildStrap } from "@/lib/slipper/strap";

const { textures, colors } = SLIPPER_SCAN;
const TEXTURE_URLS = [
  textures.footbed,
  textures.footbedNormal,
  textures.sole,
  textures.soleNormal,
  textures.strap,
  textures.strapNormal,
];
const ANISOTROPY = 8;
const FOOTBED_RELIEF = new Vector2(0.5, 0.5);
const SOLE_RELIEF = new Vector2(0.7, 0.7);
const STRAP_RELIEF = new Vector2(0.4, 0.4);

export function SlipperModel() {
  const [footbed, footbedNormal, sole, soleNormal, strap, strapNormal] = useLoader(
    TextureLoader,
    TEXTURE_URLS,
  );
  const geometries = useMemo(() => ({ ...buildSole(), strap: buildStrap() }), []);

  useEffect(
    () => () => {
      for (const geometry of Object.values(geometries)) geometry.dispose();
    },
    [geometries],
  );

  return (
    <group>
      <mesh geometry={geometries.footbed} castShadow receiveShadow>
        <meshStandardMaterial
          map={footbed}
          map-anisotropy={ANISOTROPY}
          normalMap={footbedNormal}
          normalMap-anisotropy={ANISOTROPY}
          normalScale={FOOTBED_RELIEF}
          roughness={0.72}
          vertexColors
        />
      </mesh>
      <mesh geometry={geometries.wall} castShadow receiveShadow>
        <meshStandardMaterial color={colors.footbed} roughness={0.78} />
      </mesh>
      <mesh geometry={geometries.sole} castShadow receiveShadow>
        <meshStandardMaterial
          map={sole}
          map-anisotropy={ANISOTROPY}
          normalMap={soleNormal}
          normalMap-anisotropy={ANISOTROPY}
          normalScale={SOLE_RELIEF}
          roughness={0.7}
        />
      </mesh>
      <mesh geometry={geometries.strap} castShadow receiveShadow>
        <meshStandardMaterial
          map={strap}
          map-anisotropy={ANISOTROPY}
          normalMap={strapNormal}
          normalMap-anisotropy={ANISOTROPY}
          normalScale={STRAP_RELIEF}
          roughness={0.48}
        />
      </mesh>
    </group>
  );
}
