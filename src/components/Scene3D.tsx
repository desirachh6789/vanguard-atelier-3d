import { Component, type ErrorInfo, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Html,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
} from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  CAMERA_PRESETS,
  ENGINEERING_HOTSPOTS,
  type CameraPresetId,
  type EngineeringHotspot,
  type MetalOption,
  type TimberOption,
  type UpholsteryOption,
} from '../data/materials';
import {
  createBrushedMetalBump,
  createTravertineTextureSet,
  createUpholsteryTextureSet,
  createWoodTextureSet,
} from '../utils/proceduralTextures';
import { Layers, Ruler, X } from 'lucide-react';

interface Scene3DProps {
  upholstery: UpholsteryOption;
  timber: TimberOption;
  metal: MetalOption;
  activePreset: CameraPresetId;
  presetTrigger: number;
  autoOrbit: boolean;
  showHotspots: boolean;
  onUserCameraInteract?: () => void;
}

interface WebGLErrorBoundaryProps {
  children: ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<WebGLErrorBoundaryProps, WebGLErrorBoundaryState> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('WebGL Showroom Error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#09090b] px-6 text-center">
          <div className="max-w-md rounded-2xl border border-[#c8a96e]/30 bg-[#121216]/90 p-8 backdrop-blur-xl">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#c8a96e]">
              3D Viewport Fallback
            </p>
            <h2 className="mt-3 font-serif text-3xl text-[#f4f1ea]">
              Hardware Acceleration Required
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#9c9488]">
              WebGL context could not be initialized on this browser. Please enable hardware
              acceleration or view our Trade Specification Estimator below.
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function isWebGLSupported(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createCurvedShellGeometry(
  width: number,
  height: number,
  depth: number,
  curveAmount: number,
  radius = 0.08
): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 4,
    curveSegments: 18,
  });
  geom.center();

  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const normX = vx / (width * 0.5);
    // Gentle ergonomic concave cradle wrap
    const bend = normX * normX * curveAmount;
    pos.setZ(i, pos.getZ(i) + bend);
  }
  geom.computeVertexNormals();
  return geom;
}

function createPlushCushionGeometry(
  width: number,
  height: number,
  depth: number,
  crown: number,
  curveAmount: number,
  radius = 0.075
): THREE.ExtrudeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.026,
    bevelSegments: 8,
    curveSegments: 20,
  });
  geom.center();

  const pos = geom.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const nx = vx / (width * 0.52);
    const ny = vy / (height * 0.52);
    const radial = Math.max(0, 1 - (nx * nx * 0.75 + ny * ny * 0.75));
    const cradle = nx * nx * curveAmount;
    // Puff front face slightly outward for soft feather-down crown
    const puff = vz > 0 ? radial * crown : 0;
    pos.setZ(i, vz + puff + cradle);
  }
  geom.computeVertexNormals();
  return geom;
}

interface StarBaseProps {
  arms: number;
  radius: number;
  hubY: number;
  floorY: number;
  material: THREE.MeshStandardMaterial;
}

