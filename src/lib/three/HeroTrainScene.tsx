'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

function createRadialGlowTexture(innerHex: string, midHex: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, innerHex);
    grad.addColorStop(0.35, midHex);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBeamTexture(): THREE.CanvasTexture {
  const width = 256;
  const height = 128;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const horiz = ctx.createLinearGradient(0, 0, width, 0);
    horiz.addColorStop(0, 'rgba(255, 244, 200, 0.95)');
    horiz.addColorStop(0.35, 'rgba(253, 224, 130, 0.45)');
    horiz.addColorStop(1, 'rgba(253, 224, 130, 0)');
    ctx.fillStyle = horiz;
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'destination-in';
    const vert = ctx.createLinearGradient(0, 0, 0, height);
    vert.addColorStop(0, 'rgba(0,0,0,0)');
    vert.addColorStop(0.5, 'rgba(0,0,0,1)');
    vert.addColorStop(1, 'rgba(0,0,0,0)');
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

/**
 * Studio-grade Vande Bharat Express Three.js + GSAP horizon scene
 * with optional local video background (`public/videos/hero-train.mp4`).
 */
export function HeroTrainScene({ isDark }: { isDark: boolean }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef(isDark);
  const [hasVideo, setHasVideo] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  themeRef.current = isDark;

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

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 540;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(themeRef.current ? 0x0b1120 : 0xfaf9f6, 0.022);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 160);
    camera.position.set(-1.5, 1.8, 17.5);
    camera.lookAt(2.2, 0.6, 0);

    // Lighting
    const hemiLight = new THREE.HemisphereLight(0xfff4d6, 0x334155, 1.3);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xffe7b3, 2.4);
    sunLight.position.set(14, 9, 8);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.9);
    rimLight.position.set(-10, 5, -6);
    scene.add(rimLight);

    const headlampLight = new THREE.PointLight(0xfde68a, 40, 14, 2);
    scene.add(headlampLight);

    // Sky atmospheric shader plane
    const skyUniforms = {
      uTopColor: { value: new THREE.Color(themeRef.current ? 0x0b1120 : 0xfaf9f6) },
      uMidColor: { value: new THREE.Color(themeRef.current ? 0x131e38 : 0xfbf3df) },
      uHorizonColor: { value: new THREE.Color(themeRef.current ? 0x262642 : 0xf4e0ba) },
      uSunColor: { value: new THREE.Color(themeRef.current ? 0xe8c166 : 0xfff7d6) },
      uSunIntensity: { value: themeRef.current ? 0.42 : 0.92 },
    };

    const skyMat = new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uSunColor;
        uniform float uSunIntensity;
        varying vec2 vUv;
        void main() {
          float h = clamp(vUv.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.15, 0.58, h));
          col = mix(col, uTopColor, smoothstep(0.55, 0.98, h));
          vec2 sunUv = vec2(0.74, 0.70);
          float d = distance(vUv * vec2(2.29, 1.0), sunUv * vec2(2.29, 1.0));
          float halo = exp(-d * 4.8) * uSunIntensity;
          float disc = smoothstep(0.088, 0.072, d) * uSunIntensity;
          col = mix(col, uSunColor, clamp(halo * 0.55 + disc * 0.85, 0.0, 1.0));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(78, 34), skyMat);
    skyPlane.position.set(2, 2, -26);
    scene.add(skyPlane);

    // Night starfield (visible in Dark Mode)
    const starCount = 90;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = -14 + seededValue(i * 3 + 1) * 34;
      starPositions[i * 3 + 1] = 1.6 + seededValue(i * 3 + 2) * 8.5;
      starPositions[i * 3 + 2] = -22 - seededValue(i * 3 + 3) * 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf8fafc,
      size: 0.12,
      transparent: true,
      opacity: themeRef.current ? 0.65 : 0,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Layered misty mountain ridges
    const createMountainRidge = (
      points: Array<[number, number]>,
      zPos: number,
      colorHex: number,
      opacity: number
    ) => {
      const shape = new THREE.Shape();
      shape.moveTo(points[0][0], -6);
      for (const [px, py] of points) {
        shape.lineTo(px, py);
      }
      shape.lineTo(points[points.length - 1][0], -6);
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.4, bevelEnabled: false });
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.95,
        metalness: 0.02,
        transparent: true,
        opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(0, 0, zPos);
      return { mesh, mat };
    };

    const farMountains = createMountainRidge(
      [
        [-22, 0.2],
        [-12, 2.2],
        [-5, 1.3],
        [2, 3.3],
        [9, 1.9],
        [16, 3.6],
        [24, 1.8],
        [30, 2.4],
      ],
      -18,
      themeRef.current ? 0x1d2948 : 0xd5decb,
      0.86
    );
    scene.add(farMountains.mesh);

    const midMountains = createMountainRidge(
      [
        [-22, -0.4],
        [-10, 1.4],
        [-3, 0.6],
        [4, 2.2],
        [11, 1.0],
        [18, 2.5],
        [27, 1.1],
      ],
      -12,
      themeRef.current ? 0x15203b : 0x9cb59f,
      0.92
    );
    scene.add(midMountains.mesh);

    // Reflective valley lagoon plane
    const waterMat = new THREE.MeshStandardMaterial({
      color: themeRef.current ? 0x121f3b : 0xb8ccc1,
      roughness: 0.2,
      metalness: 0.55,
      emissive: themeRef.current ? 0x1a1520 : 0x3a3222,
      emissiveIntensity: 0.16,
    });
    const waterPlane = new THREE.Mesh(new THREE.PlaneGeometry(70, 18), waterMat);
    waterPlane.rotation.x = -Math.PI / 2;
    waterPlane.position.set(2, -2.35, -8);
    scene.add(waterPlane);

    // Golden sun reflection shimmer on water
    const shimmerTex = createGlowPlaneTexture(themeRef.current);
    const shimmerMat = new THREE.MeshBasicMaterial({
      map: shimmerTex,
      transparent: true,
      opacity: themeRef.current ? 0.36 : 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const waterShimmer = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), shimmerMat);
    waterShimmer.rotation.x = -Math.PI / 2;
    waterShimmer.position.set(7.5, -2.33, -7);
    scene.add(waterShimmer);

    // Elevated Viaduct World Group (tilted subtly toward right horizon for dynamic perspective)
    const viaductGroup = new THREE.Group();
    viaductGroup.position.set(1.3, -0.25, 0);
    viaductGroup.rotation.set(0.05, -0.22, 0.085);
    scene.add(viaductGroup);

    const stoneMat = new THREE.MeshStandardMaterial({
      color: themeRef.current ? 0x26324d : 0x938270,
      roughness: 0.85,
      metalness: 0.1,
    });
    const railSteelMat = new THREE.MeshStandardMaterial({
      color: themeRef.current ? 0x94a3b8 : 0x475569,
      roughness: 0.3,
      metalness: 0.85,
    });

    // Viaduct deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(44, 0.34, 1.5), stoneMat);
    deck.position.set(4, -0.18, 0);
    viaductGroup.add(deck);

    // Steel rails
    for (const rz of [-0.32, 0.32]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(44, 0.06, 0.06), railSteelMat);
      rail.position.set(4, 0.02, rz);
      viaductGroup.add(rail);
    }

    // Viaduct piers
    const pierGeo = new THREE.BoxGeometry(0.65, 5.2, 1.25);
    for (let px = -12; px <= 20; px += 3.6) {
      const pier = new THREE.Mesh(pierGeo, stoneMat);
      pier.position.set(px, -2.8, 0);
      viaductGroup.add(pier);
    }

    // Overhead catenary masts & wire
    const mastGeo = new THREE.BoxGeometry(0.07, 1.85, 0.07);
    const catenaryMat = new THREE.LineBasicMaterial({
      color: themeRef.current ? 0xe8c166 : 0x475569,
      transparent: true,
      opacity: 0.45,
    });
    for (let mx = -10; mx <= 20; mx += 5.0) {
      const mast = new THREE.Mesh(mastGeo, railSteelMat);
      mast.position.set(mx, 0.92, -0.68);
      viaductGroup.add(mast);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.78), railSteelMat);
      arm.position.set(mx, 1.68, -0.32);
      viaductGroup.add(arm);
    }
    const wireGeo = new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute([-18, 1.58, 0, 26, 1.58, 0], 3)
    );
    const contactWire = new THREE.Line(wireGeo, catenaryMat);
    viaductGroup.add(contactWire);

    // =========================================================================
    // VANDE BHARAT EXPRESS 2.0 — SCULPTED 3D RAKE (+ AUTO GLB LOADER HOOK)
    // =========================================================================
    const trainGroup = new THREE.Group();
    viaductGroup.add(trainGroup);

    const proceduralRake = new THREE.Group();
    trainGroup.add(proceduralRake);

    // Metallic Pearl-White / Silver Fuselage
    const fuselageMat = new THREE.MeshPhysicalMaterial({
      color: themeRef.current ? 0xe2e8f0 : 0xf8fafc,
      roughness: 0.18,
      metalness: 0.42,
      clearcoat: 0.92,
      clearcoatRoughness: 0.1,
    });

    // Iconic Vande Bharat 2.0 Saffron-Orange Livery Accent
    const saffronLiveryMat = new THREE.MeshPhysicalMaterial({
      color: 0xea580c,
      emissive: themeRef.current ? 0xc2410c : 0x9a3412,
      emissiveIntensity: themeRef.current ? 0.28 : 0.08,
      roughness: 0.24,
      metalness: 0.35,
      clearcoat: 0.8,
    });

    // Secondary Royal Cobalt / Gold Lower Trim Stripe
    const stripeMat = new THREE.MeshStandardMaterial({
      color: themeRef.current ? 0xe8c166 : 0x0b2559,
      emissive: themeRef.current ? 0xd4a338 : 0x0b2559,
      emissiveIntensity: themeRef.current ? 0.28 : 0.1,
      roughness: 0.28,
      metalness: 0.55,
    });

    // Continuous Smoked Panoramic Window Band (dark tinted glass)
    const windowBandMat = new THREE.MeshPhysicalMaterial({
      color: 0x091326,
      roughness: 0.06,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    // Soft Warm Interior Cabin Glow behind the panoramic glass
    const cabinWindowMat = new THREE.MeshStandardMaterial({
      color: themeRef.current ? 0xfde68a : 0x1e3a5f,
      emissive: themeRef.current ? 0xfbbf24 : 0x93c5fd,
      emissiveIntensity: themeRef.current ? 1.15 : 0.28,
      roughness: 0.2,
      metalness: 0.15,
    });

    // Gloss Black Cockpit Visor & Aerodynamic Nose Mask
    const windshieldMat = new THREE.MeshPhysicalMaterial({
      color: 0x050914,
      roughness: 0.05,
      metalness: 0.35,
      clearcoat: 1.0,
    });

    // Charcoal Undercarriage Skirts, Roof Fairing & Vestibule Bellows
    const skirtMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.58,
      metalness: 0.45,
    });

    const wheelMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.35,
      metalness: 0.85,
    });

    // Crisp White-Gold LED DRL Headlights
    const drlMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfffbeb,
      emissiveIntensity: 3.2,
      roughness: 0.1,
    });

    // 1. Sculpted Aerodynamic Vande Bharat Driving Trailer Nose Coach (facing -X)
    const noseShape = new THREE.Shape();
    noseShape.moveTo(-2.72, 0.18);
    noseShape.bezierCurveTo(-2.68, 0.46, -2.18, 0.82, -1.25, 0.94);
    noseShape.lineTo(1.85, 0.94);
    noseShape.lineTo(1.85, 0.12);
    noseShape.lineTo(-2.52, 0.12);
    noseShape.quadraticCurveTo(-2.74, 0.12, -2.72, 0.18);

    const noseGeo = new THREE.ExtrudeGeometry(noseShape, {
      depth: 0.86,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.06,
      bevelSegments: 6,
      curveSegments: 24,
    });
    const noseMesh = new THREE.Mesh(noseGeo, fuselageMat);
    noseMesh.position.set(0, 0.04, -0.43);
    proceduralRake.add(noseMesh);

    // Sculpted Saffron Aerodynamic Nose Livery Sweep
    const noseCrownShape = new THREE.Shape();
    noseCrownShape.moveTo(-2.56, 0.25);
    noseCrownShape.bezierCurveTo(-2.32, 0.46, -1.85, 0.62, -1.18, 0.64);
    noseCrownShape.lineTo(1.86, 0.64);
    noseCrownShape.lineTo(1.86, 0.46);
    noseCrownShape.lineTo(-1.45, 0.46);
    noseCrownShape.quadraticCurveTo(-2.22, 0.42, -2.56, 0.25);
    const noseCrownGeo = new THREE.ExtrudeGeometry(noseCrownShape, {
      depth: 0.96,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
      curveSegments: 16,
    });
    const noseCrown = new THREE.Mesh(noseCrownGeo, saffronLiveryMat);
    noseCrown.position.set(0, -0.09, -0.48);
    proceduralRake.add(noseCrown);

    // Swept Wrap-Around Gloss-Black Vande Bharat Cockpit Visor
    const visorShape = new THREE.Shape();
    visorShape.moveTo(-2.12, 0.56);
    visorShape.bezierCurveTo(-1.88, 0.78, -1.48, 0.9, -1.05, 0.9);
    visorShape.lineTo(-0.78, 0.9);
    visorShape.lineTo(-0.98, 0.56);
    visorShape.closePath();
    const visorGeo = new THREE.ExtrudeGeometry(visorShape, {
      depth: 0.94,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 14,
    });
    const windshield = new THREE.Mesh(visorGeo, windshieldMat);
    windshield.position.set(0, 0.01, -0.47);
    proceduralRake.add(windshield);

    // Front Coupler Cover & Aerodynamic Lower Valance
    const noseSkirt = new THREE.Mesh(new THREE.BoxGeometry(4.25, 0.14, 0.88), skirtMat);
    noseSkirt.position.set(-0.32, 0.11, 0);
    proceduralRake.add(noseSkirt);

    // Lower Navy/Gold Trim Line on Nose
    const noseLowerStripe = new THREE.Mesh(new THREE.BoxGeometry(4.15, 0.055, 0.99), stripeMat);
    noseLowerStripe.position.set(-0.22, 0.25, 0);
    proceduralRake.add(noseLowerStripe);

    // Continuous Smoked Glass Window Band on Lead Coach
    const leadGlassBand = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.25, 0.99), windowBandMat);
    leadGlassBand.position.set(0.55, 0.65, 0);
    proceduralRake.add(leadGlassBand);

    for (let wx = -0.32; wx <= 1.48; wx += 0.52) {
      const paneGlow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.17, 1.005), cabinWindowMat);
      paneGlow.position.set(wx, 0.65, 0);
      proceduralRake.add(paneGlow);
    }

    // Twin Sleek LED DRL Headlamps
    for (const dz of [-0.26, 0.26]) {
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.14), drlMat);
      drl.position.set(-2.52, 0.29, dz);
      drl.rotation.z = 0.26;
      proceduralRake.add(drl);
    }

    // Volumetric Golden Headlamp Cone + Lens Flare Sprite
    const beamTex = createBeamTexture();
    const beamMat = new THREE.MeshBasicMaterial({
      map: beamTex,
      transparent: true,
      opacity: themeRef.current ? 0.9 : 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamPlane1 = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.8), beamMat);
    beamPlane1.position.set(-5.35, 0.24, 0.02);
    beamPlane1.rotation.z = 0.06;
    proceduralRake.add(beamPlane1);

    const beamPlane2 = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.3), beamMat);
    beamPlane2.position.set(-5.15, 0.24, 0.02);
    beamPlane2.rotation.x = Math.PI / 2.6;
    beamPlane2.rotation.z = 0.06;
    proceduralRake.add(beamPlane2);

    const flareTex = createRadialGlowTexture('rgba(255,250,220,1)', 'rgba(234,88,12,0.52)');
    const flareSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: flareTex,
        transparent: true,
        opacity: themeRef.current ? 0.95 : 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    flareSprite.scale.set(1.2, 1.2, 1);
    flareSprite.position.set(-2.68, 0.27, 0.26);
    proceduralRake.add(flareSprite);

    // 2. Sculpted Chamfered Coach Profile (Rounded Roof + Tapered Lower Skirt)
    const coachProfile = new THREE.Shape();
    coachProfile.moveTo(-0.44, 0.14);
    coachProfile.lineTo(0.44, 0.14);
    coachProfile.quadraticCurveTo(0.49, 0.55, 0.45, 0.88);
    coachProfile.quadraticCurveTo(0.38, 1.0, 0.0, 1.01);
    coachProfile.quadraticCurveTo(-0.38, 1.0, -0.45, 0.88);
    coachProfile.quadraticCurveTo(-0.49, 0.55, -0.44, 0.14);

    const coachBodyGeo = new THREE.ExtrudeGeometry(coachProfile, {
      depth: 3.52,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.02,
      bevelSegments: 3,
      curveSegments: 12,
    });

    const coachSaffronGeo = new THREE.BoxGeometry(3.56, 0.15, 0.99);
    const coachLowerStripeGeo = new THREE.BoxGeometry(3.56, 0.055, 0.995);
    const coachWindowBandGeo = new THREE.BoxGeometry(3.26, 0.25, 0.995);
    const coachGlassPaneGeo = new THREE.BoxGeometry(0.42, 0.17, 1.01);
    const coachDoorGeo = new THREE.BoxGeometry(0.24, 0.62, 1.0);
    const coachSkirtGeo = new THREE.BoxGeometry(3.4, 0.15, 0.86);
    const roofFairingGeo = new THREE.BoxGeometry(2.65, 0.075, 0.56);
    const gangwayGeo = new THREE.BoxGeometry(0.24, 0.74, 0.78);
    const wheelGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.82, 16);

    // Authentic Diamond/Z-Arm Pantograph reaching Overhead Catenary Wire
    const buildPantograph = () => {
      const pGroup = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.42), skirtMat);
      pGroup.add(base);
      const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.035, 0.035), railSteelMat);
      lowerArm.position.set(0.14, 0.16, 0);
      lowerArm.rotation.z = 0.58;
      pGroup.add(lowerArm);
      const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.03, 0.03), railSteelMat);
      upperArm.position.set(0.12, 0.4, 0);
      upperArm.rotation.z = -0.52;
      pGroup.add(upperArm);
      const panHead = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.56), saffronLiveryMat);
      panHead.position.set(-0.08, 0.53, 0);
      pGroup.add(panHead);
      return pGroup;
    };

    for (let c = 0; c < 4; c++) {
      const cx = 3.78 + c * 3.76;
      const coach = new THREE.Group();
      coach.position.set(cx, 0, 0);

      const gangway = new THREE.Mesh(gangwayGeo, skirtMat);
      gangway.position.set(-1.88, 0.54, 0);
      coach.add(gangway);

      const body = new THREE.Mesh(coachBodyGeo, fuselageMat);
      body.rotation.y = Math.PI / 2;
      body.position.set(-1.76, 0, 0);
      coach.add(body);

      const saffronBand = new THREE.Mesh(coachSaffronGeo, saffronLiveryMat);
      saffronBand.position.set(0, 0.44, 0);
      coach.add(saffronBand);

      const lowerTrim = new THREE.Mesh(coachLowerStripeGeo, stripeMat);
      lowerTrim.position.set(0, 0.25, 0);
      coach.add(lowerTrim);

      const winBand = new THREE.Mesh(coachWindowBandGeo, windowBandMat);
      winBand.position.set(0, 0.66, 0);
      coach.add(winBand);

      for (let w = -1.26; w <= 1.26; w += 0.505) {
        const pane = new THREE.Mesh(coachGlassPaneGeo, cabinWindowMat);
        pane.position.set(w, 0.66, 0);
        coach.add(pane);
      }

      for (const dx of [-1.52, 1.52]) {
        const door = new THREE.Mesh(coachDoorGeo, windowBandMat);
        door.position.set(dx, 0.52, 0);
        coach.add(door);
      }

      const skirt = new THREE.Mesh(coachSkirtGeo, skirtMat);
      skirt.position.set(0, 0.11, 0);
      coach.add(skirt);

      for (const wx of [-1.2, -0.82, 0.82, 1.2]) {
        const wheel = new THREE.Mesh(wheelGeo, wheelMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.09, 0);
        coach.add(wheel);
      }

      const fairing = new THREE.Mesh(roofFairingGeo, skirtMat);
      fairing.position.set(0, 1.02, 0);
      coach.add(fairing);

      if (c === 1) {
        const panto = buildPantograph();
        panto.position.set(0, 1.05, 0);
        coach.add(panto);
      }

      proceduralRake.add(coach);
    }

    // Auto-Load Custom Sketchfab / Blender `.glb` Vande Bharat Model if placed at `public/models/vande-bharat.glb`
    let disposed = false;
    fetch('/models/vande-bharat.glb', { method: 'HEAD' })
      .then(async (res) => {
        if (!res.ok || disposed) return;
        // @ts-expect-error three/examples jsm loader has no bundled .d.ts in this project
        const mod = await import('three/examples/jsm/loaders/GLTFLoader.js');
        if (disposed || !mod?.GLTFLoader) return;
        const gltfLoader = new mod.GLTFLoader();
        const ThreeAny = THREE as unknown as Record<string, new () => { setFromObject: (o: unknown) => { getSize: (v: THREE.Vector3) => void; getCenter: (v: THREE.Vector3) => void; min: { y: number } } }>;
        gltfLoader.load(
          '/models/vande-bharat.glb',
          (gltf: { scene: THREE.Group }) => {
            if (disposed) return;
            const model = gltf.scene;
            const box = new ThreeAny.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            box.getSize(size);
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 17.5 / maxDim;
            model.scale.set(scale, scale, scale);

            const scaledBox = new ThreeAny.Box3().setFromObject(model);
            const center = new THREE.Vector3();
            scaledBox.getCenter(center);
            model.position.set(-center.x + 5.8, -scaledBox.min.y + 0.04, -center.z);

            proceduralRake.visible = false;
            trainGroup.add(model);
          },
          undefined,
          () => {
            // Keep upgraded procedural Vande Bharat rake on load error
          }
        );
      })
      .catch(() => {
        // Keep upgraded procedural Vande Bharat rake when no custom GLB is present
      });

    // Glowing Speed Light-Trails behind & beside the train
    const trailCount = 26;
    const trailPositions = new Float32Array(trailCount * 3);
    const trailSpeeds: number[] = [];
    for (let i = 0; i < trailCount; i++) {
      trailPositions[i * 3] = -2 + seededValue(i * 5 + 11) * 20;
      trailPositions[i * 3 + 1] = 0.18 + seededValue(i * 5 + 12) * 0.75;
      trailPositions[i * 3 + 2] = (seededValue(i * 5 + 13) - 0.5) * 1.4;
      trailSpeeds.push(4.5 + seededValue(i * 5 + 14) * 6.5);
    }
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.Float32BufferAttribute(trailPositions, 3));
    const trailTex = createGlowPlaneTexture(true);
    const trailMat = new THREE.PointsMaterial({
      map: trailTex,
      color: themeRef.current ? 0xf3d58d : 0x60a5fa,
      size: 0.48,
      transparent: true,
      opacity: themeRef.current ? 0.85 : 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const speedTrails = new THREE.Points(trailGeo, trailMat);
    viaductGroup.add(speedTrails);

    // Position headlamp point light relative to train nose
    headlampLight.position.set(-2.2, 0.4, 1.5);

    // Mouse parallax targets
    const pointer = { x: 0, y: 0 };
    const currentCamOffset = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // GSAP Train Glide Entrance & Continuous Cruise
    const gsapCtx = gsap.context(() => {
      if (reducedMotion) {
        trainGroup.position.x = 1.1;
        return;
      }

      gsap.fromTo(
        trainGroup.position,
        { x: 16.5 },
        {
          x: 1.05,
          duration: 2.4,
          ease: 'power3.out',
        }
      );

      gsap.to(trainGroup.position, {
        y: 0.035,
        duration: 1.6,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });

      gsap.to(flareSprite.scale, {
        x: 1.48,
        y: 1.48,
        duration: 1.3,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    });

    // Resize handling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Theme synchronization helper (smoothly adapts colors without rebuilding WebGL)
    let lastDark = themeRef.current;
    const syncThemeColors = (dark: boolean) => {
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(dark ? 0x060d1f : 0xf4f7fc);
      }
      skyUniforms.uTopColor.value.setHex(dark ? 0x060d1f : 0xf4f7fc);
      skyUniforms.uMidColor.value.setHex(dark ? 0x131e38 : 0xfbf3df);
      skyUniforms.uHorizonColor.value.setHex(dark ? 0x262642 : 0xf4e0ba);
      skyUniforms.uSunColor.value.setHex(dark ? 0xe8c166 : 0xfff7d6);
      skyUniforms.uSunIntensity.value = dark ? 0.42 : 0.92;

      starMat.opacity = dark ? 0.65 : 0;
      farMountains.mat.color.setHex(dark ? 0x1d2948 : 0xd5decb);
      midMountains.mat.color.setHex(dark ? 0x15203b : 0x9cb59f);
      waterMat.color.setHex(dark ? 0x121f3b : 0xb8ccc1);
      shimmerMat.opacity = dark ? 0.36 : 0.48;
      stoneMat.color.setHex(dark ? 0x26324d : 0x938270);
      catenaryMat.color.setHex(dark ? 0xe8c166 : 0x475569);

      fuselageMat.color.setHex(dark ? 0xe2e8f0 : 0xf8fafc);
      saffronLiveryMat.emissive.setHex(dark ? 0xc2410c : 0x9a3412);
      saffronLiveryMat.emissiveIntensity = dark ? 0.28 : 0.08;
      stripeMat.color.setHex(dark ? 0xe8c166 : 0x0b2559);
      stripeMat.emissive.setHex(dark ? 0xd4a338 : 0x0b2559);
      stripeMat.emissiveIntensity = dark ? 0.28 : 0.1;
      cabinWindowMat.color.setHex(dark ? 0xfde68a : 0x1e3a5f);
      cabinWindowMat.emissive.setHex(dark ? 0xfbbf24 : 0x93c5fd);
      cabinWindowMat.emissiveIntensity = dark ? 1.15 : 0.28;
      beamMat.opacity = dark ? 0.9 : 0.48;
      flareSprite.material.opacity = dark ? 0.98 : 0.8;
      trailMat.color.setHex(dark ? 0xf3d58d : 0x60a5fa);
      trailMat.opacity = dark ? 0.85 : 0.58;

      hemiLight.intensity = dark ? 0.95 : 1.35;
      sunLight.intensity = dark ? 1.55 : 2.4;
    };

    const timer = new THREE.Timer();
    timer.connect(document);

    const renderFrame = () => {
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();

      if (lastDark !== themeRef.current) {
        lastDark = themeRef.current;
        syncThemeColors(lastDark);
      }

      if (!reducedMotion) {
        // Subtle parallax camera damping
        currentCamOffset.x += (pointer.x * 0.42 - currentCamOffset.x) * 0.05;
        currentCamOffset.y += (-pointer.y * 0.18 - currentCamOffset.y) * 0.05;
        camera.position.set(-1.5 + currentCamOffset.x, 1.8 + currentCamOffset.y, 17.5);
        camera.lookAt(2.2 + currentCamOffset.x * 0.25, 0.55 + currentCamOffset.y * 0.25, 0);

        // Animate speed light trails streaming backward (+X) behind the train
        const posAttr = trailGeo.attributes.position;
        const arr = posAttr.array;
        for (let i = 0; i < trailCount; i++) {
          arr[i * 3] += trailSpeeds[i] * dt;
          if (arr[i * 3] > 21) {
            arr[i * 3] = trainGroup.position.x - 1.5 + seededValue(i + elapsed) * 2.5;
          }
        }
        posAttr.needsUpdate = true;

        // Subtle water shimmer pulse
        waterShimmer.scale.x = 1 + Math.sin(elapsed * 1.4) * 0.06;
      }

      renderer.render(scene, camera);
    };

    if (reducedMotion) {
      renderFrame();
    } else {
      renderer.setAnimationLoop(renderFrame);
    }

    const onMotionPrefChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        renderer.setAnimationLoop(null);
        renderFrame();
      } else {
        renderer.setAnimationLoop(renderFrame);
      }
    };
    motionMq.addEventListener('change', onMotionPrefChange);

    return () => {
      disposed = true;
      motionMq.removeEventListener('change', onMotionPrefChange);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', handleResize);
      resizeObserver.disconnect();
      gsapCtx.revert();
      timer.dispose();
      renderer.setAnimationLoop(null);

      scene.traverse((obj) => {
        if ('geometry' in obj && obj.geometry instanceof THREE.BufferGeometry) {
          obj.geometry.dispose();
        }
        if ('material' in obj && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            for (const val of Object.values(m)) {
              if (val instanceof THREE.Texture) {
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
      className="absolute inset-0 overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Fallback / Base Sky Gradient */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          isDark
            ? 'bg-gradient-to-br from-[#060D1F] via-[#0E1A33] to-[#13254D]'
            : 'bg-gradient-to-br from-[#F4F7FC] via-[#EAF0FA] to-[#FFF1E6]'
        }`}
      />

      {/* Optional Local Video Background (`public/videos/hero-train.mp4`) */}
      {hasVideo && !videoFailed ? (
        <video
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-right opacity-85"
          src="/videos/hero-train.mp4"
        />
      ) : (
        webglReady && (
          <div
            ref={containerRef}
            className="absolute inset-0 h-full w-full"
          />
        )
      )}

      {/* Left & bottom atmospheric scrims preserving crisp editorial headline contrast */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'bg-gradient-to-r from-[#060D1F] via-[#060D1F]/75 via-30% to-transparent'
            : 'bg-gradient-to-r from-[#F4F7FC] via-[#F4F7FC]/78 via-30% to-transparent'
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-28 ${
          isDark
            ? 'bg-gradient-to-t from-[#060D1F] to-transparent'
            : 'bg-gradient-to-t from-[#F4F7FC] to-transparent'
        }`}
      />
    </div>
  );
}

function createGlowPlaneTexture(isDark: boolean): THREE.CanvasTexture {
  return createRadialGlowTexture(
    isDark ? 'rgba(243, 213, 141, 0.95)' : 'rgba(255, 248, 220, 0.95)',
    isDark ? 'rgba(232, 193, 102, 0.3)' : 'rgba(245, 158, 11, 0.25)'
  );
}
