"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { AdditiveBlending, CanvasTexture, CatmullRomCurve3, Color, Mesh, Vector3 } from "three";
import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play, Wind, Zap } from "lucide-react";
import type { Group, MeshPhysicalMaterial, Points as PointsObject, PointsMaterial } from "three";
import { site } from "@/data/site";
import { heroScrollProgress } from "@/lib/motion-state";
import { heroDebug, heroState, setHeroTemperature, type HeroQualityTier } from "@/lib/hero-state";
import { gsap } from "@/lib/gsap";
import { useLenis } from "@/components/providers/SmoothScrollProvider";
import { SceneFallback } from "./SceneFallback";

const coolLedColor = new Color("#20bfff");
const warmLedColor = new Color("#ffb987");
const digitSegments: Record<string, number[]> = {
  "0": [0, 1, 2, 3, 4, 5],
  "1": [1, 2],
  "2": [0, 1, 6, 4, 3],
  "3": [0, 1, 6, 2, 3],
  "4": [5, 6, 1, 2],
  "5": [0, 5, 6, 2, 3],
  "6": [0, 5, 6, 4, 2, 3],
  "7": [0, 1, 2],
  "8": [0, 1, 2, 3, 4, 5, 6],
  "9": [0, 1, 2, 3, 5, 6],
};

