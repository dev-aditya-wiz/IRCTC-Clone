import * as THREE from 'three';

export interface CoachPbrTextures {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

export interface CoachSharedMaps {
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

export interface ViaductPbrTextures {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

export interface WindshieldTextures {
  map: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | [number, number, number, number]
) {
  const [tl, tr, br, bl] = Array.isArray(r) ? r : [r, r, r, r];
  ctx.beginPath();
  ctx.moveTo(x + tl, y);
  ctx.lineTo(x + w - tr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + tr);
  ctx.lineTo(x + w, y + h - br);
  ctx.quadraticCurveTo(x + w, y + h, x + w - br, y + h);
  ctx.lineTo(x + bl, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - bl);
  ctx.lineTo(x, y + tl);
  ctx.quadraticCurveTo(x, y, x + tl, y);
  ctx.closePath();
  ctx.fill();
}

function hashNoise(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/** Fast deterministic PRNG (Mulberry32) for pixel-buffer procedural noise */
function createFastRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeat = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = Math.min(4, Math.max(1, anisotropy));
  tex.needsUpdate = true;
  return tex;
}

function drawIndianRailwaysCrest(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strokeColor: string,
  fillColor: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = strokeColor;
  ctx.fillStyle = fillColor;
  ctx.lineWidth = 1.6;

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.32, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * radius * 0.34, Math.sin(a) * radius * 0.34);
    ctx.lineTo(Math.cos(a) * radius * 0.92, Math.sin(a) * radius * 0.92);
    ctx.stroke();
  }

  ctx.lineWidth = 1.8;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * (radius * 1.1), -radius * 0.28);
    ctx.lineTo(dir * (radius * 1.85), -radius * 0.28);
    ctx.moveTo(dir * (radius * 1.1), 0);
    ctx.lineTo(dir * (radius * 1.7), 0);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Generates synchronized procedural PBR maps (Albedo, Roughness, Bump, Emissive)
 * for Vande Bharat 2.0 coaches and lead driving trailer nose.
 *
 * Renders into a compact 1024x341 backing buffer (56% fewer pixels than 1536x512)
 * and supports sharing Roughness/Bump/Emissive maps across identical standard coaches.
 */
export function createCoachPbrTextures(
  coachCode: string,
  anisotropy: number,
  options?: { isLead?: boolean; sharedMaps?: CoachSharedMaps }
): CoachPbrTextures {
  const W = 1536;
  const H = 512;
  const SCALE = 2 / 3;
  const CW = Math.round(W * SCALE);
  const CH = Math.round(H * SCALE);
  const isLead = Boolean(options?.isLead);
  const shared = options?.sharedMaps;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = CW;
  albedoCanvas.height = CH;
  const aCtx = albedoCanvas.getContext('2d')!;
  aCtx.scale(SCALE, SCALE);

  const roughCanvas = shared ? null : document.createElement('canvas');
  if (roughCanvas) {
    roughCanvas.width = CW;
    roughCanvas.height = CH;
  }
  const rCtx = roughCanvas ? roughCanvas.getContext('2d')! : null;
  rCtx?.scale(SCALE, SCALE);

  const bumpCanvas = shared ? null : document.createElement('canvas');
  if (bumpCanvas) {
    bumpCanvas.width = CW;
    bumpCanvas.height = CH;
  }
  const bCtx = bumpCanvas ? bumpCanvas.getContext('2d')! : null;
  bCtx?.scale(SCALE, SCALE);

  const emissiveCanvas = shared ? null : document.createElement('canvas');
  if (emissiveCanvas) {
    emissiveCanvas.width = CW;
    emissiveCanvas.height = CH;
  }
  const eCtx = emissiveCanvas ? emissiveCanvas.getContext('2d')! : null;
  eCtx?.scale(SCALE, SCALE);

  if (rCtx) {
    rCtx.fillStyle = 'rgb(64, 64, 64)';
    rCtx.fillRect(0, 0, W, H);
  }
  if (bCtx) {
    bCtx.fillStyle = 'rgb(128, 128, 128)';
    bCtx.fillRect(0, 0, W, H);
  }
  if (eCtx) {
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, W, H);
  }

