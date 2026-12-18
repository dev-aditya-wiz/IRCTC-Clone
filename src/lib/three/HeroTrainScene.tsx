'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import gsap from 'gsap';
import {
  type CoachSharedMaps,
  createBallastPbrTextures,
  createCoachPbrTextures,
  createViaductPbrTextures,
  createWindshieldTextures,
} from './vandeBharatTextures';
import {
  createBogieAssembly,
  createContouredWindshieldGeometry,
  createGangwayAssembly,
  createLoftedLeadNoseGeometry,
  createNormalizedCoachGeometry,
  createOheLatticeMast,
} from './vandeBharatGeometry';

// Shared vertical grounding stack (zero floating gaps, zero clipping)
const DECK_TOP_Y = 0.0;
const BALLAST_TOP_Y = 0.045;
const SLEEPER_TOP_Y = 0.075;
const RAIL_TOP_Y = 0.13; // Wheels rest dead-flush on y = 0.13
const CONTACT_WIRE_Y = RAIL_TOP_Y + 1.585; // 1.715 — exact pantograph collector height
const CATENARY_WIRE_Y = CONTACT_WIRE_Y + 0.22; // 1.935

function createRadialGlowTexture(innerHex: string, midHex: string): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, innerHex);
    grad.addColorStop(0.32, midHex);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftBeamTexture(): THREE.CanvasTexture {
  const width = 128;
  const height = 64;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const horiz = ctx.createLinearGradient(width, 0, 0, 0);
    horiz.addColorStop(0.0, 'rgba(255, 246, 214, 0.78)');
    horiz.addColorStop(0.25, 'rgba(253, 224, 130, 0.32)');
    horiz.addColorStop(0.65, 'rgba(245, 196, 81, 0.08)');
    horiz.addColorStop(1.0, 'rgba(245, 196, 81, 0)');
    ctx.fillStyle = horiz;
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'destination-in';
    const vert = ctx.createLinearGradient(0, 0, 0, height);
    vert.addColorStop(0.0, 'rgba(0,0,0,0)');
    vert.addColorStop(0.35, 'rgba(0,0,0,0.85)');
    vert.addColorStop(0.5, 'rgba(0,0,0,1)');
    vert.addColorStop(0.65, 'rgba(0,0,0,0.85)');
    vert.addColorStop(1.0, 'rgba(0,0,0,0)');
    ctx.fillStyle = vert;
    ctx.fillRect(0, 0, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function seededValue(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** Helper to batch repeated static meshes into a single GPU InstancedMesh draw call */
function buildInstanced(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  positions: Array<[number, number, number]>
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geo, mat, positions.length);
  const m = new THREE.Matrix4();
  for (let i = 0; i < positions.length; i++) {
    const [x, y, z] = positions[i];
    m.makeTranslation(x, y, z);
    mesh.setMatrixAt(i, m);
  }
  mesh.instanceMatrix.needsUpdate = true;
  return mesh;
}

/**
 * Adds sculpted 3D exterior depth to a Vande Bharat coach:
 * - Ribbed roof HVAC condenser pod + cooling louver slats
 * - Under-chassis traction inverter, battery box & air-brake reservoirs between bogies
 * - Raised metallic window brow trim & lower side rubbing rail
 */
function buildCoachExteriorDepth(
  length: number,
  xCenter: number,
  darkMat: THREE.Material,
  trimMat: THREE.Material,
  isLead = false
): THREE.Group {
  const detail = new THREE.Group();

  const hvacLen = isLead ? 1.55 : 2.35;
  const hvacBase = new THREE.Mesh(new THREE.BoxGeometry(hvacLen, 0.055, 0.56), darkMat);
  hvacBase.position.set(xCenter, 1.032, 0);
  detail.add(hvacBase);

  const louverCount = isLead ? 5 : 8;
  const louverPositions: Array<[number, number, number]> = [];
  for (let i = 0; i < louverCount; i++) {
    const lx = xCenter - hvacLen * 0.42 + (i / Math.max(1, louverCount - 1)) * (hvacLen * 0.84);
    louverPositions.push([lx, 1.066, 0]);
  }
  detail.add(buildInstanced(new THREE.BoxGeometry(0.06, 0.022, 0.52), trimMat, louverPositions));

  const equipLen = isLead ? 1.1 : 1.32;
  const equipBox = new THREE.Mesh(new THREE.BoxGeometry(equipLen, 0.125, 0.68), darkMat);
  equipBox.position.set(xCenter, 0.145, 0);
  detail.add(equipBox);

  const coverGeo = new THREE.BoxGeometry(equipLen * 0.86, 0.085, 0.025);
  detail.add(
    buildInstanced(coverGeo, trimMat, [
      [xCenter, 0.145, -0.35],
      [xCenter, 0.145, 0.35],
    ])
  );

  const trimLen = isLead ? length * 0.52 : length * 0.94;
  const trimX = isLead ? xCenter + 0.28 : xCenter;
  detail.add(
    buildInstanced(new THREE.BoxGeometry(trimLen, 0.018, 0.018), darkMat, [
      [trimX, 0.815, -0.494],
      [trimX, 0.815, 0.494],
    ])
  );
  detail.add(
    buildInstanced(new THREE.BoxGeometry(trimLen, 0.02, 0.02), trimMat, [
      [trimX, 0.34, -0.494],
      [trimX, 0.34, 0.494],
    ])
  );

  return detail;
}

/**
 * Blended Vande Bharat Express 2.0 Three.js + GSAP hero scene
 * with instanced viaduct architecture (~20 draw calls vs 360+), fast ImageData PBR maps,
 * shared standard coach maps, shader pre-compilation before glide, and off-screen pause.
 */
export function HeroTrainScene({ isDark }: { isDark?: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef(Boolean(isDark));
  const [hasVideo, setHasVideo] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  themeRef.current = Boolean(isDark);

  useEffect(() => {
    let active = true;
    fetch('/api/media/check?file=hero-train.mp4')
      .then((res) => (res.ok ? res.json() : { exists: false }))
      .then((data: { exists?: boolean }) => {
        if (active && data.exists) {
          setHasVideo(true);
        }
      })
      .catch(() => {
        // Keep Three.js default scene
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (hasVideo && !videoFailed) return;
    const container = containerRef.current;
    if (!container) return;

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionMq.matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglReady(false);
      return;
    }

    const readDomDark = () =>
      document.documentElement.classList.contains('dark') ||
      document.documentElement.getAttribute('data-theme') === 'dark';
    const initialDark = readDomDark() || themeRef.current;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 580;

    // Cap DPR at 1.5 for smooth 60fps Retina fill-rate without visual softness
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = initialDark ? 0.96 : 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(4, renderer.capabilities?.getMaxAnisotropy?.() ?? 4);

    const scene = new THREE.Scene();

    // PMREM environment reflections tuned for crisp metallic coach depth
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
    scene.environment = envRenderTarget.texture;
    scene.environmentIntensity = initialDark ? 0.56 : 1.02;
    roomEnvironment.dispose();
    pmremGenerator.dispose();

    const getAdaptiveFov = (aspect: number) => (aspect < 1.6 ? 40 : aspect < 1.9 ? 36 : 34);
    const initialAspect = width / height;
    const camera = new THREE.PerspectiveCamera(getAdaptiveFov(initialAspect), initialAspect, 0.1, 160);
    const baseCamPos = { x: -1.85, y: 1.12, z: 12.8 };
    const baseLookAt = { x: 0.95, y: -0.68, z: 0 };
    camera.position.set(baseCamPos.x, baseCamPos.y, baseCamPos.z);
    camera.lookAt(baseLookAt.x, baseLookAt.y, baseLookAt.z);

    const hemiLight = new THREE.HemisphereLight(
      initialDark ? 0x26446e : 0xdbeafe,
      initialDark ? 0x070d1a : 0x3f4e45,
      initialDark ? 0.64 : 1.15
    );
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(
      initialDark ? 0x9ec5f5 : 0xfff6e5,
      initialDark ? 0.88 : 2.35
    );
    sunLight.position.set(14, 12, 10);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(
      initialDark ? 0x7dd3fc : 0xbae6fd,
      initialDark ? 1.15 : 0.85
    );
    rimLight.position.set(-10, 6, -7);
    scene.add(rimLight);

    const headlampLight = new THREE.PointLight(0xfde68a, initialDark ? 24 : 6, 12, 2);
    scene.add(headlampLight);

    // =========================================================================
    // INSTANCED GROUNDED ELEVATED VIADUCT (~20 draw calls total, zero float)
    // =========================================================================
    const viaductGroup = new THREE.Group();
    viaductGroup.position.set(1.55, -0.38, 0);
    viaductGroup.rotation.set(0.032, -0.22, 0.042);
    scene.add(viaductGroup);

    const viaductTextures = createViaductPbrTextures(maxAniso);
    const ballastTextures = createBallastPbrTextures(maxAniso);

    const concreteMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0x22324d : 0x949fae,
      map: viaductTextures.map,
      roughnessMap: viaductTextures.roughnessMap,
      bumpMap: viaductTextures.bumpMap,
      bumpScale: 0.058,
      roughness: 0.93,
      metalness: 0.05,
      envMapIntensity: initialDark ? 0.24 : 0.38,
    });

    const concreteTrimMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0x2d4163 : 0xaab4c2,
      map: viaductTextures.map,
      roughnessMap: viaductTextures.roughnessMap,
      bumpMap: viaductTextures.bumpMap,
      bumpScale: 0.045,
      roughness: 0.88,
      metalness: 0.06,
      envMapIntensity: initialDark ? 0.28 : 0.42,
    });

    const concreteShadowMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0x141f33 : 0x677282,
      map: viaductTextures.map,
      roughnessMap: viaductTextures.roughnessMap,
      bumpMap: viaductTextures.bumpMap,
      bumpScale: 0.05,
      roughness: 0.96,
      metalness: 0.04,
      envMapIntensity: 0.16,
    });

    const ballastMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0x1a2232 : 0x63666c,
      map: ballastTextures.map,
      roughnessMap: ballastTextures.roughnessMap,
      bumpMap: ballastTextures.bumpMap,
      bumpScale: 0.042,
      roughness: 0.96,
      metalness: 0.04,
      envMapIntensity: 0.18,
    });

    const sleeperMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0x1e293b : 0x565c66,
      roughness: 0.92,
      metalness: 0.06,
    });

    const railSteelMat = new THREE.MeshStandardMaterial({
      color: initialDark ? 0x94a3b8 : 0x64748b,
      roughness: 0.24,
      metalness: 0.92,
      envMapIntensity: initialDark ? 1.0 : 1.3,
    });

    const insulatorMat = new THREE.MeshStandardMaterial({
      color: 0x9a3412,
      roughness: 0.28,
      metalness: 0.15,
    });

    const spanLen = 58;
    const spanCenterX = 5;

    // 1. Precast Box-Girder Deck, Cornice & Stiffener Ribs
    const deck = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.36, 1.96), concreteMat);
    deck.position.set(spanCenterX, DECK_TOP_Y - 0.18, 0);
    viaductGroup.add(deck);

    const underGirder = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.24, 1.36), concreteShadowMat);
    underGirder.position.set(spanCenterX, DECK_TOP_Y - 0.47, 0);
    viaductGroup.add(underGirder);

    viaductGroup.add(
      buildInstanced(new THREE.BoxGeometry(spanLen, 0.065, 0.09), concreteTrimMat, [
        [spanCenterX, DECK_TOP_Y - 0.02, -1.01],
        [spanCenterX, DECK_TOP_Y - 0.02, 1.01],
      ])
    );
    viaductGroup.add(
      buildInstanced(new THREE.BoxGeometry(spanLen, 0.055, 0.07), concreteShadowMat, [
        [spanCenterX, DECK_TOP_Y - 0.34, -0.9898],
        [spanCenterX, DECK_TOP_Y - 0.34, 0.9898],
      ])
    );

    const ribPositions: Array<[number, number, number]> = [];
    const postPositions: Array<[number, number, number]> = [];
    for (let rx = -21; rx <= 31; rx += 1.4) {
      ribPositions.push([rx, DECK_TOP_Y - 0.18, 0.99]);
      postPositions.push([rx, DECK_TOP_Y + 0.26, 0.93]);
    }
    viaductGroup.add(buildInstanced(new THREE.BoxGeometry(0.11, 0.28, 0.06), concreteTrimMat, ribPositions));
    viaductGroup.add(buildInstanced(new THREE.BoxGeometry(0.028, 0.27, 0.028), railSteelMat, postPositions));

    viaductGroup.add(
      buildInstanced(new THREE.BoxGeometry(spanLen, 0.018, 0.02), railSteelMat, [
        [spanCenterX, DECK_TOP_Y + 0.28, 0.93],
        [spanCenterX, DECK_TOP_Y + 0.39, 0.93],
      ])
    );

    viaductGroup.add(
      buildInstanced(new THREE.BoxGeometry(spanLen, 0.16, 0.14), concreteTrimMat, [
        [spanCenterX, DECK_TOP_Y + 0.06, -0.9],
        [spanCenterX, DECK_TOP_Y + 0.06, 0.9],
      ])
    );

    // 2. Crushed granite ballast bed
    const ballast = new THREE.Mesh(new THREE.BoxGeometry(spanLen, 0.055, 1.24), ballastMat);
    ballast.position.set(spanCenterX, DECK_TOP_Y + 0.0175, 0);
    viaductGroup.add(ballast);

    // 3. Instanced concrete sleepers (123 sleepers -> 1 draw call)
    const sleeperPositions: Array<[number, number, number]> = [];
    for (let sx = -22; sx <= 32; sx += 0.44) {
      sleeperPositions.push([sx, SLEEPER_TOP_Y - 0.0225, 0]);
    }
    viaductGroup.add(buildInstanced(new THREE.BoxGeometry(0.13, 0.045, 0.9), sleeperMat, sleeperPositions));

    // 4. Twin brushed-steel rails
    viaductGroup.add(
      buildInstanced(new THREE.BoxGeometry(spanLen, 0.057, 0.055), railSteelMat, [
        [spanCenterX, RAIL_TOP_Y - 0.0285, -0.32],
        [spanCenterX, RAIL_TOP_Y - 0.0285, 0.32],
      ])
    );

    // 5. Instanced Fluted Hammerhead Viaduct Piers (156 meshes -> 7 draw calls)
    const bearingPositions: Array<[number, number, number]> = [];
    const capTopPositions: Array<[number, number, number]> = [];
    const capLowerPositions: Array<[number, number, number]> = [];
    const pierCorePositions: Array<[number, number, number]> = [];
    const pilasterPositions: Array<[number, number, number]> = [];
    const collarPositions: Array<[number, number, number]> = [];
    const scupperPositions: Array<[number, number, number]> = [];

    for (let px = -19; px <= 31; px += 4.2) {
      bearingPositions.push([px - 0.36, DECK_TOP_Y - 0.62, 0], [px + 0.36, DECK_TOP_Y - 0.62, 0]);
      capTopPositions.push([px, DECK_TOP_Y - 0.78, 0]);
      capLowerPositions.push([px, DECK_TOP_Y - 1.02, 0]);
      pierCorePositions.push([px, DECK_TOP_Y - 9.85, 0]);
      pilasterPositions.push(
        [px - 0.34, DECK_TOP_Y - 9.85, -0.58],
        [px - 0.34, DECK_TOP_Y - 9.85, 0.58],
        [px + 0.34, DECK_TOP_Y - 9.85, -0.58],
        [px + 0.34, DECK_TOP_Y - 9.85, 0.58]
      );
      collarPositions.push(
        [px, DECK_TOP_Y - 2.4, 0],
        [px, DECK_TOP_Y - 4.8, 0],
        [px, DECK_TOP_Y - 7.2, 0]
      );
      scupperPositions.push([px + 1.1, DECK_TOP_Y - 0.44, 0.86]);
    }

    viaductGroup.add(buildInstanced(new THREE.BoxGeometry(0.32, 0.1, 0.34), concreteShadowMat, bearingPositions));
    viaductGroup.add(buildInstanced(new THREE.BoxGeometry(1.48, 0.24, 1.72), concreteTrimMat, capTopPositions));
    viaductGroup.add(buildInstanced(new THREE.BoxGeometry(1.16, 0.28, 1.48), concreteMat, capLowerPositions));
    viaductGroup.add(buildInstanced(new THREE.BoxGeometry(0.76, 17.5, 1.24), concreteShadowMat, pierCorePositions));
    viaductGroup.add(buildInstanced(new THREE.BoxGeometry(0.18, 17.5, 0.16), concreteMat, pilasterPositions));
    viaductGroup.add(buildInstanced(new THREE.BoxGeometry(0.92, 0.13, 1.42), concreteTrimMat, collarPositions));
    viaductGroup.add(buildInstanced(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 8), railSteelMat, scupperPositions));

    // 6. Grounded OHE Lattice Masts & Dual Catenary Wires
    const catenaryMat = new THREE.LineBasicMaterial({
      color: initialDark ? 0x94a3b8 : 0x475569,
      transparent: true,
      opacity: initialDark ? 0.36 : 0.45,
    });
    for (let mx = -14; mx <= 28; mx += 6.0) {
      const mast = createOheLatticeMast(railSteelMat, insulatorMat, concreteTrimMat);
      mast.position.set(mx, DECK_TOP_Y, -0.96);
      viaductGroup.add(mast);
    }
    const contactWireGeo = new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-24, CONTACT_WIRE_Y, 0, 34, CONTACT_WIRE_Y, 0], 3)
    );
    const catenaryWireGeo = new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-24, CATENARY_WIRE_Y, 0, 34, CATENARY_WIRE_Y, 0], 3)
    );
    viaductGroup.add(new THREE.Line(contactWireGeo, catenaryMat));
    viaductGroup.add(new THREE.Line(catenaryWireGeo, catenaryMat));

    // =========================================================================
    // VANDE BHARAT EXPRESS 2.0 — SCULPTED 3D DEPTH, SHARED PBR MAPS, ZERO FLOAT
    // =========================================================================
    const trainGroup = new THREE.Group();
    trainGroup.position.set(reducedMotion ? 0.72 : 14.8, RAIL_TOP_Y, 0);
    viaductGroup.add(trainGroup);

    const proceduralRake = new THREE.Group();
    trainGroup.add(proceduralRake);

    const hardwareDarkMat = new THREE.MeshStandardMaterial({
      color: 0x162032,
      roughness: 0.42,
      metalness: 0.68,
      envMapIntensity: 0.95,
    });

    const brushedTrimMat = new THREE.MeshStandardMaterial({
      color: 0xb8c4d4,
      roughness: 0.26,
      metalness: 0.88,
      envMapIntensity: 1.35,
    });

    const gangwayRubberMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.9,
      metalness: 0.08,
    });

    const wheelSteelMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.26,
      metalness: 0.9,
      envMapIntensity: 1.25,
    });

    const brakeDiscMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.2,
      metalness: 0.94,
      envMapIntensity: 1.4,
    });

    const saffronAccentMat = new THREE.MeshPhysicalMaterial({
      color: 0xea580c,
      emissive: initialDark ? 0x9a3412 : 0x7c2d12,
      emissiveIntensity: initialDark ? 0.14 : 0.04,
      roughness: 0.22,
      metalness: 0.38,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    });

    const drlMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfffbeb,
      emissiveIntensity: initialDark ? 2.6 : 2.2,
      roughness: 0.1,
    });

    const coachShellMaterials: THREE.MeshPhysicalMaterial[] = [];
    const spinningWheelsets: THREE.Object3D[] = [];

    // 1. Lead Driving Trailer Coach (`C1`)
    const leadTextures = createCoachPbrTextures('C1', maxAniso, { isLead: true });
    const leadShellMat = new THREE.MeshPhysicalMaterial({
      color: initialDark ? 0xcad6ea : 0xffffff,
      map: leadTextures.map,
      roughnessMap: leadTextures.roughnessMap,
      bumpMap: leadTextures.bumpMap,
      bumpScale: 0.032,
      emissive: 0xffffff,
      emissiveMap: leadTextures.emissiveMap,
      emissiveIntensity: initialDark ? 1.05 : 0.12,
      metalness: 0.48,
      roughness: 0.68,
      clearcoat: 0.96,
      clearcoatRoughness: 0.08,
      envMapIntensity: initialDark ? 0.9 : 1.32,
    });
    coachShellMaterials.push(leadShellMat);

    proceduralRake.add(new THREE.Mesh(createLoftedLeadNoseGeometry(), leadShellMat));

    const windshieldTextures = createWindshieldTextures(maxAniso);
    const windshieldMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: windshieldTextures.map,
      emissive: 0xffffff,
      emissiveMap: windshieldTextures.emissiveMap,
      emissiveIntensity: initialDark ? 0.78 : 0.2,
      roughness: 0.04,
      metalness: 0.28,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: initialDark ? 1.25 : 1.65,
    });
    proceduralRake.add(new THREE.Mesh(createContouredWindshieldGeometry(), windshieldMat));

    const cowcatcherShape = new THREE.Shape();
    cowcatcherShape.moveTo(-2.9, 0.075);
    cowcatcherShape.quadraticCurveTo(-2.65, 0.19, -2.05, 0.21);
    cowcatcherShape.lineTo(-1.85, 0.14);
    cowcatcherShape.lineTo(-1.85, 0.075);
    cowcatcherShape.closePath();
    const cowcatcher = new THREE.Mesh(
      new THREE.ExtrudeGeometry(cowcatcherShape, {
        depth: 0.46,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.02,
        bevelSegments: 2,
        curveSegments: 8,
      }),
      hardwareDarkMat
    );
    cowcatcher.position.set(0, 0, -0.23);
    proceduralRake.add(cowcatcher);

    const couplerHatch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.075, 0.22), brushedTrimMat);
    couplerHatch.position.set(-2.79, 0.165, 0);
    couplerHatch.rotation.z = 0.25;
    proceduralRake.add(couplerHatch);

    for (let g = 0; g < 3; g++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.015, 0.34 - g * 0.04), brushedTrimMat);
      slat.position.set(-2.68 + g * 0.06, 0.21 + g * 0.022, 0);
      proceduralRake.add(slat);
    }

    for (const dz of [-0.21, 0.21]) {
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.11), hardwareDarkMat);
      bezel.position.set(-2.52, 0.295, dz);
      bezel.rotation.z = 0.24;
      bezel.rotation.y = dz > 0 ? -0.28 : 0.28;
      proceduralRake.add(bezel);

      const projectorLens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.026, 0.04, 12),
        drlMat
      );
      projectorLens.rotation.z = Math.PI / 2;
      projectorLens.position.set(-2.62, 0.285, dz * 0.94);
      proceduralRake.add(projectorLens);

      const drlStrip = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.024, 0.045), drlMat);
      drlStrip.position.set(-2.48, 0.328, dz * 1.04);
      drlStrip.rotation.z = 0.28;
      drlStrip.rotation.y = dz > 0 ? -0.26 : 0.26;
      proceduralRake.add(drlStrip);
    }

    for (const cz of [-0.51, 0.51]) {
      const camStalk = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.025, 0.09), hardwareDarkMat);
      camStalk.position.set(-1.02, 0.74, cz * 0.95);
      proceduralRake.add(camStalk);

      const camPod = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.038, 0.045), hardwareDarkMat);
      camPod.position.set(-1.0, 0.74, cz);
      proceduralRake.add(camPod);
    }

    proceduralRake.add(buildCoachExteriorDepth(4.4, 0.55, hardwareDarkMat, brushedTrimMat, true));

    for (const bx of [-1.2, 1.15]) {
      const bogie = createBogieAssembly(
        hardwareDarkMat,
        wheelSteelMat,
        brakeDiscMat,
        spinningWheelsets
      );
      bogie.position.set(bx, 0, 0);
      proceduralRake.add(bogie);
    }

    const beamTex = createSoftBeamTexture();
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: initialDark ? 0.38 : 0.04,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    for (const bz of [-0.19, 0.2]) {
      const coneHoriz = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.95), beamMat);
      coneHoriz.position.set(-4.85, 0.24, bz);
      coneHoriz.rotation.z = 0.03;
      proceduralRake.add(coneHoriz);
    }

    const flareTex = createRadialGlowTexture('rgba(255,250,224,0.9)', 'rgba(245,158,11,0.34)');
    const flareSprites: THREE.Sprite[] = [];
    for (const fz of [-0.2, 0.2]) {
      const sprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: flareTex,
          transparent: true,
          opacity: initialDark ? 0.68 : 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      sprite.scale.set(0.76, 0.76, 1);
      sprite.position.set(-2.66, 0.28, fz);
      proceduralRake.add(sprite);
      flareSprites.push(sprite);
    }

    // 2. Standard Passenger Coaches (`C2`, `EC`, `C3`, `C4`) sharing roughness/bump/emissive maps
    const coachBodyGeo = createNormalizedCoachGeometry(3.52);
    const coachCodes = ['C2', 'EC', 'C3', 'C4'];
    let sharedCoachMaps: CoachSharedMaps | undefined;

    const buildPantograph = () => {
      const pGroup = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.42), hardwareDarkMat);
      pGroup.add(base);
      const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.035, 0.035), railSteelMat);
      lowerArm.position.set(0.14, 0.16, 0);
      lowerArm.rotation.z = 0.58;
      pGroup.add(lowerArm);
      const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.03), railSteelMat);
      upperArm.position.set(0.12, 0.41, 0);
      upperArm.rotation.z = -0.52;
      pGroup.add(upperArm);
      const panHead = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.56), saffronAccentMat);
      panHead.position.set(-0.08, 0.555, 0);
      pGroup.add(panHead);
      return pGroup;
    };

    for (let c = 0; c < coachCodes.length; c++) {
      const cx = 3.74 + c * 3.74;
      const coach = new THREE.Group();
      coach.position.set(cx, 0, 0);

      const gangway = createGangwayAssembly(gangwayRubberMat);
      gangway.position.set(-1.87, 0, 0);
      coach.add(gangway);

      const cTex = createCoachPbrTextures(coachCodes[c], maxAniso, {
        sharedMaps: sharedCoachMaps,
      });
      if (!sharedCoachMaps) {
        sharedCoachMaps = {
          roughnessMap: cTex.roughnessMap,
          bumpMap: cTex.bumpMap,
          emissiveMap: cTex.emissiveMap,
        };
      }

      const coachMat = new THREE.MeshPhysicalMaterial({
        color: initialDark ? 0xcad6ea : 0xffffff,
        map: cTex.map,
        roughnessMap: cTex.roughnessMap,
        bumpMap: cTex.bumpMap,
        bumpScale: 0.032,
        emissive: 0xffffff,
        emissiveMap: cTex.emissiveMap,
        emissiveIntensity: initialDark ? 1.05 : 0.12,
        metalness: 0.48,
        roughness: 0.68,
        clearcoat: 0.96,
        clearcoatRoughness: 0.08,
        envMapIntensity: initialDark ? 0.9 : 1.32,
      });
      coachShellMaterials.push(coachMat);

      coach.add(new THREE.Mesh(coachBodyGeo, coachMat));
      coach.add(buildCoachExteriorDepth(3.52, 0, hardwareDarkMat, brushedTrimMat, false));

      for (const bx of [-1.06, 1.06]) {
        const bogie = createBogieAssembly(
          hardwareDarkMat,
          wheelSteelMat,
          brakeDiscMat,
          spinningWheelsets
        );
        bogie.position.set(bx, 0, 0);
        coach.add(bogie);
      }

      if (c === 1) {
        const panto = buildPantograph();
        panto.position.set(0, 1.03, 0);
        coach.add(panto);
      }

      proceduralRake.add(coach);
    }

    // Subtle atmospheric speed particles streaming behind the train
    const trailCount = 16;
    const trailPositions = new Float32Array(trailCount * 3);
    const trailSpeeds: number[] = [];
    for (let i = 0; i < trailCount; i++) {
      trailPositions[i * 3] = -1 + seededValue(i * 5 + 11) * 18;
      trailPositions[i * 3 + 1] = RAIL_TOP_Y + 0.18 + seededValue(i * 5 + 12) * 0.7;
      trailPositions[i * 3 + 2] = (seededValue(i * 5 + 13) - 0.5) * 1.1;
      trailSpeeds.push(4.0 + seededValue(i * 5 + 14) * 5.0);
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.Float32BufferAttribute(trailPositions, 3));
    const trailTex = createRadialGlowTexture('rgba(243,213,141,0.8)', 'rgba(232,193,102,0.18)');
    const trailMat = new THREE.PointsMaterial({
      map: trailTex,
      color: initialDark ? 0xf3d58d : 0x60a5fa,
      size: 0.32,
      transparent: true,
      opacity: initialDark ? 0.38 : 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const speedTrails = new THREE.Points(trailGeo, trailMat);
    viaductGroup.add(speedTrails);

    headlampLight.position.set(-1.6, 0.55, 1.8);

    // Pre-compile WebGL shaders and paint frame 0 before starting GSAP glide (eliminates first-frame hitch)
    renderer.compile(scene, camera);
    renderer.render(scene, camera);

    let prevTrainX = reducedMotion ? 0.72 : 14.8;
    let gsapCtx: gsap.Context | null = null;
    const startRafId = requestAnimationFrame(() => {
      gsapCtx = gsap.context(() => {
        if (reducedMotion) {
          trainGroup.position.x = 0.72;
          return;
        }

        gsap.fromTo(
          trainGroup.position,
          { x: 14.8 },
          {
            x: 0.72,
            duration: 2.2,
            ease: 'power3.out',
          }
        );

        gsap.to(
          flareSprites.map((s) => s.scale),
          {
            x: 0.92,
            y: 0.92,
            duration: 1.4,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
          }
        );
      });
    });

    // Resize handling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 580;
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = getAdaptiveFov(aspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Theme synchronization driven by MutationObserver (zero per-frame DOM reads)
    let lastDark = initialDark;
    const syncThemeColors = (dark: boolean) => {
      scene.environmentIntensity = dark ? 0.56 : 1.02;
      renderer.toneMappingExposure = dark ? 0.96 : 1.08;

      concreteMat.color.setHex(dark ? 0x22324d : 0x949fae);
      concreteMat.envMapIntensity = dark ? 0.24 : 0.38;
      concreteTrimMat.color.setHex(dark ? 0x2d4163 : 0xaab4c2);
      concreteTrimMat.envMapIntensity = dark ? 0.28 : 0.42;
      concreteShadowMat.color.setHex(dark ? 0x141f33 : 0x677282);
      ballastMat.color.setHex(dark ? 0x1a2232 : 0x63666c);
      sleeperMat.color.setHex(dark ? 0x1e293b : 0x565c66);
      railSteelMat.color.setHex(dark ? 0x94a3b8 : 0x64748b);
      railSteelMat.envMapIntensity = dark ? 1.0 : 1.3;
      catenaryMat.color.setHex(dark ? 0x94a3b8 : 0x475569);
      catenaryMat.opacity = dark ? 0.36 : 0.45;

      for (const mat of coachShellMaterials) {
        mat.color.setHex(dark ? 0xcad6ea : 0xffffff);
        mat.emissiveIntensity = dark ? 1.05 : 0.12;
        mat.envMapIntensity = dark ? 0.9 : 1.32;
      }
      windshieldMat.emissiveIntensity = dark ? 0.78 : 0.2;
      windshieldMat.envMapIntensity = dark ? 1.25 : 1.65;
      saffronAccentMat.emissive.setHex(dark ? 0x9a3412 : 0x7c2d12);
      saffronAccentMat.emissiveIntensity = dark ? 0.14 : 0.04;
      drlMat.emissiveIntensity = dark ? 2.6 : 2.2;

      beamMat.opacity = dark ? 0.38 : 0.04;
      headlampLight.intensity = dark ? 24 : 6;
      for (const sprite of flareSprites) {
        sprite.material.opacity = dark ? 0.68 : 0.28;
      }
      trailMat.color.setHex(dark ? 0xf3d58d : 0x60a5fa);
      trailMat.opacity = dark ? 0.38 : 0.22;

      hemiLight.color.setHex(dark ? 0x26446e : 0xdbeafe);
      hemiLight.groundColor.setHex(dark ? 0x070d1a : 0x3f4e45);
      hemiLight.intensity = dark ? 0.64 : 1.15;

      sunLight.color.setHex(dark ? 0x9ec5f5 : 0xfff6e5);
      sunLight.intensity = dark ? 0.88 : 2.35;

      rimLight.color.setHex(dark ? 0x7dd3fc : 0xbae6fd);
      rimLight.intensity = dark ? 1.15 : 0.85;
    };

    const themeObserver = new MutationObserver(() => {
      const liveDark = readDomDark();
      if (lastDark !== liveDark) {
        lastDark = liveDark;
        syncThemeColors(lastDark);
        if (reducedMotion) renderer.render(scene, camera);
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    const timer = new THREE.Timer();
    timer.connect(document);

    const renderFrame = () => {
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();

      if (!reducedMotion) {
        const dx = prevTrainX - trainGroup.position.x;
        prevTrainX = trainGroup.position.x;
        if (Math.abs(dx) > 0.0001) {
          const wheelDelta = dx / 0.105;
          for (const ws of spinningWheelsets) {
            ws.rotation.z += wheelDelta;
          }
        }

        const posAttr = trailGeo.attributes.position;
        const arr = posAttr.array;
        for (let i = 0; i < trailCount; i++) {
          arr[i * 3] += trailSpeeds[i] * dt;
          if (arr[i * 3] > 21) {
            arr[i * 3] = trainGroup.position.x - 1.5 + seededValue(i + elapsed) * 2.5;
          }
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    let isVisible = true;
    const updateLoopState = () => {
      if (reducedMotion || !isVisible) {
        renderer.setAnimationLoop(null);
      } else {
        renderer.setAnimationLoop(renderFrame);
      }
    };

    // Pause WebGL loop automatically whenever hero scrolls out of viewport
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        updateLoopState();
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(container);

    updateLoopState();

    const onMotionPrefChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      updateLoopState();
      if (reducedMotion) renderFrame();
    };
    motionMq.addEventListener('change', onMotionPrefChange);

    return () => {
      cancelAnimationFrame(startRafId);
      motionMq.removeEventListener('change', onMotionPrefChange);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      gsapCtx?.revert();
      timer.dispose();
      renderer.setAnimationLoop(null);

      scene.environment = null;
      envRenderTarget.dispose();

      const disposedTextures = new Set<THREE.Texture>();
      scene.traverse((obj) => {
        if ('geometry' in obj && obj.geometry instanceof THREE.BufferGeometry) {
          obj.geometry.dispose();
        }
        if ('material' in obj && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            for (const val of Object.values(m)) {
              if (val instanceof THREE.Texture && !disposedTextures.has(val)) {
                disposedTextures.add(val);
                val.dispose();
              }
            }
            m.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [hasVideo, videoFailed]);

  return (
    <div
      className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Base Canvas Background */}
      <div className="absolute inset-0 bg-[#F4F7FC] dark:bg-[#060D1F]" />

      {/* Rock-Solid Anchored Alpine Scenery Backdrop (Zero Hover Float/Parallax) */}
      <div className="absolute inset-0 z-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero/scenery-day.webp"
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority="high"
          className="block dark:hidden absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero/scenery-night.webp"
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority="high"
          className="hidden dark:block absolute inset-0 h-full w-full object-cover object-center opacity-85"
        />
      </div>

      {/* Soft Atmospheric Color Wash over Backdrop so 3D Scene & UI Feel Unified */}
      <div className="pointer-events-none absolute inset-0 z-[5] bg-[#F4F7FC]/25 dark:bg-[#060D1F]/30" />

      {/* Transparent WebGL Layer (Vande Bharat 2.0 + Grounded Viaduct) */}
      {hasVideo && !videoFailed ? (
        <video
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
          className="relative z-10 h-full w-full object-cover object-right opacity-85 pointer-events-none"
          src="/videos/hero-train.mp4"
        />
      ) : (
        webglReady && (
          <div
            ref={containerRef}
            className="relative z-10 h-full w-full pointer-events-none"
          />
        )
      )}

      {/* Seamless Atmospheric Edge Blending Scrims (Left Headline + Top + Bottom + Right Edge) */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[64%] lg:w-[54%] bg-gradient-to-r from-[#F4F7FC] via-[#F4F7FC]/72 to-transparent dark:from-[#060D1F] dark:via-[#060D1F]/76 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-20 bg-gradient-to-b from-[#F4F7FC]/70 to-transparent dark:from-[#060D1F]/75 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-44 bg-gradient-to-t from-[#F4F7FC] via-[#F4F7FC]/75 to-transparent dark:from-[#060D1F] dark:via-[#060D1F]/80 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-24 bg-gradient-to-l from-[#F4F7FC]/55 to-transparent dark:from-[#060D1F]/65 to-transparent" />
    </div>
  );
}
