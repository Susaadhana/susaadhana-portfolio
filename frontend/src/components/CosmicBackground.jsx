import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, Sparkles } from "@react-three/drei";

function Galaxy() {
  const galaxy = useRef();

  useFrame((state, delta) => {
    if (!galaxy.current) return;

    // Slowly rotate the universe
    galaxy.current.rotation.y += delta * 0.008;
    galaxy.current.rotation.x += delta * 0.003;

    // React to mouse movement
    galaxy.current.rotation.y +=
      (state.pointer.x * 0.035 - galaxy.current.rotation.y * 0.02) * delta;

    galaxy.current.rotation.x +=
      (-state.pointer.y * 0.025 - galaxy.current.rotation.x * 0.02) * delta;
  });

  return (
    <group ref={galaxy}>
      {/* Deep space stars */}
      <Stars
        radius={100}
        depth={70}
        count={1800}
        factor={3}
        saturation={0}
        fade
        speed={0.5}
      />

      {/* Floating lavender particles */}
      <Sparkles
        count={180}
        scale={[25, 15, 30]}
        size={2.2}
        speed={0.35}
        opacity={0.65}
        color="#c9baff"
      />

      {/* Smaller silver stars */}
      <Sparkles
        count={120}
        scale={[35, 20, 35]}
        size={1.2}
        speed={0.2}
        opacity={0.8}
        color="#ffffff"
      />
    </group>
  );
}

export default function CosmicBackground() {
  return (
    <div className="cosmic-background">
      <Canvas
        camera={{ position: [0, 0, 12], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: false }}
      >
        <ambientLight intensity={0.5} />
        <Galaxy />
      </Canvas>
    </div>
  );
}