import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Eye,
  Grid,
  Layers,
  Moon,
  RotateCcw,
  Sun,
  Sunrise,
} from 'lucide-react';
import {
  ARCHITECTURAL_STYLES,
  ROOF_MATERIALS,
  WOOD_COLORS,
  getEffectiveArchitecturalStyle,
  getEffectiveOpenings,
  getEffectiveRoofOverhangM,
  getEffectiveRoofPitchDeg,
  getEffectiveStiltHeightM,
} from '../data/chaletData';
import { ChaletConfig, ChaletOpening, FacadeSide } from '../types/chalet';

interface ChaletViewport3DProps {
  config: ChaletConfig;
  className?: string;
}

type CameraPreset = 'exterior' | 'front' | 'aerial' | 'terrace' | 'interior';
type TimeOfDay = 'morning' | 'day' | 'dusk';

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
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    if (vertical) {
      ctx.fillRect(offset, 0, step, 512);
    } else {
      ctx.fillRect(0, offset, 512, step);
    }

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
  } else if (materialType === 'thatch') {
    const rows = 26;
    const rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * rh;
      ctx.fillStyle = r % 2 === 0 ? 'rgba(255,240,190,0.14)' : 'rgba(60,40,12,0.16)';
      ctx.fillRect(0, y, 512, rh);
      ctx.strokeStyle = 'rgba(72,48,16,0.35)';
      ctx.lineWidth = 1.4;
      for (let x = 0; x < 512; x += 7) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (r % 2 === 0 ? 2 : -2), y + rh);
        ctx.stroke();
      }
    }
  } else {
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
  const [structureMode, setStructureMode] = useState(false);
  const [webglError, setWebglError] = useState(false);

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
    rebuildChalet: (cfg: ChaletConfig, showFrameOnly: boolean) => void;
  } | null>(null);

  const configRef = useRef(config);
  configRef.current = config;
  const structureModeRef = useRef(structureMode);
  structureModeRef.current = structureMode;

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

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, initW / initH, 0.2, 240);
    camera.position.set(13, 7.5, 14);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 4.2;
    controls.maxDistance = 42;
    controls.target.set(0, 1.4, 0);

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
      cap.position.set(Math.cos(a) * dist, h - (h * 0.42) / 2 - 1.48, Math.sin(a) * dist);
      cap.rotation.y = i * 0.7;
      peakGroup.add(cap);
    }
    scene.add(peakGroup);

    const chaletGroup = new THREE.Group();
    const roofGroup = new THREE.Group();
    scene.add(chaletGroup);
    scene.add(roofGroup);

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

    const rebuildChalet = (cfg: ChaletConfig, showFrameOnly: boolean) => {
      clearGroup(chaletGroup);
      clearGroup(roofGroup);
      disposeDynamic();

      const W = Math.max(4.0, Math.min(16, cfg.widthM));
      const D = Math.max(3.5, Math.min(12, cfg.depthM));
      const H =
        cfg.shape === 'mezzanine' ? Math.max(3.8, cfg.wallHeightM + 1.0) : cfg.wallHeightM;
      const archStyle = getEffectiveArchitecturalStyle(cfg);
      const stiltH = getEffectiveStiltHeightM(cfg);
      const pitchDeg = getEffectiveRoofPitchDeg(cfg);
      const overhang = getEffectiveRoofOverhangM(cfg);
      const studSpacing = (cfg.studSpacingMm ?? 600) / 1000;
      const openings = getEffectiveOpenings(cfg);

      const colorDef = WOOD_COLORS.find((c) => c.id === cfg.woodColor) || WOOD_COLORS[1];
      const roofMatDef =
        ROOF_MATERIALS.find((r) => r.id === cfg.roofMaterial) || ROOF_MATERIALS[0];

      const isHorizontalCladding =
        archStyle === 'louisiane' || archStyle === 'japonais-machiya' || archStyle === 'rondins';
      const wallTex = trackTex(
        createWoodPlankTexture(colorDef.hex, colorDef.grainHex, !isHorizontalCladding)
      );
      const deckTex = trackTex(createWoodPlankTexture('#b2895d', '#825d36', false));
      const roofTex = trackTex(createRoofTexture(cfg.roofMaterial, roofMatDef.colorHex));

      const wallMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: wallTex,
          roughness: cfg.woodType === 'shou-sugi-ban' ? 0.85 : 0.72,
          metalness: 0.03,
          transparent: showFrameOnly,
          opacity: showFrameOnly ? 0.16 : 1,
          depthWrite: !showFrameOnly,
        })
      );
      const studMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xd9b382,
          roughness: 0.78,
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
        new THREE.MeshStandardMaterial({
          color: archStyle === 'africain' ? 0x9b6446 : 0x7b7d7f,
          roughness: 0.92,
        })
      );
      const creamColumnMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: archStyle === 'louisiane' ? 0xf2eee4 : 0x5b3a24,
          roughness: 0.68,
        })
      );
      const shutterMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0x3b4d3f,
          roughness: 0.72,
        })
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
          roughness: cfg.roofMaterial === 'zinc' ? 0.36 : cfg.roofMaterial === 'thatch' ? 0.95 : 0.78,
          metalness: cfg.roofMaterial === 'zinc' ? 0.55 : 0.03,
          transparent: showFrameOnly,
          opacity: showFrameOnly ? 0.22 : 1,
          depthWrite: !showFrameOnly,
        })
      );
      const deckMat = trackMat(
        new THREE.MeshStandardMaterial({
          map: deckTex,
          roughness: 0.76,
          metalness: 0.02,
        })
      );

      // 1. Foundation Plinth OR Louisiana Stilts (Pilotis)
      const plinthH =
        archStyle === 'louisiane'
          ? Math.max(0.75, stiltH)
          : archStyle === 'africain'
          ? Math.max(0.42, stiltH)
          : 0.28;

      if (archStyle === 'louisiane') {
        // Raised timber floor beam platform + visible stilt piers underneath
        const rimDeck = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W + 0.24, 0.22, D + 0.24)),
          deckMat
        );
        rimDeck.position.set(0, plinthH - 0.11, 0);
        rimDeck.castShadow = true;
        rimDeck.receiveShadow = true;
        chaletGroup.add(rimDeck);

        const colsX = Math.max(3, Math.round(W / 2.6) + 1);
        const colsZ = Math.max(3, Math.round(D / 2.6) + 1);
        const stiltGeo = trackGeo(new THREE.BoxGeometry(0.18, plinthH - 0.18, 0.18));
        const footingGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.14, 0.32));
        for (let ix = 0; ix < colsX; ix++) {
          for (let iz = 0; iz < colsZ; iz++) {
            const sx = -W / 2 + 0.2 + (ix / (colsX - 1)) * (W - 0.4);
            const sz = -D / 2 + 0.2 + (iz / (colsZ - 1)) * (D - 0.4);
            const post = new THREE.Mesh(stiltGeo, creamColumnMat);
            post.position.set(sx, (plinthH - 0.18) / 2 + 0.07, sz);
            post.castShadow = true;
            const footing = new THREE.Mesh(footingGeo, concreteMat);
            footing.position.set(sx, 0.07, sz);
            chaletGroup.add(post, footing);
          }
        }
      } else {
        const plinth = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W + 0.24, plinthH, D + 0.24)),
          concreteMat
        );
        plinth.position.set(0, plinthH / 2, 0);
        plinth.castShadow = true;
        plinth.receiveShadow = true;
        chaletGroup.add(plinth);
      }

      const floorMesh = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(W - 0.3, 0.08, D - 0.3)),
        interiorFloorMat
      );
      floorMesh.position.set(0, plinthH + 0.04, 0);
      floorMesh.receiveShadow = true;
      chaletGroup.add(floorMesh);

      const wallThick = Math.max(0.14, cfg.wallThickness / 1000);
      const baseY = plinthH;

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
        m.castShadow = !showFrameOnly;
        m.receiveShadow = true;
        chaletGroup.add(m);
        return m;
      };

      // Stacked horizontal logs builder for 'rondins' (Fuste) style
      const buildLogWall = (
        facade: FacadeSide,
        spanLen: number,
        isXAxis: boolean,
        fixedCoord: number,
        yPhaseShift: number
      ) => {
        const logR = Math.max(0.095, Math.min(0.135, wallThick * 0.55));
        const courseH = logR * 1.82;
        const courses = Math.max(6, Math.floor(H / courseH));
        const tailOverhang = 0.32;
        const facadeOps = openings
          .filter((o) => o.facade === facade)
          .map((o) => {
            const cw = Math.min(spanLen - 0.5, o.widthM);
            const ch = Math.min(H - 0.15, o.heightM);
            const csill = o.kind === 'door' || o.kind === 'bay' ? 0 : Math.min(H - ch - 0.1, o.sillM);
            const rawCx = ((o.offsetPct - 50) / 100) * (spanLen - cw - 0.4);
            const cx = facade === 'back' || facade === 'right' ? -rawCx : rawCx;
            return {
              minX: cx - cw / 2,
              maxX: cx + cw / 2,
              minY: csill,
              maxY: csill + ch,
            };
          });

        for (let c = 0; c < courses; c++) {
          const ly = baseY + logR * 0.85 + c * courseH + yPhaseShift;
          if (ly > baseY + H + logR * 0.4) continue;
          const localY = ly - baseY;

          // Split wall span around openings intersecting this course height
          let segments: [number, number][] = [
            [-spanLen / 2 - tailOverhang, spanLen / 2 + tailOverhang],
          ];
          for (const op of facadeOps) {
            if (localY + logR * 0.65 > op.minY && localY - logR * 0.65 < op.maxY) {
              const nextSegs: [number, number][] = [];
              for (const [s0, s1] of segments) {
                if (op.maxX <= s0 || op.minX >= s1) {
                  nextSegs.push([s0, s1]);
                } else {
                  if (op.minX - s0 > 0.18) nextSegs.push([s0, op.minX]);
                  if (s1 - op.maxX > 0.18) nextSegs.push([op.maxX, s1]);
                }
              }
              segments = nextSegs;
            }
          }

          for (const [segStart, segEnd] of segments) {
            const segLen = segEnd - segStart;
            if (segLen < 0.15) continue;
            const mid = (segStart + segEnd) / 2;
            const logGeo = trackGeo(new THREE.CylinderGeometry(logR, logR, segLen, 12));
            if (isXAxis) {
              logGeo.rotateZ(Math.PI / 2);
            } else {
              logGeo.rotateX(Math.PI / 2);
            }
            const logMesh = new THREE.Mesh(logGeo, wallMat);
            logMesh.position.set(isXAxis ? mid : fixedCoord, ly, isXAxis ? fixedCoord : mid);
            logMesh.castShadow = true;
            logMesh.receiveShadow = true;
            chaletGroup.add(logMesh);
          }
        }
      };

      // Build timber frame studs along wall for Ossature mode!
      const buildWallStuds = (spanLen: number, isXAxis: boolean, fixedCoord: number) => {
        if (!showFrameOnly) return;
        const studW = 0.055;
        const studD = Math.max(0.12, wallThick - 0.03);
        // Bottom & top double plates
        const plateGeo = trackGeo(
          new THREE.BoxGeometry(
            isXAxis ? spanLen : studD,
            0.06,
            isXAxis ? studD : spanLen
          )
        );
        const botPlate = new THREE.Mesh(plateGeo, studMat);
        botPlate.position.set(
          isXAxis ? 0 : fixedCoord,
          baseY + 0.03,
          isXAxis ? fixedCoord : 0
        );
        const topPlate = new THREE.Mesh(plateGeo, studMat);
        topPlate.position.set(
          isXAxis ? 0 : fixedCoord,
          baseY + H - 0.03,
          isXAxis ? fixedCoord : 0
        );
        chaletGroup.add(botPlate, topPlate);

        const count = Math.max(2, Math.floor(spanLen / studSpacing) + 1);
        const studGeo = trackGeo(
          new THREE.BoxGeometry(
            isXAxis ? studW : studD,
            H - 0.12,
            isXAxis ? studD : studW
          )
        );
        for (let i = 0; i <= count; i++) {
          const offset = -spanLen / 2 + Math.min(spanLen, i * studSpacing);
          const stud = new THREE.Mesh(studGeo, studMat);
          stud.position.set(
            isXAxis ? offset : fixedCoord,
            baseY + H / 2,
            isXAxis ? fixedCoord : offset
          );
          chaletGroup.add(stud);
        }
      };

      const addOpening3D = (op: ChaletOpening, facadeLen: number, posX: number, posZ: number, rotY: number) => {
        const clampedW = Math.min(facadeLen - 0.5, op.widthM);
        const clampedH = Math.min(H - 0.15, op.heightM);
        const clampedSill = op.kind === 'door' || op.kind === 'bay' ? 0 : Math.min(H - clampedH - 0.1, op.sillM);
        const centerLocal = ((op.offsetPct - 50) / 100) * (facadeLen - clampedW - 0.4);

        const group = new THREE.Group();
        group.position.set(posX, baseY + clampedSill + clampedH / 2, posZ);
        group.rotation.y = rotY;
        // Shift along local X
        const shiftVec = new THREE.Vector3(centerLocal, 0, 0).applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          rotY
        );
        group.position.add(shiftVec);

        if (op.kind === 'door') {
          const dW = cfg.doorStyle === 'double-alpine' ? Math.max(1.3, clampedW) : clampedW;
          const frame = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(dW + 0.1, clampedH + 0.06, wallThick + 0.08)),
            frameMat
          );
          group.add(frame);

          const leafMat =
            cfg.doorStyle === 'glazed-modern'
              ? glassMat
              : trackMat(new THREE.MeshStandardMaterial({ color: 0x6c472a, roughness: 0.65 }));
          const leaf = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(dW - 0.05, clampedH - 0.05, wallThick + 0.1)),
            leafMat
          );
          group.add(leaf);

          const handleMat = trackMat(
            new THREE.MeshStandardMaterial({ color: 0xd0d4d9, metalness: 0.9, roughness: 0.2 })
          );
          const handle = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.42, 8)),
            handleMat
          );
          handle.position.set(dW * 0.34, 0, (wallThick + 0.14) / 2);
          group.add(handle);
        } else {
          const frameThick = 0.06;
          const frameDepth = wallThick + 0.06;
          const topBar = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(clampedW, frameThick, frameDepth)),
            frameMat
          );
          topBar.position.y = clampedH / 2 - frameThick / 2;
          const botBar = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(clampedW, frameThick, frameDepth)),
            frameMat
          );
          botBar.position.y = -clampedH / 2 + frameThick / 2;
          const leftBar = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(frameThick, clampedH, frameDepth)),
            frameMat
          );
          leftBar.position.x = -clampedW / 2 + frameThick / 2;
          const rightBar = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(frameThick, clampedH, frameDepth)),
            frameMat
          );
          rightBar.position.x = clampedW / 2 - frameThick / 2;
          group.add(topBar, botBar, leftBar, rightBar);

          if (cfg.windowStyle === 'atelier' || cfg.windowStyle === 'classic') {
            const midMullion = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(0.035, clampedH - frameThick * 2, frameDepth * 0.7)),
              frameMat
            );
            group.add(midMullion);
          }
          if (cfg.windowStyle === 'atelier') {
            const crossBar = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(clampedW - frameThick * 2, 0.035, frameDepth * 0.7)),
              frameMat
            );
            group.add(crossBar);
          }

          const glass = new THREE.Mesh(
            trackGeo(
              new THREE.BoxGeometry(clampedW - frameThick * 2, clampedH - frameThick * 2, 0.025)
            ),
            glassMat
          );
          group.add(glass);

          // Decorative louvered shutters for Style Louisiane windows
          if (archStyle === 'louisiane' && op.kind === 'window') {
            const shutterW = Math.min(0.42, clampedW * 0.34);
            const sGeo = trackGeo(new THREE.BoxGeometry(shutterW, clampedH, 0.04));
            const leftS = new THREE.Mesh(sGeo, shutterMat);
            leftS.position.set(-clampedW / 2 - shutterW / 2 - 0.03, 0, frameDepth / 2 + 0.02);
            const rightS = new THREE.Mesh(sGeo, shutterMat);
            rightS.position.set(clampedW / 2 + shutterW / 2 + 0.03, 0, frameDepth / 2 + 0.02);
            group.add(leftS, rightS);
          }
        }

        // Lintel header beam visible in Ossature mode
        if (showFrameOnly) {
          const lintel = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(clampedW + 0.24, 0.16, wallThick)),
            studMat
          );
          lintel.position.y = clampedH / 2 + 0.09;
          group.add(lintel);
        }

        chaletGroup.add(group);
      };

      if (cfg.shape === 'A-frame') {
        const ridgeH = Math.max(4.6, (W / 2) * Math.tan((pitchDeg * Math.PI) / 180) + 1.2);
        const aShape = new THREE.Shape();
        aShape.moveTo(-W / 2, 0);
        aShape.lineTo(W / 2, 0);
        aShape.lineTo(0, ridgeH);
        aShape.closePath();

        const backGeo = trackGeo(
          new THREE.ExtrudeGeometry(aShape, { depth: wallThick, bevelEnabled: false })
        );
        const backWall = new THREE.Mesh(backGeo, wallMat);
        backWall.position.set(0, baseY, -D / 2);
        chaletGroup.add(backWall);

        addWall(W, 2.25, wallThick, 0, baseY + 1.125, D / 2 - wallThick / 2);
        openings.forEach((op) => {
          if (op.facade === 'front') addOpening3D(op, W, 0, D / 2 - wallThick / 2, 0);
        });

        const slopeLen = Math.hypot(W / 2 + overhang, ridgeH + 0.25);
        const slopeAngle = Math.atan2(ridgeH, W / 2);
        const leftSlope = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(slopeLen, 0.22, D + overhang * 2)),
          roofCoverMat
        );
        leftSlope.position.set(-W / 4 - 0.1, baseY + ridgeH / 2 + 0.08, 0);
        leftSlope.rotation.z = slopeAngle;

        const rightSlope = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(slopeLen, 0.22, D + overhang * 2)),
          roofCoverMat
        );
        rightSlope.position.set(W / 4 + 0.1, baseY + ridgeH / 2 + 0.08, 0);
        rightSlope.rotation.z = -slopeAngle;
        roofGroup.add(leftSlope, rightSlope);
      } else {
        // Perimeter structural walls: stacked cylindrical logs for 'rondins', or framed walls
        if (archStyle === 'rondins' && !showFrameOnly) {
          const logHalfCourse = Math.max(0.095, Math.min(0.135, wallThick * 0.55)) * 0.91;
          buildLogWall('front', W, true, D / 2 - wallThick / 2, 0);
          buildLogWall('back', W, true, -D / 2 + wallThick / 2, 0);
          buildLogWall('left', D, false, -W / 2 + wallThick / 2, logHalfCourse);
          buildLogWall('right', D, false, W / 2 - wallThick / 2, logHalfCourse);
        } else {
          addWall(W, H, wallThick, 0, baseY + H / 2, -D / 2 + wallThick / 2);
          addWall(W, H, wallThick, 0, baseY + H / 2, D / 2 - wallThick / 2);
          addWall(wallThick, H, D - wallThick * 2, -W / 2 + wallThick / 2, baseY + H / 2, 0);
          addWall(wallThick, H, D - wallThick * 2, W / 2 - wallThick / 2, baseY + H / 2, 0);
        }

        buildWallStuds(W, true, D / 2 - wallThick / 2);
        buildWallStuds(W, true, -D / 2 + wallThick / 2);
        buildWallStuds(D - wallThick * 2, false, -W / 2 + wallThick / 2);
        buildWallStuds(D - wallThick * 2, false, W / 2 - wallThick / 2);

        // Place user-defined openings on each of the 4 facades!
        openings.forEach((op) => {
          if (op.facade === 'front') {
            addOpening3D(op, W, 0, D / 2 - wallThick / 2, 0);
          } else if (op.facade === 'back') {
            addOpening3D(op, W, 0, -D / 2 + wallThick / 2, Math.PI);
          } else if (op.facade === 'left') {
            addOpening3D(op, D, -W / 2 + wallThick / 2, 0, -Math.PI / 2);
          } else if (op.facade === 'right') {
            addOpening3D(op, D, W / 2 - wallThick / 2, 0, Math.PI / 2);
          }
        });

        // L-shape perpendicular wing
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
          chaletGroup.add(wingPlinth);

          addWall(wallThick, H, wingD, wingX + wingW / 2 - wallThick / 2, baseY + H / 2, wingZ);
          addWall(wallThick, H, wingD, wingX - wingW / 2 + wallThick / 2, baseY + H / 2, wingZ);
          addWall(wingW, H, wallThick, wingX, baseY + H / 2, wingZ + wingD / 2 - wallThick / 2);
        }

        // Roof assembly with exact pitchDeg & overhang
        const roofW = W + overhang * 2;
        const roofD = D + overhang * 2;
        const roofBaseY = baseY + H;
        const pitchRad = (pitchDeg * Math.PI) / 180;

        if (cfg.roofType === 'flat') {
          const flatSlab = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW, 0.34, roofD)),
            roofCoverMat
          );
          flatSlab.position.set(0, roofBaseY + 0.17, 0);
          flatSlab.castShadow = !showFrameOnly;
          roofGroup.add(flatSlab);

          const parapet = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW + 0.08, 0.14, roofD + 0.08)),
            frameMat
          );
          parapet.position.set(0, roofBaseY + 0.34, 0);
          roofGroup.add(parapet);
        } else if (cfg.roofType === 'mono') {
          const monoAngle = Math.max(0.08, Math.min(0.45, pitchRad));
          const monoSlab = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW, 0.22, roofD / Math.cos(monoAngle))),
            roofCoverMat
          );
          const rise = Math.tan(monoAngle) * D;
          monoSlab.position.set(0, roofBaseY + rise / 2 + 0.1, 0);
          monoSlab.rotation.x = monoAngle;
          monoSlab.castShadow = !showFrameOnly;
          roofGroup.add(monoSlab);

          const wedgeShape = new THREE.Shape();
          wedgeShape.moveTo(-D / 2, 0);
          wedgeShape.lineTo(D / 2, 0);
          wedgeShape.lineTo(-D / 2, rise);
          wedgeShape.closePath();
          const wedgeGeo = trackGeo(
            new THREE.ExtrudeGeometry(wedgeShape, { depth: W, bevelEnabled: false })
          );
          const wedge = new THREE.Mesh(wedgeGeo, wallMat);
          wedge.rotation.y = Math.PI / 2;
          wedge.position.set(-W / 2, roofBaseY, 0);
          roofGroup.add(wedge);
        } else {
          // Gable or alpine-steep using exact pitchDeg
          const pitchH = Math.max(0.6, (D / 2) * Math.tan(pitchRad));
          const gableShape = new THREE.Shape();
          gableShape.moveTo(-D / 2, 0);
          gableShape.lineTo(D / 2, 0);
          gableShape.lineTo(0, pitchH);
          gableShape.closePath();

          const gableGeo = trackGeo(
            new THREE.ExtrudeGeometry(gableShape, { depth: wallThick, bevelEnabled: false })
          );
          const leftGable = new THREE.Mesh(gableGeo, wallMat);
          leftGable.rotation.y = Math.PI / 2;
          leftGable.position.set(-W / 2, roofBaseY, 0);
          const rightGable = new THREE.Mesh(gableGeo, wallMat);
          rightGable.rotation.y = Math.PI / 2;
          rightGable.position.set(W / 2 - wallThick, roofBaseY, 0);
          roofGroup.add(leftGable, rightGable);

          const halfRun = D / 2 + overhang;
          const slopeLen = Math.hypot(halfRun, pitchH + overhang * Math.tan(pitchRad));
          const angle = Math.atan2(pitchH, D / 2);

          const frontPlane = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW, 0.18, slopeLen)),
            roofCoverMat
          );
          frontPlane.position.set(0, roofBaseY + pitchH / 2 + 0.04, halfRun / 2 - overhang * 0.18);
          frontPlane.rotation.x = angle;
          frontPlane.castShadow = !showFrameOnly;

          const backPlane = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW, 0.18, slopeLen)),
            roofCoverMat
          );
          backPlane.position.set(0, roofBaseY + pitchH / 2 + 0.04, -halfRun / 2 + overhang * 0.18);
          backPlane.rotation.x = -angle;
          backPlane.castShadow = !showFrameOnly;

          const ridgeCap = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(roofW + 0.04, 0.18, 0.24)),
            frameMat
          );
          ridgeCap.position.set(0, roofBaseY + pitchH + 0.12, 0);
          roofGroup.add(frontPlane, backPlane, ridgeCap);

          // Visible structural rafters (chevrons) in Ossature mode
          if (showFrameOnly) {
            const rCount = Math.max(4, Math.floor(roofW / studSpacing));
            const rafterGeo = trackGeo(new THREE.BoxGeometry(0.06, 0.18, slopeLen));
            for (let r = 0; r <= rCount; r++) {
              const rx = -roofW / 2 + (r / rCount) * roofW;
              const rf = new THREE.Mesh(rafterGeo, studMat);
              rf.position.set(rx, roofBaseY + pitchH / 2 - 0.06, halfRun / 2 - overhang * 0.18);
              rf.rotation.x = angle;
              const rb = new THREE.Mesh(rafterGeo, studMat);
              rb.position.set(rx, roofBaseY + pitchH / 2 - 0.06, -halfRun / 2 + overhang * 0.18);
              rb.rotation.x = -angle;
              roofGroup.add(rf, rb);
            }
          }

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
              panel.position.set(px, roofBaseY + pitchH * 0.56 + 0.16, halfRun * 0.46);
              panel.rotation.x = angle;
              roofGroup.add(panel);
            }
          }
        }

        if (cfg.equipment.woodStove) {
          const stoveX =
            cfg.stovePosition === 'center'
              ? 0
              : cfg.stovePosition === 'right'
              ? W * 0.08
              : -W * 0.34;
          const chimney = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 16)),
            frameMat
          );
          chimney.position.set(stoveX, roofBaseY + 1.5, -D * 0.16);
          roofGroup.add(chimney);
        }
      }

      // 2. Interior partitions & dynamic room layout
      const intFloorY = plinthH + 0.08;
      const livingPct = (cfg.livingRatioPct ?? 58) / 100;
      const splitX = -W / 2 + W * livingPct;

      if (cfg.bedrooms > 0) {
        const partH = Math.min(2.5, H - 0.1);
        const partMesh = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.12, partH, D * 0.86)),
          interiorWallMat
        );
        partMesh.position.set(splitX, intFloorY + partH / 2, -D * 0.04);
        chaletGroup.add(partMesh);

        const bedMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0xf0ede6, roughness: 0.85 })
        );
        const bedFrameMat = trackMat(
          new THREE.MeshStandardMaterial({ color: 0x6e4f35, roughness: 0.7 })
        );
        const nightCenterX = splitX + (W / 2 - splitX) / 2;
        const visibleBeds = Math.min(cfg.bedrooms, 3);
        for (let b = 0; b < visibleBeds; b++) {
          const bz = -D * 0.28 + b * 2.0;
          if (bz < D * 0.34) {
            const bedBase = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(Math.min(1.75, W / 2 - splitX - 0.35), 0.26, 1.35)),
              bedFrameMat
            );
            bedBase.position.set(nightCenterX, intFloorY + 0.13, bz);
            const mattress = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(Math.min(1.68, W / 2 - splitX - 0.42), 0.18, 1.28)),
              bedMat
            );
            mattress.position.set(nightCenterX, intFloorY + 0.35, bz);
            chaletGroup.add(bedBase, mattress);
          }
        }
      }

      // Living room sofa & kitchen layout
      const livingCenterX = -W / 2 + (W * livingPct) / 2;
      const sofaMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: cfg.interiorStyle === 'contemporary-dark' ? 0x3b3f46 : 0xc4b8a6,
          roughness: 0.88,
        })
      );
      const sofaBase = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(Math.min(2.1, W * livingPct * 0.55), 0.42, 0.82)),
        sofaMat
      );
      sofaBase.position.set(livingCenterX - 0.3, intFloorY + 0.21, 0.2);
      chaletGroup.add(sofaBase);

      // Kitchen counter according to kitchenLayout
      const kitchenMat = trackMat(
        new THREE.MeshStandardMaterial({ color: 0x363a40, roughness: 0.55 })
      );
      const kitchenCounter = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(Math.min(2.4, W * livingPct * 0.65), 0.9, 0.65)),
        kitchenMat
      );
      kitchenCounter.position.set(livingCenterX, intFloorY + 0.45, -D / 2 + 0.52);
      chaletGroup.add(kitchenCounter);

      if (cfg.kitchenLayout === 'ilot') {
        const island = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(1.4, 0.9, 0.75)),
          kitchenMat
        );
        island.position.set(livingCenterX, intFloorY + 0.45, -D / 2 + 1.85);
        chaletGroup.add(island);
      } else if (cfg.kitchenLayout === 'L') {
        const lWing = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.62, 0.9, 1.4)),
          kitchenMat
        );
        lWing.position.set(-W / 2 + 0.52, intFloorY + 0.45, -D / 2 + 1.25);
        chaletGroup.add(lWing);
      }

      // Wood stove at user's chosen position
      if (cfg.equipment.woodStove) {
        const stoveX =
          cfg.stovePosition === 'center'
            ? 0
            : cfg.stovePosition === 'right'
            ? splitX - 0.45
            : -W / 2 + 0.55;
        const stoveBody = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.28, 0.3, 0.95, 16)),
          frameMat
        );
        stoveBody.position.set(stoveX, intFloorY + 0.48, -D * 0.16);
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
        ember.position.set(stoveX, intFloorY + 0.42, -D * 0.16 + 0.28);
        chaletGroup.add(stoveBody, ember);
      }

      if (cfg.shape === 'mezzanine') {
        const mezzFloor = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W * 0.46, 0.14, D - 0.4)),
          interiorFloorMat
        );
        mezzFloor.position.set(W * 0.24, baseY + 2.35, 0);
        chaletGroup.add(mezzFloor);
      }

      // 3. Terrace, Covered Veranda (Louisiane / Africain) & Japanese Koshi Screens
      if (cfg.hasTerrace) {
        const tDepth = Math.max(1.8, cfg.terraceDepth);
        const tZ = D / 2 + tDepth / 2;
        const deckW = archStyle === 'louisiane' || archStyle === 'africain' ? W + 0.6 : W + 0.8;
        const deck = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(deckW, 0.16, tDepth)),
          deckMat
        );
        deck.position.set(0, plinthH - 0.04, tZ);
        deck.castShadow = true;
        deck.receiveShadow = true;
        chaletGroup.add(deck);

        // Under-deck posts
        const underPosts = Math.max(3, Math.round(W / 2.8) + 1);
        for (let i = 0; i < underPosts; i++) {
          const px = -W / 2 + (i / (underPosts - 1)) * W;
          const post = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(0.16, plinthH - 0.04, 0.16)),
            archStyle === 'louisiane' ? creamColumnMat : frameMat
          );
          post.position.set(px, (plinthH - 0.04) / 2, D / 2 + tDepth - 0.18);
          chaletGroup.add(post);
        }

        if (archStyle === 'louisiane') {
          // Covered veranda columns + pitched gallery roof + wooden balustrade + wide porch stairs
          const colCount = Math.max(4, Math.round(W / 2.3) + 1);
          const porchRoofH = H - 0.35;
          const colGeo = trackGeo(new THREE.BoxGeometry(0.14, porchRoofH, 0.14));
          for (let i = 0; i < colCount; i++) {
            const cx = -deckW / 2 + 0.25 + (i / (colCount - 1)) * (deckW - 0.5);
            const col = new THREE.Mesh(colGeo, creamColumnMat);
            col.position.set(cx, plinthH + porchRoofH / 2, D / 2 + tDepth - 0.14);
            col.castShadow = true;
            chaletGroup.add(col);
          }

          // Pitched porch roof extending from wall eaves over gallery
          const porchSlopeLen = Math.hypot(tDepth + 0.35, 0.38);
          const porchRoof = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(deckW + 0.35, 0.14, porchSlopeLen)),
            roofCoverMat
          );
          porchRoof.position.set(0, plinthH + porchRoofH + 0.18, D / 2 + tDepth / 2 + 0.08);
          porchRoof.rotation.x = Math.atan2(0.38, tDepth + 0.35);
          porchRoof.castShadow = !showFrameOnly;
          roofGroup.add(porchRoof);

          // Balustrades left & right of center stair opening
          const stairW = 1.9;
          const sideRailW = Math.max(0.8, (deckW - stairW) / 2 - 0.15);
          for (const side of [-1, 1]) {
            const rx = side * (stairW / 2 + sideRailW / 2);
            const topR = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(sideRailW, 0.06, 0.08)),
              creamColumnMat
            );
            topR.position.set(rx, plinthH + 0.92, D / 2 + tDepth - 0.12);
            const botR = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(sideRailW, 0.05, 0.07)),
              creamColumnMat
            );
            botR.position.set(rx, plinthH + 0.14, D / 2 + tDepth - 0.12);
            chaletGroup.add(topR, botR);

            const balCount = Math.max(4, Math.floor(sideRailW / 0.22));
            const balGeo = trackGeo(new THREE.BoxGeometry(0.04, 0.74, 0.04));
            for (let b = 0; b <= balCount; b++) {
              const bx = rx - sideRailW / 2 + (b / balCount) * sideRailW;
              const bal = new THREE.Mesh(balGeo, creamColumnMat);
              bal.position.set(bx, plinthH + 0.53, D / 2 + tDepth - 0.12);
              chaletGroup.add(bal);
            }
          }

          // Multi-step staircase down to ground
          const stepsCount = Math.max(3, Math.ceil(plinthH / 0.2));
          for (let s = 0; s < stepsCount; s++) {
            const frac = (s + 1) / (stepsCount + 1);
            const stepM = new THREE.Mesh(
              trackGeo(new THREE.BoxGeometry(stairW, 0.1, 0.32)),
              deckMat
            );
            stepM.position.set(
              0,
              plinthH * (1 - frac),
              D / 2 + tDepth + (s + 0.5) * 0.3
            );
            stepM.castShadow = true;
            chaletGroup.add(stepM);
          }
        } else if (archStyle === 'africain') {
          // Round hardwood posts + extended shaded veranda roof + warm terracotta steps
          const colCount = Math.max(4, Math.round(W / 2.2) + 1);
          const verandaH = H - 0.28;
          const postGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.095, verandaH, 10));
          for (let i = 0; i < colCount; i++) {
            const cx = -deckW / 2 + 0.25 + (i / (colCount - 1)) * (deckW - 0.5);
            const post = new THREE.Mesh(postGeo, creamColumnMat);
            post.position.set(cx, plinthH + verandaH / 2, D / 2 + tDepth - 0.16);
            post.castShadow = true;
            chaletGroup.add(post);
          }

          const awningLen = Math.hypot(tDepth + 0.55, 0.55);
          const safariAwning = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(deckW + 0.65, 0.24, awningLen)),
            roofCoverMat
          );
          safariAwning.position.set(0, plinthH + verandaH + 0.22, D / 2 + tDepth / 2 + 0.18);
          safariAwning.rotation.x = Math.atan2(0.55, tDepth + 0.55);
          safariAwning.castShadow = !showFrameOnly;
          roofGroup.add(safariAwning);

          // Rustic horizontal timber railing
          const railBeam = new THREE.Mesh(
            trackGeo(new THREE.CylinderGeometry(0.04, 0.04, deckW * 0.62, 8)),
            creamColumnMat
          );
          railBeam.rotation.z = Math.PI / 2;
          railBeam.position.set(-deckW * 0.15, plinthH + 0.85, D / 2 + tDepth - 0.16);
          chaletGroup.add(railBeam);

          const step1 = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(2.4, plinthH * 0.5, 0.55)),
            concreteMat
          );
          step1.position.set(W * 0.25, plinthH * 0.25, D / 2 + tDepth + 0.26);
          chaletGroup.add(step1);
        } else {
          const step = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(2.2, 0.12, 0.45)),
            archStyle === 'japonais-machiya' ? concreteMat : deckMat
          );
          step.position.set(W * 0.26, 0.06, D / 2 + tDepth + 0.22);
          chaletGroup.add(step);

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
        }
      }

      if (archStyle === 'japonais-machiya') {
        // Slatted timber koshi screen flanking front right side
        const slatGeo = trackGeo(new THREE.BoxGeometry(0.045, H - 0.2, 0.07));
        for (let s = 0; s < 10; s++) {
          const slat = new THREE.Mesh(slatGeo, deckMat);
          slat.position.set(W / 2 - 1.35 + s * 0.12, baseY + H / 2, D / 2 + 0.06);
          chaletGroup.add(slat);
        }
      }

      if (cfg.hasBalcony) {
        const balY = baseY + H * 0.64;
        const balDeck = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(W * 0.72, 0.14, 1.35)),
          deckMat
        );
        balDeck.position.set(-W * 0.08, balY, D / 2 + 0.68);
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

    rebuildChalet(configRef.current, structureModeRef.current);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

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

  useEffect(() => {
    sceneCtxRef.current?.rebuildChalet(config, structureMode);
  }, [config, structureMode]);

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
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Minimal top-left precision dimension readout */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2.5 rounded-lg bg-[#1C1E21]/88 px-3.5 py-2 text-xs text-white shadow-sm">
        <span className="font-display font-semibold tracking-tight">{config.projectName}</span>
        <span className="text-white/40" aria-hidden="true">
          ·
        </span>
        <span className="text-white/85">
          {ARCHITECTURAL_STYLES.find((s) => s.id === getEffectiveArchitecturalStyle(config))?.label}
        </span>
        <span className="text-white/40" aria-hidden="true">
          ·
        </span>
        <span className="font-mono tabular-nums text-[#E5C8A8]">
          {(config.widthM * config.depthM).toFixed(1)} m²
        </span>
        <span className="text-white/40" aria-hidden="true">
          ·
        </span>
        <span className="font-mono tabular-nums text-white/80">
          {config.widthM.toFixed(2)} × {config.depthM.toFixed(2)} m · Pente{' '}
          {getEffectiveRoofPitchDeg(config)}°
        </span>
      </div>

      {/* Collapsible Bottom Control Dock */}
      <div
        className={`absolute bottom-4 left-1/2 z-10 w-[min(96%,860px)] -translate-x-1/2 transition-transform duration-200 ${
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

          <div className="flex items-center gap-1.5">
            {/* Ossature Bois / Auto-construction frame toggle */}
            <button
              type="button"
              onClick={() => setStructureMode((v) => !v)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                structureMode
                  ? 'bg-[#E5C8A8] text-[#1C1E21]'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              title="Voir les montants d'ossature bois et chevrons de charpente"
            >
              <Grid className="h-3.5 w-3.5" />
              <span>{structureMode ? 'Ossature visible' : 'Ossature bois'}</span>
            </button>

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
              <span>{roofCutaway ? 'Toit ouvert' : 'Coupe'}</span>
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
