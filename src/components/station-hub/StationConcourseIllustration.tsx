'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';

interface StationConcourseIllustrationProps {
  isDark: boolean;
  stationCode: string;
}

function createBokehTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 247, 224, 0.95)');
    grad.addColorStop(0.55, 'rgba(232, 193, 102, 0.35)');
    grad.addColorStop(0.82, 'rgba(232, 193, 102, 0.18)');
    grad.addColorStop(1, 'rgba(232, 193, 102, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLightShaftTexture(): THREE.CanvasTexture {
  const width = 128;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const vert = ctx.createLinearGradient(0, 0, 0, height);
    vert.addColorStop(0, 'rgba(255, 245, 214, 0.85)');
    vert.addColorStop(0.55, 'rgba(247, 210, 150, 0.25)');
    vert.addColorStop(1, 'rgba(247, 210, 150, 0)');
    ctx.fillStyle = vert;
    ctx.fillRect(0, 0, width, height);

    ctx.globalCompositeOperation = 'destination-in';
    const horiz = ctx.createLinearGradient(0, 0, width, 0);
    horiz.addColorStop(0, 'rgba(0,0,0,0)');
    horiz.addColorStop(0.5, 'rgba(0,0,0,1)');
    horiz.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = horiz;
    ctx.fillRect(0, 0, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function seededValue(seed: number): number {
  const x = Math.sin(seed * 19.31 + 41.17) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Warm architectural hospitality concourse scene using Three.js + GSAP:
 * vaulted station glass arches, golden-hour volumetric light shafts, soft bokeh
 * reflections, and a blurred high-speed train gliding past the tall concourse windows.
 * Supports optional `public/videos/lounge-hero.mp4`.
 */
export function StationConcourseIllustration({
  isDark,
  stationCode,
}: StationConcourseIllustrationProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef(isDark);
  const [hasVideo, setHasVideo] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [webglReady, setWebglReady] = useState(true);

  themeRef.current = isDark;

  useEffect(() => {
    let active = true;
    fetch('/api/media/check?file=lounge-hero.mp4')
      .then((res) => (res.ok ? res.json() : { exists: false }))
      .then((data: { exists?: boolean }) => {
        if (active && data.exists) {
          setHasVideo(true);
        }
      })
      .catch(() => {
        // Keep Three.js architectural scene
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

    const width = container.clientWidth || 860;
    const height = container.clientHeight || 390;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(themeRef.current ? 0x0b1120 : 0xf6ece1, 0.032);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(-3.2, 1.35, 11.4);
    camera.lookAt(1.6, 1.2, -4);

    // Warm architectural lighting
    const hemiLight = new THREE.HemisphereLight(
      themeRef.current ? 0x293b63 : 0xfff5df,
      themeRef.current ? 0x0b1120 : 0xdcc8b2,
      themeRef.current ? 1.1 : 1.5
    );
    scene.add(hemiLight);

    const sunSpot = new THREE.DirectionalLight(0xfde6b8, themeRef.current ? 1.4 : 2.3);
    sunSpot.position.set(6, 9, 4);
    scene.add(sunSpot);

    const warmPendantLight = new THREE.PointLight(0xe8c166, 35, 16, 2);
    warmPendantLight.position.set(2.5, 3.8, 1.5);
    scene.add(warmPendantLight);

    // Polished Travertine / Obsidian Concourse Floor
    const floorMat = new THREE.MeshStandardMaterial({
      color: themeRef.current ? 0x10182b : 0xeadccf,
      roughness: 0.22,
      metalness: 0.28,
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 28), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(1, -1.35, -4);
    scene.add(floor);

    // Vaulted Heritage Station Glass Arches (Colonnade receding into depth)
    const archGroup = new THREE.Group();
    archGroup.position.set(1.5, -1.35, -1.5);
    scene.add(archGroup);

    const ribMat = new THREE.MeshStandardMaterial({
      color: themeRef.current ? 0xe8c166 : 0x8f6b47,
      roughness: 0.32,
      metalness: 0.72,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: themeRef.current ? 0x1d2c4d : 0xfff8eb,
      roughness: 0.18,
      metalness: 0.08,
      clearcoat: 0.9,
      transparent: true,
      opacity: themeRef.current ? 0.34 : 0.42,
    });

    const archGeo = new THREE.TorusGeometry(4.2, 0.11, 12, 40, Math.PI);
    const columnGeo = new THREE.CylinderGeometry(0.11, 0.14, 3.0, 12);

    for (let i = 0; i < 5; i++) {
      const zOffset = -i * 2.35;
      const arch = new THREE.Mesh(archGeo, ribMat);
      arch.position.set(0.6, 2.7, zOffset);
      archGroup.add(arch);

      const leftCol = new THREE.Mesh(columnGeo, ribMat);
      leftCol.position.set(-3.6, 1.35, zOffset);
      archGroup.add(leftCol);

      const rightCol = new THREE.Mesh(columnGeo, ribMat);
      rightCol.position.set(4.8, 1.35, zOffset);
      archGroup.add(rightCol);
    }

    // Back Arched Glass Clerestory Wall
    const glassWall = new THREE.Mesh(new THREE.PlaneGeometry(14, 8.5), glassMat);
    glassWall.position.set(1.8, 2.4, -10.5);
    scene.add(glassWall);

    // Mullion ribs across the tall glass wall
    const mullionGeo = new THREE.BoxGeometry(0.06, 8.5, 0.08);
    for (let mx = -3.2; mx <= 7.2; mx += 1.75) {
      const mullion = new THREE.Mesh(mullionGeo, ribMat);
      mullion.position.set(mx, 2.4, -10.42);
      scene.add(mullion);
    }
    const transomGeo = new THREE.BoxGeometry(14, 0.06, 0.08);
    for (const ty of [0.6, 2.8]) {
      const transom = new THREE.Mesh(transomGeo, ribMat);
      transom.position.set(1.8, ty, -10.42);
      scene.add(transom);
    }

    // Blurred High-Speed Train Gliding Past Outside the Tall Concourse Windows
    const outerTrainGroup = new THREE.Group();
    outerTrainGroup.position.set(14, -0.35, -13.2);
    scene.add(outerTrainGroup);

    const outerBodyMat = new THREE.MeshStandardMaterial({
      color: themeRef.current ? 0x64748b : 0xf8fafc,
      roughness: 0.4,
      metalness: 0.6,
      transparent: true,
      opacity: themeRef.current ? 0.65 : 0.78,
    });
    const outerWindowMat = new THREE.MeshBasicMaterial({
      color: themeRef.current ? 0xfbbf24 : 0xffe49e,
      transparent: true,
      opacity: themeRef.current ? 0.85 : 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const outerCoachGeo = new THREE.BoxGeometry(4.4, 1.15, 0.6);
    const outerStripGeo = new THREE.BoxGeometry(4.1, 0.28, 0.62);
    for (let c = 0; c < 4; c++) {
      const coach = new THREE.Mesh(outerCoachGeo, outerBodyMat);
      coach.position.set(c * 4.65, 0.58, 0);
      outerTrainGroup.add(coach);

      const glowStrip = new THREE.Mesh(outerStripGeo, outerWindowMat);
      glowStrip.position.set(c * 4.65, 0.72, 0.05);
      outerTrainGroup.add(glowStrip);
    }

    // Warm Volumetric Sunlight / Golden-Hour Light Shafts
    const shaftTex = createLightShaftTexture();
    const shaftMat = new THREE.MeshBasicMaterial({
      map: shaftTex,
      color: themeRef.current ? 0xf3d58d : 0xffe8b6,
      transparent: true,
      opacity: themeRef.current ? 0.28 : 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const shafts: THREE.Mesh[] = [];
    const shaftConfigs = [
      { x: 0.4, y: 2.2, z: -4.2, w: 3.1, h: 9.2, rz: -0.44 },
      { x: 2.9, y: 2.4, z: -6.0, w: 3.6, h: 9.8, rz: -0.42 },
      { x: 5.2, y: 2.3, z: -3.2, w: 2.5, h: 8.8, rz: -0.45 },
    ];
    for (const cfg of shaftConfigs) {
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(cfg.w, cfg.h), shaftMat);
      shaft.position.set(cfg.x, cfg.y, cfg.z);
      shaft.rotation.z = cfg.rz;
      shaft.rotation.y = -0.22;
      scene.add(shaft);
      shafts.push(shaft);
    }

    // Soft Bokeh Light Reflections floating in the golden-hour air
    const bokehCount = 42;
    const bokehPos = new Float32Array(bokehCount * 3);
    const bokehDrifts: number[] = [];
    for (let i = 0; i < bokehCount; i++) {
      bokehPos[i * 3] = -2.2 + seededValue(i * 4 + 1) * 10.5;
      bokehPos[i * 3 + 1] = -0.8 + seededValue(i * 4 + 2) * 5.2;
      bokehPos[i * 3 + 2] = -8.5 + seededValue(i * 4 + 3) * 8.0;
      bokehDrifts.push(0.08 + seededValue(i * 4 + 4) * 0.14);
    }
    const bokehGeo = new THREE.BufferGeometry();
    bokehGeo.setAttribute('position', new THREE.Float32BufferAttribute(bokehPos, 3));
    const bokehTex = createBokehTexture();
    const bokehMat = new THREE.PointsMaterial({
      map: bokehTex,
      color: themeRef.current ? 0xf3d58d : 0xf59e0b,
      size: 0.65,
      transparent: true,
      opacity: themeRef.current ? 0.68 : 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const bokehPoints = new THREE.Points(bokehGeo, bokehMat);
    scene.add(bokehPoints);

    // Mouse Parallax
    const pointer = { x: 0, y: 0 };
    const camOffset = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // GSAP Architectural Motion: Blurred train gliding past tall windows + subtle light shaft breathing
    const gsapCtx = gsap.context(() => {
      if (reducedMotion) {
        outerTrainGroup.position.x = -1.5;
        return;
      }

      gsap.fromTo(
        outerTrainGroup.position,
        { x: 16 },
        {
          x: -24,
          duration: 7.5,
          ease: 'power1.inOut',
          repeat: -1,
          repeatDelay: 2.2,
        }
      );

      gsap.to(shaftMat, {
        opacity: themeRef.current ? 0.35 : 0.56,
        duration: 3.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
    });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 860;
      const h = container.clientHeight || 390;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let lastDark = themeRef.current;
    const syncThemeColors = (dark: boolean) => {
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(dark ? 0x0b1120 : 0xf6ece1);
      }
      hemiLight.color.setHex(dark ? 0x293b63 : 0xfff5df);
      hemiLight.groundColor.setHex(dark ? 0x0b1120 : 0xdcc8b2);
      hemiLight.intensity = dark ? 1.1 : 1.5;
      sunSpot.intensity = dark ? 1.4 : 2.3;
      floorMat.color.setHex(dark ? 0x10182b : 0xeadccf);
      ribMat.color.setHex(dark ? 0xe8c166 : 0x8f6b47);
      glassMat.color.setHex(dark ? 0x1d2c4d : 0xfff8eb);
      glassMat.opacity = dark ? 0.34 : 0.42;
      outerBodyMat.color.setHex(dark ? 0x64748b : 0xf8fafc);
      outerBodyMat.opacity = dark ? 0.65 : 0.78;
      outerWindowMat.color.setHex(dark ? 0xfbbf24 : 0xffe49e);
      shaftMat.color.setHex(dark ? 0xf3d58d : 0xffe8b6);
      shaftMat.opacity = dark ? 0.28 : 0.48;
      bokehMat.color.setHex(dark ? 0xf3d58d : 0xf59e0b);
      bokehMat.opacity = dark ? 0.68 : 0.48;
    };

    const timer = new THREE.Timer();
    timer.connect(document);

    const renderFrame = () => {
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.05);

      if (lastDark !== themeRef.current) {
        lastDark = themeRef.current;
        syncThemeColors(lastDark);
      }

      if (!reducedMotion) {
        camOffset.x += (pointer.x * 0.38 - camOffset.x) * 0.05;
        camOffset.y += (-pointer.y * 0.15 - camOffset.y) * 0.05;
        camera.position.set(-3.2 + camOffset.x, 1.35 + camOffset.y, 11.4);
        camera.lookAt(1.6 + camOffset.x * 0.25, 1.2 + camOffset.y * 0.25, -4);

        const posAttr = bokehGeo.attributes.position;
        const arr = posAttr.array;
        for (let i = 0; i < bokehCount; i++) {
          arr[i * 3 + 1] += bokehDrifts[i] * dt;
          if (arr[i * 3 + 1] > 4.6) {
            arr[i * 3 + 1] = -0.8;
          }
        }
        posAttr.needsUpdate = true;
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
      aria-hidden="true"
      data-station-concourse={stationCode}
      className="pointer-events-none select-none relative h-full w-full overflow-hidden"
    >
      {/* Warm architectural base gradient */}
      <div
        className={`absolute inset-0 transition-colors duration-500 ${
          isDark
            ? 'bg-gradient-to-br from-[#0E172A] via-[#131D36] to-[#0B1120]'
            : 'bg-gradient-to-br from-[#F4F7FC] via-[#F7EFE4] to-[#EEDBC3]'
        }`}
      />

      {/* Optional Local Video Background (`public/videos/lounge-hero.mp4`) */}
      {hasVideo && !videoFailed ? (
        <video
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 h-full w-full object-cover opacity-85"
          src="/videos/lounge-hero.mp4"
        />
      ) : (
        webglReady && <div ref={containerRef} className="absolute inset-0 h-full w-full" />
      )}

      {/* Smooth horizontal & bottom fade into #F4F7FC / #0B1120 */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'bg-gradient-to-r from-[#0B1120] via-[#0B1120]/75 via-38% to-transparent'
            : 'bg-gradient-to-r from-[#F6ECE1] via-[#F6ECE1]/78 via-38% to-transparent'
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-16 ${
          isDark
            ? 'bg-gradient-to-t from-[#0B1120] to-transparent'
            : 'bg-gradient-to-t from-[#F4F7FC]/90 to-transparent'
        }`}
      />
    </div>
  );
}