  // 1. Metallic Pearl-White / Titanium-Silver Base Fuselage Gradient
  const bodyGrad = aCtx.createLinearGradient(0, 0, 0, H);
  bodyGrad.addColorStop(0.0, '#D4DCE7');
  bodyGrad.addColorStop(0.14, '#EEF2F8');
  bodyGrad.addColorStop(0.35, '#F8FAFC');
  bodyGrad.addColorStop(0.7, '#E8EEF6');
  bodyGrad.addColorStop(0.87, '#CBD5E1');
  bodyGrad.addColorStop(1.0, '#94A3B8');
  aCtx.fillStyle = bodyGrad;
  aCtx.fillRect(0, 0, W, H);

  // Brushed titanium horizontal micro-grain
  const rng = createFastRng(isLead ? 101 : 202);
  for (let i = 0; i < 240; i++) {
    const sy = Math.floor(rng() * (H - 72));
    const sx = Math.floor(rng() * W);
    const len = 60 + rng() * 260;
    const bright = rng() > 0.5;
    aCtx.fillStyle = bright ? 'rgba(255,255,255,0.16)' : 'rgba(100,116,139,0.08)';
    aCtx.fillRect(sx, sy, len, 1.2);

    if (rCtx) {
      rCtx.fillStyle = bright ? 'rgba(48,48,48,0.22)' : 'rgba(84,84,84,0.22)';
      rCtx.fillRect(sx, sy, len, 1.2);
    }
    if (bCtx) {
      bCtx.fillStyle = bright ? 'rgba(138,138,138,0.35)' : 'rgba(118,118,118,0.35)';
      bCtx.fillRect(sx, sy, len, 1);
    }
  }

  // 2. Roof crown subtle metallic ribbing
  aCtx.fillStyle = '#CBD5E1';
  aCtx.fillRect(0, 0, W, 62);
  if (rCtx) {
    rCtx.fillStyle = 'rgb(88, 88, 88)';
    rCtx.fillRect(0, 0, W, 62);
  }
  for (let rx = 48; rx < W; rx += 96) {
    aCtx.fillStyle = 'rgba(30, 41, 59, 0.14)';
    aCtx.fillRect(rx, 8, 3, 48);
    if (bCtx) {
      bCtx.fillStyle = 'rgb(165, 165, 165)';
      bCtx.fillRect(rx, 8, 4, 48);
    }
  }

  // 3. Lower Charcoal Slate (#1E293B) Valance Skirt
  aCtx.fillStyle = '#1E293B';
  aCtx.fillRect(0, 434, W, H - 434);
  if (rCtx) {
    rCtx.fillStyle = 'rgb(155, 155, 155)';
    rCtx.fillRect(0, 434, W, H - 434);
  }

  aCtx.fillStyle = '#64748B';
  aCtx.fillRect(0, 428, W, 6);

  // 4. Vande Bharat 2.0 Saffron-Orange + Charcoal Slate Racing Stripes
  const stripeStartX = isLead ? Math.floor(W * 0.1) : 0;

  const upperSaffron = aCtx.createLinearGradient(0, 108, W, 122);
  upperSaffron.addColorStop(0, '#EA580C');
  upperSaffron.addColorStop(0.5, '#F97316');
  upperSaffron.addColorStop(1, '#EA580C');
  aCtx.fillStyle = upperSaffron;
  if (isLead) {
    aCtx.beginPath();
    aCtx.moveTo(W * 0.24, 118);
    aCtx.quadraticCurveTo(W * 0.34, 106, W * 0.44, 106);
    aCtx.lineTo(W, 106);
    aCtx.lineTo(W, 120);
    aCtx.lineTo(W * 0.24, 120);
    aCtx.closePath();
    aCtx.fill();
  } else {
    aCtx.fillRect(0, 106, W, 14);
  }

  const mainSaffron = aCtx.createLinearGradient(0, 276, 0, 356);
  mainSaffron.addColorStop(0, '#F97316');
  mainSaffron.addColorStop(0.52, '#EA580C');
  mainSaffron.addColorStop(1, '#C2410C');

  aCtx.save();
  aCtx.fillStyle = mainSaffron;
  aCtx.beginPath();
  if (isLead) {
    aCtx.moveTo(stripeStartX * 0.45, 368);
    aCtx.quadraticCurveTo(W * 0.18, 304, W * 0.36, 282);
    aCtx.lineTo(W, 282);
    aCtx.lineTo(W, 352);
    aCtx.lineTo(W * 0.32, 352);
    aCtx.quadraticCurveTo(W * 0.16, 358, stripeStartX * 0.45, 384);
  } else {
    aCtx.rect(0, 282, W, 70);
  }
  aCtx.closePath();
  aCtx.fill();

