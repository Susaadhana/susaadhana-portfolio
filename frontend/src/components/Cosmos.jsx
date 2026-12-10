import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute float aBright;
  uniform float uTime;
  uniform float uPixel;
  uniform float uReveal;
  varying float vTwinkle;
  varying float vBright;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.05 + aPhase * 6.28) * 0.35;
    p.y += cos(uTime * 0.04 + aPhase * 6.28) * 0.35;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vTwinkle = 0.55 + 0.45 * sin(uTime * (0.8 + aBright * 1.6) + aPhase * 40.0);
    vBright = aBright * uReveal;
    gl_PointSize = aSize * uPixel * (60.0 / -mv.z) * (0.7 + 0.3 * vTwinkle);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vTwinkle;
  varying float vBright;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    a = pow(a, 1.6) * vTwinkle * vBright;
    if (a < 0.01) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

function StarLayer({ count, depth, size, color, mouse, parallax, reduced, reveal }) {
  const ref = useRef();
  const matRef = useRef();

  const { positions, sizes, phases, brights } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const brights = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 70;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 45;
      positions[i * 3 + 2] = -depth - Math.random() * 10;
      sizes[i] = size * (0.5 + Math.random() * 1.1);
      phases[i] = Math.random();
      brights[i] = 0.35 + Math.random() * 0.65;
    }
    return { positions, sizes, phases, brights };
  }, [count, depth, size]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixel: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uReveal: { value: 0 },
      uColor: { value: new THREE.Color(color) },
    }),
    [color]
  );

  useFrame((state, dt) => {
    if (!matRef.current) return;
    const u = matRef.current.uniforms;
    if (!reduced) u.uTime.value += dt;
    u.uReveal.value += ((reveal ? 1 : 0) - u.uReveal.value) * Math.min(1, dt * 1.2);
    if (ref.current) {
      const tx = mouse.current.x * parallax;
      const ty = mouse.current.y * parallax * 0.6;
      ref.current.position.x += (tx - ref.current.position.x) * Math.min(1, dt * 2.2);
      ref.current.position.y += (ty - ref.current.position.y) * Math.min(1, dt * 2.2);
      if (!reduced) ref.current.rotation.z += dt * 0.0035;
    }
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
        <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
        <bufferAttribute attach="attributes-aBright" args={[brights, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

const nebulaFrag = /* glsl */ `
  uniform float uTime;
  uniform float uReveal;
  uniform vec2 uMouse;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
               mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
    return v;
  }
  void main() {
    vec2 uv = vUv + uMouse * 0.03;
    float t = uTime * 0.02;
    float n = fbm(uv * 2.6 + vec2(t, -t * 0.7));
    float m = fbm(uv * 4.0 - vec2(t * 0.6, t) + n);
    float cloud = smoothstep(0.35, 0.85, n * 0.6 + m * 0.5);
    vec3 lav = vec3(0.725, 0.627, 1.0);
    vec3 blue = vec3(0.12, 0.2, 0.55);
    vec3 col = mix(blue, lav, smoothstep(0.3, 0.9, m));
    float vig = smoothstep(1.15, 0.2, length(vUv - vec2(0.55, 0.45)));
    float alpha = cloud * vig * 0.2 * uReveal;
    gl_FragColor = vec4(col, alpha);
  }
`;

function Nebula({ mouse, reduced, reveal }) {
  const matRef = useRef();
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReveal: { value: 0 },
      uMouse: { value: new THREE.Vector2() },
    }),
    []
  );
  useFrame((_, dt) => {
    const u = matRef.current.uniforms;
    if (!reduced) u.uTime.value += dt;
    u.uReveal.value += ((reveal ? 1 : 0) - u.uReveal.value) * Math.min(1, dt * 0.7);
    u.uMouse.value.lerp(new THREE.Vector2(mouse.current.x, mouse.current.y), Math.min(1, dt * 1.5));
  });
  return (
    <mesh position={[0, 0, -40]} scale={[110, 62, 1]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={nebulaFrag}
      />
    </mesh>
  );
}

function Scene({ quality, reduced, reveal }) {
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (reduced) return undefined;
    const onMove = (e) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reduced]);

  const c = quality.count;
  return (
    <>
      <Nebula mouse={mouse} reduced={reduced} reveal={reveal} />
      <StarLayer count={Math.round(c * 0.5)} depth={30} size={1.0} color="#cfd6ff" mouse={mouse} parallax={0.6} reduced={reduced} reveal={reveal} />
      <StarLayer count={Math.round(c * 0.32)} depth={18} size={1.4} color="#ffffff" mouse={mouse} parallax={1.4} reduced={reduced} reveal={reveal} />
      <StarLayer count={Math.round(c * 0.18)} depth={9} size={2.0} color="#d9ccff" mouse={mouse} parallax={2.6} reduced={reduced} reveal={reveal} />
    </>
  );
}

export default function Cosmos({ reveal, reduced }) {
  const quality = useMemo(() => {
    const small = window.innerWidth < 768;
    const lowCores = (navigator.hardwareConcurrency || 4) <= 4;
    return { count: small ? 1600 : lowCores ? 3200 : 5000, dpr: small ? [1, 1.5] : [1, 2] };
  }, []);

  return (
    <Canvas
      className="cosmos-canvas"
      dpr={quality.dpr}
      camera={{ position: [0, 0, 5], fov: 60, near: 0.1, far: 120 }}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      aria-hidden="true"
    >
      <Scene quality={quality} reduced={reduced} reveal={reveal} />
    </Canvas>
  );
}
