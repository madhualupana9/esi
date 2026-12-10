"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, Mesh, ShaderMaterial, Vector3 } from "three";
import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play, ShieldCheck, Wind, Zap } from "lucide-react";
import type { Camera, Group, MeshPhysicalMaterial } from "three";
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
    surface.width = 256;
    surface.height = 96;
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
    context.clearRect(0, 0, 256, 96);
    context.fillStyle = "#071626";
    context.fillRect(0, 0, 256, 96);
    context.strokeStyle = "rgba(161,228,255,.38)";
    context.lineWidth = 2;
    context.strokeRect(1, 1, 254, 94);
    context.fillStyle = "rgba(214,250,255,.055)";
    context.fillRect(4, 4, 248, 9);
    context.fillStyle = "#90edff";
    context.font = "11px Arial";
    context.fillText("❄", 15, 28);
    context.fillStyle = "#7cf3ff";
    context.shadowColor = "#24dfff";
    context.shadowBlur = 5;
    const digits = turbo ? ["H", "i"] : String(Math.max(0, value)).padStart(2, "0").slice(-2).split("");
    digits.forEach((digit, digitIndex) => {
      const x = 50 + digitIndex * 47;
      if (!digitSegments[digit]) {
        context.font = "bold 38px Arial";
        context.fillText(digit, x + 5, 67);
        return;
      }
      const segments = [
        [x + 8, 13, 26, 4], [x + 35, 17, 4, 25], [x + 35, 49, 4, 25],
        [x + 8, 74, 26, 4], [x + 4, 49, 4, 25], [x + 4, 17, 4, 25],
        [x + 8, 43, 26, 4],
      ];
      segments.forEach(([sx, sy, sw, sh], segment) => {
        context.globalAlpha = digitSegments[digit].includes(segment) ? 1 : 0.055;
        context.beginPath();
        context.roundRect(sx, sy, sw, sh, 2);
        context.fill();
      });
      context.globalAlpha = 1;
    });
    if (!turbo) {
      context.font = "bold 10px Arial";
      context.fillText("°C", 151, 37);
      context.fillStyle = "#79eaff";
      for (let index = 0; index < 3; index += 1) {
        context.globalAlpha = index < Math.ceil(flow * 1.7) ? 0.8 : 0.18;
        context.fillRect(190 + index * 7, 71 - index * 4, 4, 5 + index * 4);
      }
      context.globalAlpha = 1;
      context.fillStyle = "#81ffc6";
      context.beginPath();
      context.arc(239, 14, 3, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    if (textureRef.current) textureRef.current.needsUpdate = true;
  }, [canvas, flow, turbo, value]);

  return <group position={[1.02, 0.055, 0.466]}>
    <mesh position={[0, 0, -0.012]}><planeGeometry args={[0.56, 0.23]} /><meshBasicMaterial color="#37dfff" transparent opacity={0.13} blending={AdditiveBlending} depthWrite={false} /></mesh>
    <mesh><planeGeometry args={[0.52, 0.19]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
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

const plumeVertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const noiseShader = `
float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p, float octaves) {
  float total = 0.0;
  float amplitude = 0.5;
  float weight = 0.0;
  for (int octave = 0; octave < 4; octave++) {
    if (float(octave) >= octaves) break;
    total += valueNoise(p) * amplitude;
    weight += amplitude;
    p = p * 2.03 + vec2(17.1, 9.2);
    amplitude *= 0.5;
  }
  return total / max(weight, 0.001);
}`;

const plumeFragmentShader = `
uniform float uTime;
uniform float uFlow;
uniform float uSpeed;
uniform float uTemp;
uniform float uOctaves;
uniform vec3 uTempTint;
varying vec2 vUv;
${noiseShader}
void main() {
  vec2 slot = vec2(0.5, 0.992);
  vec2 p = vUv - slot;
  if (p.y > 0.0) discard;
  float d = max(-p.y, 0.0);
  float halfWidth = mix(0.055, 0.34, pow(smoothstep(0.0, 0.9, d), 0.72)) * mix(0.82, 1.0, uTemp);
  float sway = 0.035 * sin(uTime * 0.6 + d * 3.0) + 0.04 * (fbm(vec2(d * 2.0, uTime * 0.15), uOctaves) - 0.5);
  float lateral = abs(p.x - sway) / halfWidth;
  vec2 q = vec2(p.x * 3.5, d * 2.4 - uTime * uSpeed);
  vec2 warp = vec2(fbm(q + vec2(0.0, uTime * 0.1), uOctaves), fbm(q * 1.3 + 4.2, uOctaves));
  float turbulence = fbm(q + 1.6 * warp, uOctaves);
  float edge = 1.0 - smoothstep(0.16, 1.12, lateral + 0.34 * (turbulence - 0.5));
  float core = exp(-d * 2.0);
  float reveal = smoothstep(0.0, 0.12, uFlow - d * 0.18);
  float density = edge * (0.22 + 0.72 * smoothstep(0.2, 0.82, turbulence)) * (0.3 + 0.7 * core) * uFlow * reveal;
  density *= 1.0 + 0.1 * sin(uTime * 0.85);
  density *= 1.0 - smoothstep(0.64, 0.86, d);
  vec3 color = mix(vec3(0.78, 0.97, 1.0), vec3(0.22, 0.62, 1.0), smoothstep(0.0, 0.9, d));
  color = mix(color, uTempTint, 0.15);
  gl_FragColor = vec4(color * density, density * 0.8);
}`;

const fogFragmentShader = `
uniform float uTime;
uniform float uFlow;
uniform float uTemp;
varying vec2 vUv;
${noiseShader}
void main() {
  vec2 p = vec2(vUv.x * 3.8, vUv.y * 0.85 + uTime * 0.025);
  float roll = fbm(p + vec2(sin(uTime * 0.08) * 0.22, 0.0), 3.0);
  float edge = smoothstep(0.0, 0.34, vUv.y) * (1.0 - smoothstep(0.68, 1.0, vUv.y));
  float pool = smoothstep(0.24, 0.78, roll) * edge * uFlow * (0.11 + uTemp * 0.08);
  vec3 color = mix(vec3(0.38, 0.82, 1.0), vec3(0.78, 0.96, 1.0), roll);
  gl_FragColor = vec4(color * pool, pool);
}`;

const puffVertexShader = `
attribute float aSize;
uniform float uTime;
varying float vFade;
void main() {
  vec3 drift = position;
  drift.y -= mod(uTime * 0.12 + position.y * 0.08, 0.55);
  drift.x += sin(uTime * 0.42 + position.y * 4.0 + position.x * 2.0) * 0.045;
  vec4 viewPosition = modelViewMatrix * vec4(drift, 1.0);
  gl_Position = projectionMatrix * viewPosition;
  gl_PointSize = aSize * (1000.0 / -viewPosition.z);
  vFade = 0.65 + 0.35 * sin(uTime * 0.5 + position.x * 3.0);
}`;

const puffFragmentShader = `
varying float vFade;
void main() {
  float radius = length(gl_PointCoord - 0.5) * 2.0;
  float alpha = (1.0 - smoothstep(0.1, 1.0, radius)) * 0.075 * vFade;
  gl_FragColor = vec4(vec3(0.56, 0.86, 1.0) * alpha, alpha);
}`;

const sparkleVertexShader = `
attribute float aSize;
uniform float uTime;
uniform float uFlow;
uniform float uTemp;
varying float vAlpha;
void main() {
  vec3 drift = position;
  drift.y -= mod(uTime * 0.08 + position.y * 0.08, 0.4);
  drift.x += sin(uTime * 0.55 + position.y * 3.1) * 0.025;
  vec4 viewPosition = modelViewMatrix * vec4(drift, 1.0);
  gl_Position = projectionMatrix * viewPosition;
  gl_PointSize = aSize * (1000.0 / -viewPosition.z);
  vAlpha = uFlow * mix(0.35, 1.0, uTemp) * (0.25 + 0.6 * (1.0 - abs(position.x) * 0.48));
}`;

const sparkleFragmentShader = `
varying float vAlpha;
void main() {
  vec2 p = abs(gl_PointCoord - 0.5);
  float crossShape = max(1.0 - smoothstep(0.06, 0.2, p.x), 1.0 - smoothstep(0.06, 0.2, p.y));
  float core = 1.0 - smoothstep(0.0, 0.16, length(gl_PointCoord - 0.5));
  float alpha = max(crossShape * 0.24, core) * vAlpha;
  gl_FragColor = vec4(vec3(0.76, 0.96, 1.0) * alpha, alpha);
}`;

function Airflow({ reducedMotion, tier, onDegrade }: { reducedMotion: boolean; tier: Exclude<HeroQualityTier, "fallback">; onDegrade: () => void }) {
  const { gl } = useThree();
  const flow = useRef<Group>(null);
  const plume = useRef<ShaderMaterial>(null);
  const fog = useRef<ShaderMaterial>(null);
  const puffsMaterial = useRef<ShaderMaterial>(null);
  const sparklesMaterial = useRef<ShaderMaterial>(null);
  const coverageBuffer = useRef<Uint8Array | null>(null);
  const coverageSize = useRef({ width: 0, height: 0 });
  const coverageSlot = useRef(-1);
  const qualityBuckets = useRef(Array.from({ length: 16 }, () => ({ slot: -1, frames: 0 })));
  const lastDegradeSlot = useRef(-16);
  const ribbonCount = tier === "high" ? 14 : tier === "medium" ? 10 : 7;
  const sparkleCount = tier === "high" ? 72 : tier === "medium" ? 46 : 28;
  const octaves = tier === "high" ? 4 : tier === "medium" ? 3 : 2;
  const curves = useMemo(() => Array.from({ length: ribbonCount }, (_, index) => {
    const seed = index * 1.713;
    const startX = Math.sin(seed) * 0.62;
    const drift = Math.sign(startX || (index % 2 ? 1 : -1)) * (0.28 + Math.abs(startX) * 0.42);
    return new CatmullRomCurve3([
      new Vector3(startX * 0.42, -0.24, -0.04),
      new Vector3(startX * 0.65 + Math.sin(seed + 1) * 0.08, -0.72, -0.02),
      new Vector3(startX + drift * 0.34, -1.28 + Math.cos(seed) * 0.12, -0.04),
      new Vector3(startX + drift * 0.76, -1.92 + Math.sin(seed * 2) * 0.16, -0.06),
      new Vector3(startX + drift, -2.28 + Math.cos(seed * 1.4) * 0.12, -0.05),
    ]);
  }), [ribbonCount]);
  const particleGeometry = useMemo(() => {
    const geometry = new BufferGeometry();
    const sparklePositions = new Float32Array(sparkleCount * 3);
    const sparkleSizes = new Float32Array(sparkleCount);
    for (let index = 0; index < sparkleCount; index += 1) {
      const seed = index * 12.9898;
      const y = -0.34 - (index % 18) * 0.105;
      const spread = 0.12 + Math.min(1, Math.abs(y) / 2.5) * 0.9;
      sparklePositions[index * 3] = (Math.sin(seed) * 0.5 + Math.sin(seed * 0.31) * 0.5) * spread;
      sparklePositions[index * 3 + 1] = y;
      sparklePositions[index * 3 + 2] = -0.02 + Math.cos(seed * 2.3) * 0.035;
      sparkleSizes[index] = 0.018 + (index % 4) * 0.005;
    }
    geometry.setAttribute("position", new BufferAttribute(sparklePositions, 3));
    geometry.setAttribute("aSize", new BufferAttribute(sparkleSizes, 1));
    return geometry;
  }, [sparkleCount]);
  const puffGeometry = useMemo(() => {
    const geometry = new BufferGeometry();
    const count = tier === "high" ? 32 : 24;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    for (let index = 0; index < count; index += 1) {
      const seed = index * 8.731;
      positions[index * 3] = Math.sin(seed) * (0.25 + (index % 5) * 0.13);
      positions[index * 3 + 1] = -0.55 - (index % 12) * 0.13;
      positions[index * 3 + 2] = -0.12;
      sizes[index] = 0.22 + (index % 6) * 0.035;
    }
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    geometry.setAttribute("aSize", new BufferAttribute(sizes, 1));
    return geometry;
  }, [tier]);
  const plumeUniforms = useMemo(() => ({
    uTime: { value: 0 }, uFlow: { value: 0 }, uSpeed: { value: 0.65 }, uTemp: { value: 0.43 }, uOctaves: { value: octaves }, uTempTint: { value: new Color("#66dfff") },
  }), [octaves]);
  const fogUniforms = useMemo(() => ({ uTime: { value: 0 }, uFlow: { value: 0 }, uTemp: { value: 0.43 } }), []);
  const puffUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const sparkleUniforms = useMemo(() => ({ uTime: { value: 0 }, uFlow: { value: 0 }, uTemp: { value: 0.43 } }), []);

  useEffect(() => () => {
    particleGeometry.dispose();
    puffGeometry.dispose();
  }, [particleGeometry, puffGeometry]);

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
    if (time >= 3 && currentSlot % 4 === 3) {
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
    const coolness = heroState.temp;
    const turbo = heroState.turbo ? 1.5 : 1;
    const flowAmount = Math.min(1.5, heroState.flow * turbo);
    const tempTint = new Color("#66dfff").lerp(new Color("#b4efff"), coolness);
    if (plume.current) {
      plume.current.uniforms.uTime.value = time;
      plume.current.uniforms.uFlow.value = flowAmount;
      plume.current.uniforms.uSpeed.value = (reducedMotion ? 0.25 : 0.52 + coolness * 0.72) * turbo;
      plume.current.uniforms.uTemp.value = coolness;
      (plume.current.uniforms.uTempTint.value as Color).copy(tempTint);
    }
    if (fog.current) {
      fog.current.uniforms.uTime.value = time;
      fog.current.uniforms.uFlow.value = flowAmount;
      fog.current.uniforms.uTemp.value = coolness;
    }
    if (puffsMaterial.current) puffsMaterial.current.uniforms.uTime.value = time;
    if (sparklesMaterial.current) {
      sparklesMaterial.current.uniforms.uTime.value = time;
      sparklesMaterial.current.uniforms.uFlow.value = flowAmount;
      sparklesMaterial.current.uniforms.uTemp.value = coolness;
    }
    if (flow.current) {
      flow.current.rotation.z = Math.sin(time * (reducedMotion ? 0.18 : 0.34) * turbo) * (heroState.turbo ? 0.04 : 0.022);
      flow.current.position.y = Math.sin(time * (reducedMotion ? 0.24 : 0.58)) * 0.018 + heroScrollProgress.current * -0.02;
      for (let index = 0; index < ribbonCount; index += 1) {
        const line = flow.current.children[index + 2];
        if (line) line.visible = indexIsActive(index, ribbonCount, coolness);
      }
    }
  });

  return <group ref={flow}>
    <mesh position={[0, -1.84, -0.22]} renderOrder={0}>
      <planeGeometry args={[4.8, 3.25]} />
      <shaderMaterial ref={plume} uniforms={plumeUniforms} vertexShader={plumeVertexShader} fragmentShader={plumeFragmentShader} transparent blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
    <mesh position={[0, -2.47, -0.14]} renderOrder={1}>
      <planeGeometry args={[4.5, 0.56]} />
      <shaderMaterial ref={fog} uniforms={fogUniforms} vertexShader={plumeVertexShader} fragmentShader={fogFragmentShader} transparent blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
    {curves.map((curve, index) => <mesh key={index} renderOrder={2}>
      <tubeGeometry args={[curve, 44, index % 4 === 0 ? 0.012 : 0.007, 5, false]} />
      <meshBasicMaterial color={index % 3 === 0 ? "#e8ffff" : index % 2 ? "#7df3ff" : "#38bdf8"} transparent opacity={index % 4 === 0 ? 0.46 : 0.3} blending={AdditiveBlending} depthWrite={false} />
    </mesh>)}
    <points geometry={puffGeometry} renderOrder={3}>
      <shaderMaterial ref={puffsMaterial} uniforms={puffUniforms} vertexShader={puffVertexShader} fragmentShader={puffFragmentShader} transparent blending={AdditiveBlending} depthWrite={false} />
    </points>
    <points geometry={particleGeometry} renderOrder={4}>
      <shaderMaterial ref={sparklesMaterial} uniforms={sparkleUniforms} vertexShader={sparkleVertexShader} fragmentShader={sparkleFragmentShader} transparent blending={AdditiveBlending} depthWrite={false} />
    </points>
  </group>;
}