  aCtx.fillStyle = '#1E293B';
  aCtx.beginPath();
  if (isLead) {
    aCtx.moveTo(stripeStartX * 0.45, 382);
    aCtx.quadraticCurveTo(W * 0.18, 356, W * 0.32, 352);
    aCtx.lineTo(W, 352);
    aCtx.lineTo(W, 372);
    aCtx.lineTo(W * 0.3, 372);
    aCtx.quadraticCurveTo(W * 0.16, 378, stripeStartX * 0.45, 396);
  } else {
    aCtx.rect(0, 352, W, 20);
  }
  aCtx.closePath();
  aCtx.fill();

  aCtx.fillStyle = '#94A3B8';
  aCtx.fillRect(isLead ? W * 0.32 : 0, 372, W, 4);
  aCtx.restore();

  if (rCtx) {
    rCtx.fillStyle = 'rgb(46, 46, 46)';
    rCtx.fillRect(isLead ? W * 0.25 : 0, 282, W, 70);
  }

  // 5. Panel Seam Lines, Ambient Occlusion Creases & Rivet Relief
  const roofCrease = aCtx.createLinearGradient(0, 56, 0, 76);
  roofCrease.addColorStop(0, 'rgba(15, 23, 42, 0.24)');
  roofCrease.addColorStop(1, 'rgba(15, 23, 42, 0)');
  aCtx.fillStyle = roofCrease;
  aCtx.fillRect(0, 56, W, 20);

  const skirtShadow = aCtx.createLinearGradient(0, 408, 0, 442);
  skirtShadow.addColorStop(0, 'rgba(15, 23, 42, 0)');
  skirtShadow.addColorStop(0.7, 'rgba(15, 23, 42, 0.28)');
  skirtShadow.addColorStop(1, 'rgba(2, 6, 23, 0.42)');
  aCtx.fillStyle = skirtShadow;
  aCtx.fillRect(0, 408, W, 34);

  const seamPositions = isLead
    ? [560, 720, 880, 1040, 1200, 1360, 1490]
    : [46, 190, 350, 510, 670, 830, 990, 1150, 1310, 1490];

  for (const sx of seamPositions) {
    aCtx.fillStyle = 'rgba(15, 23, 42, 0.36)';
    aCtx.fillRect(sx, 64, 2.6, 366);
    aCtx.fillStyle = 'rgba(255, 255, 255, 0.52)';
    aCtx.fillRect(sx + 2.6, 64, 1.8, 366);

    if (bCtx) {
      bCtx.fillStyle = 'rgb(42, 42, 42)';
      bCtx.fillRect(sx, 64, 3.2, 366);
    }

    for (let ry = 76; ry <= 416; ry += 20) {
      if (ry > 122 && ry < 276) continue;
      for (const rxOffset of [-7, 8]) {
        aCtx.fillStyle = 'rgba(71, 85, 105, 0.58)';
        aCtx.fillRect(sx + rxOffset - 1.5, ry - 1.5, 3, 3);
        if (bCtx) {
          bCtx.fillStyle = 'rgb(212, 212, 212)';
          bCtx.fillRect(sx + rxOffset - 2, ry - 2, 4, 4);
        }
      }
    }
  }

  // 6. Recessed Smoked-Glass Panoramic Windows + Mullions + Cabin Depth
  const winStartX = isLead ? 600 : 148;
  const winEndX = isLead ? 1420 : 1388;
  const winY = 128;
  const winH = 142;

  aCtx.fillStyle = '#070D1A';
  aCtx.fillRect(winStartX - 10, winY - 5, winEndX - winStartX + 20, winH + 10);
  aCtx.fillStyle = 'rgba(226, 232, 240, 0.35)';
  aCtx.fillRect(winStartX - 10, winY + winH + 4, winEndX - winStartX + 20, 2.5);
  if (rCtx) {
    rCtx.fillStyle = 'rgb(12, 12, 12)';
    rCtx.fillRect(winStartX - 10, winY - 5, winEndX - winStartX + 20, winH + 10);
  }
  if (bCtx) {
    bCtx.fillStyle = 'rgb(64, 64, 64)';
    bCtx.fillRect(winStartX - 10, winY - 5, winEndX - winStartX + 20, winH + 10);
  }

