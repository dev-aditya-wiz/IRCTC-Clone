import * as THREE from 'three';

/**
 * Shared coach cross-section perimeter points (counter-clockwise when viewed from +X,
 * starting at bottom-right +Z -> up +Z wall -> roof crown -> down -Z wall -> underbelly).
 * Guarantees seamless alignment between the lead driving trailer and trailing coaches.
 */
const BASE_PROFILE: ReadonlyArray<[number, number]> = [
  [0.43, 0.14],
  [0.47, 0.24],
  [0.495, 0.38],
  [0.495, 0.58],
  [0.482, 0.78],
  [0.452, 0.89],
  [0.37, 0.965],
  [0.21, 1.005],
  [0.0, 1.015],
  [-0.21, 1.005],
  [-0.37, 0.965],
  [-0.452, 0.89],
  [-0.482, 0.78],
  [-0.495, 0.58],
  [-0.495, 0.38],
  [-0.47, 0.24],
  [-0.43, 0.14],
  [0.0, 0.14],
  [0.43, 0.14],
];

function buildLoftedBufferGeometry(
  stations: Array<{ x: number; wScale: number; hScale: number; yBase: number }>,
  xMin: number,
  xMax: number
): THREE.BufferGeometry {
  const ringCount = BASE_PROFILE.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const yMin = 0.14;
  const yMax = 1.015;

  for (let i = 0; i < stations.length; i++) {
    const st = stations[i];
    const u = Math.max(0, Math.min(1, (st.x - xMin) / (xMax - xMin)));

    for (let j = 0; j < ringCount; j++) {
      const [pz, py] = BASE_PROFILE[j];
      const z = pz * st.wScale;
      const y = st.yBase + (py - yMin) * st.hScale;
      positions.push(st.x, y, z);

      // Map v across height [0..1] for crisp side livery & roof alignment
      const v = Math.max(0, Math.min(1, (py - yMin) / (yMax - yMin)));
      uvs.push(u, v);
    }
  }

  for (let i = 0; i < stations.length - 1; i++) {
    for (let j = 0; j < ringCount - 1; j++) {
      const v00 = i * ringCount + j;
      const v10 = (i + 1) * ringCount + j;
      const v01 = i * ringCount + (j + 1);
      const v11 = (i + 1) * ringCount + (j + 1);

      indices.push(v00, v10, v11);
      indices.push(v00, v11, v01);
    }
  }

  // Close front nose tip cap (at station 0) & rear cap (at last station)
  const frontCenterIdx = positions.length / 3;
  const s0 = stations[0];
  positions.push(s0.x - 0.04, s0.yBase + 0.09 * s0.hScale, 0);
  uvs.push(0, 0.15);
  for (let j = 0; j < ringCount - 1; j++) {
    indices.push(frontCenterIdx, j + 1, j);
  }

  const lastOffset = (stations.length - 1) * ringCount;
  const sLast = stations[stations.length - 1];
  const backCenterIdx = positions.length / 3;
  positions.push(sLast.x, sLast.yBase + 0.45 * sLast.hScale, 0);
  uvs.push(1, 0.5);
  for (let j = 0; j < ringCount - 1; j++) {
    indices.push(backCenterIdx, lastOffset + j, lastOffset + j + 1);
  }

  return convertIndexedToNonIndexed(positions, uvs, indices);
}

/**
 * Expands indexed triangles into non-indexed BufferGeometry so `setIndex` isn't required
 * on custom `three.d.ts` typings while preserving smooth normals via shared vertex averaging
 * or indexed-free clean geometry. Wait — let's compute smooth vertex normals BEFORE expanding!
 */
