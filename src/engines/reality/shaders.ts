import * as THREE from "three";

const uvVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** A route of the neural fabric: a tube with directional light pulses. */
export function flowMaterial(color: string) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uOpacity: { value: 0.4 },
      uFlow: { value: 0 },
      uDraw: { value: 0 },
      uLength: { value: 10 },
      uDashed: { value: 0 },
    },
    vertexShader: uvVertex,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uTime, uOpacity, uFlow, uDraw, uLength, uDashed;
      varying vec2 vUv;
      void main() {
        if (vUv.x > uDraw) discard;
        float d = vUv.x * uLength;
        float wave = fract(d * 0.22 - uTime * 0.85);
        float pulse = smoothstep(0.7, 0.98, wave) * (1.0 - smoothstep(0.98, 1.0, wave));
        float dash = mix(1.0, step(0.5, fract(d * 0.9)), uDashed);
        float ends = smoothstep(0.0, 0.04, vUv.x) * smoothstep(1.0, 0.96, vUv.x);
        float alpha = (uOpacity + pulse * uFlow) * dash * (0.35 + 0.65 * ends);
        vec3 col = uColor * (1.0 + pulse * uFlow * 3.2);
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/** Circular progress on a torus: u runs around the ring. */
export function progressMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uProgress: { value: 0 },
      uColor: { value: new THREE.Color("#ffffff") },
      uOpacity: { value: 1 },
    },
    vertexShader: uvVertex,
    fragmentShader: /* glsl */ `
      uniform float uProgress, uOpacity;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float lit = step(vUv.x, uProgress);
        float head = (1.0 - smoothstep(0.0, 0.035, abs(vUv.x - uProgress))) * step(0.001, uProgress) * step(uProgress, 0.999);
        vec3 col = mix(vec3(0.028, 0.045, 0.09), uColor * 2.0, lit) + uColor * head * 3.0;
        gl_FragColor = vec4(col, uOpacity);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
  });
}

/** The substrate: an endless faint lattice far below the structures. */
export function substrateMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color("#3b5bb5") }, uOpacity: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime, uOpacity;
      uniform vec3 uColor;
      varying vec3 vWorld;
      float grid(vec2 p, float size) {
        vec2 q = p / size;
        vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q);
        return 1.0 - min(min(g.x, g.y), 1.0);
      }
      void main() {
        float d = length(vWorld.xz);
        float fade = 1.0 - smoothstep(30.0, 120.0, d);
        float minor = grid(vWorld.xz, 3.0) * 0.07;
        float major = grid(vWorld.xz, 15.0) * 0.22;
        float wave = pow(max(0.0, sin(d * 0.14 - uTime * 0.7)), 24.0);
        float a = (minor + major + wave * (minor * 4.0 + major + 0.012)) * fade * uOpacity;
        gl_FragColor = vec4(uColor, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
    transparent: true,
    depthWrite: false,
  });
}