  const bayCount = isLead ? 5 : 7;
  const totalWinW = winEndX - winStartX;
  const bayW = totalWinW / bayCount;

  for (let b = 0; b < bayCount; b++) {
    const bx = winStartX + b * bayW;
    const bw = bayW - 14;
    const px = bx + 7;
    const py = winY + 6;
    const ph = winH - 12;

    const glassGrad = aCtx.createLinearGradient(px, py, px, py + ph);
    glassGrad.addColorStop(0.0, '#070E1E');
    glassGrad.addColorStop(0.28, '#102340');
    glassGrad.addColorStop(0.68, '#1A3459');
    glassGrad.addColorStop(1.0, '#091326');
    aCtx.fillStyle = glassGrad;
    aCtx.fillRect(px, py, bw, ph);

    aCtx.fillStyle = 'rgba(203, 213, 225, 0.14)';
    aCtx.fillRect(px + 4, py + ph * 0.22, bw - 8, 4);

    aCtx.fillStyle = 'rgba(9, 17, 34, 0.82)';
    for (let s = 0; s < 3; s++) {
      const seatX = px + 14 + s * (bw / 3.1);
      fillRoundedRect(aCtx, seatX, py + ph * 0.44, bw * 0.21, ph * 0.56, [7, 7, 0, 0]);
    }

    if (eCtx) {
      const warmCeiling = eCtx.createLinearGradient(px, py, px, py + ph);
      warmCeiling.addColorStop(0.0, 'rgba(255, 248, 220, 0.98)');
      warmCeiling.addColorStop(0.18, 'rgba(253, 224, 130, 0.72)');
      warmCeiling.addColorStop(0.55, 'rgba(245, 158, 11, 0.34)');
      warmCeiling.addColorStop(1.0, 'rgba(30, 41, 59, 0.04)');
      eCtx.fillStyle = warmCeiling;
      eCtx.fillRect(px + 2, py + 2, bw - 4, ph - 4);

      eCtx.fillStyle = 'rgba(10, 14, 24, 0.72)';
      for (let s = 0; s < 3; s++) {
        const seatX = px + 14 + s * (bw / 3.1);
        fillRoundedRect(eCtx, seatX, py + ph * 0.47, bw * 0.2, ph * 0.53, [7, 7, 0, 0]);
      }
    }

    const reflGrad = aCtx.createLinearGradient(px, py, px + bw * 0.75, py + ph);
    reflGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
    reflGrad.addColorStop(0.4, 'rgba(226, 232, 240, 0.18)');
    reflGrad.addColorStop(0.52, 'rgba(255, 255, 255, 0.3)');
    reflGrad.addColorStop(0.66, 'rgba(226, 232, 240, 0.05)');
    reflGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
    aCtx.fillStyle = reflGrad;
    aCtx.fillRect(px, py, bw, ph);

    aCtx.fillStyle = '#0F172A';
    aCtx.fillRect(bx - 5, winY, 13, winH);
    aCtx.fillStyle = '#94A3B8';
    aCtx.fillRect(bx, winY + 2, 3, winH - 4);
    if (rCtx) {
      rCtx.fillStyle = 'rgb(70, 70, 70)';
      rCtx.fillRect(bx - 5, winY, 13, winH);
    }
    if (bCtx) {
      bCtx.fillStyle = 'rgb(184, 184, 184)';
      bCtx.fillRect(bx - 5, winY, 13, winH);
    }
  }

