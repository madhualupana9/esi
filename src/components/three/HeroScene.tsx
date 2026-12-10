"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { AdditiveBlending, CanvasTexture, CatmullRomCurve3, Color, Matrix4, Vector3 } from "three";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Wind } from "lucide-react";
import type { Group, InstancedMesh, Mesh, MeshPhysicalMaterial } from "three";
import { site } from "@/data/site";
import { heroScrollProgress } from "@/lib/motion-state";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { SceneFallback } from "./SceneFallback";

const particleCount = 640;

function BrandTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 96;
    const context = canvas.getContext("2d");
    if (context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = "#153c80";
      context.font = "700 38px Arial";
      context.fillText("Expert Air Systems", 8, 58);
    }
    return new CanvasTexture(canvas);
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  return <mesh position={[-0.82, 0.09, 0.412]}><planeGeometry args={[1.64, 0.3]} /><meshBasicMaterial map={texture} transparent toneMapped={false} /></mesh>;
}

function Airflow({ turbo, reducedMotion }: { turbo: boolean; reducedMotion: boolean }) {
  const particles = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Matrix4(), []);
  const scaleVector = useMemo(() => new Vector3(), []);
  const curves = useMemo(() => [
    new CatmullRomCurve3([new Vector3(-1.25, -0.02, 0.44), new Vector3(-1.35, -0.62, 0.38), new Vector3(-1.8, -1.18, 0.25), new Vector3(-2.25, -2.45, 0.1)]),
    new CatmullRomCurve3([new Vector3(-0.5, -0.02, 0.48), new Vector3(-0.43, -0.65, 0.4), new Vector3(-0.8, -1.4, 0.27), new Vector3(-1.05, -2.55, 0.08)]),
    new CatmullRomCurve3([new Vector3(0.3, -0.02, 0.48), new Vector3(0.44, -0.68, 0.4), new Vector3(0.9, -1.36, 0.25), new Vector3(1.22, -2.5, 0.08)]),
    new CatmullRomCurve3([new Vector3(1.08, -0.02, 0.44), new Vector3(1.25, -0.58, 0.36), new Vector3(1.65, -1.33, 0.24), new Vector3(2.05, -2.35, 0.08)]),
  ], []);
  const particleColor = useMemo(() => new Color("#16c9ff"), []);

  useFrame(({ clock }) => {
    if (!particles.current) return;
    const scroll = heroScrollProgress.current;
    const time = reducedMotion ? 0 : clock.elapsedTime * (turbo ? 1.25 : 0.72) + scroll * 3;
    for (let index = 0; index < particleCount; index += 1) {
      const curve = curves[index % curves.length];
      const progress = (index / particleCount + time * (reducedMotion ? 0 : 0.085)) % 1;
      const point = curve.getPoint(progress);
      const spread = Math.sin(index * 1.71) * 0.09;
      const size = (0.42 + Math.sin(progress * Math.PI) * 0.55) * (turbo ? 1.15 : 1);
      dummy.makeTranslation(point.x + spread, point.y, point.z + Math.sin(time + index) * (reducedMotion ? 0 : 0.035));
      scaleVector.set(size, size, size);
      dummy.scale(scaleVector);
      particles.current.setMatrixAt(index, dummy);
    }
    particles.current.instanceMatrix.needsUpdate = true;
  });

  return <group>
    {curves.map((curve, index) => <mesh key={index}>
      <tubeGeometry args={[curve, 56, index % 2 ? 0.026 : 0.045, 7, false]} />
      <meshBasicMaterial color={index % 2 ? "#20d8ff" : "#1878ff"} transparent opacity={turbo ? 0.5 : 0.34} blending={AdditiveBlending} depthWrite={false} />
    </mesh>)}
    <instancedMesh ref={particles} args={[undefined, undefined, particleCount]}>
      <sphereGeometry args={[0.035, 6, 6]} />
      <meshBasicMaterial color={particleColor} transparent opacity={turbo ? 0.96 : 0.76} blending={AdditiveBlending} depthWrite={false} />
    </instancedMesh>
  </group>;
}

