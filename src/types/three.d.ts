declare module 'three' {
  export const ACESFilmicToneMapping: number;
  export const SRGBColorSpace: string;
  export const NoColorSpace: string;
  export const LinearSRGBColorSpace: string;
  export const AdditiveBlending: number;
  export const NormalBlending: number;
  export const DoubleSide: number;
  export const FrontSide: number;
  export const BackSide: number;
  export const PCFShadowMap: number;
  export const RepeatWrapping: number;
  export const ClampToEdgeWrapping: number;
  export const MirroredRepeatWrapping: number;
  export const LinearFilter: number;
  export const LinearMipmapLinearFilter: number;
  export const NearestFilter: number;

  export class Color {
    constructor(color?: string | number);
    set(color: string | number): this;
    setHex(hex: number): this;
    lerp(color: Color, alpha: number): this;
    getHex(): number;
  }

  export class Vector2 {
    x: number;
    y: number;
    constructor(x?: number, y?: number);
    set(x: number, y: number): this;
  }

  export class Vector3 {
    x: number;
    y: number;
    z: number;
    constructor(x?: number, y?: number, z?: number);
    set(x: number, y: number, z: number): this;
    copy(v: Vector3): this;
    lerp(v: Vector3, alpha: number): this;
  }

  export class Euler {
    x: number;
    y: number;
    z: number;
    constructor(x?: number, y?: number, z?: number, order?: string);
    set(x: number, y: number, z: number, order?: string): this;
  }

  export class Matrix4 {
    constructor();
    makeTranslation(x: number, y: number, z: number): this;
  }

  export class Object3D {
    position: Vector3;
    rotation: Euler;
    scale: Vector3;
    matrix: Matrix4;
    visible: boolean;
    renderOrder: number;
    frustumCulled: boolean;
    castShadow: boolean;
    receiveShadow: boolean;
    children: Object3D[];
    add(...object: Object3D[]): this;
    remove(...object: Object3D[]): this;
    traverse(callback: (object: Object3D) => void): void;
    lookAt(x: number | Vector3, y?: number, z?: number): void;
    updateMatrix(): void;
  }

  export class Group extends Object3D {
    constructor();
  }

  export class Scene extends Object3D {
    background: Color | Texture | null;
    environment: Texture | null;
    environmentIntensity: number;
    fog: Fog | FogExp2 | null;
    constructor();
  }

  export class Fog {
    color: Color;
    near: number;
    far: number;
    constructor(color: string | number, near?: number, far?: number);
  }

  export class FogExp2 {
    color: Color;
    density: number;
    constructor(color: string | number, density?: number);
  }

  export class Camera extends Object3D {}

  export class PerspectiveCamera extends Camera {
    fov: number;
    aspect: number;
    near: number;
    far: number;
    constructor(fov?: number, aspect?: number, near?: number, far?: number);
    updateProjectionMatrix(): void;
  }

  export class BufferAttribute {
    array: ArrayLike<number> & { [index: number]: number };
    needsUpdate: boolean;
    constructor(array: ArrayLike<number>, itemSize: number);
  }

  export class Float32BufferAttribute extends BufferAttribute {
    constructor(array: ArrayLike<number> | number[], itemSize: number);
  }

  export class BufferGeometry {
    attributes: Record<string, BufferAttribute>;
    setAttribute(name: string, attribute: BufferAttribute): this;
    computeVertexNormals(): void;
    computeBoundingSphere(): void;
    dispose(): void;
  }

  export class BoxGeometry extends BufferGeometry {
    constructor(width?: number, height?: number, depth?: number, wSeg?: number, hSeg?: number, dSeg?: number);
  }

  export class PlaneGeometry extends BufferGeometry {
    constructor(width?: number, height?: number, wSeg?: number, hSeg?: number);
  }

  export class CylinderGeometry extends BufferGeometry {
    constructor(
      radiusTop?: number,
      radiusBottom?: number,
      height?: number,
      radialSegments?: number,
      heightSegments?: number,
      openEnded?: boolean,
      thetaStart?: number,
      thetaLength?: number
    );
  }

  export class ConeGeometry extends BufferGeometry {
    constructor(
      radius?: number,
      height?: number,
      radialSegments?: number,
      heightSegments?: number,
      openEnded?: boolean
    );
  }

  export class SphereGeometry extends BufferGeometry {
    constructor(radius?: number, widthSegments?: number, heightSegments?: number);
  }

  export class TorusGeometry extends BufferGeometry {
    constructor(
      radius?: number,
      tube?: number,
      radialSegments?: number,
      tubularSegments?: number,
      arc?: number
    );
  }

  export class LatheGeometry extends BufferGeometry {
    constructor(points: Vector2[], segments?: number, phiStart?: number, phiLength?: number);
  }

  export class Box3 {
    min: Vector3;
    max: Vector3;
    constructor(min?: Vector3, max?: Vector3);
    setFromObject(object: Object3D): this;
    getSize(target: Vector3): Vector3;
    getCenter(target: Vector3): Vector3;
  }

  export class Shape {
    moveTo(x: number, y: number): this;
    lineTo(x: number, y: number): this;
    quadraticCurveTo(cpX: number, cpY: number, x: number, y: number): this;
    bezierCurveTo(cp1X: number, cp1Y: number, cp2X: number, cp2Y: number, x: number, y: number): this;
    absarc(aX: number, aY: number, aRadius: number, aStartAngle: number, aEndAngle: number, aClockwise: boolean): this;
    closePath(): this;
  }

  export class ExtrudeGeometry extends BufferGeometry {
    constructor(
      shapes: Shape | Shape[],
      options?: {
        depth?: number;
        bevelEnabled?: boolean;
        bevelThickness?: number;
        bevelSize?: number;
        bevelSegments?: number;
        curveSegments?: number;
      }
    );
  }

  export class Texture {
    colorSpace: string;
    wrapS: number;
    wrapT: number;
    repeat: Vector2;
    offset: Vector2;
    center: Vector2;
    rotation: number;
    anisotropy: number;
    minFilter: number;
    magFilter: number;
    generateMipmaps: boolean;
    needsUpdate: boolean;
    dispose(): void;
  }

  export class CanvasTexture extends Texture {
    constructor(canvas: HTMLCanvasElement);
  }

  export class Material {
    transparent: boolean;
    opacity: number;
    depthWrite: boolean;
    side: number;
    blending: number;
    fog: boolean;
    needsUpdate: boolean;
    dispose(): void;
  }

  export class MeshBasicMaterial extends Material {
    color: Color;
    map: Texture | null;
    constructor(params?: {
      color?: string | number;
      map?: Texture | null;
      transparent?: boolean;
      opacity?: number;
      depthWrite?: boolean;
      side?: number;
      blending?: number;
      fog?: boolean;
    });
  }

  export class MeshStandardMaterial extends Material {
    color: Color;
    emissive: Color;
    emissiveIntensity: number;
    emissiveMap: Texture | null;
    roughness: number;
    metalness: number;
    map: Texture | null;
    roughnessMap: Texture | null;
    metalnessMap: Texture | null;
    bumpMap: Texture | null;
    bumpScale: number;
    aoMap: Texture | null;
    aoMapIntensity: number;
    envMapIntensity: number;
    constructor(params?: {
      color?: string | number;
      emissive?: string | number;
      emissiveIntensity?: number;
      emissiveMap?: Texture | null;
      roughness?: number;
      metalness?: number;
      map?: Texture | null;
      roughnessMap?: Texture | null;
      metalnessMap?: Texture | null;
      bumpMap?: Texture | null;
      bumpScale?: number;
      aoMap?: Texture | null;
      aoMapIntensity?: number;
      envMapIntensity?: number;
      transparent?: boolean;
      opacity?: number;
      depthWrite?: boolean;
      side?: number;
      blending?: number;
      fog?: boolean;
    });
  }

  export class MeshPhysicalMaterial extends MeshStandardMaterial {
    clearcoat: number;
    clearcoatRoughness: number;
    transmission: number;
    ior: number;
    reflectivity: number;
    roughness: number;
    constructor(params?: {
      color?: string | number;
      emissive?: string | number;
      emissiveIntensity?: number;
      emissiveMap?: Texture | null;
      roughness?: number;
      metalness?: number;
      map?: Texture | null;
      roughnessMap?: Texture | null;
      metalnessMap?: Texture | null;
      bumpMap?: Texture | null;
      bumpScale?: number;
      envMapIntensity?: number;
      clearcoat?: number;
      clearcoatRoughness?: number;
      transmission?: number;
      ior?: number;
      reflectivity?: number;
      transparent?: boolean;
      opacity?: number;
      depthWrite?: boolean;
      side?: number;
      fog?: boolean;
    });
  }

  export class PointsMaterial extends Material {
    color: Color;
    size: number;
    sizeAttenuation: boolean;
    map: Texture | null;
    vertexColors: boolean;
    constructor(params?: {
      color?: string | number;
      size?: number;
      sizeAttenuation?: boolean;
      map?: Texture | null;
      transparent?: boolean;
      opacity?: number;
      depthWrite?: boolean;
      blending?: number;
      vertexColors?: boolean;
      fog?: boolean;
    });
  }

  export class LineBasicMaterial extends Material {
    color: Color;
    constructor(params?: {
      color?: string | number;
      transparent?: boolean;
      opacity?: number;
      blending?: number;
    });
  }

  export class ShaderMaterial extends Material {
    uniforms: Record<string, { value: unknown }>;
    vertexShader: string;
    fragmentShader: string;
    constructor(params?: {
      uniforms?: Record<string, { value: unknown }>;
      vertexShader?: string;
      fragmentShader?: string;
      transparent?: boolean;
      depthWrite?: boolean;
      side?: number;
    });
  }

  export class Mesh extends Object3D {
    geometry: BufferGeometry;
    material: Material | Material[];
    isMesh: boolean;
    constructor(geometry?: BufferGeometry, material?: Material | Material[]);
    dispose(): void;
  }

  export class InstancedMesh extends Mesh {
    count: number;
    instanceMatrix: { needsUpdate: boolean };
    constructor(geometry: BufferGeometry, material: Material | Material[], count: number);
    setMatrixAt(index: number, matrix: Matrix4): void;
    dispose(): void;
  }

  export class Points extends Object3D {
    geometry: BufferGeometry;
    material: Material | Material[];
    constructor(geometry?: BufferGeometry, material?: Material | Material[]);
  }

  export class Line extends Object3D {
    geometry: BufferGeometry;
    material: Material | Material[];
    constructor(geometry?: BufferGeometry, material?: Material | Material[]);
  }

  export class SpriteMaterial extends Material {
    color: Color;
    map: Texture | null;
    constructor(params?: {
      color?: string | number;
      map?: Texture | null;
      transparent?: boolean;
      opacity?: number;
      depthWrite?: boolean;
      blending?: number;
    });
  }

  export class Sprite extends Object3D {
    material: SpriteMaterial;
    constructor(material?: SpriteMaterial);
  }

  export class Light extends Object3D {
    color: Color;
    intensity: number;
  }

  export class AmbientLight extends Light {
    constructor(color?: string | number, intensity?: number);
  }

  export class HemisphereLight extends Light {
    groundColor: Color;
    constructor(skyColor?: string | number, groundColor?: string | number, intensity?: number);
  }

  export class DirectionalLight extends Light {
    target: Object3D;
    constructor(color?: string | number, intensity?: number);
  }

  export class PointLight extends Light {
    distance: number;
    decay: number;
    constructor(color?: string | number, intensity?: number, distance?: number, decay?: number);
  }

  export class SpotLight extends Light {
    target: Object3D;
    distance: number;
    angle: number;
    penumbra: number;
    decay: number;
    constructor(
      color?: string | number,
      intensity?: number,
      distance?: number,
      angle?: number,
      penumbra?: number,
      decay?: number
    );
  }

  export class Timer {
    constructor();
    connect(document: Document): void;
    update(): void;
    getDelta(): number;
    getElapsed(): number;
    dispose(): void;
  }

  export class WebGLRenderTarget {
    texture: Texture;
    dispose(): void;
  }

  export class PMREMGenerator {
    constructor(renderer: WebGLRenderer);
    fromScene(scene: Scene, sigma?: number, near?: number, far?: number): WebGLRenderTarget;
    compileEquirectangularShader(): void;
    dispose(): void;
  }

  export class WebGLRenderer {
    domElement: HTMLCanvasElement;
    toneMapping: number;
    toneMappingExposure: number;
    shadowMap: { enabled: boolean; type: number };
    capabilities: { getMaxAnisotropy(): number };
    constructor(params?: {
      canvas?: HTMLCanvasElement;
      antialias?: boolean;
      alpha?: boolean;
      powerPreference?: string;
    });
    setPixelRatio(value: number): void;
    setSize(width: number, height: number, updateStyle?: boolean): void;
    setClearColor(color: string | number, alpha?: number): void;
    compile(scene: Scene, camera: Camera): void;
    render(scene: Scene, camera: Camera): void;
    setAnimationLoop(callback: ((time: number) => void) | null): void;
    dispose(): void;
    forceContextLoss(): void;
  }
}

declare module 'three/examples/jsm/environments/RoomEnvironment.js' {
  import type { Scene } from 'three';
  export class RoomEnvironment extends Scene {
    constructor();
    dispose(): void;
  }
}