  // 7. Automatic Plug Doors
  const doorXs = isLead ? [1442] : [48, 1408];
  for (const dx of doorXs) {
    const dw = 82;
    const dy = 120;
    const dh = 304;

    aCtx.fillStyle = '#E2E8F0';
    aCtx.fillRect(dx, dy, dw, dh);
    aCtx.strokeStyle = '#1E293B';
    aCtx.lineWidth = 4;
    aCtx.strokeRect(dx, dy, dw, dh);

    aCtx.fillStyle = '#EA580C';
    aCtx.fillRect(dx + 2, 282, dw - 4, 70);
    aCtx.fillStyle = '#1E293B';
    aCtx.fillRect(dx + 2, 352, dw - 4, 20);

    aCtx.fillStyle = '#0F172A';
    aCtx.fillRect(dx + dw / 2 - 2, dy + 4, 4, dh - 8);
    if (bCtx) {
      bCtx.fillStyle = 'rgb(70, 70, 70)';
      bCtx.strokeRect(dx, dy, dw, dh);
      bCtx.fillRect(dx + dw / 2 - 2, dy + 4, 4, dh - 8);
    }

    aCtx.fillStyle = '#0B1528';
    fillRoundedRect(aCtx, dx + 18, dy + 16, dw - 36, 118, 10);
    if (rCtx) {
      rCtx.fillStyle = 'rgb(16, 16, 16)';
      fillRoundedRect(rCtx, dx + 18, dy + 16, dw - 36, 118, 10);
    }
    if (eCtx) {
      eCtx.fillStyle = 'rgba(253, 224, 130, 0.38)';
      fillRoundedRect(eCtx, dx + 21, dy + 19, dw - 42, 112, 8);
    }

    aCtx.fillStyle = '#10B981';
    aCtx.beginPath();
    aCtx.arc(dx + dw / 2, dy + 146, 3.5, 0, Math.PI * 2);
    aCtx.fill();
    if (eCtx) {
      eCtx.fillStyle = '#34D399';
      eCtx.beginPath();
      eCtx.arc(dx + dw / 2, dy + 146, 3.5, 0, Math.PI * 2);
      eCtx.fill();
    }
  }

  // 8. Lead Coach Cockpit Visor Blend on Side Texture
  if (isLead) {
    aCtx.fillStyle = '#081020';
    aCtx.beginPath();
    aCtx.moveTo(W * 0.25, 116);
    aCtx.quadraticCurveTo(W * 0.33, 106, W * 0.39, 106);
    aCtx.lineTo(W * 0.39, 250);
    aCtx.lineTo(W * 0.23, 250);
    aCtx.closePath();
    aCtx.fill();
    if (rCtx) {
      rCtx.fillStyle = 'rgb(12, 12, 12)';
      rCtx.fillRect(W * 0.22, 106, W * 0.18, 146);
    }
  }

  // 9. Side Typography: "VANDE BHARAT EXPRESS" + Coach Badge + Crest
  aCtx.save();
  aCtx.fillStyle = '#0B2559';
  aCtx.font = '900 28px Inter, system-ui, -apple-system, sans-serif';
  aCtx.textBaseline = 'middle';
  const titleX = isLead ? 700 : 265;
  aCtx.fillText('V A N D E   B H A R A T   E X P R E S S', titleX, 86);

  drawIndianRailwaysCrest(aCtx, titleX - 42, 86, 15, '#EA580C', '#0B2559');

  drawIndianRailwaysCrest(aCtx, isLead ? 700 : 228, 401, 14, '#1E293B', '#EA580C');
  aCtx.fillStyle = '#1E293B';
  aCtx.font = '800 18px ui-monospace, SFMono-Regular, monospace';
  aCtx.fillText(
    isLead ? '22436 · NDLS — BSB' : `IR · ${coachCode} · CHAIR CAR`,
    isLead ? 734 : 264,
    401
  );

  const badgeX = isLead ? 1318 : 1278;
  const badgeY = 381;
  aCtx.fillStyle = coachCode === 'EC' ? '#0B2559' : '#EA580C';
  fillRoundedRect(aCtx, badgeX, badgeY, 76, 38, 8);
  aCtx.fillStyle = '#FFFFFF';
  aCtx.font = '900 23px Inter, system-ui, sans-serif';
  aCtx.textAlign = 'center';
  aCtx.fillText(coachCode, badgeX + 38, badgeY + 20);
  aCtx.restore();

  return {
    map: configureTexture(albedoCanvas, true, anisotropy),
    roughnessMap: shared ? shared.roughnessMap : configureTexture(roughCanvas!, false, anisotropy),
    bumpMap: shared ? shared.bumpMap : configureTexture(bumpCanvas!, false, anisotropy),
    emissiveMap: shared ? shared.emissiveMap : configureTexture(emissiveCanvas!, true, anisotropy),
  };
}