function ACDisplay({ value, turbo, flow }: { value: number; turbo: boolean; flow: number }) {
  const { gl } = useThree();
  const textureRef = useRef<CanvasTexture | null>(null);
  const canvas = useMemo(() => {
    const surface = document.createElement("canvas");
    surface.width = 512;
    surface.height = 256;
    return surface;
  }, []);
  const texture = useMemo(() => {
    const next = new CanvasTexture(canvas);
    next.anisotropy = gl.capabilities.getMaxAnisotropy();
    next.colorSpace = "srgb";
    return next;
  }, [canvas, gl]);

  useEffect(() => {
    textureRef.current = texture;
    return () => texture.dispose();
  }, [texture]);

  useEffect(() => {
    const context = canvas.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, 512, 256);
    context.fillStyle = "#071626";
    context.fillRect(0, 0, 512, 256);
    context.strokeStyle = "rgba(161,228,255,.34)";
    context.lineWidth = 5;
    context.strokeRect(3, 3, 506, 250);
    context.fillStyle = "#90edff";
    context.font = "36px Arial";
    context.fillText("❄", 28, 56);
    context.fillStyle = "#65f4ff";
    context.shadowColor = "#24dfff";
    context.shadowBlur = 18;
    const digits = turbo ? ["H", "i"] : String(Math.max(0, value)).padStart(2, "0").slice(-2).split("");
    digits.forEach((digit, digitIndex) => {
      const x = 118 + digitIndex * 142;
      if (!digitSegments[digit]) {
        context.font = "bold 118px Arial";
        context.fillText(digit, x + 14, 184);
        return;
      }
      const segments = [
        [x + 20, 48, 76, 15], [x + 99, 63, 15, 66], [x + 99, 143, 15, 66],
        [x + 20, 207, 76, 15], [x + 2, 143, 15, 66], [x + 2, 63, 15, 66],
        [x + 20, 127, 76, 15],
      ];
      segments.forEach(([sx, sy, sw, sh], segment) => {
        context.globalAlpha = digitSegments[digit].includes(segment) ? 1 : 0.07;
        context.beginPath();
        context.roundRect(sx, sy, sw, sh, 8);
        context.fill();
      });
      context.globalAlpha = 1;
    });
    if (!turbo) {
      context.font = "bold 32px Arial";
      context.fillText("°C", 408, 100);
      context.fillStyle = "#79eaff";
      for (let index = 0; index < 3; index += 1) {
        context.globalAlpha = index < Math.ceil(flow * 1.7) ? 0.95 : 0.2;
        context.fillRect(412 + index * 20, 194 - index * 10, 12, 12 + index * 10);
      }
      context.globalAlpha = 1;
      context.fillStyle = "#81ffc6";
      context.beginPath();
      context.arc(462, 42, 8, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    if (textureRef.current) textureRef.current.needsUpdate = true;
  }, [canvas, flow, turbo, value]);

  return <group position={[1.28, 0.055, 0.466]}>
    <mesh position={[0, 0, -0.012]}><planeGeometry args={[1.24, 0.46]} /><meshBasicMaterial color="#37dfff" transparent opacity={0.2} blending={AdditiveBlending} depthWrite={false} /></mesh>
    <mesh><planeGeometry args={[1.16, 0.42]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
  </group>;
}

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

function Airflow({ reducedMotion, tier, onDegrade }: { reducedMotion: boolean; tier: Exclude<HeroQualityTier, "fallback">; onDegrade: () => void }) {
  const { gl } = useThree();
  const flow = useRef<Group>(null);
  const coverageBuffer = useRef<Uint8Array | null>(null);
  const coverageSize = useRef({ width: 0, height: 0 });
  const coverageSlot = useRef(-1);
  const sparkles = useRef<PointsObject>(null);
  const sparkleMaterial = useRef<PointsMaterial>(null);
  const qualityBuckets = useRef(Array.from({ length: 16 }, () => ({ slot: -1, frames: 0 })));
  const lastDegradeSlot = useRef(-16);
  const ribbonCount = tier === "high" ? 36 : tier === "medium" ? 26 : 18;
  const sparkleCount = tier === "high" ? 600 : tier === "medium" ? 300 : 120;
  const curves = useMemo(() => Array.from({ length: ribbonCount }, (_, index) => {
    const spread = index / (ribbonCount - 1);
    const startX = -1.42 + spread * 2.84;
    const drift = (spread - 0.5) * 1.45;
    return new CatmullRomCurve3([
      new Vector3(startX, -0.02, 0.54),
      new Vector3(startX + drift * 0.18, -0.48, 0.48),
      new Vector3(startX + drift * 0.58, -1.22, 0.34),
      new Vector3(startX + drift, -2.32 - Math.sin(index * 0.7) * 0.2, 0.16),
    ]);
  }), [ribbonCount]);
  const sparklePositions = useMemo(() => {
    const positions = new Float32Array(sparkleCount * 3);
    for (let index = 0; index < sparkleCount; index += 1) {
      positions[index * 3] = Math.sin(index * 12.9898) * 1.65;
      positions[index * 3 + 1] = -0.28 - (index % 28) * 0.084;
      positions[index * 3 + 2] = 0.48 + Math.cos(index * 4.123) * 0.32;
    }
    return positions;
  }, [sparkleCount]);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    const currentSlot = Math.floor(time * 4);
    const bucket = qualityBuckets.current[currentSlot % qualityBuckets.current.length];
    if (bucket.slot !== currentSlot) {
      bucket.slot = currentSlot;
      bucket.frames = 0;
    }
    bucket.frames += 1;
    heroDebug.frames += 1;
    if (time >= 7 && currentSlot % 4 === 3) {
      let sampledFrames = 0;
      for (let offset = 0; offset < 16; offset += 1) {
        const sample = qualityBuckets.current[(currentSlot - offset + 1600) % 16];
        if (sample.slot === currentSlot - offset) sampledFrames += sample.frames;
      }
      heroDebug.fps = Math.round(sampledFrames / 4);
      if (heroDebug.fps > 0 && heroDebug.fps < 28 && currentSlot - lastDegradeSlot.current >= 16) {
        lastDegradeSlot.current = currentSlot;
        onDegrade();
      }
    }
    if (process.env.NODE_ENV === "development" && currentSlot % 4 === 0 && coverageSlot.current !== currentSlot) {
      const width = gl.domElement.width;
      const height = Math.floor(gl.domElement.height * 0.68);
      const context = gl.getContext();
      if (width > 0 && height > 0 && !context.isContextLost()) {
        const size = width * height * 4;
        if (coverageSize.current.width !== width || coverageSize.current.height !== height || !coverageBuffer.current) {
          coverageSize.current = { width, height };
          coverageBuffer.current = new Uint8Array(size);
        }
        context.readPixels(0, 0, width, height, context.RGBA, context.UNSIGNED_BYTE, coverageBuffer.current);
        let airflowPixels = 0;
        for (let index = 0; index < size; index += 4) {
          const red = coverageBuffer.current[index];
          const green = coverageBuffer.current[index + 1];
          const blue = coverageBuffer.current[index + 2];
          const alpha = coverageBuffer.current[index + 3];
          const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;
          if (alpha > 18 && luminance > 72 && blue > red * 1.12 && green > red * 1.08) airflowPixels += 1;
        }
        heroDebug.airflowCoverage = Math.round(airflowPixels / (width * height) * 1000) / 10;
        coverageSlot.current = currentSlot;
      }
    }
    const turboMultiplier = heroState.turbo ? 2 : 1;
    const intensity = Math.min(1.25, heroState.flow * turboMultiplier);
    if (flow.current) {
      flow.current.rotation.z = Math.sin(time * (reducedMotion ? 0.24 : 0.42) * turboMultiplier) * (heroState.turbo ? 0.045 : 0.025);
      flow.current.position.y = Math.sin(time * (reducedMotion ? 0.3 : 0.72)) * 0.025 + heroScrollProgress.current * -0.025;
      for (const child of flow.current.children) {
        if (!(child instanceof Mesh)) continue;
        const material = child.material;
        if (Array.isArray(material) || !("opacity" in material)) continue;
        if (child.userData.ribbon) {
          child.visible = indexIsActive(child.userData.index as number, ribbonCount, heroState.temp);
          material.opacity = Number(child.userData.baseOpacity) * intensity;
        } else if (child.userData.airSheet) {
          material.opacity = Number(child.userData.baseOpacity) * intensity;
        }
      }
    }
    if (sparkles.current) {
      const speed = (reducedMotion ? 0.045 : 0.075) * turboMultiplier;
      sparkles.current.rotation.y = Math.sin(time * 0.2) * 0.09;
      sparkles.current.position.y = (time * speed) % 0.32;
    }
    if (sparkleMaterial.current) sparkleMaterial.current.opacity = Math.min(1, heroState.flow * (0.3 + heroState.temp * 0.48) * (heroState.turbo ? 1.5 : 1));
  });

  return <group ref={flow}>
    <mesh position={[0, -1.37, 0.02]} userData={{ airSheet: true, baseOpacity: 0.31 }}>
      <cylinderGeometry args={[0.38, 1.66, 2.76, 48, 1, true]} />
      <meshBasicMaterial color="#42dfff" transparent opacity={0.31} blending={AdditiveBlending} depthWrite={false} side={2} />
    </mesh>
    <mesh position={[0, -1.42, 0.015]} userData={{ airSheet: true, baseOpacity: 0.13 }}>
      <cylinderGeometry args={[0.32, 1.4, 2.65, 40, 1, true]} />
      <meshBasicMaterial color="#9cf8ff" transparent opacity={0.13} blending={AdditiveBlending} depthWrite={false} side={2} />
    </mesh>
    {curves.map((curve, index) => <mesh key={index} userData={{ ribbon: true, index, baseOpacity: index % 4 === 0 ? 0.82 : 0.57 }}>
      <tubeGeometry args={[curve, 72, index % 4 === 0 ? 0.024 : 0.014, 6, false]} />
      <meshBasicMaterial color={index % 4 === 0 ? "#e8ffff" : index % 2 ? "#7df3ff" : "#38bdf8"} transparent opacity={index % 4 === 0 ? 0.82 : 0.57} blending={AdditiveBlending} depthWrite={false} />
    </mesh>)}
    <points ref={sparkles}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[sparklePositions, 3]} /></bufferGeometry>
      <pointsMaterial ref={sparkleMaterial} color="#e7fdff" size={0.047} transparent opacity={0.55} depthWrite={false} sizeAttenuation blending={AdditiveBlending} />
    </points>
  </group>;
}

