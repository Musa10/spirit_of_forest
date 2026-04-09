import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import { motion } from "framer-motion";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useScoutStore } from "../store/useScoutStore";
import { GROUP_LABELS } from "../types";
import { buildPointCloud, makeGlowTexture } from "../lib/pointCloud";

const SPIRIT_WIDTH = 8.4;
const SPIRIT_HEIGHT = 6.3;

function AmbientParticles({ ritual }: { ritual: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const texture = useMemo(() => makeGlowTexture(), []);
  const COUNT = 110;

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const vel = new Float32Array(COUNT * 3);

    for (let i = 0; i < COUNT; i += 1) {
      pos[i * 3] = (Math.random() - 0.5) * 8.8;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 6.8;
      pos[i * 3 + 2] = Math.random() * 0.6;
      vel[i * 3] = (Math.random() - 0.5) * 0.0012;
      vel[i * 3 + 1] = 0.0022 + Math.random() * 0.0028;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.0008;
    }

    return { positions: pos, velocities: vel };
  }, []);

  useFrame(() => {
    if (!ref.current) return;
    const array = ref.current.geometry.attributes.position.array as Float32Array;
    const speed = ritual ? 1.9 : 1;

    for (let i = 0; i < array.length; i += 3) {
      array[i] += velocities[i] * speed;
      array[i + 1] += velocities[i + 1] * speed;
      array[i + 2] += velocities[i + 2] * speed;

      if (array[i + 1] > 3.9) {
        array[i] = (Math.random() - 0.5) * 8.8;
        array[i + 1] = -3.8;
        array[i + 2] = Math.random() * 0.6;
      }
    }

    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref} position={[0, 0, -0.3]}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={positions}
          count={COUNT}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={ritual ? 5 : 3.4}
        color="#ffd972"
        transparent
        opacity={0.56}
        depthWrite={false}
        toneMapped={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation={false}
      />
    </points>
  );
}

