"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { CanvasTexture, CatmullRomCurve3, Color, Mesh, Vector3 } from "three";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play, Wind } from "lucide-react";
import type { Group, MeshPhysicalMaterial, Points as PointsObject, PointsMaterial } from "three";
import { site } from "@/data/site";
import { heroScrollProgress } from "@/lib/motion-state";
import { heroDebug, heroState } from "@/lib/hero-state";
import { gsap } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { SceneFallback } from "./SceneFallback";

const coolAirColor = new Color("#41dafa");
const warmAirColor = new Color("#f6c69e");
const coolLedColor = new Color("#20bfff");
const warmLedColor = new Color("#ffb987");
const coolWallColor = new Color("#36d6ff");
const warmWallColor = new Color("#ffae72");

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

function WallPanel() {
  return <group position={[0, 0, -1.18]}>
    <mesh position={[0, 0, -0.08]}><planeGeometry args={[5.4, 4.8]} /><meshStandardMaterial color="#e6edf5" roughness={0.9} /></mesh>
    {Array.from({ length: 17 }, (_, index) => <mesh key={index} position={[-2.35 + index * 0.294, 0, 0]}>
      <boxGeometry args={[0.025, 4.2, 0.055]} />
      <meshStandardMaterial color={index % 2 ? "#d7e1ed" : "#cbd8e7"} roughness={0.78} />
    </mesh>)}
    <mesh position={[-2.62, 0, 0.03]}><boxGeometry args={[0.035, 4.2, 0.035]} /><meshBasicMaterial color="#a7eafa" /></mesh>
  </group>;
}

function Airflow({ reducedMotion, tier }: { reducedMotion: boolean; tier: "high" | "medium" | "low" }) {
  const flow = useRef<Group>(null);
  const sparkles = useRef<PointsObject>(null);
  const sparkleMaterial = useRef<PointsMaterial>(null);
  const fpsWindow = useRef({ elapsed: 0, frames: 0 });
  const ribbonCount = tier === "high" ? 40 : tier === "medium" ? 30 : 12;
  const sparkleCount = tier === "high" ? 600 : tier === "medium" ? 300 : 120;
  const curves = useMemo(() => Array.from({ length: ribbonCount }, (_, index) => {
    const spread = index / (ribbonCount - 1);
    const startX = -1.55 + spread * 3.1;
    const drift = (spread - 0.5) * 1.7;
    return new CatmullRomCurve3([
      new Vector3(startX, -0.02, 0.48),
      new Vector3(startX + drift * 0.22, -0.52, 0.38),
      new Vector3(startX + drift * 0.65, -1.24, 0.22),
      new Vector3(startX + drift, -2.35 - Math.sin(index * 0.7) * 0.22, 0.08),
    ]);
  }), [ribbonCount]);
  const sparklePositions = useMemo(() => {
    const positions = new Float32Array(sparkleCount * 3);
    for (let index = 0; index < sparkleCount; index += 1) {
      positions[index * 3] = Math.sin(index * 12.9898) * 1.7;
      positions[index * 3 + 1] = -0.25 - (index % 24) * 0.095;
      positions[index * 3 + 2] = 0.5 + Math.cos(index * 4.123) * 0.3;
    }
    return positions;
  }, [sparkleCount]);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    fpsWindow.current.elapsed += delta;
    fpsWindow.current.frames += 1;
    heroDebug.frames += 1;
    if (fpsWindow.current.elapsed >= 1) {
      heroDebug.fps = Math.round(fpsWindow.current.frames / fpsWindow.current.elapsed);
      fpsWindow.current.elapsed = 0;
      fpsWindow.current.frames = 0;
    }
    if (flow.current) {
      const intensity = heroState.flow * (1 + heroState.turbo * 0.45);
      flow.current.rotation.z = Math.sin(time * (reducedMotion ? 0.14 : 0.48)) * (heroState.turbo ? 0.04 : 0.018);
      flow.current.position.y = Math.sin(time * (reducedMotion ? 0.16 : 0.62)) * 0.018 + heroScrollProgress.current * -0.04;
      flow.current.traverse((child) => {
        if (!(child instanceof Mesh) || !child.material || Array.isArray(child.material)) return;
        const material = child.material;
        if ("opacity" in material) {
          material.opacity = Number(child.userData.baseOpacity ?? 1) * intensity;
          if ("color" in material && material.color instanceof Color) {
            material.color.copy(coolAirColor).lerp(warmAirColor, 1 - heroState.temp);
          }
        }
      });
    }
    if (sparkles.current) {
      sparkles.current.rotation.y = Math.sin(time * 0.18) * 0.07;
      sparkles.current.position.y = (time * (reducedMotion ? 0.018 : 0.09)) % 0.3;
    }
    if (sparkleMaterial.current) sparkleMaterial.current.opacity = heroState.flow * (0.12 + heroState.temp * 0.54);
  });

  return <group ref={flow}>
    <mesh position={[0, -1.38, 0.02]} userData={{ baseOpacity: 0.075 }}>
      <cylinderGeometry args={[1.65, 0.3, 2.75, 36, 1, true]} />
      <meshBasicMaterial color="#72eaff" transparent opacity={0.075} depthWrite={false} side={2} />
    </mesh>
    {curves.map((curve, index) => <mesh key={index} userData={{ baseOpacity: index % 4 === 0 ? 0.19 : 0.1 }}>
      <tubeGeometry args={[curve, 72, index % 4 === 0 ? 0.026 : 0.012, 6, false]} />
      <meshBasicMaterial color={index % 3 === 0 ? "#8af2ff" : index % 2 ? "#20d8ff" : "#397bff"} transparent opacity={index % 4 === 0 ? 0.19 : 0.1} depthWrite={false} />
    </mesh>)}
    <points ref={sparkles}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[sparklePositions, 3]} /></bufferGeometry>
      <pointsMaterial ref={sparkleMaterial} color="#e7fdff" size={0.035} transparent opacity={0.5} depthWrite={false} sizeAttenuation />
    </points>
  </group>;
}