function indexIsActive(index: number, count: number, coolness: number) {
  return index / count < 0.55 + coolness * 0.45;
}

function projectedRect(points: Vector3[], camera: Camera, canvas: HTMLCanvasElement) {
  const bounds = canvas.getBoundingClientRect();
  const projected = points.map((point) => point.clone().project(camera));
  const left = Math.min(...projected.map((point) => point.x));
  const right = Math.max(...projected.map((point) => point.x));
  const top = Math.max(...projected.map((point) => point.y));
  const bottom = Math.min(...projected.map((point) => point.y));
  return {
    x: bounds.left + (left + 1) * bounds.width / 2,
    y: bounds.top + (1 - top) * bounds.height / 2,
    width: (right - left) * bounds.width / 2,
    height: (top - bottom) * bounds.height / 2,
  };
}

function ACUnit({ reducedMotion, tier, onToggle, onDegrade, displayTemp }: { reducedMotion: boolean; tier: Exclude<HeroQualityTier, "fallback">; onToggle: () => void; onDegrade: () => void; displayTemp: number }) {
  const { camera, gl } = useThree();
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
    unit.current.position.y = 0.98 + Math.sin(state.clock.elapsedTime * (reducedMotion ? 0.1 : 0.55)) * (reducedMotion ? 0.008 : 0.025);
    unit.current.rotation.z = Math.sin(state.clock.elapsedTime * (reducedMotion ? 0.12 : 0.38)) * (reducedMotion ? 0.003 : 0.008);
    if (flap.current) flap.current.rotation.x = -heroState.flap * 0.38 + (reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 1.4) * 0.02);
    if (ledMaterial.current) {
      ledMaterial.current.emissiveIntensity = heroState.power * (0.48 + (Math.sin(state.clock.elapsedTime * 2.2) + 1) * 0.08);
      ledMaterial.current.emissive.copy(coolLedColor).lerp(warmLedColor, 1 - heroState.temp);
    }
    const acCorners = [-1, 1].flatMap((horizontal) => [-1, 1].map((vertical) => unit.current!.localToWorld(new Vector3(horizontal * 1.925 * 0.72, vertical * 0.39 * 0.9, 0.45))));
    const displayCorners = [-1, 1].flatMap((horizontal) => [-1, 1].map((vertical) => unit.current!.localToWorld(new Vector3((1.02 + horizontal * 0.26) * 0.72, (0.055 + vertical * 0.095) * 0.9, 0.466))));
    heroDebug.acRect = projectedRect(acCorners, camera, gl.domElement);
    heroDebug.acDisplayRect = projectedRect(displayCorners, camera, gl.domElement);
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

