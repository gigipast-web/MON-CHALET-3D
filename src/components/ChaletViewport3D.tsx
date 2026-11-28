import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Layers,
  Moon,
  RotateCcw,
  Sun,
  Sunrise,
} from 'lucide-react';
import { ROOF_MATERIALS, WOOD_COLORS } from '../data/chaletData';
import { ChaletConfig } from '../types/chalet';

interface ChaletViewport3DProps {
  config: ChaletConfig;
  className?: string;
}

type CameraPreset = 'exterior' | 'front' | 'aerial' | 'terrace' | 'interior';
type TimeOfDay = 'morning' | 'day' | 'dusk';

// Pre-allocated math helpers outside render loop (zero GC)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();

function createWoodPlankTexture(
  baseHex: string,
  grainHex: string,
  vertical: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const plankCount = 12;
  const step = 512 / plankCount;

  for (let i = 0; i < plankCount; i++) {
    const offset = i * step;
    // Slight per-plank tonal variation
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    if (vertical) {
      ctx.fillRect(offset, 0, step, 512);
    } else {
      ctx.fillRect(0, offset, 512, step);
    }

    // Fine wood grain lines
    ctx.strokeStyle = grainHex;
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = 1.2;
    for (let g = 0; g < 6; g++) {
      ctx.beginPath();
      const pos = offset + ((g + 0.5) / 6) * step;
      if (vertical) {
        ctx.moveTo(pos, 0);
        ctx.bezierCurveTo(pos + 2, 170, pos - 2, 340, pos, 512);
      } else {
        ctx.moveTo(0, pos);
        ctx.bezierCurveTo(170, pos + 2, 340, pos - 2, 512, pos);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Plank seam shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    if (vertical) {
      ctx.fillRect(offset, 0, 2, 512);
    } else {
      ctx.fillRect(0, offset, 512, 2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

function createRoofTexture(
  materialType: ChaletConfig['roofMaterial'],
  baseHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  if (materialType === 'zinc') {
    // Standing seam ribs
    const ribs = 10;
    const step = 512 / ribs;
    for (let i = 0; i < ribs; i++) {
      const x = i * step;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x, 0, 4, 512);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(x + 4, 0, 3, 512);
    }
  } else if (materialType === 'slate') {
    const rows = 10;
    const cols = 6;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw + (r % 2 === 0 ? 0 : cw / 2);
        const y = r * rh;
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.07)';
        ctx.fillRect(x, y, cw, rh);
        ctx.strokeStyle = 'rgba(0,0,0,0.45)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, cw, rh);
      }
    }
  } else {
    // Wood shingles
    const rows = 14;
    const cols = 8;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw + (r % 2 === 0 ? 0 : cw / 2);
        const y = r * rh;
        ctx.fillStyle = (r * 3 + c) % 3 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
        ctx.fillRect(x, y, cw - 1, rh - 1);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function createTerrainTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5f6f4e';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 3.5;
    ctx.fillStyle =
      i % 3 === 0
        ? 'rgba(130, 145, 95, 0.18)'
        : i % 3 === 1
        ? 'rgba(55, 68, 42, 0.2)'
        : 'rgba(165, 160, 130, 0.08)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(18, 18);
  return texture;
}

export const ChaletViewport3D: React.FC<ChaletViewport3DProps> = ({
  config,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [hudOpen, setHudOpen] = useState(true);
  const [preset, setPreset] = useState<CameraPreset>('exterior');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('day');
  const [roofCutaway, setRoofCutaway] = useState(false);
  const [webglError, setWebglError] = useState(false);

  // Refs to share state with stable Three.js lifecycle
  const sceneCtxRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    chaletGroup: THREE.Group;
    roofGroup: THREE.Group;
    sunLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    interiorLight: THREE.PointLight;
    isSoftwareGl: boolean;
    maxAniso: number;
    requestRender: () => void;
    transitionActive: boolean;
    roofTargetY: number;
    roofCurrentY: number;
    setPresetTarget: (p: CameraPreset) => void;
    applyAtmosphere: (t: TimeOfDay) => void;
    rebuildChalet: (cfg: ChaletConfig) => void;
  } | null>(null);

  const configRef = useRef(config);
  configRef.current = config;

  // Keyboard shortcut H to toggle Cinema / Zen mode
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        setHudOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Initialize Three.js once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const rect = container.getBoundingClientRect();
    const initW = Math.max(320, rect.width || 800);
    const initH = Math.max(300, rect.height || 560);
    renderer.setSize(initW, initH);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const handleContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdbe4ea);
    scene.fog = new THREE.FogExp2(0xdbe4ea, 0.014);

    // Mandatory studio PBR environment map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, initW / initH, 0.2, 240);
    camera.position.set(13, 7.5, 14);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 4.5;
    controls.maxDistance = 42;
    controls.target.set(0, 1.4, 0);

    // Lighting rig
    const hemiLight = new THREE.HemisphereLight(0xcfe4f5, 0x5c5346, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    sunLight.position.set(16, 22, 14);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 65;
    sunLight.shadow.camera.left = -18;
    sunLight.shadow.camera.right = 18;
    sunLight.shadow.camera.top = 18;
    sunLight.shadow.camera.bottom = -18;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xb8d4f0, 0.65);
    rimLight.position.set(-14, 10, -16);
    scene.add(rimLight);

    const interiorLight = new THREE.PointLight(0xffb86b, 2.4, 14, 1.4);
    interiorLight.position.set(0, 2.1, 0);
    scene.add(interiorLight);

    // Outdoor terrain & alpine environment (no void box)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const terrainTex = createTerrainTexture();
    terrainTex.anisotropy = maxAniso;

    const groundGeo = new THREE.CircleGeometry(110, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      map: terrainTex,
      roughness: 0.94,
      metalness: 0.0,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    scene.add(ground);

    // Gravel driveway pad around chalet
    const gravelGeo = new THREE.PlaneGeometry(24, 20);
    gravelGeo.rotateX(-Math.PI / 2);
    const gravelMat = new THREE.MeshStandardMaterial({
      color: 0xa6a095,
      roughness: 0.92,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const gravelPad = new THREE.Mesh(gravelGeo, gravelMat);
    gravelPad.position.set(0, 0.015, 1.5);
    gravelPad.receiveShadow = true;
    scene.add(gravelPad);

    // Alpine pine trees ring via InstancedMesh (3-part composite silhouette: trunk + 2 foliage cones)
    const treeCount = 46;
    const trunkGeo = new THREE.CylinderGeometry(0.14, 0.22, 1.8, 7);
    trunkGeo.translate(0, 0.9, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3626, roughness: 0.9 });
    const trunkInstances = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);

    const coneLowGeo = new THREE.ConeGeometry(1.45, 3.2, 8);
    coneLowGeo.translate(0, 2.8, 0);
    const coneTopGeo = new THREE.ConeGeometry(1.05, 2.6, 8);
    coneTopGeo.translate(0, 4.4, 0);
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x2d4c34, roughness: 0.85 });
    const coneLowInstances = new THREE.InstancedMesh(coneLowGeo, foliageMat, treeCount);
    const coneTopInstances = new THREE.InstancedMesh(coneTopGeo, foliageMat, treeCount);

    const dummy = new THREE.Object3D();
    const tintColor = new THREE.Color();
    for (let i = 0; i < treeCount; i++) {
      const angle = (i / treeCount) * Math.PI * 2 + (i % 3) * 0.14;
      const radius = 16 + (i % 5) * 4.5 + Math.sin(i * 3.1) * 2.2;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const scale = 0.85 + ((i * 37) % 30) / 100;

      dummy.position.set(x, 0, z);
      dummy.rotation.y = i * 1.1;
      dummy.scale.set(scale, scale * (0.95 + (i % 4) * 0.08), scale);
      dummy.updateMatrix();

      trunkInstances.setMatrixAt(i, dummy.matrix);
      coneLowInstances.setMatrixAt(i, dummy.matrix);
      coneTopInstances.setMatrixAt(i, dummy.matrix);

      tintColor.setHSL(0.35, 0.28, 0.2 + (i % 4) * 0.03);
      coneLowInstances.setColorAt(i, tintColor);
      coneTopInstances.setColorAt(i, tintColor);
    }
    trunkInstances.instanceMatrix.needsUpdate = true;
    coneLowInstances.instanceMatrix.needsUpdate = true;
    coneTopInstances.instanceMatrix.needsUpdate = true;
    if (coneLowInstances.instanceColor) coneLowInstances.instanceColor.needsUpdate = true;
    if (coneTopInstances.instanceColor) coneTopInstances.instanceColor.needsUpdate = true;
    trunkInstances.computeBoundingSphere();
    coneLowInstances.computeBoundingSphere();
    coneTopInstances.computeBoundingSphere();
    coneLowInstances.castShadow = !isSoftwareGl;
    coneTopInstances.castShadow = !isSoftwareGl;
    scene.add(trunkInstances, coneLowInstances, coneTopInstances);

    // Distant mountain peaks silhouette ring
    const peakGroup = new THREE.Group();
    const peakMat = new THREE.MeshStandardMaterial({
      color: 0x8d9aa6,
      roughness: 0.92,
      flatShading: true,
    });
    const snowMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f8,
      roughness: 0.75,
      flatShading: true,
    });
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      const dist = 78 + (i % 3) * 10;
      const h = 16 + (i % 4) * 5;
      const r = 18 + (i % 3) * 4;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), peakMat);
      peak.position.set(Math.cos(a) * dist, h / 2 - 1.5, Math.sin(a) * dist);
      peak.rotation.y = i * 0.7;
      peakGroup.add(peak);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.42, 5), snowMat);
      cap.position.set(
        Math.cos(a) * dist,
        h - (h * 0.42) / 2 - 1.48,
        Math.sin(a) * dist
      );
      cap.rotation.y = i * 0.7;
      peakGroup.add(cap);
    }
    scene.add(peakGroup);

    // Chalet root groups
    const chaletGroup = new THREE.Group();
    const roofGroup = new THREE.Group();
    scene.add(chaletGroup);
    scene.add(roofGroup);

    // Track disposable resources for rebuilds
    let dynamicTextures: THREE.Texture[] = [];
    let dynamicMaterials: THREE.Material[] = [];
    let dynamicGeometries: THREE.BufferGeometry[] = [];

    const clearGroup = (grp: THREE.Group) => {
      while (grp.children.length > 0) {
        grp.remove(grp.children[0]);
      }
    };

    const disposeDynamic = () => {
      dynamicGeometries.forEach((g) => g.dispose());
      dynamicMaterials.forEach((m) => m.dispose());
      dynamicTextures.forEach((t) => t.dispose());
      dynamicGeometries = [];
      dynamicMaterials = [];
      dynamicTextures = [];
    };

    const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      dynamicGeometries.push(g);
      return g;
    };
    const trackMat = <T extends THREE.Material>(m: T): T => {
      dynamicMaterials.push(m);
      return m;
    };
    const trackTex = <T extends THREE.Texture>(t: T): T => {
      t.anisotropy = maxAniso;
      dynamicTextures.push(t);
      return t;
    };

    // On-demand render scheduler (skill compliant)
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;
    let roofCurrentY = 0;
    let roofTargetY = 0;
    let lastTimestamp = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const delta = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
        lastTimestamp = now;

        const ctx = sceneCtxRef.current;
        let stillAnimating = false;

        if (ctx) {
          if (ctx.transitionActive) {
            const alpha = 1 - Math.exp(-7 * delta);
            camera.position.lerp(_camTargetPos, alpha);
            controls.target.lerp(_camTargetLook, alpha);
            if (
              camera.position.distanceTo(_camTargetPos) < 0.04 &&
              controls.target.distanceTo(_camTargetLook) < 0.04
            ) {
              camera.position.copy(_camTargetPos);
              controls.target.copy(_camTargetLook);
              ctx.transitionActive = false;
            } else {
              stillAnimating = true;
            }
          }

          if (Math.abs(ctx.roofCurrentY - ctx.roofTargetY) > 0.01) {
            ctx.roofCurrentY = THREE.MathUtils.damp(
              ctx.roofCurrentY,
              ctx.roofTargetY,
              7.5,
              delta
            );
            roofGroup.position.y = ctx.roofCurrentY;
            stillAnimating = true;
          } else if (ctx.roofCurrentY !== ctx.roofTargetY) {
            ctx.roofCurrentY = ctx.roofTargetY;
            roofGroup.position.y = ctx.roofCurrentY;
          }
        }

        const controlsMoved = controls.update();
        if (controlsMoved && !isSoftwareGl) {
          stillAnimating = true;
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || stillAnimating) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      if (sceneCtxRef.current) {
        sceneCtxRef.current.transitionActive = false;
      }
    });

    const rebuildChalet = (cfg: ChaletConfig) => {
      clearGroup(chaletGroup);
      clearGroup(roofGroup);
      disposeDynamic();

      const W = Math.max(4.5, Math.min(16, cfg.widthM));
      const D = Math.max(3.5, Math.min(12, cfg.depthM));
      const H =
        cfg.shape === 'mezzanine' ? Math.max(3.8, cfg.wallHeightM + 1.1) : cfg.wallHeightM;

      const colorDef = WOOD_COLORS.find((c) => c.id === cfg.woodColor) || WOOD_COLORS[1];
      const roofMatDef =
        ROOF_MATERIALS.find((r) => r.id === cfg.roofMaterial) || ROOF_MATERIALS[0];

      const wallTex = trackTex(createWoodPlankTexture(colorDef.hex, colorDef.grainHex, true));
      const deckTex = trackTex(createWoodPlankTexture('#b2895d', '#825d36', false));
      const roofTex = trackTex(createRoofTexture(cfg.roofMaterial, roofMatDef.colorHex));

      const wallMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: wallTex,
          roughness: cfg.woodType === 'shou-sugi-ban' ? 0.85 : 0.72,
          metalness: 0.03,
        })
      );
      const interiorWallMat = trackMat(
        new THREE.MeshStandardMaterial({
          color:
            cfg.interiorStyle === 'contemporary-dark'
              ? 0x42454a
              : cfg.interiorStyle === 'nordic-light'
              ? 0xede6da
              : 0xd9be98,
          roughness: 0.82,
        })
      );
      const interiorFloorMat = trackMat(
        new THREE.MeshStandardMaterial({
          color:
            cfg.interiorStyle === 'contemporary-dark'
              ? 0x5c4b3b
              : cfg.interiorStyle === 'nordic-light'
              ? 0xdcc7a9
              : 0xa67c52,
          roughness: 0.65,
        })
      );
      const concreteMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x7b7d7f, roughness: 0.92 })
      );
      const frameMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: cfg.glazing === 'triple-bois-alu' ? 0x26292e : 0x1d1f23,
          roughness: 0.32,
          metalness: 0.65,
        })
      );
      const glassMat = trackMat(
        new THREE.MeshPhysicalMaterial({
          color: 0xdff0fa,
          roughness: 0.06,
          metalness: 0.05,
          transmission: isSoftwareGl ? 0 : 0.68,
          transparent: true,
          opacity: isSoftwareGl ? 0.42 : 0.95,
          ior: 1.52,
          thickness: 0.25,
          clearcoat: 1.0,
        })
      );
      const roofCoverMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: roofTex,
          roughness: cfg.roofMaterial === 'zinc' ? 0.36 : 0.78,
          metalness: cfg.roofMaterial === 'zinc' ? 0.55 : 0.05,
        })
      );
      const deckMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: deckTex,
          roughness: 0.76,
          metalness: 0.02,
        })
      );

      // 1. Foundation concrete plinth
      const plinthH = 0.28;
      const plinth = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(W + 0.24, plinthH, D + 0.24)),
        concreteMat
      );
      plinth.position.set(0, plinthH / 2, 0);
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      chaletGroup.add(plinth);

      // Interior wooden floor slab (raised slightly above plinth to avoid z-fighting)
      const floorMesh = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(W - 0.3, 0.08, D - 0.3)),
        interiorFloorMat
      );
      floorMesh.position.set(0, plinthH + 0.04, 0);
      floorMesh.receiveShadow = true;
      chaletGroup.add(floorMesh);

      const wallThick = Math.max(0.16, cfg.wallThickness / 1000);
      const baseY = plinthH;

      // Helper to build wall with cutout or solid box
      const addWall = (
        w: number,
        h: number,
        d: number,
        x: number,
        y: number,
        z: number,
        mat: THREE.Material = wallMat
      ) => {
        const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
        m.position.set(x, y, z);
        m.castShadow = true;
        m.receiveShadow = true;
        chaletGroup.add(m);
        return m;
      };

      // Helper to build multi-part window unit
      const addWindowUnit = (
        winW: number,
        winH: number,
        x: number,
        y: number,
        z: number,
        rotY = 0
      ) => {
        const wGroup = new THREE.Group();
        wGroup.position.set(x, y, z);
        wGroup.rotation.y = rotY;

        const frameThick = 0.06;
        const frameDepth = wallThick + 0.06;

        // Top, bottom, left, right frame bars
        const topBar = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(winW, frameThick, frameDepth)),
          frameMat
        );
        topBar.position.y = winH / 2 - frameThick / 2;
        const botBar = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(winW, frameThick, frameDepth)),
          frameMat
        );
        botBar.position.y = -winH / 2 + frameThick / 2;
        const leftBar = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(frameThick, winH, frameDepth)),
          frameMat
        );
        leftBar.position.x = -winW / 2 + frameThick / 2;
        const rightBar = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(frameThick, winH, frameDepth)),
          frameMat
        );
        rightBar.position.x = winW / 2 - frameThick / 2;

        wGroup.add(topBar, botBar, leftBar, rightBar);

        // Mullions based on windowStyle
        if (cfg.windowStyle === 'atelier' || cfg.windowStyle === 'classic') {
          const midMullion = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.035, winH - frameThick * 2, frameDepth * 0.7)),
            frameMat
          );
          wGroup.add(midMullion);
        }
        if (cfg.windowStyle === 'atelier') {
          const crossBar = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(winW - frameThick * 2, 0.035, frameDepth * 0.7)),
            frameMat
          );
          wGroup.add(crossBar);
        }

        // Glazing pane
        const glass = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(winW - frameThick * 2, winH - frameThick * 2, 0.025)),
          glassMat
        );
        wGroup.add(glass);

        chaletGroup.add(wGroup);
      };

      // Helper for entrance door
      const addDoorUnit = (x: number, y: number, z: number, rotY = 0) => {
        const dW = cfg.doorStyle === 'double-alpine' ? 1.5 : 1.05;
        const dH = 2.15;
        const dGroup = new THREE.Group();
        dGroup.position.set(x, y, z);
        dGroup.rotation.y = rotY;

        const frame = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(dW + 0.12, dH + 0.08, wallThick + 0.08)),
          frameMat
        );
        dGroup.add(frame);

        const leafMat =
          cfg.doorStyle === 'glazed-modern'
            ? glassMat
            : trackMat(new THREE.MeshStandardMaterial({ color: 0x6c472a, roughness: 0.65 }));
        const leaf = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(dW - 0.04, dH - 0.04, wallThick + 0.1)),
          leafMat
        );
        dGroup.add(leaf);

        // Brushed steel handle
        const handleMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0xd0d4d9, metalness: 0.9, roughness: 0.2 })
        );
        const handle = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 8)),
          handleMat
        );
        handle.position.set(dW * 0.34, 0, (wallThick + 0.14) / 2);
        dGroup.add(handle);

        chaletGroup.add(dGroup);
      };

      if (cfg.shape === 'A-frame') {
        // A-Frame steep sloped structure
        const ridgeH = Math.max(4.8, W * 0.65);
        const aShape = new THREE.Shape();
        aShape.moveTo(-W / 2, 0);
        aShape.lineTo(W / 2, 0);
        aShape.lineTo(0, ridgeH);
        aShape.closePath();

        // Back gable wall
        const backGeo = trackGeo(
          new THREE.ExtrudeGeometry(aShape, { depth: wallThick, bevelEnabled: false })
        );
        const backWall = new THREE.Mesh(backGeo, wallMat);
        backWall.position.set(0, baseY, -D / 2);
        backWall.castShadow = true;
        backWall.receiveShadow = true;
        chaletGroup.add(backWall);

        // Front partial base + glazed triangle upper
        addWall(W * 0.3, 2.2, wallThick, -W * 0.35, baseY + 1.1, D / 2 - wallThick / 2);
        addWall(W * 0.3, 2.2, wallThick, W * 0.35, baseY + 1.1, D / 2 - wallThick / 2);
        addWindowUnit(W * 0.44, 2.1, 0, baseY + 1.1, D / 2 - wallThick / 2);
        addWindowUnit(W * 0.36, 1.4, 0, baseY + 3.0, D / 2 - wallThick / 2);

        // Steep roof slopes (assigned to roofGroup so cutaway lifts them!)
        const slopeLen = Math.hypot(W / 2 + 0.45, ridgeH + 0.3);
        const slopeAngle = Math.atan2(ridgeH, W / 2);
        const leftSlope = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(slopeLen, 0.22, D + 0.9)),
          roofCoverMat
        );
        leftSlope.position.set(-W / 4 - 0.1, baseY + ridgeH / 2 + 0.08, 0);
        leftSlope.rotation.z = slopeAngle;
        leftSlope.castShadow = true;

        const rightSlope = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(slopeLen, 0.22, D + 0.9)),
          roofCoverMat
        );
        rightSlope.position.set(W / 4 + 0.1, baseY + ridgeH / 2 + 0.08, 0);
        rightSlope.rotation.z = -slopeAngle;
        rightSlope.castShadow = true;

        roofGroup.add(leftSlope, rightSlope);
      } else {
        // Standard walls for rectangle, mezzanine, and L-shape
        // Back wall
        addWall(W, H, wallThick, 0, baseY + H / 2, -D / 2 + wallThick / 2);
        // Back windows
        addWindowUnit(1.5, 1.3, -W * 0.24, baseY + 1.4, -D / 2 + wallThick / 2);
        addWindowUnit(1.5, 1.3, W * 0.24, baseY + 1.4, -D / 2 + wallThick / 2);

        // Left wall
        addWall(wallThick, H, D - wallThick * 2, -W / 2 + wallThick / 2, baseY + H / 2, 0);
        addWindowUnit(1.8, 1.6, -W / 2 + wallThick / 2, baseY + 1.45, 0, Math.PI / 2);

        // Right wall
        addWall(wallThick, H, D - wallThick * 2, W / 2 - wallThick / 2, baseY + H / 2, 0);
        addWindowUnit(1.4, 1.3, W / 2 - wallThick / 2, baseY + 1.45, -D * 0.15, Math.PI / 2);

        // Front wall segmented around panoramic bay & door
        const bayW = Math.min(W * 0.45, cfg.windowStyle === 'panoramic' ? 3.8 : 2.6);
        const bayH = Math.min(H - 0.35, 2.25);
        // Header beam above front openings
        addWall(W, Math.max(0.35, H - bayH), wallThick, 0, baseY + H - Math.max(0.35, H - bayH) / 2, D / 2 - wallThick / 2);
        // Corner piers
        addWall(W * 0.16, bayH, wallThick, -W / 2 + (W * 0.16) / 2, baseY + bayH / 2, D / 2 - wallThick / 2);
        addWall(W * 0.16, bayH, wallThick, W / 2 - (W * 0.16) / 2, baseY + bayH / 2, D / 2 - wallThick / 2);

        // Front panoramic window + door
        addWindowUnit(bayW, bayH, -W * 0.11, baseY + bayH / 2, D / 2 - wallThick / 2);
        addDoorUnit(W * 0.27, baseY + 1.08, D / 2 - wallThick / 2);

        // L-shape perpendicular wing on back-right
        if (cfg.shape === 'L-shape') {
          const wingW = Math.max(3.4, W * 0.42);
          const wingD = Math.max(3.2, D * 0.58);
          const wingX = W / 2 - wingW / 2;
          const wingZ = D / 2 + wingD / 2 - wallThick;

          const wingPlinth = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(wingW + 0.2, plinthH, wingD + 0.2)),
            concreteMat
          );
          wingPlinth.position.set(wingX, plinthH / 2, wingZ);
          wingPlinth.receiveShadow = true;
          chaletGroup.add(wingPlinth);

          addWall(wallThick, H, wingD, wingX + wingW / 2 - wallThick / 2, baseY + H / 2, wingZ);
          addWall(wallThick, H, wingD, wingX - wingW / 2 + wallThick / 2, baseY + H / 2, wingZ);
          addWall(wingW, H, wallThick, wingX, baseY + H / 2, wingZ + wingD / 2 - wallThick / 2);
          addWindowUnit(
            wingW * 0.55,
            1.6,
            wingX,
            baseY + 1.4,
            wingZ + wingD / 2 - wallThick / 2
          );
        }

        // Roof assembly (placed inside roofGroup for smooth cutaway lift!)
        const overhang = 0.55;
        const roofW = W + overhang * 2;
        const roofD = D + overhang * 2;
        const roofBaseY = baseY + H;

        if (cfg.roofType === 'flat') {
          const flatSlab = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW, 0.34, roofD)),
            roofCoverMat
          );
          flatSlab.position.set(0, roofBaseY + 0.17, 0);
          flatSlab.castShadow = true;
          roofGroup.add(flatSlab);

          const parapet = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW + 0.08, 0.14, roofD + 0.08)),
            frameMat
          );
          parapet.position.set(0, roofBaseY + 0.34, 0);
          roofGroup.add(parapet);
        } else if (cfg.roofType === 'mono') {
          const monoAngle = 0.24; // ~14 deg
          const monoSlab = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW, 0.24, roofD + 0.4)),
            roofCoverMat
          );
          monoSlab.position.set(0, roofBaseY + 0.55, 0);
          monoSlab.rotation.x = monoAngle;
          monoSlab.castShadow = true;
          roofGroup.add(monoSlab);

          // Clerestory side triangles
          const wedgeShape = new THREE.Shape();
          wedgeShape.moveTo(-D / 2, 0);
          wedgeShape.lineTo(D / 2, 0);
          wedgeShape.lineTo(-D / 2, Math.tan(monoAngle) * D);
          wedgeShape.closePath();
          const wedgeGeo = trackGeo(
            new THREE.ExtrudeGeometry(wedgeShape, { depth: W, bevelEnabled: false })
          );
          const wedge = new THREE.Mesh(wedgeGeo, wallMat);
          wedge.rotation.y = Math.PI / 2;
          wedge.position.set(-W / 2, roofBaseY, 0);
          roofGroup.add(wedge);
        } else {
          // Gable or alpine-steep
          const pitchH = cfg.roofType === 'alpine-steep' ? D * 0.44 : D * 0.28;
          const gableShape = new THREE.Shape();
          gableShape.moveTo(-D / 2, 0);
          gableShape.lineTo(D / 2, 0);
          gableShape.lineTo(0, pitchH);
          gableShape.closePath();

          // Extruded gable tympanums
          const gableGeo = trackGeo(
            new THREE.ExtrudeGeometry(gableShape, { depth: wallThick, bevelEnabled: false })
          );
          const leftGable = new THREE.Mesh(gableGeo, wallMat);
          leftGable.rotation.y = Math.PI / 2;
          leftGable.position.set(-W / 2, roofBaseY, 0);
          leftGable.castShadow = true;

          const rightGable = new THREE.Mesh(gableGeo, wallMat);
          rightGable.rotation.y = Math.PI / 2;
          rightGable.position.set(W / 2 - wallThick, roofBaseY, 0);
          rightGable.castShadow = true;
          roofGroup.add(leftGable, rightGable);

          // Two pitched roof planes
          const halfRun = D / 2 + overhang;
          const slopeLen = Math.hypot(halfRun, pitchH + overhang * 0.45);
          const angle = Math.atan2(pitchH, D / 2);

          const frontPlane = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW, 0.2, slopeLen)),
            roofCoverMat
          );
          frontPlane.position.set(0, roofBaseY + pitchH / 2 + 0.04, halfRun / 2 - 0.12);
          frontPlane.rotation.x = angle;
          frontPlane.castShadow = true;

          const backPlane = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW, 0.2, slopeLen)),
            roofCoverMat
          );
          backPlane.position.set(0, roofBaseY + pitchH / 2 + 0.04, -halfRun / 2 + 0.12);
          backPlane.rotation.x = -angle;
          backPlane.castShadow = true;

          // Ridge beam cap
          const ridgeCap = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW + 0.04, 0.18, 0.24)),
            frameMat
          );
          ridgeCap.position.set(0, roofBaseY + pitchH + 0.12, 0);

          roofGroup.add(frontPlane, backPlane, ridgeCap);

          // Optional Solar Panels on front roof slope
          if (cfg.equipment.solarPanels) {
            const solarMat = trackMat(
              new THREE.MeshPhysicalMaterial({
                color: 0x182538,
                roughness: 0.16,
                metalness: 0.72,
                clearcoat: 1.0,
              })
            );
            const panelCount = Math.max(2, Math.min(4, Math.floor(W / 2.1)));
            for (let p = 0; p < panelCount; p++) {
              const px = -((panelCount - 1) * 1.45) / 2 + p * 1.45;
              const panel = new THREE.Mesh(
                trackGeo(new THREE.BoxGeometry(1.25, 0.06, 1.65)),
                solarMat
              );
              panel.position.set(px, roofBaseY + pitchH * 0.56 + 0.16, halfRun * 0.48);
              panel.rotation.x = angle;
              roofGroup.add(panel);
            }
          }
        }

        // Wood stove chimney pipe if enabled
        if (cfg.equipment.woodStove) {
          const chimney = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 16)),
            frameMat
          );
          chimney.position.set(-W * 0.2, roofBaseY + 1.5, -D * 0.12);
          chimney.castShadow = true;
          roofGroup.add(chimney);
        }
      }

      // 2. Interior partitions & procedural furniture (so user can see & customize interior!)
      const intFloorY = plinthH + 0.08;
      if (cfg.bedrooms > 0) {
        const splitX = W * 0.12;
        const partW = 0.12;
        const partH = Math.min(2.5, H - 0.1);
        const partMesh = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(partW, partH, D * 0.84)),
          interiorWallMat
        );
        partMesh.position.set(splitX, intFloorY + partH / 2, -D * 0.04);
        chaletGroup.add(partMesh);

        // Beds proportional to bedrooms count
        const bedMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.85 })
        );
        const bedFrameMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0x6e4f35, roughness: 0.7 })
        );
        const visibleBeds = Math.min(cfg.bedrooms, 3);
        for (let b = 0; b < visibleBeds; b++) {
          const bz = -D * 0.28 + b * 2.05;
          if (bz < D * 0.34) {
            const bedBase = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(1.75, 0.26, 1.4)),
              bedFrameMat
            );
            bedBase.position.set(W * 0.31, intFloorY + 0.13, bz);
            const mattress = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(1.68, 0.18, 1.32)),
              bedMat
            );
            mattress.position.set(W * 0.31, intFloorY + 0.35, bz);
            chaletGroup.add(bedBase, mattress);
          }
        }
      }

      // Living room sofa & dining table on left zone
      const sofaMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: cfg.interiorStyle === 'contemporary-dark' ? 0x3b3f46 : 0xc4b8a6,
          roughness: 0.88,
        })
      );
      const sofaBase = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.1, 0.42, 0.85)),
        sofaMat
      );
      sofaBase.position.set(-W * 0.2, intFloorY + 0.21, -D * 0.16);
      const sofaBack = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.1, 0.45, 0.22)),
        sofaMat
      );
      sofaBack.position.set(-W * 0.2, intFloorY + 0.52, -D * 0.16 - 0.31);
      chaletGroup.add(sofaBase, sofaBack);

      // Oak dining table
      const tableMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x8f6239, roughness: 0.62 })
      );
      const tableTop = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.5, 0.08, 0.85)),
        tableMat
      );
      tableTop.position.set(-W * 0.22, intFloorY + 0.74, D * 0.16);
      chaletGroup.add(tableTop);

      // Glowing wood stove inside if enabled
      if (cfg.equipment.woodStove) {
        const stoveBody = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.28, 0.3, 0.95, 16)),
          frameMat
        );
        stoveBody.position.set(-W * 0.36, intFloorY + 0.48, -D * 0.28);
        const ember = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.24, 0.22, 0.05)),
          trackMat(
            new THREE.MeshStandardMaterial({
              color: 0xff6a1a,
              emissive: 0xff5500,
              emissiveIntensity: 2.2,
            })
          )
        );
        ember.position.set(-W * 0.36, intFloorY + 0.42, -D * 0.28 + 0.28);
        chaletGroup.add(stoveBody, ember);
      }

      // Mezzanine deck floor if mezzanine shape
      if (cfg.shape === 'mezzanine') {
        const mezzFloor = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W * 0.46, 0.14, D - 0.4)),
          interiorFloorMat
        );
        mezzFloor.position.set(W * 0.24, baseY + 2.35, 0);
        chaletGroup.add(mezzFloor);
      }

      // 3. Optional Wooden Terrace + Railing + Outdoor Lounge
      if (cfg.hasTerrace) {
        const tDepth = Math.max(1.8, cfg.terraceDepth);
        const tZ = D / 2 + tDepth / 2;
        const deck = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W + 0.8, 0.16, tDepth)),
          deckMat
        );
        deck.position.set(0, plinthH - 0.04, tZ);
        deck.castShadow = true;
        deck.receiveShadow = true;
        chaletGroup.add(deck);

        // Terrace support posts
        for (const px of [-W / 2, 0, W / 2]) {
          const post = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.16, plinthH - 0.04, 0.16)),
            frameMat
          );
          post.position.set(px, (plinthH - 0.04) / 2, D / 2 + tDepth - 0.18);
          chaletGroup.add(post);
        }

        // Front wooden steps
        const step = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(2.2, 0.12, 0.45)),
          deckMat
        );
        step.position.set(W * 0.27, 0.06, D / 2 + tDepth + 0.22);
        step.receiveShadow = true;
        chaletGroup.add(step);

        // Glass + wood balustrade along left side of terrace
        const railGlass = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W * 0.56, 0.9, 0.03)),
          glassMat
        );
        railGlass.position.set(-W * 0.18, plinthH + 0.48, D / 2 + tDepth - 0.08);
        const railTop = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W * 0.56, 0.05, 0.08)),
          frameMat
        );
        railTop.position.set(-W * 0.18, plinthH + 0.95, D / 2 + tDepth - 0.08);
        chaletGroup.add(railGlass, railTop);

        // Two minimalist lounge chairs on terrace
        for (const cx of [-W * 0.28, -W * 0.08]) {
          const chairSeat = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.68, 0.1, 0.72)),
            deckMat
          );
          chairSeat.position.set(cx, plinthH + 0.24, tZ + 0.1);
          const chairBack = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.68, 0.52, 0.1)),
            deckMat
          );
          chairBack.position.set(cx, plinthH + 0.48, tZ - 0.22);
          chairBack.rotation.x = -0.2;
          chaletGroup.add(chairSeat, chairBack);
        }
      }

      // 4. Optional Cantilevered Balcony
      if (cfg.hasBalcony) {
        const balY = baseY + H * 0.64;
        const balDeck = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W * 0.72, 0.14, 1.35)),
          deckMat
        );
        balDeck.position.set(-W * 0.08, balY, D / 2 + 0.68);
        balDeck.castShadow = true;
        chaletGroup.add(balDeck);

        const balRail = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W * 0.72, 0.88, 0.03)),
          glassMat
        );
        balRail.position.set(-W * 0.08, balY + 0.48, D / 2 + 1.32);
        const balCap = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W * 0.72, 0.05, 0.08)),
          frameMat
        );
        balCap.position.set(-W * 0.08, balY + 0.94, D / 2 + 1.32);
        chaletGroup.add(balRail, balCap);
      }

      requestRender();
    };

    const setPresetTarget = (p: CameraPreset) => {
      const cfg = configRef.current;
      const span = Math.max(cfg.widthM, cfg.depthM);
      switch (p) {
        case 'front':
          _camTargetPos.set(0, 3.2, span * 1.55);
          _camTargetLook.set(0, 1.6, 0);
          break;
        case 'aerial':
          _camTargetPos.set(span * 1.15, span * 1.35, span * 1.15);
          _camTargetLook.set(0, 0.6, 0);
          break;
        case 'terrace':
          _camTargetPos.set(-span * 0.65, 2.3, span * 1.05);
          _camTargetLook.set(0, 1.2, cfg.depthM * 0.45);
          break;
        case 'interior':
          _camTargetPos.set(span * 0.85, 9.2, span * 0.92);
          _camTargetLook.set(0, 1.0, 0);
          break;
        case 'exterior':
        default:
          _camTargetPos.set(span * 1.15, span * 0.68, span * 1.28);
          _camTargetLook.set(0, 1.45, 0);
          break;
      }
      if (sceneCtxRef.current) {
        sceneCtxRef.current.transitionActive = true;
      }
      requestRender();
    };

    const applyAtmosphere = (t: TimeOfDay) => {
      if (t === 'morning') {
        scene.background = new THREE.Color(0xe6dfd7);
        (scene.fog as THREE.FogExp2).color.setHex(0xe6dfd7);
        sunLight.color.setHex(0xffd7a8);
        sunLight.intensity = 1.9;
        sunLight.position.set(-18, 12, 16);
        hemiLight.intensity = 0.65;
        interiorLight.intensity = 1.8;
      } else if (t === 'dusk') {
        scene.background = new THREE.Color(0x283242);
        (scene.fog as THREE.FogExp2).color.setHex(0x283242);
        sunLight.color.setHex(0xff9b66);
        sunLight.intensity = 1.1;
        sunLight.position.set(16, 7, -14);
        hemiLight.intensity = 0.42;
        interiorLight.intensity = 5.5;
      } else {
        scene.background = new THREE.Color(0xdbe4ea);
        (scene.fog as THREE.FogExp2).color.setHex(0xdbe4ea);
        sunLight.color.setHex(0xfff1dc);
        sunLight.intensity = 2.2;
        sunLight.position.set(16, 22, 14);
        hemiLight.intensity = 0.72;
        interiorLight.intensity = 2.4;
      }
      requestRender();
    };

    sceneCtxRef.current = {
      renderer,
      scene,
      camera,
      controls,
      chaletGroup,
      roofGroup,
      sunLight,
      hemiLight,
      interiorLight,
      isSoftwareGl,
      maxAniso,
      requestRender,
      transitionActive,
      roofTargetY,
      roofCurrentY,
      setPresetTarget,
      applyAtmosphere,
      rebuildChalet,
    };

    // Build initial chalet
    rebuildChalet(configRef.current);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    // ResizeObserver for crisp container responsiveness
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(300, entry.contentRect.width);
        const h = Math.max(280, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      disposeDynamic();
      groundGeo.dispose();
      groundMat.dispose();
      gravelGeo.dispose();
      gravelMat.dispose();
      terrainTex.dispose();
      trunkGeo.dispose();
      trunkMat.dispose();
      coneLowGeo.dispose();
      coneTopGeo.dispose();
      foliageMat.dispose();
      peakMat.dispose();
      snowMat.dispose();
      renderer.dispose();
    };
  }, []);

  // Rebuild chalet geometry whenever config changes
  useEffect(() => {
    sceneCtxRef.current?.rebuildChalet(config);
  }, [config]);

  // Smooth cutaway roof lift
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    ctx.roofTargetY = roofCutaway ? 4.2 : 0;
    ctx.requestRender();
  }, [roofCutaway]);

  const handlePresetClick = (p: CameraPreset) => {
    setPreset(p);
    if (p === 'interior' && !roofCutaway) {
      setRoofCutaway(true);
    } else if (p !== 'interior' && roofCutaway) {
      setRoofCutaway(false);
    }
    sceneCtxRef.current?.setPresetTarget(p);
  };

  const handleTimeClick = (t: TimeOfDay) => {
    setTimeOfDay(t);
    sceneCtxRef.current?.applyAtmosphere(t);
  };

  const handleSnapshot = () => {
    const ctx = sceneCtxRef.current;
    if (!ctx) return;
    ctx.renderer.render(ctx.scene, ctx.camera);
    const dataUrl = ctx.renderer.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${(config.projectName || 'chalet-3d').toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = dataUrl;
    link.click();
  };

  if (webglError) {
    return (
      <div
        className={`relative flex items-center justify-center rounded-xl border border-[#E4E2DC] bg-[#EAE7DF] p-8 text-center ${className}`}
      >
        <div className="max-w-md space-y-3">
          <p className="font-display text-lg font-semibold text-[#1C1E21]">
            Aperçu 3D temporairement indisponible
          </p>
          <p className="text-sm text-[#5A5E66]">
            Votre navigateur n’a pas pu initialiser le contexte WebGL. Vous pouvez continuer à
            configurer votre chalet et consulter les plans 2D ainsi que le devis détaillé.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-xl border border-[#E4E2DC] bg-[#DBE4EA] ${className}`}>
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Minimal top-left dimensional overlay (no backdrop-blur over WebGL) */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-3 rounded-lg bg-[#1C1E21]/88 px-3.5 py-2 text-xs text-white shadow-sm">
        <span className="font-display font-semibold tracking-tight">{config.projectName}</span>
        <span className="text-white/40" aria-hidden="true">
          ·
        </span>
        <span className="font-mono tabular-nums text-[#E5C8A8]">
          {Math.round(config.widthM * config.depthM)} m²
        </span>
        <span className="text-white/40" aria-hidden="true">
          ·
        </span>
        <span className="font-mono tabular-nums text-white/80">
          {config.widthM.toFixed(1)} × {config.depthM.toFixed(1)} m
        </span>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div
        className={`absolute bottom-4 left-1/2 z-10 w-[min(94%,780px)] -translate-x-1/2 transition-transform duration-200 ${
          hudOpen ? 'translate-y-0' : 'translate-y-[calc(100%-34px)]'
        }`}
      >
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setHudOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/15 bg-[#1C1E21]/92 px-3 py-1 text-[11px] font-medium text-white/85 hover:text-white whitespace-nowrap shrink-0"
          >
            {hudOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
            {hudOpen ? 'Masquer la barre 3D (H)' : 'Afficher les contrôles 3D (H)'}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-[#1C1E21]/92 p-2 text-white shadow-lg">
          {/* Camera presets */}
          <div className="flex items-center gap-1 overflow-x-auto">
            {(
              [
                { id: 'exterior', label: '3/4 Extérieur' },
                { id: 'front', label: 'Façade' },
                { id: 'terrace', label: 'Terrasse' },
                { id: 'aerial', label: 'Aérien' },
                { id: 'interior', label: 'Intérieur' },
              ] as { id: CameraPreset; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePresetClick(item.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  preset === item.id
                    ? 'bg-[#9A5B25] text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Actions: Roof Cutaway, Time of Day, Capture, Reset */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setRoofCutaway((v) => !v)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                roofCutaway
                  ? 'bg-white text-[#1C1E21]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title="Soulever la toiture pour inspecter l'intérieur"
            >
              {roofCutaway ? <Eye className="h-3.5 w-3.5" /> : <Layers className="h-3.5 w-3.5" />}
              <span>{roofCutaway ? 'Toit ouvert' : 'Coupe intérieure'}</span>
            </button>

            <div className="flex items-center rounded-md bg-white/10 p-0.5">
              <button
                type="button"
                onClick={() => handleTimeClick('morning')}
                title="Matin alpin"
                className={`rounded p-1.5 transition-colors ${
                  timeOfDay === 'morning' ? 'bg-white/25 text-white' : 'text-white/65 hover:text-white'
                }`}
              >
                <Sunrise className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleTimeClick('day')}
                title="Plein jour"
                className={`rounded p-1.5 transition-colors ${
                  timeOfDay === 'day' ? 'bg-white/25 text-white' : 'text-white/65 hover:text-white'
                }`}
              >
                <Sun className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleTimeClick('dusk')}
                title="Crépuscule"
                className={`rounded p-1.5 transition-colors ${
                  timeOfDay === 'dusk' ? 'bg-white/25 text-white' : 'text-white/65 hover:text-white'
                }`}
              >
                <Moon className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleSnapshot}
              title="Exporter une image PNG"
              className="flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-white/20 whitespace-nowrap shrink-0"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Photo</span>
            </button>

            <button
              type="button"
              onClick={() => handlePresetClick('exterior')}
              title="Réinitialiser la caméra"
              className="rounded-md bg-white/10 p-1.5 text-white/80 hover:bg-white/20 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