function ACUnit({ turbo, reducedMotion, onToggle }: { turbo: boolean; reducedMotion: boolean; onToggle: () => void }) {
  const unit = useRef<Group>(null);
  const flap = useRef<Mesh>(null);
  const target = useRef({ x: 0, y: 0 });
  const ledMaterial = useRef<MeshPhysicalMaterial>(null);

  useFrame((state, delta) => {
    if (!unit.current) return;
    const scroll = heroScrollProgress.current;
    const ease = Math.min(1, delta * 3.5);
    unit.current.rotation.y += (target.current.y + scroll * 0.14 - unit.current.rotation.y) * ease;
    unit.current.rotation.x += (target.current.x - scroll * 0.05 - unit.current.rotation.x) * ease;
    unit.current.position.y = (reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.68) * 0.055) - scroll * 0.24;
    unit.current.rotation.z = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.42) * 0.018;
    if (flap.current) flap.current.rotation.x = reducedMotion ? -0.08 : -0.08 + Math.sin(state.clock.elapsedTime * 1.6) * 0.035 + (turbo ? -0.16 : 0);
    if (ledMaterial.current) ledMaterial.current.emissiveIntensity = reducedMotion ? 0.8 : 0.55 + (Math.sin(state.clock.elapsedTime * 3.2) + 1) * 0.32;
  });

  return <group
    ref={unit}
    onPointerMove={(event) => { target.current = { x: -event.pointer.y * 0.2, y: event.pointer.x * 0.24 }; }}
    onPointerOut={() => { target.current = { x: 0, y: 0 }; }}
    onClick={(event) => { event.stopPropagation(); onToggle(); }}
    onPointerOver={() => { document.body.style.cursor = "pointer"; }}
    onPointerLeave={() => { document.body.style.cursor = ""; }}
  >
    <RoundedBox args={[3.85, 0.78, 0.9]} radius={0.16} smoothness={5} castShadow receiveShadow>
      <meshPhysicalMaterial color="#f9fcff" roughness={0.24} metalness={0.08} clearcoat={0.88} clearcoatRoughness={0.2} />
    </RoundedBox>
    <RoundedBox args={[3.48, 0.11, 0.12]} radius={0.04} smoothness={3} position={[0, -0.2, 0.46]} castShadow>
      <meshPhysicalMaterial color="#506884" roughness={0.32} metalness={0.18} />
    </RoundedBox>
    <mesh ref={flap} position={[0, -0.29, 0.49]} rotation={[-0.08, 0, 0]} castShadow>
      <boxGeometry args={[3.1, 0.045, 0.16]} />
      <meshPhysicalMaterial color="#d8e9fb" roughness={0.27} clearcoat={0.8} />
    </mesh>
    {Array.from({ length: 9 }, (_, index) => <mesh key={index} position={[-1.35 + index * 0.34, -0.14, 0.49]}>
      <boxGeometry args={[0.018, 0.045, 0.012]} />
      <meshBasicMaterial color="#a8c5e5" />
    </mesh>)}
    <BrandTexture />
    <mesh position={[1.66, 0.12, 0.46]}>
      <sphereGeometry args={[0.035, 14, 14]} />
      <meshPhysicalMaterial ref={ledMaterial} color="#66edff" emissive="#20bfff" emissiveIntensity={0.8} roughness={0.22} />
    </mesh>
    <Airflow turbo={turbo} reducedMotion={reducedMotion} />
  </group>;
}

function SceneContents({ turbo, reducedMotion, onToggle }: { turbo: boolean; reducedMotion: boolean; onToggle: () => void }) {
  return <>
    <ambientLight intensity={1.05} />
    <directionalLight position={[4, 6, 5]} intensity={2.5} color="#ffffff" castShadow />
    <directionalLight position={[-5, 1, -3]} intensity={2.6} color="#45baff" />
    <pointLight position={[0, -1, 2]} intensity={2.5} color="#36d6ff" distance={8} />
    <Environment resolution={256} background={false}>
      <Lightformer form="rect" intensity={3} color="#d8efff" position={[-4, 2, 3]} scale={[4, 2, 1]} />
      <Lightformer form="rect" intensity={2} color="#57c7ff" position={[4, 1, -2]} scale={[3, 4, 1]} />
    </Environment>
    <ACUnit turbo={turbo} reducedMotion={reducedMotion} onToggle={onToggle} />
    <ContactShadows position={[0, -2.8, 0]} opacity={0.23} blur={2.4} scale={7} far={4} />
  </>;
}

class SceneErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    if (process.env.NODE_ENV === "development") console.error("Hero 3D scene failed; rendering CSS fallback.", error);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function HeroScene() {
  const { reducedMotion } = useLenis();
  const [turbo, setTurbo] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [visible, setVisible] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = document.createElement("canvas");
    const supported = Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl") || canvas.getContext("experimental-webgl"));
    if (supported) return;
    const frame = window.requestAnimationFrame(() => {
      if (process.env.NODE_ENV === "development") console.info("Hero 3D fallback selected: WebGL is unavailable.");
      setFallback(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (fallback) return <div ref={stageRef} className="hero-scene"><SceneFallback /></div>;

  return <div ref={stageRef} className="hero-scene" data-hero-scene="live">
    <div className="hero-scene-canvas" aria-hidden="true">
      <SceneErrorBoundary fallback={<SceneFallback />}>
        <Canvas frameloop={visible ? reducedMotion ? "demand" : "always" : "never"} dpr={[1, 1.5]} camera={{ position: [0, 0.15, 7.2], fov: 34 }} gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}>
          <SceneContents turbo={turbo} reducedMotion={reducedMotion} onToggle={() => setTurbo((value) => !value)} />
        </Canvas>
      </SceneErrorBoundary>
    </div>
    <div className="hero-scene-chips" aria-hidden="true"><span>24°C</span><span>Same-day service</span><span>90-day warranty</span></div>
    <button className="turbo-toggle" type="button" aria-label={site.hero.turboButton} aria-pressed={turbo} onClick={() => setTurbo((value) => !value)}>
      <Wind size={16} />
      <AnimatePresence mode="wait" initial={false}>
        {turbo && <motion.span key="turbo" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}>{site.hero.turboLabel}</motion.span>}
      </AnimatePresence>
    </button>
  </div>;
}
