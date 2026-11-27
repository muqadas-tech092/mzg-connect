"use client";

import { Suspense, forwardRef, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { CATEGORIES } from "@/data/businesses";
import type { Business } from "@/lib/types";
import type { Hero3DHandle } from "./Google3DHero";

interface Props {
  businesses: Business[];
  reducedMotion: boolean;
  onSelect: (id: string | null) => void;
  selectedId?: string | null;
  onError?: () => void;
}

/** Small deterministic PRNG so the city looks the same on every load. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Facade: wall colour with a grid of windows, a few of them lit. */
function makeFacade(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const g = c.getContext("2d")!;
  const r = rng(7);
  g.fillStyle = "#d9cfbd";
  g.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      g.fillStyle = r() > 0.72 ? "#f3d58a" : "#3b5653";
      g.fillRect(x * 32 + 6, y * 32 + 7, 20, 18);
      g.fillStyle = "rgba(0,0,0,.18)";
      g.fillRect(x * 32 + 6, y * 32 + 23, 20, 2);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

interface Tower { x: number; z: number; w: number; d: number; h: number; tint: string }

/** Background city. A clear corridor is left in the middle for the bazaar street. */
function buildCity(): Tower[] {
  const r = rng(2024);
  const towers: Tower[] = [];
  const N = 9;
  const cell = 7;
  for (let i = -N; i <= N; i++) {
    for (let j = -N; j <= N; j++) {
      const x = i * cell + (r() - 0.5) * 0.8;
      const z = j * cell + (r() - 0.5) * 0.8;
      if (Math.abs(x) < 15 && Math.abs(z) < 26) continue; // bazaar corridor
      if (r() < 0.12) continue;
      const dist = Math.hypot(i, j);
      const w = 3 + r() * 2.2;
      const d = 3 + r() * 2.2;
      const h = 3 + r() * 5 + Math.max(0, 8 - dist) * (0.6 + r() * 1.4);
      towers.push({ x, z, w, d, h, tint: ["#e4dac6", "#d2c3a8", "#cdd6cf", "#e8c9b8"][Math.floor(r() * 4)] });
    }
  }
  return towers;
}

function Building({ t, map }: { t: Tower; map: THREE.Texture }) {
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(t.w, t.h, t.d);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    // face order: +x, -x, +y, -y, +z, -z (4 vertices each)
    for (let face = 0; face < 6; face++) {
      for (let k = 0; k < 4; k++) {
        const i = face * 4 + k;
        if (face === 2 || face === 3) uv.setXY(i, 0.02, 0.02); // roof / base: plain wall colour
        else uv.setXY(i, uv.getX(i) * ((face < 2 ? t.d : t.w) / 3.2), uv.getY(i) * (t.h / 3.2));
      }
    }
    return g;
  }, [t]);
  return (
    <mesh geometry={geo} position={[t.x, t.h / 2, t.z]}>
      <meshStandardMaterial map={map} color={t.tint} roughness={0.85} metalness={0.05} />
    </mesh>
  );
}

const STREET_HALF = 4.2;
const SHOP = { w: 6, d: 5.6, h: 4.6 };
const GAP = 8;

interface Slot { b: Business; x: number; z: number; side: 1 | -1; color: string }

/** Businesses sit in two rows facing each other across the bazaar street. */
function layoutShops(businesses: Business[]): Slot[] {
  const rows = Math.ceil(businesses.length / 2);
  return businesses.map((b, i) => {
    const side: 1 | -1 = i % 2 ? 1 : -1;
    const row = Math.floor(i / 2);
    const cat = CATEGORIES.find((c) => c.id === b.category);
    return { b, side, x: side * (STREET_HALF + SHOP.d / 2), z: (row - (rows - 1) / 2) * GAP, color: cat?.color ?? "#C77D67" };
  });
}