function ACUnit({ reducedMotion, tier, onToggle }: { reducedMotion: boolean; tier: "high" | "medium" | "low"; onToggle: () => void }) {
  const unit = useRef<Group>(null);
  const flap = useRef<Mesh>(null);
  const target = useRef({ x: 0, y: 0 });
  const ledMaterial = useRef<MeshPhysicalMaterial>(null);
  const wallLight = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (!unit.current) return;
    const scroll = heroScrollProgress.current;
    const ease = Math.min(1, delta * 3.5);
    unit.current.rotation.y += (target.current.y + scroll * 0.14 - unit.current.rotation.y) * ease;
    unit.current.rotation.x += (target.current.x - scroll * 0.05 - unit.current.rotation.x) * ease;
    unit.current.position.y = Math.sin(state.clock.elapsedTime * (reducedMotion ? 0.16 : 0.68)) * (reducedMotion ? 0.012 : 0.045) - scroll * 0.24;
    unit.current.rotation.z = Math.sin(state.clock.elapsedTime * (reducedMotion ? 0.14 : 0.42)) * (reducedMotion ? 0.004 : 0.012);
    if (flap.current) flap.current.rotation.x = -heroState.flap * 0.38 + (reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.6) * 0.025);
    if (ledMaterial.current) {
      ledMaterial.current.emissiveIntensity = heroState.power * (0.5 + (Math.sin(state.clock.elapsedTime * 3.2) + 1) * 0.2);
      ledMaterial.current.emissive.copy(coolLedColor).lerp(warmLedColor, 1 - heroState.temp);
    }
    if (wallLight.current) {
      const material = wallLight.current.material as MeshPhysicalMaterial;
      material.emissive.copy(coolWallColor).lerp(warmWallColor, 1 - heroState.temp);
      material.emissiveIntensity = 0.15 + heroState.temp * 0.65;
    }
  });

  return <group
    ref={unit}
    onPointerMove={(event) => { if (!reducedMotion) target.current = { x: -event.pointer.y * 0.2, y: event.pointer.x * 0.24 }; }}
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
    <mesh ref={wallLight} position={[0, -0.45, -0.58]}>
      <boxGeometry args={[3.5, 0.025, 0.02]} />
      <meshPhysicalMaterial color="#b5f3ff" emissive="#36d6ff" emissiveIntensity={0.7} />
    </mesh>
    <Airflow reducedMotion={reducedMotion} tier={tier} />
  </group>;
}

