import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, MeshDistortMaterial, Environment } from '@react-three/drei';
import { useStressStore } from '../store/useStressStore';

const CoreModel = ({ score }) => {
  const meshRef = useRef();

  // Map stress score (0-100) to visual properties
  const isCritical = score > 75;
  const isOptimal = score < 35;

  const color = isCritical ? '#f43f5e' : isOptimal ? '#14b8a6' : '#f59e0b';
  const distort = isCritical ? 0.6 : isOptimal ? 0.2 : 0.4;
  const speed = isCritical ? 5 : isOptimal ? 1 : 2;

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.getElapsedTime() * (speed * 0.1);
      meshRef.current.rotation.y = state.clock.getElapsedTime() * (speed * 0.15);
    }
  });

  return (
    <Sphere ref={meshRef} args={[1, 64, 64]} scale={2}>
      <MeshDistortMaterial
        color={color}
        envMapIntensity={2}
        clearcoat={1}
        clearcoatRoughness={0.1}
        metalness={0.5}
        roughness={0.2}
        distort={distort}
        speed={speed}
      />
    </Sphere>
  );
};

export const NervousSystemCore = () => {
  const { baseline } = useStressStore();
  const score = baseline?.score || 50;

  return (
    <div className="w-full h-full min-h-[300px] relative rounded-[2rem] overflow-hidden bg-slate-900 shadow-inner">
      <div className="absolute top-6 left-6 z-10 pointer-events-none">
        <h3 className="text-xs tracking-[0.2em] uppercase text-slate-400 font-bold mb-1">Nervous System Core</h3>
        <p className="text-xs text-slate-500">Live 3D WebGL Representation</p>
      </div>
      
      <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} color="#818cf8" />
        <Environment preset="city" />
        
        <CoreModel score={score} />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={score > 75 ? 4 : 1} />
      </Canvas>
      
      <div className="absolute bottom-6 left-6 z-10 pointer-events-none flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full animate-pulse ${score > 75 ? 'bg-rose-500' : score < 35 ? 'bg-teal-500' : 'bg-amber-500'}`} />
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active</span>
      </div>
    </div>
  );
};

export default NervousSystemCore;