function Sign({ logo, side }: { logo: string; side: 1 | -1 }) {
  const tex = useTexture(logo);
  tex.colorSpace = THREE.SRGBColorSpace;
  const img = tex.image as { width: number; height: number } | undefined;
  const ratio = img && img.height ? img.width / img.height : 1;
  const h = Math.min(1.35, 3.7 / ratio);
  const w = h * ratio;
  return (
    <mesh position={[0, 0, 0.03]} rotation={[0, 0, 0]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

function Shop({ slot, active, onSelect }: { slot: Slot; active: boolean; onSelect: (id: string) => void }) {
  const { b, x, z, side, color } = slot;
  const ref = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  useFrame(({ clock }) => {
    const pin = ref.current?.getObjectByName("pin");
    if (pin) {
      pin.position.y = SHOP.h + 2.1 + Math.sin(clock.elapsedTime * 2 + x + z) * 0.25;
      const s = hover || active ? 1.4 : 1;
      pin.scale.lerp(new THREE.Vector3(s, s, s), 0.15);
    }
  });
  const faceX = -side * (SHOP.d / 2 + 0.04); // street-facing side, local to the shop
  return (
    <group
      ref={ref}
      position={[x, 0, z]}
      onClick={(e) => { e.stopPropagation(); onSelect(b.id); }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }}
    >
      {/* body */}
      <mesh position={[0, SHOP.h / 2, 0]}>
        <boxGeometry args={[SHOP.d, SHOP.h, SHOP.w]} />
        <meshStandardMaterial color={active || hover ? "#f6efe0" : "#e9dfcb"} roughness={0.9} />
      </mesh>
      {/* glowing shop window + door */}
      <mesh position={[faceX, 1.3, 0]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
        <planeGeometry args={[SHOP.w - 1.2, 1.9]} />
        <meshBasicMaterial color="#ffe3a6" />
      </mesh>
      {/* awning in the category colour */}
      <mesh position={[faceX - side * 0.5, 2.7, 0]} rotation={[0, 0, side * -0.28]}>
        <boxGeometry args={[1.5, 0.16, SHOP.w - 0.2]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      {/* signboard with the business logo */}
      <group position={[faceX, 3.75, 0]} rotation={[0, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[SHOP.w - 0.6, 1.5]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        {b.logo && (
          <Suspense fallback={null}>
            <Sign logo={b.logo} side={side} />
          </Suspense>
        )}
      </group>
      {/* marker */}
      <group name="pin" position={[0, SHOP.h + 2.1, 0]}>
        <mesh position={[0, 1.2, 0]}>
          <sphereGeometry args={[0.9, 24, 24]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, 0.2, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.55, 1.4, 20]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, 1.2, 0]}>
          <sphereGeometry args={[0.35, 16, 16]} />
          <meshBasicMaterial color="#fff6e6" />
        </mesh>
        <Html center position={[0, 2.8, 0]} distanceFactor={26} zIndexRange={[5, 0]} style={{ pointerEvents: "none" }}>
          <span style={{ whiteSpace: "nowrap", background: "rgba(23,59,58,.88)", color: "#F6F2EA", padding: "3px 11px", borderRadius: 999, fontSize: 13, fontWeight: 600, fontFamily: "system-ui, sans-serif" }}>
            {b.name}
          </span>
        </Html>
      </group>
    </group>
  );
}

function Street({ length }: { length: number }) {
  const dashes = Math.floor(length / 4);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <planeGeometry args={[STREET_HALF * 2, length]} />
        <meshStandardMaterial color="#2a3534" roughness={1} />
      </mesh>
      {Array.from({ length: dashes }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -length / 2 + 2 + i * 4]}>
          <planeGeometry args={[0.25, 1.8]} />
          <meshBasicMaterial color="#d9c389" />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[s * (STREET_HALF + 0.1), 0.015, 0]}>
          <planeGeometry args={[0.6, length]} />
          <meshStandardMaterial color="#8d8a7e" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

function Rig({ reduced, zoomRef, targetRef }: { reduced: boolean; zoomRef: React.MutableRefObject<number>; targetRef: React.MutableRefObject<THREE.Vector3 | null> }) {
  const { camera } = useThree();
  const angle = useRef(0.7);
  const radius = useRef(zoomRef.current);
  const look = useRef(new THREE.Vector3(0, 2, 0));
  const home = useMemo(() => new THREE.Vector3(0, 2, 0), []);
  useFrame((_, dt) => {
    const sel = targetRef.current;
    if (!reduced) angle.current += dt * (sel ? 0.02 : 0.045);
    look.current.lerp(sel ?? home, Math.min(1, dt * 3));
    radius.current += ((sel ? 26 : zoomRef.current) - radius.current) * Math.min(1, dt * 3);
    const r = radius.current;
    camera.position.set(look.current.x + Math.cos(angle.current) * r, look.current.y + r * 0.55, look.current.z + Math.sin(angle.current) * r);
    camera.lookAt(look.current);
  });
  return null;
}

const ProceduralCityHero = forwardRef<Hero3DHandle, Props>(function ProceduralCityHero({ businesses, reducedMotion, onSelect, selectedId }, ref) {
  const zoomRef = useRef(66);
  const targetRef = useRef<THREE.Vector3 | null>(null);
  useImperativeHandle(ref, () => ({
    zoom(factor: number) {
      zoomRef.current = Math.min(130, Math.max(34, zoomRef.current * factor));
    },
  }) as Hero3DHandle);

  const facade = useMemo(() => makeFacade(), []);
  const towers = useMemo(buildCity, []);
  const slots = useMemo(() => layoutShops(businesses), [businesses]);
  const streetLength = Math.max(40, Math.ceil(businesses.length / 2) * GAP + 24);

  const sel = slots.find((s) => s.b.id === selectedId);
  targetRef.current = sel ? new THREE.Vector3(sel.x, 3, sel.z) : null;

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 45, near: 0.5, far: 420, position: [40, 36, 40] }}
      onPointerMissed={() => onSelect(null)}
      aria-label="Illustrative 3D bazaar of Muzaffargarh with local businesses"
      role="img"
    >
      <color attach="background" args={["#173B3A"]} />
      <fog attach="fog" args={["#173B3A", 90, 230]} />
      <ambientLight intensity={0.9} />
      <hemisphereLight args={["#fff3dc", "#244C45", 0.6]} />
      <directionalLight position={[40, 60, 20]} intensity={1.6} color="#ffe6bd" />
      <pointLight position={[0, 9, 0]} intensity={60} distance={40} color="#ffd9a0" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[700, 700]} />
        <meshStandardMaterial color="#1d4642" roughness={1} />
      </mesh>
      <Street length={streetLength} />
      {towers.map((t, i) => <Building key={i} t={t} map={facade} />)}
      <Suspense fallback={null}>
        {slots.map((s) => <Shop key={s.b.id} slot={s} active={s.b.id === selectedId} onSelect={onSelect} />)}
      </Suspense>
      <Rig reduced={reducedMotion} zoomRef={zoomRef} targetRef={targetRef} />
    </Canvas>
  );
});

export default ProceduralCityHero;