function indexIsActive(index: number, count: number, coolness: number) {
  return index / count < 0.55 + coolness * 0.45;
}

function ACUnit({ reducedMotion, tier, onToggle, onDegrade, displayTemp }: { reducedMotion: boolean; tier: Exclude<HeroQualityTier, "fallback">; onToggle: () => void; onDegrade: () => void; displayTemp: number }) {
  const unit = useRef<Group>(null);
  const flap = useRef<Mesh>(null);
  const target = useRef({ x: 0, y: 0 });
  const ledMaterial = useRef<MeshPhysicalMaterial>(null);

  useFrame((state, delta) => {
    if (!unit.current) return;
    const scroll = reducedMotion ? 0 : heroScrollProgress.current;
    const ease = Math.min(1, delta * 3.5);
    unit.current.rotation.y += (target.current.y + scroll * 0.1 - unit.current.rotation.y) * ease;
    unit.current.rotation.x += (target.current.x - scroll * 0.04 - unit.current.rotation.x) * ease;
    unit.current.position.y = 0.62 + Math.sin(state.clock.elapsedTime * (reducedMotion ? 0.1 : 0.55)) * (reducedMotion ? 0.008 : 0.025);
    unit.current.rotation.z = Math.sin(state.clock.elapsedTime * (reducedMotion ? 0.12 : 0.38)) * (reducedMotion ? 0.003 : 0.008);
    if (flap.current) flap.current.rotation.x = -heroState.flap * 0.38 + (reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.4) * 0.02);
    if (ledMaterial.current) {
      ledMaterial.current.emissiveIntensity = heroState.power * (0.48 + (Math.sin(state.clock.elapsedTime * 2.2) + 1) * 0.08);
      ledMaterial.current.emissive.copy(coolLedColor).lerp(warmLedColor, 1 - heroState.temp);
    }
  });

  return <group
    ref={unit}
    onPointerMove={(event) => { if (!reducedMotion) target.current = { x: -event.pointer.y * 0.15, y: event.pointer.x * 0.2 }; }}
    onPointerOut={() => { target.current = { x: 0, y: 0 }; }}
    onClick={(event) => { event.stopPropagation(); onToggle(); }}
    onPointerOver={() => { document.body.style.cursor = "pointer"; }}
    onPointerLeave={() => { document.body.style.cursor = ""; }}
  >
    <group scale={[0.72, 0.9, 1]}>
    <RoundedBox args={[3.85, 0.78, 0.9]} radius={0.16} smoothness={5} castShadow receiveShadow>
      <meshPhysicalMaterial color="#f9fcff" roughness={0.2} metalness={0.06} clearcoat={0.95} clearcoatRoughness={0.16} />
    </RoundedBox>
    <mesh position={[0, 0.385, 0.04]}><boxGeometry args={[3.35, 0.018, 0.56]} /><meshBasicMaterial color="#ffffff" transparent opacity={0.76} /></mesh>
    <mesh position={[0, -0.22, 0.455]}><boxGeometry args={[3.6, 0.018, 0.018]} /><meshBasicMaterial color="#b4c7d9" /></mesh>
    <RoundedBox args={[3.48, 0.11, 0.12]} radius={0.04} smoothness={3} position={[0, -0.2, 0.46]} castShadow>
      <meshPhysicalMaterial color="#30435b" roughness={0.34} metalness={0.18} />
    </RoundedBox>
    <mesh ref={flap} position={[0, -0.29, 0.49]} rotation={[-0.08, 0, 0]} castShadow>
      <boxGeometry args={[3.1, 0.045, 0.16]} />
      <meshPhysicalMaterial color="#d8e9fb" roughness={0.22} clearcoat={0.9} />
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
    <ACDisplay value={displayTemp} turbo={Boolean(heroState.turbo)} flow={heroState.flow} />
    </group>
    <Airflow reducedMotion={reducedMotion} tier={tier} onDegrade={onDegrade} />
  </group>;
}