/**
 * Generates tiled concrete viaduct PBR maps (512x256, repeated 6x1) using direct
 * ImageData pixel-buffer writes for <3ms mount time with full formwork & weathering detail.
 */
export function createViaductPbrTextures(anisotropy: number): ViaductPbrTextures {
  const W = 512;
  const H = 256;

  const albedo = document.createElement('canvas');
  albedo.width = W;
  albedo.height = H;
  const aCtx = albedo.getContext('2d')!;

  const rough = document.createElement('canvas');
  rough.width = W;
  rough.height = H;
  const rCtx = rough.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = W;
  bump.height = H;
  const bCtx = bump.getContext('2d')!;

  // Write concrete gradient, formwork board bands & dense aggregate directly to ImageData
  const aImg = aCtx.createImageData(W, H);
  const rImg = rCtx.createImageData(W, H);
  const bImg = bCtx.createImageData(W, H);
  const aData = aImg.data;
  const rData = rImg.data;
  const bData = bImg.data;

  const rng = createFastRng(4099);
  const rowOffsets = [6, -5, 4, -6];

  for (let y = 0; y < H; y++) {
    const t = y / H;
    const bandShift = rowOffsets[(y >> 6) & 3];
    const baseR = 166 - t * 46 + bandShift;
    const baseG = 174 - t * 44 + bandShift;
    const baseB = 186 - t * 41 + bandShift;

    for (let x = 0; x < W; x++) {
      const idx = (y * W + x) << 2;
      const n1 = (rng() - 0.5) * 34;
      const pit = rng() > 0.94 ? -28 : 0;
      const delta = n1 + pit;

      aData[idx] = Math.max(0, Math.min(255, baseR + delta));
      aData[idx + 1] = Math.max(0, Math.min(255, baseG + delta));
      aData[idx + 2] = Math.max(0, Math.min(255, baseB + delta));
      aData[idx + 3] = 255;

      const bVal = Math.max(0, Math.min(255, 128 + n1 * 1.9 + pit * 1.6));
      bData[idx] = bVal;
      bData[idx + 1] = bVal;
      bData[idx + 2] = bVal;
      bData[idx + 3] = 255;

      const rVal = Math.max(165, Math.min(248, 214 + n1 * 0.9));
      rData[idx] = rVal;
      rData[idx + 1] = rVal;
      rData[idx + 2] = rVal;
      rData[idx + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  // Precast vertical & horizontal formwork panel joints
  for (let jx = 0; jx < W; jx += 64) {
    aCtx.fillStyle = 'rgba(15, 23, 42, 0.42)';
    aCtx.fillRect(jx, 0, 2, H);
    aCtx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    aCtx.fillRect(jx + 2, 0, 1.2, H);
    bCtx.fillStyle = 'rgb(36, 36, 36)';
    bCtx.fillRect(jx, 0, 2.5, H);
  }
  for (let jy = 64; jy < H; jy += 64) {
    aCtx.fillStyle = 'rgba(15, 23, 42, 0.34)';
    aCtx.fillRect(0, jy, W, 1.8);
    aCtx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    aCtx.fillRect(0, jy + 1.8, W, 1);
    bCtx.fillStyle = 'rgb(44, 44, 44)';
    bCtx.fillRect(0, jy, W, 2.2);
  }

  // Architectural concrete formwork tie-rod cones in clean rows
  for (let jx = 16; jx < W; jx += 32) {
    for (let jy = 21; jy < H; jy += 64) {
      aCtx.fillStyle = 'rgba(15, 23, 42, 0.5)';
      aCtx.beginPath();
      aCtx.arc(jx, jy, 2.2, 0, Math.PI * 2);
      aCtx.fill();
      bCtx.fillStyle = 'rgb(28, 28, 28)';
      bCtx.beginPath();
      bCtx.arc(jx, jy, 2.6, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  // Vertical alpine rainwater & mineral weathering streaks from top cornice
  for (let i = 0; i < 36; i++) {
    const sx = rng() * W;
    const sw = 3 + rng() * 14;
    const sh = 64 + rng() * 170;
    const streakGrad = aCtx.createLinearGradient(sx, 0, sx, sh);
    streakGrad.addColorStop(0.0, 'rgba(18, 26, 36, 0.38)');
    streakGrad.addColorStop(0.45, 'rgba(24, 34, 42, 0.16)');
    streakGrad.addColorStop(1.0, 'rgba(24, 34, 42, 0)');
    aCtx.fillStyle = streakGrad;
    aCtx.fillRect(sx, 0, sw, sh);

    rCtx.fillStyle = 'rgba(150, 150, 150, 0.25)';
    rCtx.fillRect(sx, 0, sw, sh * 0.6);
  }

  const map = configureTexture(albedo, true, anisotropy, true);
  map.repeat.set(6, 1);

  const roughnessMap = configureTexture(rough, false, anisotropy, true);
  roughnessMap.repeat.set(6, 1);

  const bumpMap = configureTexture(bump, false, anisotropy, true);
  bumpMap.repeat.set(6, 1);

  return { map, roughnessMap, bumpMap };
}

/**
 * Generates weathered ashlar stone-masonry PBR maps (kept for optional stone viaducts).
 */
export function createStoneArchPbrTextures(anisotropy: number): ViaductPbrTextures {
  const W = 512;
  const H = 512;

  const albedo = document.createElement('canvas');
  albedo.width = W;
  albedo.height = H;
  const aCtx = albedo.getContext('2d')!;

  const rough = document.createElement('canvas');
  rough.width = W;
  rough.height = H;
  const rCtx = rough.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = W;
  bump.height = H;
  const bCtx = bump.getContext('2d')!;

  aCtx.fillStyle = '#47505E';
  aCtx.fillRect(0, 0, W, H);
  rCtx.fillStyle = 'rgb(240, 240, 240)';
  rCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = 'rgb(42, 42, 42)';
  bCtx.fillRect(0, 0, W, H);

  const rows = 16;
  const rowH = H / rows;
  const mortar = 2.5;

  for (let row = 0; row < rows; row++) {
    const cols = 6 + (row % 2);
    const colW = W / cols;
    const xOffset = (row % 2) * (colW * 0.45);

    for (let col = -1; col <= cols; col++) {
      const bx = col * colW + xOffset;
      const by = row * rowH;
      const bw = colW - mortar;
      const bh = rowH - mortar;

      const seed = row * 31 + col * 17;
      const tone = 132 + Math.floor(hashNoise(seed, 1) * 44);
      const warm = Math.floor((hashNoise(seed, 2) - 0.35) * 18);
      const rCol = Math.min(220, Math.max(85, tone + warm));
      const gCol = Math.min(215, Math.max(85, tone + Math.floor(warm * 0.55)));
      const bCol = Math.min(210, Math.max(82, tone - Math.floor(warm * 0.35)));

      aCtx.fillStyle = `rgb(${rCol}, ${gCol}, ${bCol})`;
      aCtx.fillRect(bx + mortar * 0.5, by + mortar * 0.5, bw, bh);

      const rVal = 185 + Math.floor(hashNoise(seed, 3) * 45);
      rCtx.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
      rCtx.fillRect(bx + mortar * 0.5, by + mortar * 0.5, bw, bh);

      const bVal = 158 + Math.floor(hashNoise(seed, 4) * 52);
      bCtx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`;
      bCtx.fillRect(bx + mortar * 0.5 + 1, by + mortar * 0.5 + 1, bw - 2, bh - 2);
    }
  }

  const map = configureTexture(albedo, true, anisotropy, true);
  map.repeat.set(1.6, 1.6);

  const roughnessMap = configureTexture(rough, false, anisotropy, true);
  roughnessMap.repeat.set(1.6, 1.6);

  const bumpMap = configureTexture(bump, false, anisotropy, true);
  bumpMap.repeat.set(1.6, 1.6);

  return { map, roughnessMap, bumpMap };
}

/**
 * Generates crushed dark-granite railway ballast gravel PBR maps (256x256, repeated 18x2)
 * using direct ImageData pixel-buffer writes for <1ms mount time.
 */
export function createBallastPbrTextures(anisotropy: number): ViaductPbrTextures {
  const W = 256;
  const H = 256;

  const albedo = document.createElement('canvas');
  albedo.width = W;
  albedo.height = H;
  const aCtx = albedo.getContext('2d')!;

  const rough = document.createElement('canvas');
  rough.width = W;
  rough.height = H;
  const rCtx = rough.getContext('2d')!;

  const bump = document.createElement('canvas');
  bump.width = W;
  bump.height = H;
  const bCtx = bump.getContext('2d')!;

  const aImg = aCtx.createImageData(W, H);
  const rImg = rCtx.createImageData(W, H);
  const bImg = bCtx.createImageData(W, H);
  const aData = aImg.data;
  const rData = rImg.data;
  const bData = bImg.data;

  const rng = createFastRng(9127);

  // Write 2x2 gravel stone clusters for crisp ballast scale at 18x2 repeat
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      const base = 54 + Math.floor(rng() * 72);
      const warm = Math.floor((rng() - 0.4) * 14);
      const rCol = Math.max(0, Math.min(255, base + warm));
      const gCol = Math.max(0, Math.min(255, base + Math.floor(warm * 0.4)));
      const bCol = Math.max(0, Math.min(255, base - 4));
      const bVal = 72 + Math.floor(rng() * 158);
      const rVal = 218 + Math.floor(rng() * 32);

      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const idx = ((y + dy) * W + (x + dx)) << 2;
          aData[idx] = rCol;
          aData[idx + 1] = gCol;
          aData[idx + 2] = bCol;
          aData[idx + 3] = 255;

          bData[idx] = bVal;
          bData[idx + 1] = bVal;
          bData[idx + 2] = bVal;
          bData[idx + 3] = 255;

          rData[idx] = rVal;
          rData[idx + 1] = rVal;
          rData[idx + 2] = rVal;
          rData[idx + 3] = 255;
        }
      }
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = configureTexture(albedo, true, anisotropy, true);
  map.repeat.set(18, 2);

  const roughnessMap = configureTexture(rough, false, anisotropy, true);
  roughnessMap.repeat.set(18, 2);

  const bumpMap = configureTexture(bump, false, anisotropy, true);
  bumpMap.repeat.set(18, 2);

  return { map, roughnessMap, bumpMap };
}

/**
 * Generates wrap-around cockpit windshield texture with subtle wiper arms,
 * sky reflection streak, and faint cockpit instrument glow.
 */
export function createWindshieldTextures(anisotropy: number): WindshieldTextures {
  const W = 512;
  const H = 256;

  const albedo = document.createElement('canvas');
  albedo.width = W;
  albedo.height = H;
  const aCtx = albedo.getContext('2d')!;

  const emissive = document.createElement('canvas');
  emissive.width = W;
  emissive.height = H;
  const eCtx = emissive.getContext('2d')!;

  const baseGrad = aCtx.createLinearGradient(0, 0, 0, H);
  baseGrad.addColorStop(0, '#040914');
  baseGrad.addColorStop(0.55, '#091529');
  baseGrad.addColorStop(1, '#030711');
  aCtx.fillStyle = baseGrad;
  aCtx.fillRect(0, 0, W, H);

  const streak = aCtx.createLinearGradient(40, 0, 340, H);
  streak.addColorStop(0.0, 'rgba(255,255,255,0)');
  streak.addColorStop(0.45, 'rgba(186,230,253,0.14)');
  streak.addColorStop(0.52, 'rgba(255,255,255,0.28)');
  streak.addColorStop(0.62, 'rgba(186,230,253,0.05)');
  streak.addColorStop(1.0, 'rgba(255,255,255,0)');
  aCtx.fillStyle = streak;
  aCtx.fillRect(0, 0, W, H);

  aCtx.strokeStyle = '#1E293B';
  aCtx.lineWidth = 5;
  aCtx.lineCap = 'round';
  aCtx.beginPath();
  aCtx.moveTo(118, H - 14);
  aCtx.lineTo(222, H - 96);
  aCtx.moveTo(318, H - 14);
  aCtx.lineTo(410, H - 88);
  aCtx.stroke();

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, W, H);
  const hudGrad = eCtx.createRadialGradient(W * 0.5, H * 0.85, 6, W * 0.5, H * 0.85, 110);
  hudGrad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
  hudGrad.addColorStop(0.5, 'rgba(245, 196, 81, 0.18)');
  hudGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  eCtx.fillStyle = hudGrad;
  eCtx.fillRect(0, 0, W, H);

  return {
    map: configureTexture(albedo, true, anisotropy),
    emissiveMap: configureTexture(emissive, true, anisotropy),
  };
}