function convertIndexedToNonIndexed(
  positions: number[],
  uvs: number[],
  indices: number[]
): THREE.BufferGeometry {
  const vCount = positions.length / 3;
  const normals = new Float32Array(vCount * 3);

  // Accumulate face normals onto shared vertices for silky smooth aerodynamic shading
  for (let k = 0; k < indices.length; k += 3) {
    const ia = indices[k] * 3;
    const ib = indices[k + 1] * 3;
    const ic = indices[k + 2] * 3;

    const ax = positions[ia], ay = positions[ia + 1], az = positions[ia + 2];
    const bx = positions[ib], by = positions[ib + 1], bz = positions[ib + 2];
    const cx = positions[ic], cy = positions[ic + 1], cz = positions[ic + 2];

    const abx = bx - ax, aby = by - ay, abz = bz - az;
    const acx = cx - ax, acy = cy - ay, acz = cz - az;

    const nx = aby * acz - abz * acy;
    const ny = abz * acx - abx * acz;
    const nz = abx * acy - aby * acx;

    normals[ia] += nx; normals[ia + 1] += ny; normals[ia + 2] += nz;
    normals[ib] += nx; normals[ib + 1] += ny; normals[ib + 2] += nz;
    normals[ic] += nx; normals[ic + 1] += ny; normals[ic + 2] += nz;
  }

  for (let v = 0; v < vCount; v++) {
    const i = v * 3;
    const len = Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1;
    normals[i] /= len;
    normals[i + 1] /= len;
    normals[i + 2] /= len;
  }

  const outPos = new Float32Array(indices.length * 3);
  const outNorm = new Float32Array(indices.length * 3);
  const outUv = new Float32Array(indices.length * 2);

  for (let k = 0; k < indices.length; k++) {
    const idx = indices[k];
    outPos[k * 3] = positions[idx * 3];
    outPos[k * 3 + 1] = positions[idx * 3 + 1];
    outPos[k * 3 + 2] = positions[idx * 3 + 2];

    outNorm[k * 3] = normals[idx * 3];
    outNorm[k * 3 + 1] = normals[idx * 3 + 1];
    outNorm[k * 3 + 2] = normals[idx * 3 + 2];

    outUv[k * 2] = uvs[idx * 2];
    outUv[k * 2 + 1] = uvs[idx * 2 + 1];
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(outPos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(outNorm, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(outUv, 2));
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds the aerodynamic sculpted Vande Bharat 2.0 driving trailer coach (`x: -2.86 .. +1.85`).
 */
export function createLoftedLeadNoseGeometry(): THREE.BufferGeometry {
  const xMin = -2.86;
  const xMax = 1.85;
  const noseEnd = -0.62;
  const stations: Array<{ x: number; wScale: number; hScale: number; yBase: number }> = [];

  const noseSteps = 16;
  for (let i = 0; i <= noseSteps; i++) {
    const t = i / noseSteps;
    const x = xMin + (noseEnd - xMin) * t;
    // Smooth aerodynamic bullet taper
    const wScale = 0.14 + 0.86 * Math.pow(t, 0.56);
    const hScale = 0.15 + 0.85 * Math.pow(t, 0.52);
    const yBase = 0.17 - 0.03 * Math.pow(t, 0.65);
    stations.push({ x, wScale, hScale, yBase });
  }

  stations.push({ x: 0.25, wScale: 1, hScale: 1, yBase: 0.14 });
  stations.push({ x: 1.85, wScale: 1, hScale: 1, yBase: 0.14 });

  return buildLoftedBufferGeometry(stations, xMin, xMax);
}

/**
 * Builds a standard Vande Bharat 2.0 passenger coach shell (`x: -1.76 .. +1.76`)
 * with exact [0..1] side/roof UVs matching `createCoachPbrTextures`.
 */
export function createNormalizedCoachGeometry(length = 3.52): THREE.BufferGeometry {
  const half = length / 2;
  const stations = [
    { x: -half, wScale: 1, hScale: 1, yBase: 0.14 },
    { x: -half * 0.4, wScale: 1, hScale: 1, yBase: 0.14 },
    { x: half * 0.4, wScale: 1, hScale: 1, yBase: 0.14 },
    { x: half, wScale: 1, hScale: 1, yBase: 0.14 },
  ];
  return buildLoftedBufferGeometry(stations, -half, half);
}

/**
 * Builds a contoured wrap-around sloped cockpit windshield sitting flush over the nose brow.
 */
export function createContouredWindshieldGeometry(): THREE.BufferGeometry {
  const xStart = -2.18;
  const xEnd = -1.04;
  const noseEnd = -0.62;
  const xMin = -2.86;
  const stations: Array<{ x: number; wScale: number; hScale: number; yBase: number }> = [];

  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const x = xStart + ((xEnd - xStart) * i) / steps;
    const t = Math.max(0, Math.min(1, (x - xMin) / (noseEnd - xMin)));
    stations.push({
      x,
      wScale: (0.14 + 0.86 * Math.pow(t, 0.56)) * 1.032,
      hScale: (0.15 + 0.85 * Math.pow(t, 0.52)) * 1.022,
      yBase: 0.17 - 0.03 * Math.pow(t, 0.65),
    });
  }

  // Extract only the upper-front visor arc (indices 4..12 of BASE_PROFILE: +Z shoulder -> crown -> -Z shoulder)
  const visorSlice = BASE_PROFILE.slice(4, 13);
  const ringCount = visorSlice.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const yMin = 0.14;

  for (let i = 0; i < stations.length; i++) {
    const st = stations[i];
    const u = i / (stations.length - 1);
    for (let j = 0; j < ringCount; j++) {
      const [pz, py] = visorSlice[j];
      positions.push(st.x, st.yBase + (py - yMin) * st.hScale, pz * st.wScale);
      uvs.push(u, j / (ringCount - 1));
    }
  }

  for (let i = 0; i < stations.length - 1; i++) {
    for (let j = 0; j < ringCount - 1; j++) {
      const v00 = i * ringCount + j;
      const v10 = (i + 1) * ringCount + j;
      const v01 = i * ringCount + (j + 1);
      const v11 = (i + 1) * ringCount + (j + 1);
      indices.push(v00, v10, v11);
      indices.push(v00, v11, v01);
    }
  }

  return convertIndexedToNonIndexed(positions, uvs, indices);
}

/**
 * Builds an articulated 5-rib rubber gangway bellow assembly between two coaches.
 */
export function createGangwayAssembly(rubberMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();
  const ribPositions = [-0.09, -0.045, 0, 0.045, 0.09];
  for (let i = 0; i < ribPositions.length; i++) {
    const isOuter = i % 2 === 0;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, isOuter ? 0.78 : 0.74, isOuter ? 0.84 : 0.78),
      rubberMat
    );
    rib.position.set(ribPositions[i], 0.56, 0);
    group.add(rib);
  }
  return group;
}