function SceneContents({ reducedMotion, tier, onTurbo, onDegrade, displayTemp }: { reducedMotion: boolean; tier: Exclude<HeroQualityTier, "fallback">; onTurbo: () => void; onDegrade: () => void; displayTemp: number }) {
  return <>
    <ambientLight intensity={1.25} />
    <directionalLight position={[4, 6, 5]} intensity={2.3} color="#ffffff" castShadow />
    <directionalLight position={[-5, 1, -3]} intensity={2.8} color="#45baff" />
    <pointLight position={[0, -1, 2]} intensity={2.5} color="#36d6ff" distance={8} />
    <Environment resolution={128} background={false}>
      <Lightformer form="rect" intensity={3} color="#d8efff" position={[-4, 2, 3]} scale={[4, 2, 1]} />
      <Lightformer form="rect" intensity={2} color="#57c7ff" position={[4, 1, -2]} scale={[3, 4, 1]} />
    </Environment>
    <ACUnit reducedMotion={reducedMotion} tier={tier} onToggle={onTurbo} onDegrade={onDegrade} displayTemp={displayTemp} />
    <ContactShadows position={[0, -2.58, 0]} opacity={0.25} blur={2.4} scale={7} far={4} />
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

function updateHeroPresentation(hero: HTMLElement | null, temperatureChip: HTMLElement | null) {
  if (hero) {
    hero.style.setProperty("--hero-temp", String(heroState.temp));
    hero.style.setProperty("--hero-flow", String(heroState.flow));
  }
  if (temperatureChip) temperatureChip.textContent = `${heroState.displayTemp}°C`;
}

function flowForCoolness(coolness: number) {
  return coolness <= 0.43 ? 0.55 + (coolness / 0.43) * 0.45 : 1 + ((coolness - 0.43) / 0.57) * 0.8;
}

function initialQuality(): Exclude<HeroQualityTier, "fallback"> {
  if (typeof window === "undefined") return "medium";
  const requested = new URLSearchParams(window.location.search).get("tier");
  if (requested === "high" || requested === "medium" || requested === "low") return requested;
  return window.innerWidth >= 1024 ? "high" : window.innerWidth < 600 ? "low" : "medium";
}

export default function HeroScene() {
  const { motionTier } = useLenis();
  const [turbo, setTurbo] = useState(false);
  const [paused, setPaused] = useState(false);
  const [targetTemperature, setTargetTemperature] = useState(24);
  const [displayTemperature, setDisplayTemperature] = useState(24);
  const [hintVisible, setHintVisible] = useState(true);
  const [fallback, setFallback] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [tier, setTier] = useState<Exclude<HeroQualityTier, "fallback">>(initialQuality);
  const [temperatureSignal, setTemperatureSignal] = useState<"up" | "down" | "">("");
  const stageRef = useRef<HTMLDivElement>(null);
  const temperatureChipRef = useRef<HTMLSpanElement>(null);
  const temperatureRef = useRef(24);
  const displayRef = useRef(24);
  const pausedRef = useRef(false);
  const pageVisibleRef = useRef(true);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const countTweenRef = useRef<gsap.core.Timeline | null>(null);
  const announcementRef = useRef<number | null>(null);
  const holdTimeoutRef = useRef<number | null>(null);
  const holdIntervalRef = useRef<number | null>(null);
  const skipClickRef = useRef(false);
  const forcedTierRef = useRef(false);

  const countTo = useCallback((target: number, preferredStepMs = 70) => {
    countTweenRef.current?.kill();
    const start = displayRef.current;
    const distance = Math.abs(target - start);
    if (!distance) return;
    const stepMs = Math.min(preferredStepMs, 1200 / distance);
    const step = target > start ? 1 : -1;
    const count = gsap.timeline({ onComplete: () => { countTweenRef.current = null; } });
    for (let index = 1; index <= distance; index += 1) {
      count.call(() => {
        displayRef.current += step;
        heroState.displayTemp = displayRef.current;
        setDisplayTemperature(displayRef.current);
        updateHeroPresentation(stageRef.current?.closest<HTMLElement>(".hero") ?? null, temperatureChipRef.current);
      }, [], (stepMs * index) / 1000);
    }
    countTweenRef.current = count;
    count.paused(pausedRef.current || !pageVisibleRef.current);
  }, []);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "120px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibility = () => {
      pageVisibleRef.current = document.visibilityState === "visible";
      setPageVisible(pageVisibleRef.current);
    };
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forcedTier = params.get("tier");
    forcedTierRef.current = forcedTier === "high" || forcedTier === "medium" || forcedTier === "low";
    const forceFallback = params.get("webgl") === "off" || motionTier === "none";
    const probe = document.createElement("canvas");
    const supported = Boolean(probe.getContext("webgl2") || probe.getContext("webgl") || probe.getContext("experimental-webgl"));
    if (!forceFallback && supported) return;
    setFallback(true);
    heroDebug.canvas = false;
    heroDebug.tier = "fallback";
    if (process.env.NODE_ENV === "development") console.info("Hero CSS fallback selected by motion preferences, URL override, or WebGL support.");
  }, [motionTier]);

  useEffect(() => {
    const hero = stageRef.current?.closest<HTMLElement>(".hero") ?? null;
    const chip = temperatureChipRef.current;
    heroState.targetTemp = 24;
    if (motionTier === "none") {
      heroState.temp = (30 - 24) / 14;
      heroState.displayTemp = 24;
      heroState.power = 1;
      heroState.flow = 1;
      heroState.flap = 0.7;
      window.requestAnimationFrame(() => setDisplayTemperature(24));
      updateHeroPresentation(hero, chip);
      return;
    }

    const lite = motionTier === "lite";
    const introDuration = lite ? 1.6 : 3.2;
    heroState.temp = 0;
    heroState.power = 0;
    heroState.flow = 0;
    heroState.flap = 0;
    heroState.displayTemp = 34;
    displayRef.current = 34;
    window.requestAnimationFrame(() => setDisplayTemperature(34));
    updateHeroPresentation(hero, chip);
    const timeline = gsap.timeline({ onUpdate: () => updateHeroPresentation(hero, chip) });
    timelineRef.current = timeline;
    timeline.to(heroState, { power: 1, flap: 0.7, duration: lite ? 0.28 : 0.62, ease: "elastic.out(1, 0.65)" }, lite ? 0.22 : 0.9);
    timeline.to(heroState, { flow: 1, duration: lite ? 0.5 : 0.9, ease: "power2.out" }, lite ? 0.42 : 1.15);
    timeline.to(heroState, { temp: (30 - 24) / 14, duration: introDuration - 0.4, ease: "power2.inOut" }, lite ? 0.35 : 1.2);
    const countStart = lite ? 0.35 : 1.2;
    const introCount = gsap.delayedCall(countStart, () => countTo(24, lite ? 58 : 70));
    timeline.eventCallback("onComplete", () => {
      heroState.temp = (30 - 24) / 14;
      heroState.flow = 1;
      updateHeroPresentation(hero, chip);
    });
    timeline.paused(pausedRef.current || document.visibilityState !== "visible");
    return () => {
      timeline.kill();
      introCount.kill();
      countTweenRef.current?.kill();
      timelineRef.current = null;
    };
  }, [countTo, motionTier]);

  useEffect(() => {
    pausedRef.current = paused;
    timelineRef.current?.paused(paused || !pageVisible);
    countTweenRef.current?.paused(paused || !pageVisible);
    heroDebug.paused = paused;
    const hero = stageRef.current?.closest<HTMLElement>(".hero");
    hero?.classList.toggle("hero-animation-paused", paused);
    return () => hero?.classList.remove("hero-animation-paused");
  }, [pageVisible, paused]);

  useEffect(() => {
    heroDebug.tier = fallback ? "fallback" : tier;
  }, [fallback, tier]);

  useEffect(() => {
    if (!turbo) return;
    heroState.turbo = 1;
    heroState.flow = flowForCoolness((30 - temperatureRef.current) / 14);
    const timeout = window.setTimeout(() => {
      setTurbo(false);
      heroState.turbo = 0;
      heroState.flow = flowForCoolness((30 - temperatureRef.current) / 14);
    }, 2000);
    return () => window.clearTimeout(timeout);
  }, [turbo]);

  useEffect(() => {
    if (!hintVisible || motionTier === "none") return;
    const timeout = window.setTimeout(() => setHintVisible(false), 6000);
    return () => window.clearTimeout(timeout);
  }, [hintVisible, motionTier]);

  useEffect(() => () => {
    countTweenRef.current?.kill();
    if (announcementRef.current) window.clearTimeout(announcementRef.current);
    if (holdTimeoutRef.current) window.clearTimeout(holdTimeoutRef.current);
    if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
  }, []);

  const changeTemperature = (degrees: number) => {
    const next = Math.max(16, Math.min(30, degrees));
    const previous = temperatureRef.current;
    if (next === previous) return;
    setHintVisible(false);
    setTemperatureSignal(next > temperatureRef.current ? "up" : "down");
    window.setTimeout(() => setTemperatureSignal(""), 600);
    temperatureRef.current = next;
    setTargetTemperature(next);
    setHeroTemperature(next);
    const flapNudge = next > previous ? -0.035 : 0.035;
    countTo(next);
    timelineRef.current?.kill();
    timelineRef.current = null;
    const targetTemp = (30 - next) / 14;
    const targetFlow = flowForCoolness(targetTemp);
    const targetFlap = 0.47 + targetTemp * 0.53;
    const hero = stageRef.current?.closest<HTMLElement>(".hero") ?? null;
    gsap.to(heroState, {
      temp: targetTemp,
      flow: targetFlow,
      flap: Math.min(1, Math.max(0, targetFlap + flapNudge)),
      duration: 0.6,
      ease: "power2.out",
      onUpdate: () => updateHeroPresentation(hero, temperatureChipRef.current),
      onComplete: () => { heroState.flap = targetFlap; },
    });
    if (announcementRef.current) window.clearTimeout(announcementRef.current);
    announcementRef.current = window.setTimeout(() => {
      const liveRegion = stageRef.current?.querySelector<HTMLElement>(".hero-temperature-live");
      if (liveRegion) liveRegion.textContent = `Temperature set to ${next} degrees Celsius`;
    }, 450);
  };

  const activateTurbo = () => {
    setTurbo(true);
    heroState.flow = flowForCoolness((30 - temperatureRef.current) / 14);
  };

  const startRepeat = (delta: number) => {
    skipClickRef.current = true;
    changeTemperature(temperatureRef.current + delta);
    if (holdTimeoutRef.current) window.clearTimeout(holdTimeoutRef.current);
    if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
    holdTimeoutRef.current = window.setTimeout(() => {
      holdIntervalRef.current = window.setInterval(() => changeTemperature(temperatureRef.current + delta), 120);
    }, 400);
  };

  const stopRepeat = () => {
    if (holdTimeoutRef.current) window.clearTimeout(holdTimeoutRef.current);
    if (holdIntervalRef.current) window.clearInterval(holdIntervalRef.current);
  };

  const dpr: [number, number] = tier === "high" ? [1, 1.75] : tier === "medium" ? [1, 1.4] : [1, 1];
  const handleDegrade = () => {
    if (forcedTierRef.current) return;
    setTier((current) => current === "high" ? "medium" : current === "medium" ? "low" : "low");
  };

  return <div ref={stageRef} className={`hero-scene${paused ? " is-paused" : ""}`} data-hero-scene={fallback ? "fallback" : "live"} data-chill={targetTemperature <= 20}>
    {!fallback && <div className="hero-scene-canvas" aria-hidden="true">
      <SceneErrorBoundary fallback={<SceneFallback displayTemp={displayTemperature} />}>
        <Canvas frameloop={visible && pageVisible && !paused ? "always" : "never"} dpr={dpr} camera={{ position: [0, 0.1, 7.2], fov: 34 }} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: process.env.NODE_ENV === "development", powerPreference: "high-performance" }} onCreated={({ gl, scene }) => { gl.setClearColor(0x000000, 0); scene.background = null; heroDebug.canvas = true; }}>
          <SceneContents reducedMotion={motionTier !== "full"} tier={tier} onTurbo={activateTurbo} onDegrade={handleDegrade} displayTemp={displayTemperature} />
        </Canvas>
      </SceneErrorBoundary>
    </div>}
    {fallback && <SceneFallback displayTemp={displayTemperature} />}
    <svg className="hero-connectors" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
      <path d="M130 190 C250 205 300 220 390 255" />
      <path d="M865 205 C770 215 720 225 640 255" />
      <path d="M165 350 C260 345 310 330 390 300" />
    </svg>
    <div className="hero-scene-chips" aria-label="Service highlights">
      <span className="hero-temperature-chip" ref={temperatureChipRef}>{displayTemperature}°C</span>
      <span>Same-day service</span>
      <span>90-day warranty</span>
    </div>
    <div className="hero-control-dock">
      <div className="hero-temperature-inputs">
        <button type="button" aria-label="Decrease temperature" onPointerDown={() => startRepeat(-1)} onPointerUp={stopRepeat} onPointerLeave={stopRepeat} onPointerCancel={stopRepeat} onClick={() => { if (skipClickRef.current) skipClickRef.current = false; else changeTemperature(temperatureRef.current - 1); }}>−</button>
        <input id="hero-temperature" type="range" min="16" max="30" step="1" value={targetTemperature} role="slider" aria-label="Set room temperature" aria-valuetext={`${displayTemperature} degrees Celsius`} onChange={(event) => changeTemperature(Number(event.currentTarget.value))} />
        <output htmlFor="hero-temperature">{displayTemperature}°C</output>
        <button type="button" aria-label="Increase temperature" onPointerDown={() => startRepeat(1)} onPointerUp={stopRepeat} onPointerLeave={stopRepeat} onPointerCancel={stopRepeat} onClick={() => { if (skipClickRef.current) skipClickRef.current = false; else changeTemperature(temperatureRef.current + 1); }}>+</button>
      </div>
      <span className="hero-dock-divider" aria-hidden="true" />
      <button className="turbo-toggle" type="button" aria-label={site.hero.turboButton} aria-pressed={turbo} onClick={activateTurbo}>
        <Zap size={16} /><span>Turbo</span>
      </button>
      <span className="hero-temperature-hint is-visible" aria-hidden={!hintVisible}>Drag to set temperature</span>
    </div>
    {targetTemperature <= 20 && <span className="hero-chill-label"><span aria-hidden="true">❄</span> Chill mode</span>}
    <span className={`hero-set-indicator${temperatureSignal ? " is-visible" : ""}`} aria-hidden="true">{temperatureSignal === "up" ? "▲" : temperatureSignal === "down" ? "▼" : ""}</span>
    <span className="hero-temperature-live" aria-live="polite" aria-atomic="true" />
    <button className="hero-pause-toggle" type="button" aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
      {paused ? <Play size={15} /> : <Pause size={15} />}
      {paused ? "Play animation" : "Pause animation"}
    </button>
    <AnimatePresence>
      {turbo && <motion.div className="hero-turbo-toast" role="status" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
        <Wind size={15} />{site.hero.turboLabel}
      </motion.div>}
    </AnimatePresence>
  </div>;
}