function ArchitecturalStarBase({ arms, radius, hubY, floorY, material }: StarBaseProps) {
  const legAngleList = useMemo(
    () => Array.from({ length: arms }, (_, idx) => (idx * Math.PI * 2) / arms),
    [arms]
  );

  const legLength = radius - 0.03;
  const drop = hubY - (floorY + 0.018);
  const slopeAngle = Math.atan2(drop, legLength);
  const hyp = Math.sqrt(legLength * legLength + drop * drop);

  return (
    <group>
      {/* Central machined hub */}
      <mesh position={[0, hubY, 0]} material={material} castShadow receiveShadow>
        <cylinderGeometry args={[0.044, 0.048, 0.052, 32]} />
      </mesh>
      {/* Vertical support spindle */}
      <mesh position={[0, hubY + 0.075, 0]} material={material} castShadow>
        <cylinderGeometry args={[0.024, 0.03, 0.14, 24]} />
      </mesh>

      {legAngleList.map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          {/* Tapered swept architectural arm */}
          <mesh
            position={[legLength * 0.5 + 0.02, hubY - drop * 0.48, 0]}
            rotation={[0, 0, -slopeAngle]}
            material={material}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[hyp, 0.022, 0.024]} />
          </mesh>
          {/* Precision floor glide disc */}
          <mesh position={[radius - 0.01, floorY + 0.008, 0]} material={material} castShadow receiveShadow>
            <cylinderGeometry args={[0.022, 0.026, 0.016, 20]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface HeroFurnitureAssemblyProps {
  upholstery: UpholsteryOption;
  timber: TimberOption;
  metal: MetalOption;
  showHotspots: boolean;
  activeHotspotId: string | null;
  onToggleHotspot: (id: string | null) => void;
}

function HeroFurnitureAssembly({
  upholstery,
  timber,
  metal,
  showHotspots,
  activeHotspotId,
  onToggleHotspot,
}: HeroFurnitureAssemblyProps) {
  const plinthTopY = 0.055;

  // Procedural texture sets (memoized)
  const woodTextures = useMemo(
    () => createWoodTextureSet(timber.baseHex, timber.grainHex, timber.id.length * 37),
    [timber.id, timber.baseHex, timber.grainHex]
  );

  const upholsteryTextures = useMemo(
    () => createUpholsteryTextureSet(upholstery.textureKind),
    [upholstery.textureKind]
  );

  const travertineTextures = useMemo(() => createTravertineTextureSet(), []);
  const brushedMetalBump = useMemo(() => createBrushedMetalBump(), []);

  // Materials
  const timberMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: woodTextures.map,
        bumpMap: woodTextures.bumpMap,
        bumpScale: 0.0035,
        roughness: timber.roughness,
        metalness: 0.04,
        clearcoat: timber.clearcoat,
        clearcoatRoughness: timber.clearcoatRoughness,
      }),
    [woodTextures, timber]
  );

  const upholsteryMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(upholstery.colorHex),
        bumpMap: upholsteryTextures.bumpMap,
        bumpScale: upholstery.bumpScale,
        roughnessMap: upholsteryTextures.roughnessMap,
        roughness: upholstery.roughness,
        metalness: upholstery.metalness,
        sheen: upholstery.sheen,
        sheenRoughness: upholstery.sheenRoughness,
        sheenColor: new THREE.Color(upholstery.sheenColor),
        clearcoat: upholstery.clearcoat,
        clearcoatRoughness: upholstery.clearcoatRoughness,
      }),
    [upholstery, upholsteryTextures]
  );

  const metalMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(metal.colorHex),
        metalness: metal.metalness,
        roughness: metal.roughness,
        bumpMap: brushedMetalBump,
        bumpScale: 0.0012,
      }),
    [metal, brushedMetalBump]
  );

  const travertineMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: travertineTextures.map,
        bumpMap: travertineTextures.bumpMap,
        bumpScale: 0.004,
        roughness: 0.56,
        metalness: 0.02,
        clearcoat: 0.08,
        clearcoatRoughness: 0.45,
      }),
    [travertineTextures]
  );

  const darkAccentMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#17171b',
        roughness: 0.65,
        metalness: 0.25,
      }),
    []
  );

  const ceramicVesselMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#efeae0',
        roughness: 0.78,
        metalness: 0.02,
      }),
    []
  );

  // Dispose dynamic GPU resources cleanly on unmount or material swap
  useEffect(() => {
    return () => {
      woodTextures.map.dispose();
      woodTextures.bumpMap.dispose();
      timberMaterial.dispose();
    };
  }, [woodTextures, timberMaterial]);

  useEffect(() => {
    return () => {
      upholsteryTextures.bumpMap.dispose();
      upholsteryTextures.roughnessMap.dispose();
      upholsteryMaterial.dispose();
    };
  }, [upholsteryTextures, upholsteryMaterial]);

  useEffect(() => {
    return () => {
      metalMaterial.dispose();
    };
  }, [metalMaterial]);

  // Sculpted geometries (memoized)
  const geometries = useMemo(() => {
    const seatShell = createCurvedShellGeometry(0.68, 0.54, 0.022, 0.095, 0.09);
    const lowerBackShell = createCurvedShellGeometry(0.66, 0.31, 0.022, 0.115, 0.075);
    const upperHeadShell = createCurvedShellGeometry(0.64, 0.26, 0.022, 0.105, 0.085);
    const armWingShell = createCurvedShellGeometry(0.38, 0.115, 0.018, 0.03, 0.045);

    const seatCushion = createPlushCushionGeometry(0.61, 0.49, 0.078, 0.036, 0.075, 0.075);
    const lowerBackCushion = createPlushCushionGeometry(0.59, 0.27, 0.072, 0.032, 0.095, 0.065);
    const upperHeadCushion = createPlushCushionGeometry(0.57, 0.23, 0.068, 0.03, 0.085, 0.075);
    const armPad = createPlushCushionGeometry(0.35, 0.125, 0.042, 0.022, 0.018, 0.045);

    const ottomanShell = createCurvedShellGeometry(0.56, 0.44, 0.02, 0.055, 0.08);
    const ottomanCushion = createPlushCushionGeometry(0.52, 0.41, 0.078, 0.034, 0.045, 0.07);

    return {
      seatShell,
      lowerBackShell,
      upperHeadShell,
      armWingShell,
      seatCushion,
      lowerBackCushion,
      upperHeadCushion,
      armPad,
      ottomanShell,
      ottomanCushion,
    };
  }, []);

  useEffect(() => {
    return () => {
      Object.values(geometries).forEach((g) => g.dispose());
      travertineTextures.map.dispose();
      travertineTextures.bumpMap.dispose();
      brushedMetalBump.dispose();
      travertineMaterial.dispose();
      darkAccentMaterial.dispose();
      ceramicVesselMaterial.dispose();
    };
  }, [
    geometries,
    travertineTextures,
    brushedMetalBump,
    travertineMaterial,
    darkAccentMaterial,
    ceramicVesselMaterial,
  ]);

  return (
    <group>
      {/* 1. ARCHITECTURAL CIRCULAR PLINTH */}
      <group position={[0, 0, 0]}>
        {/* Lower dark recessed shadow reveal */}
        <mesh position={[0, 0.012, 0]} material={darkAccentMaterial} receiveShadow>
          <cylinderGeometry args={[1.51, 1.53, 0.024, 72]} />
        </mesh>
        {/* Main honed travertine architectural stage */}
        <mesh position={[0, 0.039, 0]} material={travertineMaterial} receiveShadow castShadow>
          <cylinderGeometry args={[1.56, 1.56, 0.032, 80]} />
        </mesh>
        {/* Brushed metal perimeter inlay collar */}
        <mesh
          position={[0, 0.039, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={metalMaterial}
          receiveShadow
        >
          <torusGeometry args={[1.562, 0.0085, 16, 96]} />
        </mesh>
      </group>

      {/* 2. SCULPTED MID-CENTURY LOUNGE CHAIR */}
      <group position={[-0.14, 0, -0.18]} rotation={[0, 0.18, 0]}>
        <ArchitecturalStarBase
          arms={5}
          radius={0.34}
          hubY={0.145}
          floorY={plinthTopY}
          material={metalMaterial}
        />

        {/* Reclined 15-degree upper assembly */}
        <group position={[0, 0.305, 0.02]} rotation={[-0.26, 0, 0]}>
          {/* Under-seat cast spider bracket */}
          <mesh position={[0, -0.045, 0]} material={metalMaterial} castShadow>
            <boxGeometry args={[0.26, 0.022, 0.24]} />
          </mesh>

          {/* Seat Shell (Horizontal orientation via X rotation) */}
          <mesh
            geometry={geometries.seatShell}
            material={timberMaterial}
            position={[0, -0.015, 0.02]}
            rotation={[-Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          />

          {/* Plush Seat Cushion */}
          <mesh
            geometry={geometries.seatCushion}
            material={upholsteryMaterial}
            position={[0, 0.042, 0.025]}
            rotation={[-Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          />

          {/* Seat cushion twin tuft buttons */}
          {[-0.13, 0.13].map((bx, idx) => (
            <mesh
              key={`sb-${idx}`}
              position={[bx, 0.088, 0.02]}
              material={upholsteryMaterial}
              castShadow
            >
              <sphereGeometry args={[0.012, 16, 12]} />
            </mesh>
          ))}

          {/* Lower Lumbar Shell */}
          <group position={[0, 0.175, -0.255]} rotation={[-0.22, 0, 0]}>
            <mesh
              geometry={geometries.lowerBackShell}
              material={timberMaterial}
              castShadow
              receiveShadow
            />
            <mesh
              geometry={geometries.lowerBackCushion}
              material={upholsteryMaterial}
              position={[0, 0, 0.056]}
              castShadow
              receiveShadow
            />
            {[-0.13, 0.13].map((bx, idx) => (
              <mesh
                key={`lb-${idx}`}
                position={[bx, 0, 0.105]}
                material={upholsteryMaterial}
                castShadow
              >
                <sphereGeometry args={[0.011, 16, 12]} />
              </mesh>
            ))}
          </group>

          {/* Upper Headrest Shell */}
          <group position={[0, 0.475, -0.325]} rotation={[-0.18, 0, 0]}>
            <mesh
              geometry={geometries.upperHeadShell}
              material={timberMaterial}
              castShadow
              receiveShadow
            />
            <mesh
              geometry={geometries.upperHeadCushion}
              material={upholsteryMaterial}
              position={[0, 0, 0.054]}
              castShadow
              receiveShadow
            />
            {[-0.12, 0.12].map((bx, idx) => (
              <mesh
                key={`hb-${idx}`}
                position={[bx, 0, 0.102]}
                material={upholsteryMaterial}
                castShadow
              >
                <sphereGeometry args={[0.011, 16, 12]} />
              </mesh>
            ))}
          </group>

          {/* Exposed Die-Cast Rear Spine Brackets & Shock Mounts */}
          {[-0.15, 0.15].map((sx, idx) => (
            <group key={`spine-${idx}`} position={[sx, 0.315, -0.325]} rotation={[-0.2, 0, 0]}>
              <mesh material={metalMaterial} castShadow>
                <boxGeometry args={[0.036, 0.39, 0.018]} />
              </mesh>
              {/* Rubberized shock mount spacers */}
              <mesh position={[0, -0.14, 0.016]} material={darkAccentMaterial}>
                <cylinderGeometry args={[0.018, 0.018, 0.018, 16]} />
              </mesh>
              <mesh position={[0, 0.14, 0.016]} material={darkAccentMaterial}>
                <cylinderGeometry args={[0.018, 0.018, 0.018, 16]} />
              </mesh>
            </group>
          ))}

          {/* Left & Right Sculpted Armrests */}
          {[-1, 1].map((side) => (
            <group key={`arm-${side}`} position={[side * 0.345, 0.155, -0.025]}>
              {/* Vertical timber armrest cheek */}
              <mesh
                geometry={geometries.armWingShell}
                material={timberMaterial}
                rotation={[0, Math.PI / 2, 0]}
                castShadow
                receiveShadow
              />
              {/* Upholstered arm cap */}
              <mesh
                geometry={geometries.armPad}
                material={upholsteryMaterial}
                position={[side * 0.005, 0.068, 0.01]}
                rotation={[-Math.PI / 2, 0, Math.PI / 2]}
                castShadow
                receiveShadow
              />
              {/* Concealed metal arm mounting bracket */}
              <mesh position={[-side * 0.015, -0.075, 0]} material={metalMaterial} castShadow>
                <boxGeometry args={[0.016, 0.09, 0.055]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* 3. MATCHING ARTICULATED OTTOMAN */}
      <group position={[-0.02, 0, 0.62]} rotation={[0, 0.18, 0]}>
        <ArchitecturalStarBase
          arms={4}
          radius={0.25}
          hubY={0.135}
          floorY={plinthTopY}
          material={metalMaterial}
        />

        <group position={[0, 0.285, 0]} rotation={[0.1, 0, 0]}>
          {/* Bentwood ottoman cradle */}
          <mesh
            geometry={geometries.ottomanShell}
            material={timberMaterial}
            position={[0, -0.01, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          />
          {/* Plush ottoman cushion */}
          <mesh
            geometry={geometries.ottomanCushion}
            material={upholsteryMaterial}
            position={[0, 0.044, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            castShadow
            receiveShadow
          />
          {[-0.1, 0.1].map((bx, idx) => (
            <mesh
              key={`ob-${idx}`}
              position={[bx, 0.089, 0]}
              material={upholsteryMaterial}
              castShadow
            >
              <sphereGeometry args={[0.011, 16, 12]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* 4. ARCHITECTURAL TRAVERTINE SIDE TABLE */}
      <group position={[0.76, plinthTopY, 0.14]}>
        {/* Recessed stone base plinth */}
        <mesh position={[0, 0.02, 0]} material={travertineMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[0.165, 0.175, 0.04, 48]} />
        </mesh>
        {/* Sculpted travertine pedestal drum */}
        <mesh position={[0, 0.22, 0]} material={travertineMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[0.125, 0.145, 0.36, 48]} />
        </mesh>
        {/* Brushed metal architectural neck collar */}
        <mesh position={[0, 0.415, 0]} material={metalMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[0.132, 0.132, 0.032, 48]} />
        </mesh>
        {/* Bullnose honed travertine tabletop */}
        <mesh position={[0, 0.455, 0]} material={travertineMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[0.245, 0.238, 0.048, 56]} />
        </mesh>
        {/* Tabletop subtle brass coaster + sculptural ceramic vessel */}
        <mesh position={[-0.04, 0.482, -0.03]} material={metalMaterial} receiveShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.006, 32]} />
        </mesh>
        <mesh position={[-0.04, 0.548, -0.03]} material={ceramicVesselMaterial} castShadow receiveShadow>
          <cylinderGeometry args={[0.028, 0.044, 0.125, 32]} />
        </mesh>
      </group>

      {/* 5. INTERACTIVE ENGINEERING & DIMENSION HOTSPOTS */}
      {showHotspots &&
        ENGINEERING_HOTSPOTS.map((spot: EngineeringHotspot) => {
          const isOpen = activeHotspotId === spot.id;
          return (
            <Html
              key={spot.id}
              position={spot.position}
              center
              distanceFactor={4.2}
              zIndexRange={[30, 0]}
            >
              <div className="relative select-none">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleHotspot(isOpen ? null : spot.id);
                  }}
                  aria-label={`Inspect ${spot.title}`}
                  className={`hotspot-pulse relative flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-200 ${
                    isOpen
                      ? 'scale-110 border-[#f4f1ea] bg-[#c8a96e] text-[#09090b] shadow-[0_0_20px_rgba(200,169,110,0.75)]'
                      : 'border-[#c8a96e]/80 bg-[#09090b]/85 text-[#c8a96e] backdrop-blur-md hover:scale-110 hover:bg-[#c8a96e] hover:text-[#09090b]'
                  }`}
                >
                  <Ruler className="h-3.5 w-3.5" />
                </button>

                {isOpen && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute left-9 top-1/2 z-50 w-72 -translate-y-1/2 rounded-xl border border-[#c8a96e]/35 bg-[#0e0e12]/95 p-4 text-left shadow-2xl backdrop-blur-xl"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#c8a96e]/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#e2cb9c]">
                          <Layers className="h-2.5 w-2.5" />
                          {spot.badge}
                        </span>
                        <h4 className="mt-1.5 font-serif text-lg font-medium leading-tight text-[#f4f1ea]">
                          {spot.title}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleHotspot(null)}
                        className="rounded-md p-1 text-[#9c9488] transition hover:bg-white/10 hover:text-[#f4f1ea]"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 grid grid-cols-1 gap-1.5 rounded-lg border border-white/10 bg-black/40 p-2.5 font-mono text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-[#9c9488]">IMPERIAL</span>
                        <span className="text-[#f4f1ea]">{spot.dimensionsImperial}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#9c9488]">METRIC</span>
                        <span className="text-[#c8a96e]">{spot.dimensionsMetric}</span>
                      </div>
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#d6d0c4]">{spot.specDetail}</p>
                    <p className="mt-2 border-t border-white/10 pt-2 font-mono text-[10px] text-[#9c9488]">
                      {spot.exportNote}
                    </p>
                  </div>
                )}
              </div>
            </Html>
          );
        })}
    </group>
  );
}

interface CameraRigProps {
  activePreset: CameraPresetId;
  presetTrigger: number;
  autoOrbit: boolean;
  onUserInteract?: () => void;
}

function CameraRig({ activePreset, presetTrigger, autoOrbit, onUserInteract }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isTransitioningRef = useRef(true);

  const preset = useMemo(
    () => CAMERA_PRESETS.find((p) => p.id === activePreset) ?? CAMERA_PRESETS[0],
    [activePreset]
  );

  const desiredPos = useMemo(() => new THREE.Vector3(...preset.position), [preset]);
  const desiredTarget = useMemo(() => new THREE.Vector3(...preset.target), [preset]);

  useEffect(() => {
    isTransitioningRef.current = true;
  }, [activePreset, presetTrigger]);

  useFrame((state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const cam = state.camera;

    if (isTransitioningRef.current) {
      const step = 1 - Math.exp(-delta * 4.2);
      cam.position.lerp(desiredPos, step);
      controls.target.lerp(desiredTarget, step);

      if (cam instanceof THREE.PerspectiveCamera) {
        const nextFov = THREE.MathUtils.lerp(cam.fov, preset.fov, step);
        if (Math.abs(nextFov - cam.fov) > 0.01) {
          cam.fov = nextFov;
          cam.updateProjectionMatrix();
        }
      }

      if (
        cam.position.distanceTo(desiredPos) < 0.018 &&
        controls.target.distanceTo(desiredTarget) < 0.018
      ) {
        isTransitioningRef.current = false;
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      autoRotate={autoOrbit}
      autoRotateSpeed={0.65}
      minDistance={1.3}
      maxDistance={5.8}
      minPolarAngle={0.14}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        isTransitioningRef.current = false;
        onUserInteract?.();
      }}
    />
  );
}

export function Scene3D({
  upholstery,
  timber,
  metal,
  activePreset,
  presetTrigger,
  autoOrbit,
  showHotspots,
  onUserCameraInteract,
}: Scene3DProps) {
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const webglReady = useMemo(() => isWebGLSupported(), []);
  const visibleHotspotId = showHotspots ? activeHotspotId : null;

  if (!webglReady) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#09090b] px-6 text-center">
        <div className="max-w-md rounded-2xl border border-[#c8a96e]/30 bg-[#121216]/90 p-8">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-[#c8a96e]">
            WebGL Unavailable
          </p>
          <h2 className="mt-3 font-serif text-3xl text-[#f4f1ea]">
            Vanguard Atelier Digital Stage
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#9c9488]">
            Your browser environment does not currently expose WebGL. Use the Material Configurator
            and Trade Estimator below to configure finishes and export pricing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <WebGLErrorBoundary>
      <div className="relative h-full w-full bg-[radial-gradient(circle_at_50%_38%,#1b1a1e_0%,#0c0c0f_55%,#070709_100%)]">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [2.75, 1.55, 2.95], fov: 36, near: 0.1, far: 40 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onPointerMissed={() => setActiveHotspotId(null)}
        >
          <color attach="background" args={['#09090b']} />
          <fog attach="fog" args={['#09090b', 7.5, 16]} />

          {/* Procedural Studio HDRI via Lightformers (100% offline-reliable) */}
          <Environment resolution={256} frames={1}>
            <group rotation={[-Math.PI / 3, 0, 0.3]}>
              {/* Overhead softbox key */}
              <Lightformer
                form="rect"
                intensity={2.6}
                color="#fff6e8"
                scale={[6, 4, 1]}
                position={[0, 4, 2]}
              />
              {/* Cool architectural side fill */}
              <Lightformer
                form="rect"
                intensity={1.3}
                color="#dbe6f2"
                scale={[5, 3, 1]}
                position={[-5, 2, 1]}
                target={[0, 0, 0]}
              />
              {/* Warm champagne rim strip */}
              <Lightformer
                form="rect"
                intensity={2.2}
                color="#f4d8a8"
                scale={[4, 1.4, 1]}
                position={[4, 2, -4]}
                target={[0, 0, 0]}
              />
              {/* Subtle gallery floor bounce */}
              <Lightformer
                form="ring"
                intensity={0.45}
                color="#d8ccb8"
                scale={[5, 5, 1]}
                position={[0, -3, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              />
            </group>
          </Environment>

          {/* Studio Key, Fill & Rim Lights */}
          <ambientLight intensity={0.28} color="#f5efe6" />
          <spotLight
            position={[3.4, 4.6, 3.2]}
            angle={0.42}
            penumbra={0.85}
            intensity={42}
            color="#fff3e2"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.00025}
          />
          <directionalLight position={[-3.6, 2.4, -1.8]} intensity={1.15} color="#dce5f0" />
          <pointLight position={[-1.4, 1.35, -1.9]} intensity={4.5} color="#e8c384" distance={6} />

          {/* Hero Furniture & Architectural Stage */}
          <HeroFurnitureAssembly
            upholstery={upholstery}
            timber={timber}
            metal={metal}
            showHotspots={showHotspots}
            activeHotspotId={visibleHotspotId}
            onToggleHotspot={setActiveHotspotId}
          />

          {/* Soft Grounding Contact Shadows */}
          <ContactShadows
            position={[0, 0.056, 0]}
            opacity={0.48}
            scale={3.6}
            blur={1.9}
            far={1.4}
            color="#050507"
          />

          {/* Reflective Obsidian Gallery Floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
            <circleGeometry args={[12, 72]} />
            <MeshReflectorMaterial
              blur={[320, 90]}
              resolution={512}
              mixBlur={0.92}
              mixStrength={26}
              roughness={0.88}
              depthScale={1.05}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color="#0b0b0e"
              metalness={0.25}
              mirror={0.35}
            />
          </mesh>

          <CameraRig
            activePreset={activePreset}
            presetTrigger={presetTrigger}
            autoOrbit={autoOrbit}
            onUserInteract={onUserCameraInteract}
          />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