function SceneContents({ reducedMotion, tier, onToggle }: { reducedMotion: boolean; tier: "high" | "medium" | "low"; onToggle: () => void }) {
  return <>
    <ambientLight intensity={1.05} />
    <directionalLight position={[4, 6, 5]} intensity={2.5} color="#ffffff" castShadow />
    <directionalLight position={[-5, 1, -3]} intensity={2.6} color="#45baff" />
    <pointLight position={[0, -1, 2]} intensity={2.5} color="#36d6ff" distance={8} />
    <WallPanel />
    <Environment resolution={256} background={false}>
      <Lightformer form="rect" intensity={3} color="#d8efff" position={[-4, 2, 3]} scale={[4, 2, 1]} />
      <Lightformer form="rect" intensity={2} color="#57c7ff" position={[4, 1, -2]} scale={[3, 4, 1]} />
    </Environment>
    <ACUnit reducedMotion={reducedMotion} tier={tier} onToggle={onToggle} />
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

function updateHeroPresentation(hero: HTMLElement | null, temperatureChip: HTMLElement | null, degrees = 24) {
  if (hero) hero.style.setProperty("--hero-temp", String(heroState.temp));
  if (temperatureChip) temperatureChip.textContent = `${degrees}°C`;
}

export default function HeroScene() {
  const { motionTier } = useLenis();
  const [turbo, setTurbo] = useState(false);
  const [paused, setPaused] = useState(false);
  const [temperature, setTemperature] = useState(24);
  const [hintVisible, setHintVisible] = useState(true);
  const [fallback, setFallback] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);
  const temperatureChipRef = useRef<HTMLSpanElement>(null);
  const temperatureRef = useRef(24);
  const pausedRef = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const userInteractedRef = useRef(false);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibility = () => setPageVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forceFallback = params.get("webgl") === "off" || motionTier === "none";
    const probe = document.createElement("canvas");
    const supported = Boolean(probe.getContext("webgl2") || probe.getContext("webgl") || probe.getContext("experimental-webgl"));
    if (!forceFallback && supported) return;
    const frame = window.requestAnimationFrame(() => setFallback(true));
    heroDebug.canvas = false;
    heroDebug.tier = "fallback";
    if (process.env.NODE_ENV === "development") console.info("Hero CSS fallback selected by motion preferences, URL override, or WebGL support.");
    return () => window.cancelAnimationFrame(frame);
  }, [motionTier]);

  useEffect(() => {
    const hero = stageRef.current?.closest<HTMLElement>(".hero") ?? null;
    const chip = temperatureChipRef.current;
    if (motionTier !== "full") {
      heroState.temp = 1;
      heroState.power = 1;
      heroState.flow = motionTier === "lite" ? 0.65 : 0;
      heroState.flap = 1;
      updateHeroPresentation(hero, chip, temperatureRef.current);
      return;
    }

    heroState.temp = 0;
    heroState.power = 0;
    heroState.flow = 0;
    heroState.flap = 0;
    updateHeroPresentation(hero, chip, 34);
    const update = () => {
      const degrees = userInteractedRef.current ? temperatureRef.current : Math.round(34 - heroState.temp * 10);
      updateHeroPresentation(hero, chip, degrees);
    };
    const timeline = gsap.timeline({ onUpdate: update, onComplete: update });
    timelineRef.current = timeline;
    timeline.to(heroState, { power: 1, flap: 1, duration: 0.62, ease: "elastic.out(1, 0.65)" }, 0.9);
    timeline.to(heroState, { flow: 1, duration: 0.75, ease: "power2.out" }, 1.2);
    timeline.to(heroState, { temp: 1, duration: 1.8, ease: "power2.inOut" }, 1.2);
    timeline.eventCallback("onUpdate", () => {
      update();
      if (hero) hero.style.setProperty("--hero-flow", String(heroState.flow));
    });
    timeline.paused(pausedRef.current || document.visibilityState !== "visible");
    return () => {
      timeline.kill();
      timelineRef.current = null;
    };
  }, [motionTier]);

  useEffect(() => {
    pausedRef.current = paused;
    timelineRef.current?.paused(paused || !pageVisible);
    heroDebug.paused = paused;
    const hero = stageRef.current?.closest<HTMLElement>(".hero");
    hero?.classList.toggle("hero-animation-paused", paused);
    return () => hero?.classList.remove("hero-animation-paused");
  }, [pageVisible, paused]);

  useEffect(() => {
    if (!turbo) return;
    heroState.turbo = 1;
    const timeout = window.setTimeout(() => {
      setTurbo(false);
      heroState.turbo = 0;
      heroState.flow = 0.45 + ((30 - temperatureRef.current) / 14) * 0.55;
    }, 2500);
    return () => window.clearTimeout(timeout);
  }, [turbo]);

  useEffect(() => {
    if (!hintVisible || motionTier !== "full") return;
    const timeout = window.setTimeout(() => setHintVisible(false), 6000);
    return () => window.clearTimeout(timeout);
  }, [hintVisible, motionTier]);

  const changeTemperature = (degrees: number) => {
    const next = Math.max(16, Math.min(30, degrees));
    userInteractedRef.current = true;
    setHintVisible(false);
    temperatureRef.current = next;
    setTemperature(next);
    timelineRef.current?.kill();
    timelineRef.current = null;
    const targetTemp = (30 - next) / 14;
    const hero = stageRef.current?.closest<HTMLElement>(".hero") ?? null;
    gsap.to(heroState, {
      temp: targetTemp,
      flow: 0.45 + targetTemp * 0.55,
      duration: 0.6,
      ease: "power2.out",
      onUpdate: () => updateHeroPresentation(hero, temperatureChipRef.current, next),
    });
    heroState.power = 1;
    heroState.flap = 1;
    if (temperatureChipRef.current) temperatureChipRef.current.textContent = `${next}°C`;
  };

  const activateTurbo = () => {
    setTurbo(true);
    heroState.flow = 1;
  };

  const quality = new URLSearchParams(typeof window === "undefined" ? "" : window.location.search).get("tier");
  const tier = quality === "low" || motionTier === "lite" ? "low" : quality === "medium" ? "medium" : "high";
  const dpr: [number, number] = tier === "low" ? [1, 1] : [1, 1.5];

  useEffect(() => {
    heroDebug.canvas = !fallback;
    heroDebug.tier = fallback ? "fallback" : tier;
  }, [fallback, tier]);

  return <div ref={stageRef} className={`hero-scene${paused ? " is-paused" : ""}`} data-hero-scene={fallback ? "fallback" : "live"} data-chill={temperature <= 20}>
    {!fallback && <div className="hero-scene-canvas" aria-hidden="true">
      <SceneErrorBoundary fallback={<SceneFallback />}>
        <Canvas frameloop={visible && pageVisible && !paused ? "always" : "never"} dpr={dpr} camera={{ position: [0, 0.15, 7.2], fov: 34 }} gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}>
          <SceneContents reducedMotion={motionTier === "lite"} tier={tier} onToggle={activateTurbo} />
        </Canvas>
      </SceneErrorBoundary>
    </div>}
    {fallback && <SceneFallback />}
    <div className="hero-scene-chips" aria-label="Service highlights">
      <span className="hero-temperature-chip" ref={temperatureChipRef}>24°C</span>
      <span>Same-day service</span>
      <span>90-day warranty</span>
    </div>
    <div className="hero-temperature-control">
      <div className="hero-temperature-heading"><label htmlFor="hero-temperature">Set temperature</label><output htmlFor="hero-temperature">{temperature}°C</output></div>
      <div className="hero-temperature-inputs">
        <button type="button" aria-label="Decrease temperature" onClick={() => changeTemperature(temperature - 1)}>−</button>
        <input id="hero-temperature" type="range" min="16" max="30" step="1" value={temperature} aria-label="Set room temperature" aria-valuetext={`${temperature} degrees Celsius`} onChange={(event) => changeTemperature(Number(event.currentTarget.value))} />
        <button type="button" aria-label="Increase temperature" onClick={() => changeTemperature(temperature + 1)}>+</button>
      </div>
      {temperature <= 20 && <span className="hero-chill-label"><span aria-hidden="true">❄</span> Chill mode</span>}
      <span className={`hero-temperature-hint${hintVisible ? " is-visible" : ""}`} aria-hidden="true">Drag to set the temperature</span>
    </div>
    <button className="hero-pause-toggle" type="button" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
      {paused ? <Play size={15} /> : <Pause size={15} />}
      {paused ? "Play animation" : "Pause animation"}
    </button>
    <button className="turbo-toggle" type="button" aria-label={site.hero.turboButton} aria-pressed={turbo} onClick={activateTurbo}>
      <Wind size={16} /><span>Turbo cool</span>
    </button>
    <AnimatePresence>
      {turbo && <motion.div className="hero-turbo-toast" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
        <Wind size={15} />{site.hero.turboLabel}
      </motion.div>}
    </AnimatePresence>
  </div>;
}