function SpiritFigure({
  ritual,
  aware,
  pointer,
}: {
  ritual: boolean;
  aware: boolean;
  pointer: { x: number; y: number };
}) {
  const cutoutTexture = useLoader(THREE.TextureLoader, "/spirit-cutout.png");
  const bodyTexture = useLoader(THREE.TextureLoader, "/spirit-body.png");
  const glowTexture = useLoader(THREE.TextureLoader, "/spirit-character.png");
  const particleTexture = useMemo(() => makeGlowTexture(), []);

  const cutoutPlane = useRef<THREE.Mesh>(null);
  const shadowPlane = useRef<THREE.Mesh>(null);
  const glowPlane = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const cloud = useMemo(
    () =>
      buildPointCloud(glowTexture.image as HTMLImageElement, {
        width: SPIRIT_WIDTH,
        height: SPIRIT_HEIGHT,
      }),
    [glowTexture]
  );

  useMemo(() => {
    cutoutTexture.colorSpace = THREE.SRGBColorSpace;
    bodyTexture.colorSpace = THREE.SRGBColorSpace;
    glowTexture.colorSpace = THREE.SRGBColorSpace;
  }, [bodyTexture, cutoutTexture, glowTexture]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;

    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(time * 1.1) * 0.12;
      groupRef.current.rotation.x += (-pointer.y * 0.08 - groupRef.current.rotation.x) * 0.06;
      groupRef.current.rotation.y += (pointer.x * 0.1 - groupRef.current.rotation.y) * 0.06;
      groupRef.current.rotation.z += (pointer.x * 0.025 - groupRef.current.rotation.z) * 0.05;
      const targetScale = ritual ? 1.035 : aware ? 1.015 : 1;
      groupRef.current.scale.x += (targetScale - groupRef.current.scale.x) * 0.08;
      groupRef.current.scale.y = groupRef.current.scale.x;
      groupRef.current.scale.z = groupRef.current.scale.x;
    }

    if (cutoutPlane.current) {
      const material = cutoutPlane.current.material as THREE.MeshBasicMaterial;
      material.opacity += ((ritual ? 0.98 : aware ? 0.95 : 0.92) - material.opacity) * 0.08;
    }

    if (shadowPlane.current) {
      const material = shadowPlane.current.material as THREE.MeshBasicMaterial;
      material.opacity += ((ritual ? 0.64 : aware ? 0.58 : 0.52) - material.opacity) * 0.08;
    }

    if (glowPlane.current) {
      const material = glowPlane.current.material as THREE.MeshBasicMaterial;
      material.opacity += ((ritual ? 0.22 : aware ? 0.16 : 0.12) - material.opacity) * 0.08;
    }

    if (pointsRef.current) {
      const material = pointsRef.current.material as THREE.PointsMaterial;
      material.size += ((ritual ? 5.2 : aware ? 4.6 : 4) - material.size) * 0.08;
      material.opacity += ((ritual ? 0.7 : aware ? 0.58 : 0.5) - material.opacity) * 0.08;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={shadowPlane} position={[0, -0.02, -0.02]} scale={[SPIRIT_WIDTH * 1.03, SPIRIT_HEIGHT * 1.03, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={bodyTexture}
          transparent
          opacity={0.52}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={cutoutPlane} position={[0, 0, 0.05]} scale={[SPIRIT_WIDTH, SPIRIT_HEIGHT, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={cutoutTexture}
          transparent
          opacity={0.92}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      <mesh ref={glowPlane} position={[0, 0, 0.12]} scale={[SPIRIT_WIDTH, SPIRIT_HEIGHT, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={glowTexture}
          transparent
          opacity={0.12}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <points ref={pointsRef} position={[0, 0, 0.18]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            array={cloud.positions}
            count={cloud.count}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            array={cloud.colors}
            count={cloud.count}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={particleTexture}
          size={4}
          vertexColors
          transparent
          opacity={0.5}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation={false}
        />
      </points>
    </group>
  );
}

export function ForestSpirit() {
  const ritualTick = useScoutStore((state) => state.ritualTick);
  const lastAssigned = useScoutStore((state) => state.lastAssigned);
  const [ritual, setRitual] = useState(false);
  const [aware, setAware] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (ritualTick === 0) return;
    setRitual(true);
    const timeout = setTimeout(() => setRitual(false), 2600);
    return () => clearTimeout(timeout);
  }, [ritualTick]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden"
      onPointerEnter={() => setAware(true)}
      onPointerLeave={() => {
        setAware(false);
        setPointer({ x: 0, y: 0 });
      }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        setPointer({
          x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
          y: ((event.clientY - rect.top) / rect.height) * 2 - 1,
        });
      }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_34%,rgba(255,213,112,0.16),transparent_22%),radial-gradient(circle_at_50%_78%,rgba(255,213,112,0.08),transparent_22%)]" />

      <Canvas
        orthographic
        camera={{ position: [0, 0, 8], zoom: 102 }}
        gl={{ alpha: true, antialias: true }}
        className="relative z-10"
      >
        <Suspense fallback={null}>
          <SpiritFigure ritual={ritual} aware={aware} pointer={pointer} />
          <AmbientParticles ritual={ritual} />
          <EffectComposer>
            <Bloom
              intensity={2.1}
              luminanceThreshold={0.08}
              luminanceSmoothing={0.82}
              mipmapBlur
            />
          </EffectComposer>
        </Suspense>
      </Canvas>

      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-forest-night via-forest-night/28 to-transparent" />

      {ritual && lastAssigned && (
        <motion.div
          key={ritualTick}
          initial={{ opacity: 0, y: -20, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="absolute top-1/3 inset-x-0 z-20 flex flex-col items-center pointer-events-none"
        >
          <div className="text-3xl md:text-4xl font-black text-gold-light drop-shadow-[0_0_25px_rgba(212,160,23,0.95)]">
            {lastAssigned.scout.name}
          </div>
          <div className="text-xl md:text-2xl text-gold-pale mt-1 drop-shadow-[0_0_15px_rgba(212,160,23,0.7)]">
            ← فرقة {GROUP_LABELS[lastAssigned.group]}
          </div>
        </motion.div>
      )}
    </div>
  );
}