export const DECK_TOP_Y = 0.0;
export const BALLAST_TOP_Y = 0.072;
export const SLEEPER_TOP_Y = 0.100;
export const RAIL_TOP_Y = 0.155;
export const CONTACT_WIRE_Y = RAIL_TOP_Y + 1.585; // 1.740 — exact pantograph contact height
export const CATENARY_WIRE_Y = CONTACT_WIRE_Y + 0.24; // 1.980

export interface SplineSample {
  x: number;
  y: number;
  z: number;
  tx: number;
  tz: number;
  nx: number;
  nz: number;
  yaw: number;
}

/**
 * Arc-length parameterized 3D Catmull-Rom spline so coaches, gangways, stone arches,
 * sleepers, rails, and OHE masts follow a sweeping curve with millimeter precision.
 */
export class ArcLengthSpline {
  private readonly pts: Array<{ x: number; y: number; z: number; s: number }> = [];
  public readonly totalLength: number;

  constructor(controlPoints: ReadonlyArray<[number, number, number]>, samplesPerSegment = 64) {
    const n = controlPoints.length;
    const raw: Array<[number, number, number]> = [];

    for (let i = 0; i < n - 1; i++) {
      const p0 = controlPoints[Math.max(0, i - 1)];
      const p1 = controlPoints[i];
      const p2 = controlPoints[i + 1];
      const p3 = controlPoints[Math.min(n - 1, i + 2)];

      for (let k = 0; k < samplesPerSegment; k++) {
        const t = k / samplesPerSegment;
        const t2 = t * t;
        const t3 = t2 * t;
        const x =
          0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y =
          0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        const z =
          0.5 *
          (2 * p1[2] +
            (-p0[2] + p2[2]) * t +
            (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * t2 +
            (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * t3);
        raw.push([x, y, z]);
      }
    }
    raw.push(controlPoints[n - 1]);

    let acc = 0;
    for (let i = 0; i < raw.length; i++) {
      if (i > 0) {
        acc += Math.hypot(
          raw[i][0] - raw[i - 1][0],
          raw[i][1] - raw[i - 1][1],
          raw[i][2] - raw[i - 1][2]
        );
      }
      this.pts.push({ x: raw[i][0], y: raw[i][1], z: raw[i][2], s: acc });
    }
    this.totalLength = acc;
  }

  public sampleAtDistance(dist: number): SplineSample {
    const s = Math.max(0, Math.min(this.totalLength, dist));
    let lo = 0;
    let hi = this.pts.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (this.pts[mid].s <= s) lo = mid;
      else hi = mid;
    }

    const a = this.pts[lo];
    const b = this.pts[hi];
    const span = b.s - a.s || 1;
    const f = (s - a.s) / span;

    const x = a.x + (b.x - a.x) * f;
    const y = a.y + (b.y - a.y) * f;
    const z = a.z + (b.z - a.z) * f;

    // Smooth central-difference tangent
    const iPrev = Math.max(0, lo - 2);
    const iNext = Math.min(this.pts.length - 1, hi + 2);
    const dx = this.pts[iNext].x - this.pts[iPrev].x;
    const dz = this.pts[iNext].z - this.pts[iPrev].z;
    const len = Math.hypot(dx, dz) || 1;
    const tx = dx / len;
    const tz = dz / len;

    // Coach local -X points along +T => yaw = atan2(tz, -tx)
    // Coach local +Z rotates to (+sin(yaw), 0, +cos(yaw)) = (+tz, 0, -tx)
    const yaw = Math.atan2(tz, -tx);
    const nx = tz;
    const nz = -tx;

    return { x, y, z, tx, tz, nx, nz, yaw };
  }
}

/**
 * Sweeps a closed 2D cross-section `Array<[lat, y]>` along an ArcLengthSpline.
 */
function buildSweptProfileGeometry(
  spline: ArcLengthSpline,
  profile: ReadonlyArray<[number, number]>,
  segments: number,
  uRepeatPerMeter = 0.22
): THREE.BufferGeometry {
  const ringCount = profile.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const perim: number[] = [0];
  for (let j = 1; j < ringCount; j++) {
    const dl = profile[j][0] - profile[j - 1][0];
    const dy = profile[j][1] - profile[j - 1][1];
    perim.push(perim[j - 1] + Math.hypot(dl, dy));
  }
  const totalPerim = perim[ringCount - 1] || 1;

  for (let i = 0; i <= segments; i++) {
    const s = (spline.totalLength * i) / segments;
    const sample = spline.sampleAtDistance(s);
    const u = s * uRepeatPerMeter;

    for (let j = 0; j < ringCount; j++) {
      const [lat, py] = profile[j];
      positions.push(
        sample.x + sample.nx * lat,
        sample.y + py,
        sample.z + sample.nz * lat
      );
      uvs.push(u, perim[j] / totalPerim);
    }
  }

  for (let i = 0; i < segments; i++) {
    for (let j = 0; j < ringCount - 1; j++) {
      const v00 = i * ringCount + j;
      const v10 = (i + 1) * ringCount + j;
      const v01 = i * ringCount + (j + 1);
      const v11 = (i + 1) * ringCount + (j + 1);
      indices.push(v00, v10, v11);
      indices.push(v00, v11, v01);
    }
  }

  return convertIndexedToNonIndexed(positions, uvs, indices);
}

/**
 * Builds a realistic railway bogie frame with dual flanged wheelsets,
 * ventilated brake discs, and coil suspension dampers.
 * Wheel bottoms rest at local y = 0.000 so placing coaches at y = RAIL_TOP_Y
 * seats every wheel dead-flush on top of the steel rails.
 */
export function createBogieAssembly(
  frameMat: THREE.Material,
  wheelMat: THREE.Material,
  brakeDiscMat: THREE.Material,
  wheelOut?: THREE.Object3D[]
): THREE.Group {
  const bogie = new THREE.Group();

  // Side bolster H-frames
  for (const zSide of [-0.4, 0.4]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.078, 0.064), frameMat);
    beam.position.set(0, 0.125, zSide);
    bogie.add(beam);

