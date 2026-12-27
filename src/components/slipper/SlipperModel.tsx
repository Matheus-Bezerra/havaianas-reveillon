"use client";

import { useLoader } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  Color,
  TextureLoader,
  Vector2,
  type BufferGeometry,
  type WebGLProgramParametersWithUniforms,
} from "three";
import { SLIPPER_SCAN } from "@/data/slipper-scan";
import { buildLogoRelief } from "@/lib/slipper/logo-relief";
import type { Rubber } from "@/lib/slipper/rubber";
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
const HIDE_FLAT_LOGO = `
#include <map_fragment>
float flatLogo = smoothstep(0.03, 0.12, diffuseColor.r - diffuseColor.b);
diffuseColor.rgb = mix(diffuseColor.rgb, uStrapColor, flatLogo);
`;

function buildGeometries(): Record<"footbed" | "wall" | "sole" | "strap" | "logo", BufferGeometry> {
  const strap = buildStrap();
  return { ...buildSole(), strap, logo: buildLogoRelief(strap) };
}

let built: ReturnType<typeof buildGeometries> | null = null;

function slipperGeometries() {
  return (built ??= buildGeometries());
}

export function SlipperModel({ rubber }: { rubber: Rubber }) {
  const [footbed, footbedNormal, sole, soleNormal, strap, strapNormal] = useLoader(
    TextureLoader,
    TEXTURE_URLS,
  );
  const geometries = useMemo(() => slipperGeometries(), []);
  const shapeStrap = useMemo(() => {
    const strapColor = { value: new Color(colors.strap) };
    return (shader: WebGLProgramParametersWithUniforms) => {
      rubber.shape(shader);
      shader.uniforms.uStrapColor = strapColor;
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform vec3 uStrapColor;")
        .replace("#include <map_fragment>", HIDE_FLAT_LOGO);
    };
  }, [rubber]);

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
          onBeforeCompile={shapeStrap}
        />
      </mesh>
      <mesh geometry={geometries.logo} {...shared}>
        <meshStandardMaterial color={colors.logo} roughness={0.42} onBeforeCompile={rubber.shape} />
      </mesh>
    </group>
  );
}
