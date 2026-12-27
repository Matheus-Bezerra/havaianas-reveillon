"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Group } from "three";
import { SlipperModel } from "@/components/slipper/SlipperModel";
import type { HeroSide } from "@/data/hero";
import { turnedPose, type Actor } from "@/lib/hero/actor";
import { cameraDistance, FIELD_OF_VIEW, restingPose } from "@/lib/hero/framing";
import { createRubber } from "@/lib/slipper/rubber";
import { SteadyFrames } from "./SteadyFrames";
import { StudioLight } from "./StudioLight";

const PAGE_DEPTH = -0.7;

function useAspect() {
  return useThree((state) => state.size.width / state.size.height);
}

function FitCamera() {
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);
  const aspect = useAspect();

  useEffect(() => {
    camera.position.set(0, 0, cameraDistance(aspect));
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, aspect, invalidate]);

  return null;
}

function LiveSlipper({ actor, onReady }: { actor: Actor; onReady: () => void }) {
  const group = useRef<Group>(null);
  const [rubber] = useState(createRubber);
  const strain = useRef(rubber.strain);
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  useFrame(() => {
    if (!group.current) return;
    const { x, y, z, rx, ry, rz } = turnedPose(actor);
    group.current.position.set(x, y, z);
    group.current.rotation.set(rx, ry, rz);
    strain.current.value.set(actor.twist, actor.bend);
  });

  useEffect(() => {
    let frame = 0;
    let cancelled = false;
    void gl.compileAsync(scene, camera).then(() => {
      if (cancelled || !group.current) return;
      group.current.visible = true;
      frame = requestAnimationFrame(() => requestAnimationFrame(onReady));
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [gl, scene, camera, onReady]);

  return (
    <group ref={group} visible={false}>
      <SlipperModel rubber={rubber} />
    </group>
  );
}

function StillSlipper({ side, onReady }: { side: HeroSide; onReady: () => void }) {
  const [rubber] = useState(createRubber);
  const { x, y, z, rx, ry, rz } = restingPose(side, useAspect());

  useEffect(onReady, [onReady]);

  return (
    <group position={[x, y, z]} rotation={[rx, ry, rz]}>
      <SlipperModel rubber={rubber} />
    </group>
  );
}

type HeroSceneProps = {
  side: HeroSide;
  actor: Actor;
  still: boolean;
  resting: boolean;
  active: boolean;
  onReady: () => void;
};

export function HeroScene({ side, actor, still, resting, active, onReady }: HeroSceneProps) {
  const playing = still || resting ? "demand" : "always";
  return (
    <Canvas
      camera={{ fov: FIELD_OF_VIEW, near: 0.05, far: 30 }}
      dpr={[1, 2]}
      frameloop={active ? playing : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      shadows="percentage"
    >
      <FitCamera />
      {!still && <SteadyFrames />}
      <StudioLight />
      <Suspense fallback={null}>
        {still ? (
          <StillSlipper side={side} onReady={onReady} />
        ) : (
          <LiveSlipper actor={actor} onReady={onReady} />
        )}
        <mesh position={[0, 0, PAGE_DEPTH]} receiveShadow>
          <planeGeometry args={[20, 12]} />
          <shadowMaterial color="#03101f" opacity={0.42} />
        </mesh>
      </Suspense>
    </Canvas>
  );
}