    // Primary coil suspension springs engaging the coach underbelly
    for (const sx of [-0.21, 0.21]) {
      const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.10, 10), frameMat);
      spring.position.set(sx, 0.16, zSide * 0.96);
      bogie.add(spring);
    }
  }

  // Central bolster cross-member
  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.065, 0.78), frameMat);
  crossBeam.position.set(0, 0.14, 0);
  bogie.add(crossBeam);

  // Dual Wheelsets + Ventilated Brake Discs
  const wheelGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.052, 18);
  const axleGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.74, 10);
  const discGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.022, 16);

  for (const wx of [-0.22, 0.22]) {
    const wheelset = new THREE.Group();
    wheelset.position.set(wx, 0.105, 0);

    const axle = new THREE.Mesh(axleGeo, wheelMat);
    axle.rotation.x = Math.PI / 2;
    wheelset.add(axle);

    for (const wz of [-0.32, 0.32]) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(0, 0, wz);
      wheelset.add(wheel);

      const disc = new THREE.Mesh(discGeo, brakeDiscMat);
      disc.rotation.x = Math.PI / 2;
      disc.position.set(0, 0, wz * 0.74);
      wheelset.add(disc);
    }

    bogie.add(wheelset);
    if (wheelOut) wheelOut.push(wheelset);
  }

  return bogie;
}

