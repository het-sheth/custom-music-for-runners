/**
 * VibeRadar.tsx
 * 3D Canvas visualization using @react-three/fiber
 * Central "Core" pulses in sync with Music BPM
 */

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Ring, Text } from '@react-three/drei';
import * as THREE from 'three';
import { useCurrentBPM, useSyncScore, useCoachDecision } from '../store/useStrideSyncStore';

// Pulsing Core component
const PulsingCore: React.FC<{ bpm: number; syncScore: number }> = ({ bpm, syncScore }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  // Calculate pulse frequency from BPM (beats per second)
  const pulseFrequency = bpm / 60;

  // Color based on sync score
  const coreColor = useMemo(() => {
    if (syncScore >= 90) return new THREE.Color('#00ff88');
    if (syncScore >= 70) return new THREE.Color('#00f0ff');
    if (syncScore >= 50) return new THREE.Color('#ffaa00');
    return new THREE.Color('#ff3366');
  }, [syncScore]);

  useFrame(({ clock }) => {
    if (meshRef.current && glowRef.current) {
      const time = clock.getElapsedTime();

      // Pulse scale based on BPM
      const pulse = Math.sin(time * pulseFrequency * Math.PI * 2) * 0.15 + 1;
      meshRef.current.scale.setScalar(pulse);

      // Glow effect
      const glowPulse = Math.sin(time * pulseFrequency * Math.PI * 2) * 0.3 + 1.5;
      glowRef.current.scale.setScalar(glowPulse);

      // Rotation
      meshRef.current.rotation.y += 0.005;
      meshRef.current.rotation.x += 0.002;
    }
  });

  return (
    <group>
      {/* Main Core */}
      <Sphere ref={meshRef} args={[0.5, 64, 64]}>
        <meshStandardMaterial
          color={coreColor}
          emissive={coreColor}
          emissiveIntensity={0.5}
          metalness={0.8}
          roughness={0.2}
        />
      </Sphere>

      {/* Glow Sphere */}
      <Sphere ref={glowRef} args={[0.6, 32, 32]}>
        <meshBasicMaterial
          color={coreColor}
          transparent
          opacity={0.15}
        />
      </Sphere>
    </group>
  );
};

// Orbiting Rings
const OrbitRings: React.FC<{ bpm: number }> = ({ bpm }) => {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);

  const rotationSpeed = (bpm / 60) * 0.3;

  useFrame(() => {
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += rotationSpeed * 0.02;
      ring1Ref.current.rotation.x += rotationSpeed * 0.01;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= rotationSpeed * 0.015;
      ring2Ref.current.rotation.y += rotationSpeed * 0.01;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.x += rotationSpeed * 0.01;
      ring3Ref.current.rotation.z += rotationSpeed * 0.025;
    }
  });

  return (
    <group>
      <Ring ref={ring1Ref} args={[0.8, 0.85, 64]} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color="#00f0ff" transparent opacity={0.6} side={THREE.DoubleSide} />
      </Ring>
      <Ring ref={ring2Ref} args={[1.0, 1.05, 64]} rotation={[Math.PI / 3, Math.PI / 4, 0]}>
        <meshBasicMaterial color="#ff3366" transparent opacity={0.4} side={THREE.DoubleSide} />
      </Ring>
      <Ring ref={ring3Ref} args={[1.2, 1.25, 64]} rotation={[Math.PI / 6, 0, Math.PI / 4]}>
        <meshBasicMaterial color="#00ff88" transparent opacity={0.3} side={THREE.DoubleSide} />
      </Ring>
    </group>
  );
};

// Particle Field
const ParticleField: React.FC<{ bpm: number }> = ({ bpm }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const particles = useMemo(() => {
    const positions = new Float32Array(200 * 3);
    for (let i = 0; i < 200; i++) {
      const radius = 1.5 + Math.random() * 2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    return positions;
  }, []);

  useFrame(({ clock }) => {
    if (pointsRef.current) {
      const time = clock.getElapsedTime();
      const pulseSpeed = (bpm / 60) * 0.5;
      pointsRef.current.rotation.y = time * pulseSpeed * 0.1;
      pointsRef.current.rotation.x = Math.sin(time * pulseSpeed * 0.2) * 0.1;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={200}
          array={particles}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#00f0ff"
        size={0.03}
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
};

// BPM Display
const BPMDisplay: React.FC<{ bpm: number }> = ({ bpm }) => {
  return (
    <Text
      position={[0, -1.8, 0]}
      fontSize={0.3}
      color="#00f0ff"
      anchorX="center"
      anchorY="middle"
      font="/fonts/orbitron.woff"
    >
      {bpm > 0 ? `${bpm} BPM` : 'AWAITING SYNC'}
    </Text>
  );
};

// Main Scene
const Scene: React.FC = () => {
  const currentBPM = useCurrentBPM();
  const syncScore = useSyncScore();

  return (
    <>
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#00f0ff" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff3366" />

      <PulsingCore bpm={currentBPM || 120} syncScore={syncScore} />
      <OrbitRings bpm={currentBPM || 120} />
      <ParticleField bpm={currentBPM || 120} />
      <BPMDisplay bpm={currentBPM} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.5}
      />
    </>
  );
};

export const VibeRadar: React.FC = () => {
  const currentBPM = useCurrentBPM();
  const syncScore = useSyncScore();
  const coachDecision = useCoachDecision();

  return (
    <div className="bg-stride-darker/80 rounded-2xl border border-stride-accent/20 p-6 backdrop-blur-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-display font-bold text-white tracking-wider">
            VIBE RADAR
          </h2>
          <p className="text-stride-accent-dim text-sm font-mono mt-1">
            3D BPM Synchronization Visualization
          </p>
        </div>

        {/* Mode Badge */}
        {coachDecision && (
          <div className={`px-3 py-1 rounded-full text-sm font-display font-bold ${coachDecision.mode === 'ENDURANCE'
              ? 'bg-stride-accent/20 text-stride-accent border border-stride-accent/30'
              : 'bg-stride-pulse/20 text-stride-pulse border border-stride-pulse/30'
            }`}>
            {coachDecision.mode}
          </div>
        )}
      </div>

      {/* 3D Canvas */}
      <div className="h-64 rounded-xl overflow-hidden bg-stride-dark">
        <Canvas
          camera={{ position: [0, 0, 4], fov: 50 }}
          style={{ background: 'radial-gradient(circle at center, #0a0a1f 0%, #05050a 100%)' }}
        >
          <Scene />
        </Canvas>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4 mt-4">
        <div className="text-center">
          <p className="text-stride-accent-dim text-xs font-mono uppercase">Current BPM</p>
          <p className="text-stride-accent text-2xl font-display font-bold">
            {currentBPM || '--'}
          </p>
        </div>
        <div className="text-center">
          <p className="text-stride-accent-dim text-xs font-mono uppercase">Sync Score</p>
          <p className={`text-2xl font-display font-bold ${syncScore >= 70 ? 'text-stride-energy' : 'text-stride-warning'
            }`}>
            {syncScore}%
          </p>
        </div>
        <div className="text-center">
          <p className="text-stride-accent-dim text-xs font-mono uppercase">Confidence</p>
          <p className="text-white text-2xl font-display font-bold">
            {coachDecision?.confidence || '--'}%
          </p>
        </div>
      </div>
    </div>
  );
};

export default VibeRadar;
