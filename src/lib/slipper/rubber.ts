import {
  MeshDepthMaterial,
  Vector2,
  type IUniform,
  type WebGLProgramParametersWithUniforms,
} from "three";

const DEFORM = `
uniform vec2 uRubber;
mat2 rubberTurn(float along) {
  float angle = uRubber.x * along;
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, -s, s, c);
}
`;

const MOVE = `
transformed.xz = rubberTurn(position.y) * transformed.xz;
transformed.z += uRubber.y * position.y * position.y;
`;

const NORMAL = `
objectNormal.xz = rubberTurn(position.y) * objectNormal.xz;
objectNormal = normalize(objectNormal - vec3(0.0, 2.0 * uRubber.y * position.y * objectNormal.z, 0.0));
`;

export type Rubber = {
  strain: IUniform<Vector2>;
  shape: (shader: WebGLProgramParametersWithUniforms) => void;
  shadow: MeshDepthMaterial;
};

export function createRubber(): Rubber {
  const strain: IUniform<Vector2> = { value: new Vector2() };
  const shape = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uRubber = strain;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${DEFORM}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\n${MOVE}`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\n${NORMAL}`);
  };
  const shadow = new MeshDepthMaterial();
  shadow.onBeforeCompile = shape;
  shadow.customProgramCacheKey = () => "rubber-shadow";
  return { strain, shape, shadow };
}