/**
 * Builds a grounded OHE lattice catenary mast with an integrated stone/concrete
 * mounting plinth bolted to the viaduct parapet, diagonal truss bracing,
 * cantilever registration arm, and ceramic insulator stack.
 * Local y = 0 sits at DECK_TOP_Y; contact dropper holds wire at CONTACT_WIRE_Y (1.740).
 */
export function createOheLatticeMast(
  steelMat: THREE.Material,
  insulatorMat: THREE.Material,
  plinthMat?: THREE.Material
): THREE.Group {
  const mast = new THREE.Group();

  // Heavy concrete/stone mounting plinth embedded into the viaduct parapet & deck
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.44, 0.34),
    plinthMat ?? steelMat
  );
  plinth.position.set(0, 0.10, 0);
  mast.add(plinth);

  // Bolted steel baseplate on top of plinth
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.22), steelMat);
  basePlate.position.set(0, 0.33, 0);
  mast.add(basePlate);

  // Twin vertical H-column legs seated firmly into baseplate (y = 0.33 .. 2.15)
  for (const lx of [-0.042, 0.042]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.026, 1.84, 0.034), steelMat);
    leg.position.set(lx, 1.24, 0);
    mast.add(leg);
  }

  // Diagonal X-lattice bracing along mast height
  for (let y = 0.48; y <= 1.98; y += 0.26) {
    const brace1 = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.015, 0.015), steelMat);
    brace1.position.set(0, y, 0);
    brace1.rotation.z = 0.68;
    mast.add(brace1);

    const brace2 = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.015, 0.015), steelMat);
    brace2.position.set(0, y, 0);
    brace2.rotation.z = -0.68;
    mast.add(brace2);
  }

  // Top horizontal bracket arm reaching from back parapet (lat = -0.96) over track center (lat = 0)
  const topArm = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.036, 1.12), steelMat);
  topArm.position.set(0, CATENARY_WIRE_Y, 0.50);
  mast.add(topArm);

  // Angled diagonal stay tube
  const stayTube = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.024, 0.96), steelMat);
  stayTube.position.set(0, CATENARY_WIRE_Y - 0.20, 0.44);
  stayTube.rotation.x = -0.44;
  mast.add(stayTube);

  // Ceramic insulator stack
  const insulator = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.16, 10), insulatorMat);
  insulator.rotation.x = Math.PI / 2;
  insulator.position.set(0, CATENARY_WIRE_Y, 0.16);
  mast.add(insulator);

  // Registration dropper connecting catenary arm down to contact wire at track centerline (z = +0.96)
  const dropLen = CATENARY_WIRE_Y - CONTACT_WIRE_Y;
  const dropper = new THREE.Mesh(new THREE.BoxGeometry(0.018, dropLen + 0.04, 0.018), steelMat);
  dropper.position.set(0, CONTACT_WIRE_Y + dropLen / 2, 0.96);
  mast.add(dropper);

  return mast;
}

