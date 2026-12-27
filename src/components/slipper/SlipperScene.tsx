"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useRef } from "react";
import { MathUtils, type Group } from "three";
import { SlipperModel } from "./SlipperModel";
import { StudioLight } from "./StudioLight";

const FIELD_OF_VIEW = 28;
const FRAME_HEIGHT = 3.5;
const FRAME_WIDTH = 1.75;
const TURN_SPEED = 0.75;
const STILL_POSE = [-0.5, -0.55, 0.12] as const;
const MAX_DELTA = 1 / 20;

function FitCamera() {
  const camera = useThree((state) => state.camera);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const needed = Math.max(FRAME_HEIGHT, FRAME_WIDTH / aspect);
    camera.position.set(0, 0, needed / 2 / Math.tan(MathUtils.degToRad(FIELD_OF_VIEW / 2)));
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, aspect, invalidate]);

  return null;
}

function TurningSlipper({ still, onReady }: { still: boolean; onReady: () => void }) {
  const group = useRef<Group>(null);
  const time = useRef(0);

  useEffect(onReady, [onReady]);

  useFrame((_, delta) => {
    if (still || !group.current) return;
    time.current += Math.min(delta, MAX_DELTA);
    const t = time.current;
    group.current.rotation.set(
      STILL_POSE[0] + Math.sin(t * 0.42) * 0.4,
      STILL_POSE[1] + t * TURN_SPEED,
      STILL_POSE[2] + Math.sin(t * 0.3) * 0.08,
    );
  });

  return (
    <group ref={group} rotation={STILL_POSE}>
      <SlipperModel />
    </group>
  );
}

type SlipperSceneProps = {
  active: boolean;
  still: boolean;
  onReady: () => void;
};

export function SlipperScene({ active, still, onReady }: SlipperSceneProps) {
  const playing = still ? "demand" : "always";
  return (
    <Canvas
      camera={{ fov: FIELD_OF_VIEW, near: 0.5, far: 30 }}
      dpr={[1, 2]}
      frameloop={active ? playing : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      shadows="percentage"
    >
      <FitCamera />
      <StudioLight />
      <Suspense fallback={null}>
        <TurningSlipper still={still} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
