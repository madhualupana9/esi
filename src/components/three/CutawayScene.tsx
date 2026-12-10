"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { AdditiveBlending, Color, Group, InstancedMesh, Matrix4, Vector3 } from "three";
import type { MeshStandardMaterial } from "three";
import { useEffect, useMemo, useRef, useState } from "react";
import { maintenanceScrollProgress } from "@/lib/motion-state";
import { SceneFallback } from "./SceneFallback";

const particleCount = 180;

function CutawayUnit() {
  const fan = useRef<Group>(null);
  const dust = useRef<InstancedMesh>(null);
  const matrix = useMemo(() => new Matrix4(), []);
  const position = useMemo(() => new Vector3(), []);
  const scaleVector = useMemo(() => new Vector3(), []);
  const color = useMemo(() => new Color(), []);
  const filterMaterials = useRef<(MeshStandardMaterial | null)[]>([]);
  const warm = useMemo(() => new Color("#f6a349"), []);
  const cool = useMemo(() => new Color("#36d9ff"), []);

  useFrame(({ clock }, delta) => {
    const progress = maintenanceScrollProgress.current;
    if (fan.current) fan.current.rotation.z += delta * (1.2 + progress * 9);
    filterMaterials.current.forEach((material, index) => material?.color.copy(warm).lerp(cool, Math.min(1, progress * 1.8 + index * 0.04)));
    if (dust.current) {
      for (let index = 0; index < particleCount; index += 1) {
        const phase = (index / particleCount + clock.elapsedTime * 0.09) % 1;
        const angle = index * 2.399;
        const radius = 1.05 + Math.sin(index * 4.1) * 0.28;
        position.set(Math.cos(angle) * radius, -1.4 + phase * 2.8, Math.sin(angle) * radius * 0.24 + 0.22);
        matrix.makeTranslation(position.x, position.y, position.z);
        const scale = 0.3 + Math.sin(phase * Math.PI) * 0.48;
        scaleVector.set(scale, scale, scale);
        matrix.scale(scaleVector);
        dust.current.setMatrixAt(index, matrix);
        dust.current.setColorAt(index, color.copy(warm).lerp(cool, progress));
      }
      dust.current.instanceMatrix.needsUpdate = true;
      if (dust.current.instanceColor) dust.current.instanceColor.needsUpdate = true;
    }
  });

  return <group>
    <RoundedBox args={[3.4, 1.55, 0.38]} radius={0.16} smoothness={5} position={[0, 0, -0.15]}>
      <meshPhysicalMaterial color="#e8f6ff" roughness={0.34} metalness={0.12} clearcoat={0.6} />
    </RoundedBox>
    <mesh position={[-0.63, 0, 0.08]}>
      <boxGeometry args={[1.75, 1.15, 0.08]} />
      <meshPhysicalMaterial color="#b1d8ee" roughness={0.58} metalness={0.06} />
    </mesh>
    {Array.from({ length: 8 }, (_, index) => <mesh key={index} position={[-1.35 + index * 0.2, 0, 0.14]}>
      <boxGeometry args={[0.035, 1.06, 0.04]} />
      <meshStandardMaterial ref={(material) => { filterMaterials.current[index] = material; }} color="#f6a349" roughness={0.5} />
    </mesh>)}
    <mesh position={[0.74, 0, 0.08]}>
      <cylinderGeometry args={[0.52, 0.52, 0.07, 40]} />
      <meshStandardMaterial color="#193f71" metalness={0.2} roughness={0.38} />
    </mesh>
    <group ref={fan} position={[0.74, 0, 0.14]}>
      {[0, 1, 2].map((index) => <mesh key={index} rotation={[0, 0, index * Math.PI * 2 / 3]} position={[0, 0.2, 0]}>
        <capsuleGeometry args={[0.105, 0.42, 5, 10]} />
        <meshPhysicalMaterial color="#8edfff" metalness={0.2} roughness={0.24} clearcoat={0.8} />
      </mesh>)}
      <mesh><sphereGeometry args={[0.11, 16, 16]} /><meshStandardMaterial color="#d8f7ff" /></mesh>
    </group>
    <mesh position={[0, -0.82, 0.3]} rotation={[0.03, 0, 0]}>
      <boxGeometry args={[3.08, 0.055, 0.16]} />
      <meshBasicMaterial color="#23cfff" transparent opacity={0.72} blending={AdditiveBlending} />
    </mesh>
    <instancedMesh ref={dust} args={[undefined, undefined, particleCount]}>
      <sphereGeometry args={[0.025, 6, 6]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.76} blending={AdditiveBlending} depthWrite={false} vertexColors />
    </instancedMesh>
  </group>;
}

export default function CutawayScene() {
  const [visible, setVisible] = useState(false);
  const [fallback, setFallback] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "180px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    if (canvas.getContext("webgl2") || canvas.getContext("webgl")) return;
    const frame = window.requestAnimationFrame(() => setFallback(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return <div ref={stageRef} className="cutaway-stage" aria-hidden="true">
    {fallback ? <SceneFallback /> : visible ? <Canvas frameloop="always" dpr={[1, 1.25]} camera={{ position: [0, 0, 5.6], fov: 38 }} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 4, 5]} intensity={2.3} color="#ffffff" />
      <pointLight position={[-2, 0, 3]} intensity={2.2} color="#27bfff" />
      <CutawayUnit />
    </Canvas> : <div className="cutaway-placeholder" />}
  </div>;
}