export interface ViaductMaterials {
  stoneMat: THREE.Material;
  trimStoneMat: THREE.Material;
  ballastMat: THREE.Material;
  sleeperMat: THREE.Material;
  railSteelMat: THREE.Material;
  insulatorMat: THREE.Material;
  catenaryMat: THREE.Material;
}

/**
 * Builds a monumental, Glenfinnan/Landwasser-inspired curved stone-arch railway viaduct
 * with tapered masonry piers grounded deep below the viewport (y = -18),
 * open semicircular stone arches with protruding voussoir arch rings,
 * overhanging cut-stone cornice, dual stone parapets, trapezoidal granite ballast,
 * embedded sleepers, continuous curved brushed-steel rails, and bolted OHE masts.
 */
export function createCurvedStoneViaduct(
  spline: ArcLengthSpline,
  mats: ViaductMaterials
): THREE.Group {
  const group = new THREE.Group();
  const sweepSegs = 96;

  // 1. Continuous curved stone deck slab & overhanging cut-stone cornice (y = -0.46 .. 0.00)
  const deckProfile: ReadonlyArray<[number, number]> = [
    [-1.08, -0.46],
    [1.08, -0.46],
    [1.16, -0.14],
    [1.22, -0.08],
    [1.22, 0.03],
    [1.06, 0.03],
    [1.06, DECK_TOP_Y],
    [-1.06, DECK_TOP_Y],
    [-1.06, 0.03],
    [-1.22, 0.03],
    [-1.22, -0.08],
    [-1.16, -0.14],
    [-1.08, -0.46],
  ];
  group.add(
    new THREE.Mesh(
      buildSweptProfileGeometry(spline, deckProfile, sweepSegs, 0.28),
      mats.trimStoneMat
    )
  );

  // 2. Dual stone parapet walls with coping caps seated solidly on deck (y = -0.02 .. +0.26)
  for (const side of [-1, 1]) {
    const inner = side * 0.86;
    const outer = side * 1.08;
    const parapetProfile: ReadonlyArray<[number, number]> =
      side > 0
        ? [
            [inner, -0.02],
            [outer, -0.02],
            [outer, 0.21],
            [outer + 0.04, 0.22],
            [outer + 0.04, 0.27],
            [inner - 0.02, 0.27],
            [inner - 0.02, 0.22],
            [inner, 0.21],
            [inner, -0.02],
          ]
        : [
            [outer, -0.02],
            [inner, -0.02],
            [inner, 0.21],
            [inner + 0.02, 0.22],
            [inner + 0.02, 0.27],
            [outer - 0.04, 0.27],
            [outer - 0.04, 0.22],
            [outer, 0.21],
            [outer, -0.02],
          ];
    group.add(
      new THREE.Mesh(
        buildSweptProfileGeometry(spline, parapetProfile, sweepSegs, 0.35),
        mats.stoneMat
      )
    );
  }

  // 3. Continuous curved trapezoidal crushed-granite ballast bed (y = -0.01 .. BALLAST_TOP_Y)
  const ballastProfile: ReadonlyArray<[number, number]> = [
    [-0.86, -0.01],
    [0.86, -0.01],
    [0.64, BALLAST_TOP_Y],
    [-0.64, BALLAST_TOP_Y],
    [-0.86, -0.01],
  ];
  group.add(
    new THREE.Mesh(
      buildSweptProfileGeometry(spline, ballastProfile, sweepSegs, 0.45),
      mats.ballastMat
    )
  );

  // 4. Embedded weathered sleepers along the curve (y = 0.054 .. SLEEPER_TOP_Y = 0.100)
  const sleeperGeo = new THREE.BoxGeometry(0.14, 0.046, 0.94);
  for (let s = 0.6; s < spline.totalLength - 0.6; s += 0.36) {
    const sample = spline.sampleAtDistance(s);
    const sleeper = new THREE.Mesh(sleeperGeo, mats.sleeperMat);
    sleeper.position.set(sample.x, SLEEPER_TOP_Y - 0.023, sample.z);
    sleeper.rotation.y = sample.yaw;
    group.add(sleeper);
  }

  // 5. Continuous curved twin brushed-steel rails seated squarely on sleepers (y = 0.098 .. RAIL_TOP_Y = 0.155)
  for (const rz of [-0.32, 0.32]) {
    const railProfile: ReadonlyArray<[number, number]> = [
      [rz - 0.032, SLEEPER_TOP_Y - 0.002],
      [rz + 0.032, SLEEPER_TOP_Y - 0.002],
      [rz + 0.024, RAIL_TOP_Y],
      [rz - 0.024, RAIL_TOP_Y],
      [rz - 0.032, SLEEPER_TOP_Y - 0.002],
    ];
    group.add(
      new THREE.Mesh(
        buildSweptProfileGeometry(spline, railProfile, sweepSegs, 0.5),
        mats.railSteelMat
      )
    );
  }

  // 6. Monumental Stone Arches & Deeply Grounded Tapered Masonry Piers
  const spanSpacing = 4.35;
  const pierStations: number[] = [];
  for (let s = 1.2; s <= spline.totalLength - 1.2; s += spanSpacing) {
    pierStations.push(s);
  }

  // Shared pier geometries (grounded down to y = -18.8 so piers NEVER float!)
  const pierUpperGeo = new THREE.BoxGeometry(0.86, 2.35, 2.02);
  const pierCapitalGeo = new THREE.BoxGeometry(1.06, 0.28, 2.24);
  const pierMidGeo = new THREE.BoxGeometry(1.02, 5.2, 2.16);
  const pierBaseGeo = new THREE.BoxGeometry(1.26, 11.2, 2.48);

  for (let i = 0; i < pierStations.length; i++) {
    const s = pierStations[i];
    const sample = spline.sampleAtDistance(s);

    const pierGroup = new THREE.Group();
    pierGroup.position.set(sample.x, sample.y, sample.z);
    pierGroup.rotation.y = sample.yaw;

    // Upper pier head embedded into the stone deck & arch spandrel (y = -0.10 .. -2.45)
    const upper = new THREE.Mesh(pierUpperGeo, mats.stoneMat);
    upper.position.set(0, -1.275, 0);
    pierGroup.add(upper);

    // Projecting cut-stone arch springline capital / impost molding (y = -2.28 .. -2.56)
    const capital = new THREE.Mesh(pierCapitalGeo, mats.trimStoneMat);
    capital.position.set(0, -2.42, 0);
    pierGroup.add(capital);

    // Tapered mid pier shaft (y = -2.52 .. -7.72)
    const midShaft = new THREE.Mesh(pierMidGeo, mats.stoneMat);
    midShaft.position.set(0, -5.12, 0);
    pierGroup.add(midShaft);

    // Deeply grounded lower pier foundation plunging below viewport (y = -7.6 .. -18.8)
    const lowerShaft = new THREE.Mesh(pierBaseGeo, mats.stoneMat);
    lowerShaft.position.set(0, -13.2, 0);
    pierGroup.add(lowerShaft);

    group.add(pierGroup);

    // Build semicircular stone arch spandrel & raised voussoir ring between pier i and i+1
    if (i < pierStations.length - 1) {
      const pA = sample;
      const pB = spline.sampleAtDistance(pierStations[i + 1]);
      const midX = (pA.x + pB.x) * 0.5;
      const midY = (pA.y + pB.y) * 0.5;
      const midZ = (pA.z + pB.z) * 0.5;
      const chordLen = Math.hypot(pB.x - pA.x, pB.z - pA.z);
      const chordYaw = Math.atan2(pB.z - pA.z, -(pB.x - pA.x));

      const halfSpan = chordLen * 0.5 + 0.14;
      const archRadius = Math.max(1.25, chordLen * 0.39);
      const springY = -2.42;
      const topY = -0.12;

      const archShape = new THREE.Shape();
      archShape.moveTo(-halfSpan, springY);
      archShape.lineTo(-archRadius, springY);
      archShape.absarc(0, springY, archRadius, Math.PI, 0, true);
      archShape.lineTo(halfSpan, springY);
      archShape.lineTo(halfSpan, topY);
      archShape.lineTo(-halfSpan, topY);
      archShape.closePath();

      const spandrelThickness = 1.94;
      const spandrelGeo = new THREE.ExtrudeGeometry(archShape, {
        depth: spandrelThickness,
        bevelEnabled: false,
        curveSegments: 22,
      });
      const spandrelMesh = new THREE.Mesh(spandrelGeo, mats.stoneMat);
      spandrelMesh.position.set(0, 0, -spandrelThickness * 0.5);

      const ringOuter = archRadius + 0.24;
      const ringShape = new THREE.Shape();
      ringShape.moveTo(-ringOuter, springY);
      ringShape.absarc(0, springY, ringOuter, Math.PI, 0, true);
      ringShape.lineTo(archRadius, springY);
      ringShape.absarc(0, springY, archRadius, 0, Math.PI, false);
      ringShape.closePath();

      const ringThickness = 2.08;
      const ringGeo = new THREE.ExtrudeGeometry(ringShape, {
        depth: ringThickness,
        bevelEnabled: false,
        curveSegments: 22,
      });
      const ringMesh = new THREE.Mesh(ringGeo, mats.trimStoneMat);
      ringMesh.position.set(0, 0, -ringThickness * 0.5);

      const archSpanGroup = new THREE.Group();
      archSpanGroup.position.set(midX, midY, midZ);
      archSpanGroup.rotation.y = chordYaw;
      archSpanGroup.add(spandrelMesh);
      archSpanGroup.add(ringMesh);
      group.add(archSpanGroup);
    }

    // Grounded OHE Lattice Mast mounted on every second pier (back parapet side, lat = -0.96)
    if (i % 2 === 1) {
      const mast = createOheLatticeMast(mats.railSteelMat, mats.insulatorMat, mats.trimStoneMat);
      mast.position.set(
        sample.x + sample.nx * -0.96,
        sample.y,
        sample.z + sample.nz * -0.96
      );
      mast.rotation.y = sample.yaw;
      group.add(mast);
    }
  }

  // 7. Curved 3D Dual OHE Catenary Wires + Vertical Dropper Hangers along the spline
  const contactPts: number[] = [];
  const catenaryPts: number[] = [];
  const wireSteps = 96;
  for (let i = 0; i <= wireSteps; i++) {
    const s = (spline.totalLength * i) / wireSteps;
    const sample = spline.sampleAtDistance(s);
    contactPts.push(sample.x, sample.y + CONTACT_WIRE_Y, sample.z);

    const bayPhase = ((s % (spanSpacing * 2)) / (spanSpacing * 2)) * Math.PI;
    const sag = Math.sin(bayPhase) * 0.07;
    catenaryPts.push(sample.x, sample.y + CATENARY_WIRE_Y - sag, sample.z);

    if (i % 4 === 0 && i > 0 && i < wireSteps) {
      const dropGeo = new THREE.BufferGeometry().setAttribute(
        'position',
        new THREE.Float32BufferAttribute(
          [
            sample.x,
            sample.y + CONTACT_WIRE_Y,
            sample.z,
            sample.x,
            sample.y + CATENARY_WIRE_Y - sag,
            sample.z,
          ],
          3
        )
      );
      group.add(new THREE.Line(dropGeo, mats.catenaryMat));
    }
  }

  const contactWireGeo = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(contactPts, 3)
  );
  const catenaryWireGeo = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(catenaryPts, 3)
  );
  group.add(new THREE.Line(contactWireGeo, mats.catenaryMat));
  group.add(new THREE.Line(catenaryWireGeo, mats.catenaryMat));

  return group;
}
