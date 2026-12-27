"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  BackSide,
  Color,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  type WebGLRenderer,
} from "three";
import { STUDIO_LIGHT } from "@/data/hero";

const { key, rim, room } = STUDIO_LIGHT;

type Panel = {
  color: string;
  power: number;
  size: readonly [number, number];
  position: readonly [number, number, number];
};

const PANELS: readonly Panel[] = [
  { color: room.sky, power: 2.6, size: [7, 4], position: [0, 7, 4] },
  { color: room.warm, power: 2.6, size: [2.5, 8], position: [-7, 1, 3] },
  { color: room.cool, power: 2.2, size: [2, 8], position: [7, 0, -1] },
  { color: room.sky, power: 0.7, size: [8, 8], position: [0, 0, 9] },
];

function bakeRoom(gl: WebGLRenderer) {
  const scene = new Scene();
  const shell = new Mesh(
    new SphereGeometry(12, 24, 16),
    new MeshBasicMaterial({ color: room.floor, side: BackSide }),
  );
  const panels = PANELS.map(({ color, power, size, position }) => {
    const panel = new Mesh(
      new PlaneGeometry(...size),
      new MeshBasicMaterial({ color: new Color(color).multiplyScalar(power) }),
    );
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    return panel;
  });
  scene.add(shell, ...panels);
  const generator = new PMREMGenerator(gl);
  const target = generator.fromScene(scene, 0.03, 0.1, 100, { size: 128 });
  generator.dispose();
  for (const mesh of [shell, ...panels]) {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
  return target;
}

export function StudioLight() {
  const gl = useThree((state) => state.gl);
  const baked = useMemo(() => bakeRoom(gl), [gl]);

  useEffect(() => () => baked.dispose(), [baked]);

  return (
    <>
      <primitive object={baked.texture} attach="environment" />
      <directionalLight
        color={key.color}
        intensity={key.intensity}
        position={[-2.2, 3.4, 4]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-radius={7}
        shadow-bias={-0.0004}
        shadow-normalBias={0.012}
      >
        <orthographicCamera attach="shadow-camera" args={[-2.8, 2.8, 2.8, -2.8, 1, 12]} />
      </directionalLight>
      <directionalLight color={rim.color} intensity={rim.intensity} position={[3.5, 1, -3]} />
    </>
  );
}