function updateHeroPresentation(hero: HTMLElement | null) {
  if (hero) {
    hero.style.setProperty("--hero-temp", String(heroState.temp));
    hero.style.setProperty("--hero-flow", String(heroState.flow));
  }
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
        updateHeroPresentation(stageRef.current?.closest<HTMLElement>(".hero") ?? null);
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
    const fallbackFrame = window.requestAnimationFrame(() => setFallback(true));
    heroDebug.canvas = false;
    heroDebug.tier = "fallback";
    if (process.env.NODE_ENV === "development") console.info("Hero CSS fallback selected by motion preferences, URL override, or WebGL support.");
    return () => window.cancelAnimationFrame(fallbackFrame);
  }, [motionTier]);

  useEffect(() => {
    const hero = stageRef.current?.closest<HTMLElement>(".hero") ?? null;
    heroState.targetTemp = 24;
    if (motionTier === "none") {
      heroState.temp = (30 - 24) / 14;
      heroState.displayTemp = 24;
      heroState.power = 1;
      heroState.flow = 1;
      heroState.flap = 0.7;
      window.requestAnimationFrame(() => setDisplayTemperature(24));
      updateHeroPresentation(hero);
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
    updateHeroPresentation(hero);
    const timeline = gsap.timeline({ onUpdate: () => updateHeroPresentation(hero) });
    timelineRef.current = timeline;
    timeline.to(heroState, { power: 1, flap: 0.7, duration: lite ? 0.28 : 0.62, ease: "elastic.out(1, 0.65)" }, lite ? 0.22 : 0.9);
    timeline.to(heroState, { flow: 1, duration: lite ? 0.5 : 0.9, ease: "power2.out" }, lite ? 0.42 : 1.15);
    timeline.to(heroState, { temp: (30 - 24) / 14, duration: introDuration - 0.4, ease: "power2.inOut" }, lite ? 0.35 : 1.2);
    const countStart = lite ? 0.35 : 1.2;
    const introCount = gsap.delayedCall(countStart, () => countTo(24, lite ? 58 : 70));
    timeline.eventCallback("onComplete", () => {
      heroState.temp = (30 - 24) / 14;
      heroState.flow = 1;
      updateHeroPresentation(hero);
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
      onUpdate: () => updateHeroPresentation(hero),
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
    <div className="hero-scene-chips" aria-label="Service highlights">
      <span className="hero-chip hero-chip--warranty"><ShieldCheck size={14} aria-hidden="true" />90-day warranty</span>
      <span className="hero-chip hero-chip--service"><Wind size={14} aria-hidden="true" />Same-day service</span>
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
