import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type LightingMode = 'golden' | 'daylight' | 'evening';
type FloorFilter = 'all' | 'ground' | 'first' | 'rooftop';
type CameraPresetKey = 'hero' | 'portico' | 'living' | 'rooftop' | 'aerial';

interface CameraPreset {
  id: CameraPresetKey;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'hero',
    label: 'Hero',
    position: [15.5, 7.6, 17.5],
    target: [0, 3.8, -0.5],
  },
  {
    id: 'portico',
    label: 'Portico',
    position: [8.2, 2.7, 12.2],
    target: [1.8, 2.4, 1.5],
  },
  {
    id: 'living',
    label: 'Living View',
    position: [-9.2, 2.8, 11.4],
    target: [-2.4, 2.5, 1.2],
  },
  {
    id: 'rooftop',
    label: 'Rooftop Chhat',
    position: [9.8, 11.8, 9.6],
    target: [-0.8, 8.2, -1.2],
  },
  {
    id: 'aerial',
    label: 'Aerial',
    position: [16.5, 22.0, 18.5],
    target: [0, 2.5, 0],
  },
];

const LIGHTING_CONFIG: Record<
  LightingMode,
  {
    label: string;
    skyTop: string;
    skyMid: string;
    skyBottom: string;
    fogColor: string;
    fogDensity: number;
    sunColor: string;
    sunIntensity: number;
    sunPos: [number, number, number];
    fillColor: string;
    fillIntensity: number;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    exposure: number;
    interiorEmissive: number;
    interiorLightIntensity: number;
    soffitEmissive: number;
    soffitLightIntensity: number;
    exteriorAccentIntensity: number;
    fireGlow: number;
    waterTint: string;
    glassEnvReflect: number;
    mountainColor: string;
  }
> = {
  golden: {
    label: 'Golden Hour',
    skyTop: '#1f2b47',
    skyMid: '#7c5c56',
    skyBottom: '#f2b878',
    fogColor: '#c9976d',
    fogDensity: 0.0085,
    sunColor: '#ffcb86',
    sunIntensity: 3.1,
    sunPos: [-20, 12, 14],
    fillColor: '#8ba4d0',
    fillIntensity: 0.75,
    hemiSky: '#f4c794',
    hemiGround: '#3e3328',
    hemiIntensity: 0.75,
    exposure: 1.08,
    interiorEmissive: 1.15,
    interiorLightIntensity: 10,
    soffitEmissive: 1.25,
    soffitLightIntensity: 3.5,
    exteriorAccentIntensity: 2.8,
    fireGlow: 1.4,
    waterTint: '#2b5e68',
    glassEnvReflect: 0.45,
    mountainColor: '#484556',
  },
  daylight: {
    label: 'Daylight',
    skyTop: '#4c7fb8',
    skyMid: '#8fb9e0',
    skyBottom: '#e5eef5',
    fogColor: '#cad8e6',
    fogDensity: 0.0055,
    sunColor: '#fff6e8',
    sunIntensity: 3.4,
    sunPos: [14, 24, 16],
    fillColor: '#b9d4f2',
    fillIntensity: 0.9,
    hemiSky: '#d9ecff',
    hemiGround: '#59554b',
    hemiIntensity: 0.95,
    exposure: 1.02,
    interiorEmissive: 0.25,
    interiorLightIntensity: 2,
    soffitEmissive: 0.2,
    soffitLightIntensity: 0.4,
    exteriorAccentIntensity: 0.3,
    fireGlow: 0.25,
    waterTint: '#3f8a96',
    glassEnvReflect: 0.65,
    mountainColor: '#778ca3',
  },
  evening: {
    label: 'Evening',
    skyTop: '#070a14',
    skyMid: '#12192d',
    skyBottom: '#2a2b42',
    fogColor: '#131726',
    fogDensity: 0.0115,
    sunColor: '#6f89c4',
    sunIntensity: 0.85,
    sunPos: [-16, 18, -14],
    fillColor: '#31446e',
    fillIntensity: 0.45,
    hemiSky: '#2a375c',
    hemiGround: '#1a1511',
    hemiIntensity: 0.48,
    exposure: 1.18,
    interiorEmissive: 2.35,
    interiorLightIntensity: 28,
    soffitEmissive: 2.8,
    soffitLightIntensity: 11,
    exteriorAccentIntensity: 7.5,
    fireGlow: 2.6,
    waterTint: '#163844',
    glassEnvReflect: 0.3,
    mountainColor: '#111521',
  },
};

// Procedural deterministic PRNG for stable architectural textures
function createSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeBrickTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  // Mortar base
  ctx.fillStyle = '#c8bfb2';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, size, size);

  const rand = createSeededRandom(108);
  const rows = 16;
  const cols = 6;
  const brickH = size / rows;
  const brickW = size / cols;
  const mortar = 3;

  // Dachi Apa traditional Nepali red brick palette
  const palette = ['#8f311e', '#9c3721', '#7d2a19', '#a6412a', '#842e1b', '#933420'];

  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 1 ? brickW * 0.5 : 0;
    for (let c = -1; c <= cols; c++) {
      const x = c * brickW + offset + mortar * 0.5;
      const y = r * brickH + mortar * 0.5;
      const w = brickW - mortar;
      const h = brickH - mortar;

      const base = palette[Math.floor(rand() * palette.length)];
      ctx.fillStyle = base;
      ctx.fillRect(x, y, w, h);

      // Subtle kiln tone variation inside each brick
      const shade = 0.88 + rand() * 0.24;
      ctx.fillStyle =
        shade > 1
          ? `rgba(255, 200, 170, ${(shade - 1) * 0.35})`
          : `rgba(25, 8, 4, ${(1 - shade) * 0.4})`;
      ctx.fillRect(x, y, w, h);

      // Crisp micro bevel highlight on top edge
      ctx.fillStyle = 'rgba(255, 220, 195, 0.1)';
      ctx.fillRect(x, y, w, 2);

      // Bump height
      const bv = Math.floor(185 + rand() * 55);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x, y, w, h);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.2, 1.4);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.2, 1.4);

  return { map, bumpMap };
}

function makeStackedStoneTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#333230';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, size, size);

  const rand = createSeededRandom(204);
  const tones = ['#5a5b5c', '#6a6966', '#4d4e50', '#73706a', '#555452', '#61605e'];

  let y = 0;
  while (y < size) {
    const rowH = 18 + Math.floor(rand() * 20);
    let x = -Math.floor(rand() * 40);
    while (x < size) {
      const segW = 48 + Math.floor(rand() * 88);
      ctx.fillStyle = tones[Math.floor(rand() * tones.length)];
      ctx.fillRect(x + 1.5, y + 1.5, segW - 3, rowH - 3);

      // Subtle mineral horizontal striations
      ctx.fillStyle =
        rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(x + 2, y + 2 + rand() * (rowH - 6), segW - 4, 2);

      const bv = Math.floor(130 + rand() * 115);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x + 1.5, y + 1.5, segW - 3, rowH - 3);
      x += segW;
    }
    y += rowH;
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3.2, 0.9);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3.2, 0.9);

  return { map, bumpMap };
}

function makeStuccoTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  ctx.fillStyle = '#ece6da';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  const rand = createSeededRandom(319);
  for (let i = 0; i < 4800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 2.5;
    const light = rand() > 0.5;
    ctx.fillStyle = light
      ? `rgba(255, 252, 245, ${0.05 + rand() * 0.08})`
      : `rgba(175, 162, 145, ${0.04 + rand() * 0.07})`;
    ctx.fillRect(x, y, r, r);

    const bv = Math.floor(110 + rand() * 45);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, y, r, r);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { map, bumpMap };
}

function makeTeakTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#925a2e';
  ctx.fillRect(0, 0, size, size);

  const rand = createSeededRandom(442);
  for (let i = 0; i < 90; i++) {
    const x = (i / 90) * size;
    const w = 1 + rand() * 3.5;
    ctx.fillStyle =
      rand() > 0.45
        ? `rgba(52, 26, 9, ${0.12 + rand() * 0.16})`
        : `rgba(204, 142, 78, ${0.12 + rand() * 0.18})`;
    ctx.fillRect(x, 0, w, size);
  }

  // Plank seams
  ctx.fillStyle = 'rgba(35, 16, 6, 0.45)';
  for (let p = 0; p < 8; p++) {
    ctx.fillRect(p * (size / 8), 0, 1.5, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeTerracottaRoofTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d')!;

  const rand = createSeededRandom(551);
  ctx.fillStyle = '#7d3420';
  ctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#505050';
  bctx.fillRect(0, 0, size, size);

  const rows = 14;
  const cols = 20;
  const rw = size / cols;
  const rh = size / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * rw;
      const y = r * rh;
      const v = rand();
      ctx.fillStyle =
        v < 0.33 ? '#9a3e25' : v < 0.66 ? '#88341f' : '#a8472c';
      ctx.fillRect(x + 1, y + 1, rw - 2, rh - 2);

      // Jhingati tile rib highlight
      ctx.fillStyle = 'rgba(255, 200, 165, 0.14)';
      ctx.fillRect(x + 2, y + 1, rw * 0.28, rh - 2);
      ctx.fillStyle = 'rgba(25, 8, 4, 0.24)';
      ctx.fillRect(x + rw * 0.72, y + 1, rw * 0.28, rh - 2);

      const bv = Math.floor(140 + rand() * 80);
      bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bctx.fillRect(x + 1, y + 1, rw * 0.55, rh - 2);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2.4, 2.0);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.4, 2.0);

  return { map, bumpMap };
}

function makeBasaltTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#2d2f33';
  ctx.fillRect(0, 0, size, size);

  const rand = createSeededRandom(612);
  // Subtle large paver joints
  ctx.strokeStyle = 'rgba(15, 16, 18, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    const pos = (i / 4) * size;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();
  }

  for (let i = 0; i < 2600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle =
      rand() > 0.5
        ? 'rgba(255,255,255,0.04)'
        : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 4.0);
  return tex;
}

function makeGrassTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#33472c';
  ctx.fillRect(0, 0, size, size);

  const rand = createSeededRandom(731);
  for (let i = 0; i < 6000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle =
      rand() > 0.5
        ? 'rgba(92, 126, 68, 0.22)'
        : 'rgba(28, 42, 23, 0.28)';
    ctx.fillRect(x, y, 2, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  return tex;
}

function makeSkyTexture(top: string, mid: string, bottom: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, top);
  grad.addColorStop(0.46, mid);
  grad.addColorStop(0.76, bottom);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  parent.add(mesh);
  return mesh;
}

export default function Residence3DViewer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [lightingMode, setLightingMode] = useState<LightingMode>('golden');
  const [floorFilter, setFloorFilter] = useState<FloorFilter>('all');
  const [activePreset, setActivePreset] = useState<CameraPresetKey>('hero');
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Refs for imperative Three.js updates from React state
  const applyLightingRef = useRef<((mode: LightingMode) => void) | null>(null);
  const applyFloorFilterRef = useRef<((filter: FloorFilter) => void) | null>(null);
  const transitionCameraRef = useRef<((preset: CameraPresetKey) => void) | null>(null);

  const handleSelectLighting = useCallback((mode: LightingMode) => {
    setLightingMode(mode);
    applyLightingRef.current?.(mode);
  }, []);

  const handleSelectFloor = useCallback((filter: FloorFilter) => {
    setFloorFilter(filter);
    applyFloorFilterRef.current?.(filter);
    if (filter === 'rooftop') {
      setActivePreset('rooftop');
      transitionCameraRef.current?.('rooftop');
    } else if (filter === 'ground') {
      setActivePreset('hero');
      transitionCameraRef.current?.('hero');
    }
  }, []);

  const handleSelectPreset = useCallback((presetId: CameraPresetKey) => {
    setActivePreset(presetId);
    transitionCameraRef.current?.(presetId);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser environment.');
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 560;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = LIGHTING_CONFIG.golden.exposure;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(
      LIGHTING_CONFIG.golden.fogColor,
      LIGHTING_CONFIG.golden.fogDensity
    );

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 220);
    const heroPreset = CAMERA_PRESETS[0];
    camera.position.set(...heroPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...heroPreset.target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.488;
    controls.minDistance = 5.5;
    controls.maxDistance = 42;
    controls.panSpeed = 0.7;
    controls.rotateSpeed = 0.75;
    controls.update();

    // Camera transition state
    const camAnim = {
      active: false,
      startPos: new THREE.Vector3(),
      endPos: new THREE.Vector3(),
      startTarget: new THREE.Vector3(),
      endTarget: new THREE.Vector3(),
      progress: 0,
      duration: 1.05,
    };

    const onControlStart = () => {
      camAnim.active = false;
      setHasInteracted(true);
    };
    controls.addEventListener('start', onControlStart);

    // ------------------------------------------------------------------
    // SKY DOME & DISTANT HIMALAYAN VALLEY SILHOUETTES
    // ------------------------------------------------------------------
    const skyTextures: Record<LightingMode, THREE.CanvasTexture> = {
      golden: makeSkyTexture(
        LIGHTING_CONFIG.golden.skyTop,
        LIGHTING_CONFIG.golden.skyMid,
        LIGHTING_CONFIG.golden.skyBottom
      ),
      daylight: makeSkyTexture(
        LIGHTING_CONFIG.daylight.skyTop,
        LIGHTING_CONFIG.daylight.skyMid,
        LIGHTING_CONFIG.daylight.skyBottom
      ),
      evening: makeSkyTexture(
        LIGHTING_CONFIG.evening.skyTop,
        LIGHTING_CONFIG.evening.skyMid,
        LIGHTING_CONFIG.evening.skyBottom
      ),
    };

    const skyMat = new THREE.MeshBasicMaterial({
      map: skyTextures.golden,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 20), skyMat);
    scene.add(skyDome);

    const mountainMat = new THREE.MeshStandardMaterial({
      color: LIGHTING_CONFIG.golden.mountainColor,
      roughness: 0.96,
      metalness: 0.0,
    });
    const ridgeSpecs = [
      { x: -34, z: -58, r: 26, h: 19 },
      { x: -12, z: -64, r: 30, h: 26 },
      { x: 16, z: -60, r: 28, h: 22 },
      { x: 40, z: -55, r: 24, h: 17 },
      { x: -50, z: -44, r: 22, h: 14 },
      { x: 52, z: -40, r: 24, h: 15 },
    ];
    ridgeSpecs.forEach((m) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(m.r, m.h, 7, 1),
        mountainMat
      );
      cone.position.set(m.x, m.h * 0.5 - 2.5, m.z);
      cone.rotation.y = m.x * 0.1;
      scene.add(cone);
    });

    // ------------------------------------------------------------------
    // LIGHTS
    // ------------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight(
      LIGHTING_CONFIG.golden.hemiSky,
      LIGHTING_CONFIG.golden.hemiGround,
      LIGHTING_CONFIG.golden.hemiIntensity
    );
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(
      LIGHTING_CONFIG.golden.sunColor,
      LIGHTING_CONFIG.golden.sunIntensity
    );
    sunLight.position.set(...LIGHTING_CONFIG.golden.sunPos);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 75;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 20;
    sunLight.shadow.camera.bottom = -16;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(
      LIGHTING_CONFIG.golden.fillColor,
      LIGHTING_CONFIG.golden.fillIntensity
    );
    fillLight.position.set(16, 10, -14);
    scene.add(fillLight);

    const interiorPointLights: THREE.PointLight[] = [];
    const soffitPointLights: THREE.PointLight[] = [];
    const exteriorAccentLights: THREE.PointLight[] = [];

    // ------------------------------------------------------------------
    // PROCEDURAL PBR MATERIALS
    // ------------------------------------------------------------------
    const brickTex = makeBrickTextures();
    const brickMat = new THREE.MeshStandardMaterial({
      map: brickTex.map,
      bumpMap: brickTex.bumpMap,
      bumpScale: 0.045,
      roughness: 0.86,
      metalness: 0.02,
    });

    const stoneTex = makeStackedStoneTextures();
    const stoneMat = new THREE.MeshStandardMaterial({
      map: stoneTex.map,
      bumpMap: stoneTex.bumpMap,
      bumpScale: 0.055,
      roughness: 0.9,
      metalness: 0.04,
    });

    const stuccoTex = makeStuccoTextures();
    const stuccoMat = new THREE.MeshStandardMaterial({
      map: stuccoTex.map,
      bumpMap: stuccoTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.82,
      metalness: 0.01,
    });

    const teakTex = makeTeakTexture();
    const teakMat = new THREE.MeshStandardMaterial({
      map: teakTex,
      roughness: 0.56,
      metalness: 0.05,
    });

    const terracottaTex = makeTerracottaRoofTextures();
    const terracottaMat = new THREE.MeshStandardMaterial({
      map: terracottaTex.map,
      bumpMap: terracottaTex.bumpMap,
      bumpScale: 0.06,
      roughness: 0.72,
      metalness: 0.04,
    });

    const basaltTex = makeBasaltTexture();
    const basaltMat = new THREE.MeshStandardMaterial({
      map: basaltTex,
      roughness: 0.62,
      metalness: 0.14,
    });

    const grassTex = makeGrassTexture();
    const grassMat = new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.95,
      metalness: 0.0,
    });

    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: '#1e1f22',
      roughness: 0.36,
      metalness: 0.78,
    });

    const bronzeMetalMat = new THREE.MeshStandardMaterial({
      color: '#3a3028',
      roughness: 0.32,
      metalness: 0.72,
    });

    const goldAccentMat = new THREE.MeshStandardMaterial({
      color: '#d4af37',
      roughness: 0.25,
      metalness: 0.88,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#b7ced6',
      transparent: true,
      opacity: 0.32,
      roughness: 0.06,
      metalness: 0.1,
      reflectivity: 0.9,
      depthWrite: false,
    });

    const balustradeGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#a9cdd6',
      transparent: true,
      opacity: 0.24,
      roughness: 0.05,
      metalness: 0.08,
      depthWrite: false,
    });

    const slabEdgeMat = new THREE.MeshStandardMaterial({
      color: '#2d2b29',
      roughness: 0.7,
      metalness: 0.18,
    });

    const warmPaverMat = new THREE.MeshStandardMaterial({
      color: '#b9b0a1',
      roughness: 0.82,
      metalness: 0.03,
    });

    const gravelMat = new THREE.MeshStandardMaterial({
      color: '#8e8a82',
      roughness: 0.95,
      metalness: 0.0,
    });

    const interiorGlowMat = new THREE.MeshStandardMaterial({
      color: '#ffe3b5',
      emissive: '#ffad54',
      emissiveIntensity: LIGHTING_CONFIG.golden.interiorEmissive,
      roughness: 0.9,
    });

    const interiorWallMat = new THREE.MeshStandardMaterial({
      color: '#d8cbb4',
      emissive: '#ffae5c',
      emissiveIntensity: LIGHTING_CONFIG.golden.interiorEmissive * 0.28,
      roughness: 0.88,
    });

    const soffitLightMat = new THREE.MeshStandardMaterial({
      color: '#fff4df',
      emissive: '#ffbe6d',
      emissiveIntensity: LIGHTING_CONFIG.golden.soffitEmissive,
      roughness: 0.2,
    });

    const waterMat = new THREE.MeshPhysicalMaterial({
      color: LIGHTING_CONFIG.golden.waterTint,
      transparent: true,
      opacity: 0.78,
      roughness: 0.08,
      metalness: 0.15,
    });

    const foliageDarkMat = new THREE.MeshStandardMaterial({
      color: '#2a4124',
      roughness: 0.88,
    });
    const foliageMidMat = new THREE.MeshStandardMaterial({
      color: '#3e5c31',
      roughness: 0.85,
    });
    const barkMat = new THREE.MeshStandardMaterial({
      color: '#4c3a2b',
      roughness: 0.92,
    });

    const furnitureFabricMat = new THREE.MeshStandardMaterial({
      color: '#dfd6c6',
      roughness: 0.9,
    });

    const fireGlowMat = new THREE.MeshStandardMaterial({
      color: '#ff9d3b',
      emissive: '#ff7b1c',
      emissiveIntensity: LIGHTING_CONFIG.golden.fireGlow,
      roughness: 0.2,
    });

    // ------------------------------------------------------------------
    // GROUND, PLOT, DRIVEWAY, STEPPING STONES, COMPOUND WALL
    // ------------------------------------------------------------------
    const siteGroup = new THREE.Group();
    scene.add(siteGroup);

    // Expansive surrounding terrain apron
    const outerGround = new THREE.Mesh(
      new THREE.PlaneGeometry(180, 180),
      new THREE.MeshStandardMaterial({ color: '#242b21', roughness: 0.98 })
    );
    outerGround.rotation.x = -Math.PI / 2;
    outerGround.position.y = -0.08;
    outerGround.receiveShadow = true;
    siteGroup.add(outerGround);

    // Main landscaped lawn plot
    addBox(siteGroup, 24, 0.16, 22, 0, -0.08, 0.5, grassMat, false, true);

    // Front road strip
    addBox(
      siteGroup,
      48,
      0.08,
      4.2,
      0,
      -0.06,
      13.6,
      new THREE.MeshStandardMaterial({ color: '#222428', roughness: 0.86 }),
      false,
      true
    );

    // Dark basalt driveway (right-front leading under portico)
    addBox(siteGroup, 4.9, 0.06, 12.2, 5.15, 0.03, 5.5, basaltMat, false, true);
    // Subtle basalt border trim
    addBox(siteGroup, 0.14, 0.075, 12.2, 2.66, 0.038, 5.5, slabEdgeMat, false, true);
    addBox(siteGroup, 0.14, 0.075, 12.2, 7.64, 0.038, 5.5, slabEdgeMat, false, true);

    // Gravel garden bed along front-left & stepping stones to entry
    addBox(siteGroup, 4.2, 0.035, 6.2, -1.6, 0.015, 7.6, gravelMat, false, true);
    const stoneCoords: [number, number][] = [
      [-1.1, 9.8],
      [-1.1, 8.7],
      [-0.8, 7.6],
      [-0.1, 6.5],
      [0.45, 5.45],
      [-2.3, 6.7],
      [-3.5, 6.4],
      [-4.7, 6.1],
    ];
    stoneCoords.forEach(([sx, sz]) => {
      addBox(siteGroup, 1.05, 0.08, 0.56, sx, 0.05, sz, warmPaverMat, true, true);
    });

    // Natural gray stacked stone compound wall
    // Back wall
    addBox(siteGroup, 24, 2.1, 0.36, 0, 1.05, -10.3, stoneMat);
    // Left wall
    addBox(siteGroup, 0.36, 1.9, 21.8, -11.82, 0.95, 0.5, stoneMat);
    // Right wall
    addBox(siteGroup, 0.36, 1.9, 21.8, 11.82, 0.95, 0.5, stoneMat);
    // Front wall segments with driveway & pedestrian openings
    addBox(siteGroup, 9.4, 1.28, 0.36, -7.1, 0.64, 11.3, stoneMat);
    addBox(siteGroup, 2.4, 1.28, 0.36, 1.2, 0.64, 11.3, stoneMat);
    addBox(siteGroup, 3.9, 1.28, 0.36, 9.85, 0.64, 11.3, stoneMat);
    // Stone coping caps on front wall
    addBox(siteGroup, 9.5, 0.1, 0.48, -7.1, 1.32, 11.3, warmPaverMat);
    addBox(siteGroup, 2.5, 0.1, 0.48, 1.2, 1.32, 11.3, warmPaverMat);
    addBox(siteGroup, 4.0, 0.1, 0.48, 9.85, 1.32, 11.3, warmPaverMat);

    // Gate pillars with brass-capped lanterns
    const pillarPositions = [-2.35, -0.05, 2.5, 7.8];
    pillarPositions.forEach((px) => {
      addBox(siteGroup, 0.58, 2.05, 0.58, px, 1.025, 11.3, stoneMat);
      addBox(siteGroup, 0.68, 0.1, 0.68, px, 2.1, 11.3, darkMetalMat);
      // Warm glowing lantern cap
      addBox(siteGroup, 0.28, 0.14, 0.28, px, 2.22, 11.3, soffitLightMat, false, false);
      addBox(siteGroup, 0.34, 0.04, 0.34, px, 2.3, 11.3, goldAccentMat, false, false);
    });
    const gateLight = new THREE.PointLight('#ffbd6b', LIGHTING_CONFIG.golden.exteriorAccentIntensity, 9, 1.8);
    gateLight.position.set(5.15, 2.5, 11.4);
    siteGroup.add(gateLight);
    exteriorAccentLights.push(gateLight);

    // Minimal sleek horizontal teak-slat sliding gate (partially open)
    for (let i = 0; i < 6; i++) {
      addBox(siteGroup, 3.0, 0.12, 0.08, 6.45, 0.38 + i * 0.22, 11.12, teakMat);
    }

    // ------------------------------------------------------------------
    // DHUNGE-DHARA FOUNTAIN BASIN (front-left garden sanctuary)
    // ------------------------------------------------------------------
    const fountainGroup = new THREE.Group();
    fountainGroup.position.set(-6.4, 0, 6.4);
    siteGroup.add(fountainGroup);

    // Stepped stone plinth & basin rim
    addBox(fountainGroup, 3.6, 0.28, 2.8, 0, 0.14, 0, stoneMat);
    addBox(fountainGroup, 3.2, 0.22, 2.4, 0, 0.39, 0, warmPaverMat);
    // Water basin inset
    const waterMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.7, 0.12, 1.9),
      waterMat
    );
    waterMesh.position.set(0, 0.45, 0.05);
    fountainGroup.add(waterMesh);

    // Carved stone back stele + brass/stone spout (hiti)
    addBox(fountainGroup, 1.9, 1.45, 0.34, 0, 0.92, -1.05, stoneMat);
    addBox(fountainGroup, 2.02, 0.1, 0.44, 0, 1.66, -1.05, warmPaverMat);
    addBox(fountainGroup, 0.18, 0.14, 0.56, 0, 1.05, -0.7, bronzeMetalMat);

    // Subtle falling water stream
    const streamMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.05, 0.58, 12),
      new THREE.MeshPhysicalMaterial({
        color: '#d4f2f7',
        transparent: true,
        opacity: 0.65,
        roughness: 0.05,
      })
    );
    streamMesh.position.set(0, 0.77, -0.44);
    fountainGroup.add(streamMesh);

    // Animated ripple rings
    const ripples: THREE.Mesh[] = [];
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.14, 0.19, 32),
        new THREE.MeshBasicMaterial({
          color: '#cdeff5',
          transparent: true,
          opacity: 0.4,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.52, -0.44);
      fountainGroup.add(ring);
      ripples.push(ring);
    }

    const fountainLight = new THREE.PointLight('#6dd4d8', 1.6, 5, 2);
    fountainLight.position.set(0, 0.9, -0.2);
    fountainGroup.add(fountainLight);
    exteriorAccentLights.push(fountainLight);

    // ------------------------------------------------------------------
    // MINIMAL SLEEK SUV SILHOUETTE (parked on basalt driveway)
    // ------------------------------------------------------------------
    const carGroup = new THREE.Group();
    carGroup.position.set(5.15, 0.06, 4.9);
    siteGroup.add(carGroup);

    const carPaintMat = new THREE.MeshStandardMaterial({
      color: '#1b1d22',
      roughness: 0.22,
      metalness: 0.82,
    });
    const carGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#0e141a',
      roughness: 0.08,
      metalness: 0.4,
      transparent: true,
      opacity: 0.9,
    });
    const tireMat = new THREE.MeshStandardMaterial({
      color: '#141416',
      roughness: 0.92,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: '#8f939a',
      roughness: 0.28,
      metalness: 0.88,
    });

    // Lower body chassis
    addBox(carGroup, 1.92, 0.66, 4.55, 0, 0.66, 0, carPaintMat);
    // Tapered front hood accent
    addBox(carGroup, 1.84, 0.14, 1.35, 0, 1.0, 1.48, carPaintMat);
    // Greenhouse cabin
    addBox(carGroup, 1.66, 0.56, 2.55, 0, 1.26, -0.35, carGlassMat);
    // Roof cap & subtle rails
    addBox(carGroup, 1.62, 0.08, 2.48, 0, 1.56, -0.38, carPaintMat);
    addBox(carGroup, 0.05, 0.05, 2.1, -0.7, 1.62, -0.38, darkMetalMat);
    addBox(carGroup, 0.05, 0.05, 2.1, 0.7, 1.62, -0.38, darkMetalMat);
    // Sleek LED headlight bar (front) & taillight bar (rear)
    addBox(
      carGroup,
      1.68,
      0.06,
      0.05,
      0,
      0.86,
      2.29,
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        emissive: '#fff4d6',
        emissiveIntensity: 1.5,
      }),
      false,
      false
    );
    addBox(
      carGroup,
      1.7,
      0.06,
      0.05,
      0,
      0.88,
      -2.29,
      new THREE.MeshStandardMaterial({
        color: '#ff2b2b',
        emissive: '#e62222',
        emissiveIntensity: 1.3,
      }),
      false,
      false
    );

    // 4 wheels
    const wheelCoords: [number, number][] = [
      [-0.94, 1.42],
      [0.94, 1.42],
      [-0.94, -1.42],
      [0.94, -1.42],
    ];
    wheelCoords.forEach(([wx, wz]) => {
      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.38, 0.26, 20),
        tireMat
      );
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, 0.38, wz);
      tire.castShadow = true;
      carGroup.add(tire);

      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.28, 12),
        rimMat
      );
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, 0.38, wz);
      carGroup.add(rim);
    });

    // ------------------------------------------------------------------
    // LANDSCAPING TREES & SHRUBS
    // ------------------------------------------------------------------
    const addTree = (x: number, z: number, scale = 1, tall = false) => {
      const t = new THREE.Group();
      t.position.set(x, 0, z);
      const trunkH = (tall ? 2.6 : 1.7) * scale;
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1 * scale, 0.16 * scale, trunkH, 8),
        barkMat
      );
      trunk.position.y = trunkH * 0.5;
      trunk.castShadow = true;
      t.add(trunk);

      const puffOffsets: [number, number, number, number][] = tall
        ? [
            [0, trunkH + 0.5 * scale, 0, 1.05],
            [0.55 * scale, trunkH + 0.15 * scale, 0.35 * scale, 0.78],
            [-0.5 * scale, trunkH + 0.2 * scale, -0.3 * scale, 0.82],
            [0, trunkH + 1.25 * scale, 0, 0.72],
          ]
        : [
            [0, trunkH + 0.4 * scale, 0, 0.95],
            [0.5 * scale, trunkH + 0.05 * scale, 0.25 * scale, 0.68],
            [-0.45 * scale, trunkH + 0.15 * scale, -0.25 * scale, 0.7],
          ];
      puffOffsets.forEach(([ox, oy, oz, r], idx) => {
        const crown = new THREE.Mesh(
          new THREE.IcosahedronGeometry(r * scale, 1),
          idx % 2 === 0 ? foliageDarkMat : foliageMidMat
        );
        crown.position.set(ox, oy, oz);
        crown.castShadow = true;
        crown.receiveShadow = true;
        t.add(crown);
      });
      siteGroup.add(t);
    };

    const addHedge = (x: number, z: number, w: number, d: number, h = 0.62) => {
      addBox(siteGroup, w, h, d, x, h * 0.5, z, foliageDarkMat, true, true);
    };

    addTree(-9.6, 8.8, 1.25, true);
    addTree(-9.8, 1.5, 1.1, false);
    addTree(-8.6, -7.2, 1.4, true);
    addTree(9.4, 8.2, 0.95, false);
    addTree(9.5, -5.8, 1.35, true);

    addHedge(-6.8, 10.6, 7.6, 0.65, 0.68);
    addHedge(-9.8, 5.2, 0.75, 4.4, 0.56);
    addHedge(1.1, 10.6, 1.9, 0.65, 0.62);
    addHedge(9.6, 10.6, 3.2, 0.65, 0.62);

    // ------------------------------------------------------------------
    // RESIDENCE GROUPS (for clean Floor Filter toggles)
    // ------------------------------------------------------------------
    const groundGroup = new THREE.Group();
    const firstGroup = new THREE.Group();
    const rooftopGroup = new THREE.Group();
    scene.add(groundGroup);
    scene.add(firstGroup);
    scene.add(rooftopGroup);

    // ------------------------------------------------------------------
    // GROUND FLOOR — TALA 1 (Y: 0.0 to 4.15)
    // ------------------------------------------------------------------
    // Stacked stone plinth base
    addBox(groundGroup, 13.8, 0.55, 10.4, -0.4, 0.275, -0.6, stoneMat);
    // Front entry floating steps with warm under-step LED glow
    addBox(groundGroup, 2.8, 0.17, 1.1, 0.6, 0.085, 5.15, warmPaverMat);
    addBox(groundGroup, 2.8, 0.17, 0.9, 0.6, 0.255, 4.85, warmPaverMat);
    addBox(groundGroup, 2.8, 0.17, 0.7, 0.6, 0.425, 4.55, warmPaverMat);
    addBox(groundGroup, 2.55, 0.03, 0.06, 0.6, 0.16, 5.69, soffitLightMat, false, false);
    addBox(groundGroup, 2.55, 0.03, 0.06, 0.6, 0.33, 5.29, soffitLightMat, false, false);

    // Interior ground floor plate (wooden warmth)
    addBox(groundGroup, 12.6, 0.08, 9.2, -0.4, 0.59, -0.6, teakMat, false, true);

    // Main core walls — Warm off-white stucco (left/center/back)
    addBox(groundGroup, 0.36, 3.6, 9.2, -6.7, 2.35, -0.6, stuccoMat); // left wall
    addBox(groundGroup, 12.8, 3.6, 0.36, -0.4, 2.35, -5.2, stuccoMat); // back wall
    // Dachi Apa red brick accent mass (right service/kitchen wing)
    addBox(groundGroup, 3.4, 3.6, 8.6, 4.55, 2.35, -0.9, brickMat);
    // Stucco front pier framing living room
    addBox(groundGroup, 1.2, 3.6, 0.65, -6.28, 2.35, 3.85, stuccoMat);
    // Vertical stone accent column by main entry
    addBox(groundGroup, 0.72, 3.6, 0.72, -0.65, 2.35, 3.85, stoneMat);

    // Warm interior glowing volumes (visible through floor-to-ceiling glazing)
    addBox(groundGroup, 5.2, 3.25, 4.2, -3.6, 2.22, 0.8, interiorWallMat, false, false);
    // Glowing recessed ceiling light cove plane in living room
    addBox(groundGroup, 4.6, 0.08, 3.2, -3.6, 3.92, 1.1, interiorGlowMat, false, false);
    // Minimal living room sofa + coffee table silhouette
    addBox(groundGroup, 2.8, 0.52, 0.95, -3.8, 0.88, 0.4, furnitureFabricMat);
    addBox(groundGroup, 0.95, 0.52, 1.8, -4.9, 0.88, 1.4, furnitureFabricMat);
    addBox(groundGroup, 1.2, 0.3, 0.75, -3.5, 0.78, 1.65, darkMetalMat);

    // Ground-floor kitchen warm glow peek
    addBox(groundGroup, 2.4, 2.8, 0.2, 1.8, 2.1, -3.4, interiorGlowMat, false, false);
    addBox(groundGroup, 2.2, 0.86, 0.8, 1.4, 1.04, -1.8, warmPaverMat);

    const livingLight = new THREE.PointLight(
      '#ffb15c',
      LIGHTING_CONFIG.golden.interiorLightIntensity,
      11,
      1.6
    );
    livingLight.position.set(-3.5, 3.1, 1.9);
    groundGroup.add(livingLight);
    interiorPointLights.push(livingLight);

    // Floor-to-ceiling living room glazing (front-left) with bronze mullions
    const livingGlass = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 3.4, 0.08),
      glassMat
    );
    livingGlass.position.set(-3.4, 2.28, 3.72);
    groundGroup.add(livingGlass);
    [-5.85, -4.2, -2.55, -0.9].forEach((mx) => {
      addBox(groundGroup, 0.08, 3.55, 0.14, mx, 2.3, 3.74, bronzeMetalMat);
    });
    addBox(groundGroup, 5.15, 0.1, 0.16, -3.4, 4.02, 3.74, bronzeMetalMat);
    addBox(groundGroup, 5.15, 0.1, 0.16, -3.4, 0.62, 3.74, bronzeMetalMat);

    // Vertical warm teak louver screen on front-left side return
    for (let i = 0; i < 7; i++) {
      addBox(groundGroup, 0.07, 3.5, 0.22, -6.92, 2.3, 2.9 - i * 0.34, teakMat);
    }

    // Main Entrance Door (sculptural tall teak pivot door)
    addBox(groundGroup, 1.45, 3.05, 0.14, 0.65, 2.08, 3.65, teakMat);
    addBox(groundGroup, 0.06, 1.35, 0.08, 0.15, 2.05, 3.76, goldAccentMat);

    // Glass Varyang Staircase Atrium (lower section)
    const stairAtriumX = 2.15;
    const stairGlassGround = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 3.55, 0.08),
      glassMat
    );
    stairGlassGround.position.set(stairAtriumX, 2.32, 3.85);
    groundGroup.add(stairGlassGround);
    [1.38, 2.15, 2.92].forEach((mx) => {
      addBox(groundGroup, 0.07, 3.6, 0.14, mx, 2.35, 3.87, darkMetalMat);
    });
    // Floating teak stair treads rising inside atrium
    for (let i = 0; i < 10; i++) {
      addBox(
        groundGroup,
        1.1,
        0.07,
        0.28,
        stairAtriumX,
        0.85 + i * 0.32,
        2.7 - i * 0.2,
        teakMat
      );
    }

    // Covered Portico / Carport Canopy over SUV driveway bay
    addBox(groundGroup, 5.4, 0.24, 5.6, 5.15, 3.88, 3.35, slabEdgeMat);
    addBox(groundGroup, 5.2, 0.08, 5.4, 5.15, 3.73, 3.35, teakMat); // warm teak soffit
    // Slender dark steel portico support columns
    addBox(groundGroup, 0.2, 3.8, 0.2, 7.62, 1.9, 5.9, darkMetalMat);
    addBox(groundGroup, 0.2, 3.8, 0.2, 7.62, 1.9, 1.4, darkMetalMat);
    // Recessed soffit downlights under portico & entry
    const porticoLightsCoords: [number, number][] = [
      [3.8, 4.4],
      [6.4, 4.4],
      [3.8, 2.4],
      [6.4, 2.4],
      [0.65, 4.15],
    ];
    porticoLightsCoords.forEach(([lx, lz]) => {
      const puck = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16),
        soffitLightMat
      );
      puck.position.set(lx, 3.68, lz);
      groundGroup.add(puck);
    });
    const porticoLight = new THREE.PointLight(
      '#ffbe6b',
      LIGHTING_CONFIG.golden.soffitLightIntensity,
      10,
      1.7
    );
    porticoLight.position.set(5.1, 3.35, 3.8);
    groundGroup.add(porticoLight);
    soffitPointLights.push(porticoLight);

    // First-floor deck slab overhang
    addBox(groundGroup, 14.2, 0.3, 10.6, -0.35, 4.15, -0.35, slabEdgeMat);
    addBox(groundGroup, 13.8, 0.07, 1.2, -0.35, 3.97, 4.25, teakMat); // soffit trim

    // ------------------------------------------------------------------
    // FIRST FLOOR — TALA 2 (Y: 4.3 to 7.55)
    // ------------------------------------------------------------------
    // Cantilevered Dachi Apa red brick master suite volume (front-left overhang!)
    addBox(firstGroup, 6.2, 3.15, 6.8, -3.95, 5.88, 1.55, brickMat);
    // Cut-in warm recessed bedroom terrace cavity illusion via frame
    addBox(firstGroup, 5.1, 2.75, 0.18, -3.95, 5.75, 4.88, interiorWallMat, false, false);
    // Warm bedroom interior glow
    addBox(firstGroup, 4.8, 0.08, 3.4, -3.95, 7.18, 2.7, interiorGlowMat, false, false);
    // Minimal master bed silhouette
    addBox(firstGroup, 2.2, 0.45, 2.0, -4.1, 4.58, 2.4, furnitureFabricMat);
    addBox(firstGroup, 2.35, 0.95, 0.14, -4.1, 4.88, 1.4, teakMat);

    const bedroomLight = new THREE.PointLight(
      '#ffb361',
      LIGHTING_CONFIG.golden.interiorLightIntensity * 0.85,
      9,
      1.6
    );
    bedroomLight.position.set(-3.95, 6.5, 3.5);
    firstGroup.add(bedroomLight);
    interiorPointLights.push(bedroomLight);

    // Master bedroom sliding glass wall + mullions
    const masterGlass = new THREE.Mesh(
      new THREE.BoxGeometry(5.1, 2.85, 0.08),
      glassMat
    );
    masterGlass.position.set(-3.95, 5.75, 4.98);
    firstGroup.add(masterGlass);
    [-6.45, -4.8, -3.1, -1.45].forEach((mx) => {
      addBox(firstGroup, 0.08, 2.95, 0.14, mx, 5.78, 5.0, bronzeMetalMat);
    });
    // Crisp dark steel awning frame around cantilevered master glass
    addBox(firstGroup, 6.35, 0.24, 0.55, -3.95, 7.45, 5.05, slabEdgeMat);

    // Cantilevered frameless glass balcony (front-left)
    addBox(firstGroup, 6.4, 0.2, 1.65, -3.95, 4.38, 5.65, slabEdgeMat);
    const leftBalcGlass = new THREE.Mesh(
      new THREE.BoxGeometry(6.3, 1.05, 0.05),
      balustradeGlassMat
    );
    leftBalcGlass.position.set(-3.95, 5.0, 6.42);
    firstGroup.add(leftBalcGlass);
    addBox(firstGroup, 6.32, 0.04, 0.07, -3.95, 5.54, 6.42, darkMetalMat);

    // Center-right warm off-white stucco upper volume
    addBox(firstGroup, 7.2, 3.25, 8.8, 2.8, 5.92, -0.75, stuccoMat);
    // Warm recessed glazing on family lounge (front-right)
    const upperLoungeGlass = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 2.65, 0.08),
      glassMat
    );
    upperLoungeGlass.position.set(4.55, 5.68, 3.68);
    firstGroup.add(upperLoungeGlass);
    addBox(firstGroup, 2.8, 2.4, 0.1, 4.55, 5.68, 3.5, interiorGlowMat, false, false);
    addBox(firstGroup, 3.3, 0.1, 0.16, 4.55, 7.05, 3.7, bronzeMetalMat);

    // Vertical warm teak wood privacy louvers spanning upper facade
    for (let i = 0; i < 11; i++) {
      addBox(firstGroup, 0.07, 3.05, 0.24, 3.1 + i * 0.29, 5.88, 3.92, teakMat);
    }

    // Upper right cantilevered frameless glass balcony
    addBox(firstGroup, 4.2, 0.2, 1.55, 4.5, 4.38, 4.45, slabEdgeMat);
    const rightBalcGlass = new THREE.Mesh(
      new THREE.BoxGeometry(4.1, 1.05, 0.05),
      balustradeGlassMat
    );
    rightBalcGlass.position.set(4.5, 5.0, 5.18);
    firstGroup.add(rightBalcGlass);
    addBox(firstGroup, 4.12, 0.04, 0.07, 4.5, 5.54, 5.18, darkMetalMat);

    // Glass Varyang Staircase Atrium (upper section — continuous vertical spine!)
    const stairGlassUpper = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 3.25, 0.08),
      glassMat
    );
    stairGlassUpper.position.set(stairAtriumX, 5.92, 3.78);
    firstGroup.add(stairGlassUpper);
    [1.38, 2.15, 2.92].forEach((mx) => {
      addBox(firstGroup, 0.07, 3.3, 0.14, mx, 5.92, 3.8, darkMetalMat);
    });
    for (let i = 0; i < 9; i++) {
      addBox(
        firstGroup,
        1.1,
        0.07,
        0.28,
        stairAtriumX,
        4.5 + i * 0.31,
        2.7 - i * 0.2,
        teakMat
      );
    }

    // Warm vertical staircase glow strip visible from outside
    addBox(firstGroup, 0.08, 3.1, 0.08, stairAtriumX - 0.65, 5.9, 3.2, soffitLightMat, false, false);

    // Rooftop terrace slab (Chhat deck base)
    addBox(firstGroup, 14.3, 0.32, 10.6, -0.35, 7.6, -0.35, slabEdgeMat);

    // ------------------------------------------------------------------
    // ROOFTOP — CHHAT, TERRACOTTA PAVILION & PERGOLA (Y: 7.76 to 11.6)
    // ------------------------------------------------------------------
    // Warm paved terrace floor
    addBox(rooftopGroup, 13.8, 0.08, 10.0, -0.35, 7.78, -0.35, warmPaverMat, false, true);

    // Perimeter frameless glass balustrade around Chhat
    const chhatRailFront = new THREE.Mesh(
      new THREE.BoxGeometry(13.8, 1.05, 0.06),
      balustradeGlassMat
    );
    chhatRailFront.position.set(-0.35, 8.34, 4.65);
    rooftopGroup.add(chhatRailFront);
    addBox(rooftopGroup, 13.85, 0.05, 0.08, -0.35, 8.88, 4.65, darkMetalMat);

    const chhatRailLeft = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.05, 10.0),
      balustradeGlassMat
    );
    chhatRailLeft.position.set(-7.22, 8.34, -0.35);
    rooftopGroup.add(chhatRailLeft);
    addBox(rooftopGroup, 0.08, 0.05, 10.05, -7.22, 8.88, -0.35, darkMetalMat);

    const chhatRailRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.05, 10.0),
      balustradeGlassMat
    );
    chhatRailRight.position.set(6.52, 8.34, -0.35);
    rooftopGroup.add(chhatRailRight);
    addBox(rooftopGroup, 0.08, 0.05, 10.05, 6.52, 8.88, -0.35, darkMetalMat);

    // Staircase bulkhead tower (brick + stucco + glass clerestory)
    addBox(rooftopGroup, 3.3, 2.55, 3.8, 2.45, 9.04, -1.6, brickMat);
    addBox(rooftopGroup, 3.55, 0.22, 4.1, 2.45, 10.35, -1.6, slabEdgeMat);
    addBox(rooftopGroup, 1.55, 2.1, 0.08, stairAtriumX, 8.85, 0.32, glassMat);

    // Signature Sloped Terracotta Pavilion Roof (modern Nepali Jhingati roof)
    const pavX = -2.8;
    const pavZ = -1.7;
    // Pavilion steel columns
    const pavCols: [number, number][] = [
      [pavX - 2.6, pavZ - 2.1],
      [pavX + 2.6, pavZ - 2.1],
      [pavX - 2.6, pavZ + 2.1],
      [pavX + 2.6, pavZ + 2.1],
    ];
    pavCols.forEach(([cx, cz]) => {
      addBox(rooftopGroup, 0.16, 2.75, 0.16, cx, 9.15, cz, darkMetalMat);
    });
    // Back low feature brick wall inside pavilion
    addBox(rooftopGroup, 5.2, 2.5, 0.28, pavX, 9.05, pavZ - 2.1, brickMat);

    // Warm glowing soffit beam under pavilion
    addBox(rooftopGroup, 5.1, 0.08, 4.0, pavX, 10.48, pavZ, teakMat);
    [-1.2, 1.2].forEach((ox) => {
      const pLight = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.03, 14),
        soffitLightMat
      );
      pLight.position.set(pavX + ox, 10.43, pavZ);
      rooftopGroup.add(pLight);
    });
    const roofLight = new THREE.PointLight(
      '#ffbc66',
      LIGHTING_CONFIG.golden.soffitLightIntensity * 1.15,
      10,
      1.6
    );
    roofLight.position.set(pavX, 10.0, pavZ + 0.4);
    rooftopGroup.add(roofLight);
    soffitPointLights.push(roofLight);

    // Sloped 4-sided hip terracotta roof (ConeGeometry with 4 radial segments rotated 45 deg)
    const roofGeo = new THREE.ConeGeometry(4.95, 1.75, 4);
    const roofMesh = new THREE.Mesh(roofGeo, terracottaMat);
    roofMesh.position.set(pavX, 11.4, pavZ);
    roofMesh.rotation.y = Math.PI / 4;
    roofMesh.scale.set(1.22, 1, 0.98);
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    rooftopGroup.add(roofMesh);

    // Subtle brass roof finial (traditional Nepali gajur nod)
    const finial = new THREE.Mesh(
      new THREE.CylinderGeometry(0.03, 0.12, 0.55, 12),
      goldAccentMat
    );
    finial.position.set(pavX, 12.42, pavZ);
    rooftopGroup.add(finial);

    // Warm Teak Pergola extending forward from pavilion
    addBox(rooftopGroup, 0.14, 2.7, 0.14, -5.4, 9.15, 3.6, darkMetalMat);
    addBox(rooftopGroup, 0.14, 2.7, 0.14, -0.2, 9.15, 3.6, darkMetalMat);
    addBox(rooftopGroup, 5.5, 0.18, 0.18, -2.8, 10.48, 3.6, darkMetalMat);
    for (let i = 0; i < 12; i++) {
      addBox(rooftopGroup, 0.11, 0.18, 3.5, -5.3 + i * 0.46, 10.52, 2.05, teakMat);
    }

    // Rooftop Outdoor Lounge Furniture & Fire-Pit Table
    addBox(rooftopGroup, 2.9, 0.48, 0.9, -2.8, 8.06, -0.4, furnitureFabricMat);
    addBox(rooftopGroup, 0.9, 0.48, 2.1, -4.1, 8.06, 0.65, furnitureFabricMat);
    addBox(rooftopGroup, 1.35, 0.36, 0.85, -2.5, 8.0, 1.15, darkMetalMat);
    // Warm fire-pit strip
    addBox(rooftopGroup, 0.72, 0.08, 0.18, -2.5, 8.21, 1.15, fireGlowMat, false, false);
    const fireLight = new THREE.PointLight('#ff8f32', LIGHTING_CONFIG.golden.fireGlow * 2.2, 6, 1.8);
    fireLight.position.set(-2.5, 8.65, 1.15);
    rooftopGroup.add(fireLight);
    exteriorAccentLights.push(fireLight);
    let baseFireIntensity = LIGHTING_CONFIG.golden.fireGlow * 2.2;

    // Rooftop planter boxes with lush shrubs
    const addRooftopPlanter = (x: number, z: number, w: number, d: number) => {
      addBox(rooftopGroup, w, 0.52, d, x, 8.08, z, stoneMat);
      const count = Math.max(2, Math.floor(w * 1.4));
      for (let i = 0; i < count; i++) {
        const bush = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.32, 1),
          i % 2 === 0 ? foliageDarkMat : foliageMidMat
        );
        bush.position.set(
          x - w * 0.35 + (i / (count - 1 || 1)) * w * 0.7,
          8.48,
          z
        );
        bush.castShadow = true;
        rooftopGroup.add(bush);
      }
    };
    addRooftopPlanter(3.5, 3.85, 3.6, 0.68);
    addRooftopPlanter(-6.5, 2.6, 0.68, 2.8);

    // ------------------------------------------------------------------
    // IMPERATIVE STATE APPLIERS
    // ------------------------------------------------------------------
    applyLightingRef.current = (mode: LightingMode) => {
      const cfg = LIGHTING_CONFIG[mode];
      skyMat.map = skyTextures[mode];
      skyMat.needsUpdate = true;

      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.set(cfg.fogColor);
        scene.fog.density = cfg.fogDensity;
      }

      sunLight.color.set(cfg.sunColor);
      sunLight.intensity = cfg.sunIntensity;
      sunLight.position.set(...cfg.sunPos);

      fillLight.color.set(cfg.fillColor);
      fillLight.intensity = cfg.fillIntensity;

      hemiLight.color.set(cfg.hemiSky);
      hemiLight.groundColor.set(cfg.hemiGround);
      hemiLight.intensity = cfg.hemiIntensity;

      renderer.toneMappingExposure = cfg.exposure;

      interiorGlowMat.emissiveIntensity = cfg.interiorEmissive;
      interiorWallMat.emissiveIntensity = cfg.interiorEmissive * 0.28;
      soffitLightMat.emissiveIntensity = cfg.soffitEmissive;
      fireGlowMat.emissiveIntensity = cfg.fireGlow;
      waterMat.color.set(cfg.waterTint);
      glassMat.reflectivity = cfg.glassEnvReflect;
      mountainMat.color.set(cfg.mountainColor);

      interiorPointLights.forEach((l) => {
        l.intensity = cfg.interiorLightIntensity;
      });
      soffitPointLights.forEach((l) => {
        l.intensity = cfg.soffitLightIntensity;
      });
      exteriorAccentLights.forEach((l, idx) => {
        // Last one is the fire-pit light
        if (idx === exteriorAccentLights.length - 1) {
          baseFireIntensity = cfg.fireGlow * 2.2;
          l.intensity = baseFireIntensity;
        } else {
          l.intensity = cfg.exteriorAccentIntensity;
        }
      });
    };

    applyFloorFilterRef.current = (filter: FloorFilter) => {
      groundGroup.visible = true;
      firstGroup.visible = filter === 'all' || filter === 'first' || filter === 'rooftop';
      rooftopGroup.visible = filter === 'all' || filter === 'rooftop';
    };

    transitionCameraRef.current = (presetId: CameraPresetKey) => {
      const preset = CAMERA_PRESETS.find((p) => p.id === presetId) ?? CAMERA_PRESETS[0];
      camAnim.startPos.copy(camera.position);
      camAnim.endPos.set(...preset.position);
      camAnim.startTarget.copy(controls.target);
      camAnim.endTarget.set(...preset.target);
      camAnim.progress = 0;
      camAnim.active = true;
    };

    // ------------------------------------------------------------------
    // RESIZE OBSERVER
    // ------------------------------------------------------------------
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    // ------------------------------------------------------------------
    // RENDER LOOP
    // ------------------------------------------------------------------
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      // Smooth cubic ease-out camera preset transitions
      if (camAnim.active) {
        camAnim.progress = Math.min(1, camAnim.progress + dt / camAnim.duration);
        const t = 1 - Math.pow(1 - camAnim.progress, 3);
        camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, t);
        controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, t);
        if (camAnim.progress >= 1) {
          camAnim.active = false;
        }
      }

      // Gentle Dhunge-Dhara fountain ripple animation
      ripples.forEach((ring, i) => {
        const phase = (elapsed * 0.55 + i * 0.5) % 1;
        const s = 0.6 + phase * 3.1;
        ring.scale.set(s, s, 1);
        const mat = ring.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - phase) * 0.42;
      });

      // Subtle fire-pit shimmer
      if (exteriorAccentLights.length > 0) {
        const fireL = exteriorAccentLights[exteriorAccentLights.length - 1];
        fireL.intensity =
          baseFireIntensity *
          (0.92 + Math.sin(elapsed * 8.7) * 0.05 + Math.sin(elapsed * 14.3) * 0.03);
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // ------------------------------------------------------------------
    // CLEANUP
    // ------------------------------------------------------------------
    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();

      // Dispose all textures
      [
        brickTex.map,
        brickTex.bumpMap,
        stoneTex.map,
        stoneTex.bumpMap,
        stuccoTex.map,
        stuccoTex.bumpMap,
        teakTex,
        terracottaTex.map,
        terracottaTex.bumpMap,
        basaltTex,
        grassTex,
        skyTextures.golden,
        skyTextures.daylight,
        skyTextures.evening,
      ].forEach((t) => t.dispose());

      // Dispose all geometries & materials
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material?.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }

      applyLightingRef.current = null;
      applyFloorFilterRef.current = null;
      transitionCameraRef.current = null;
    };
  }, []);

  const lightingButtons: { id: LightingMode; label: string; icon: React.ReactNode }[] = [
    {
      id: 'golden',
      label: 'Golden Hour',
      icon: (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 10V2M4.93 10.93l1.41 1.41M2 18h2M20 18h2M19.07 10.93l-1.41 1.41M22 22H2M16 18a4 4 0 0 0-8 0" />
        </svg>
      ),
    },
    {
      id: 'daylight',
      label: 'Daylight',
      icon: (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      ),
    },
    {
      id: 'evening',
      label: 'Evening',
      icon: (
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      ),
    },
  ];

  const floorButtons: { id: FloorFilter; label: string }[] = [
    { id: 'all', label: 'All Floors' },
    { id: 'ground', label: 'Ground (Tala 1)' },
    { id: 'first', label: 'First (Tala 2)' },
    { id: 'rooftop', label: 'Rooftop (Chhat)' },
  ];

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#0b0a09] shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
      style={{ height: 'clamp(480px, 72vh, 720px)' }}
    >
      {/* WebGL Canvas Container */}
      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D architectural model of The Himalayan Modern G+2 residence"
      />

      {/* WebGL Fallback */}
      {webglError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0b0a09] p-8 text-center text-[#F6F2E9]">
          <p className="font-serif text-2xl text-[#D4AF37]">3D Viewer Unavailable</p>
          <p className="mt-2 max-w-md text-sm text-[#F6F2E9]/70">{webglError}</p>
        </div>
      )}

      {/* Subtle Top & Bottom Vignette for Control Readability */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0b0a09]/70 via-[#0b0a09]/25 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0b0a09]/80 via-[#0b0a09]/30 to-transparent" />

      {/* Top Overlay: Badge + Lighting Switcher */}
      <div className="pointer-events-none absolute inset-x-4 top-4 flex flex-wrap items-start justify-between gap-3 sm:inset-x-6 sm:top-5">
        <div className="pointer-events-auto rounded-xl border border-[#D4AF37]/25 bg-[#0e0d0b]/72 px-4 py-2.5 backdrop-blur-md">
          <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#D4AF37]">
            Interactive 3D Massing · G+2
          </p>
          <p className="mt-0.5 font-serif text-base font-medium tracking-wide text-[#F6F2E9] sm:text-lg">
            The Himalayan Modern
          </p>
        </div>

        {/* Lighting Mode Switcher */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#D4AF37]/25 bg-[#0e0d0b]/72 p-1 backdrop-blur-md">
          {lightingButtons.map((btn) => {
            const active = lightingMode === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleSelectLighting(btn.id)}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium tracking-wide transition-all duration-200 ${
                  active
                    ? 'bg-[#D4AF37] text-[#0b0a09] shadow-[0_0_18px_rgba(212,175,55,0.35)]'
                    : 'text-[#F6F2E9]/80 hover:bg-[#F6F2E9]/10 hover:text-[#F6F2E9]'
                }`}
              >
                {btn.icon}
                <span className="hidden sm:inline">{btn.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleSelectPreset('hero')}
            title="Reset camera view"
            aria-label="Reset camera view"
            className="ml-0.5 flex h-7 w-7 items-center justify-center rounded-full border border-[#D4AF37]/20 text-[#F6F2E9]/75 transition-colors hover:border-[#D4AF37]/60 hover:text-[#D4AF37]"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Subtle Interaction Hint */}
      {!hasInteracted && !webglError && (
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 transition-opacity duration-500 sm:bottom-20 sm:top-auto sm:translate-y-0 sm:opacity-100">
          <div className="rounded-full border border-[#F6F2E9]/15 bg-[#0b0a09]/55 px-3.5 py-1 text-[10px] uppercase tracking-[0.2em] text-[#F6F2E9]/70 backdrop-blur-sm">
            Drag to orbit · Scroll to zoom · Right-click to pan
          </div>
        </div>
      )}

      {/* Bottom Overlay: Floor Filters + Camera Presets */}
      <div className="pointer-events-none absolute inset-x-4 bottom-4 flex flex-col items-stretch justify-between gap-2.5 sm:inset-x-6 sm:bottom-5 lg:flex-row lg:items-center">
        {/* Floor Filter Toggles */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-xl border border-[#D4AF37]/22 bg-[#0e0d0b]/74 p-1 backdrop-blur-md">
          <span className="px-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]/85">
            Level
          </span>
          {floorButtons.map((btn) => {
            const active = floorFilter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleSelectFloor(btn.id)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-all duration-200 ${
                  active
                    ? 'border border-[#D4AF37]/60 bg-[#D4AF37]/18 text-[#F6F2E9]'
                    : 'border border-transparent text-[#F6F2E9]/70 hover:bg-[#F6F2E9]/8 hover:text-[#F6F2E9]'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {/* Camera Preset Pills */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1 rounded-xl border border-[#D4AF37]/22 bg-[#0e0d0b]/74 p-1 backdrop-blur-md">
          <span className="px-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]/85">
            View
          </span>
          {CAMERA_PRESETS.map((preset) => {
            const active = activePreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-all duration-200 ${
                  active
                    ? 'bg-[#D4AF37] text-[#0b0a09] shadow-[0_0_14px_rgba(212,175,55,0.3)]'
                    : 'text-[#F6F2E9]/72 hover:bg-[#F6F2E9]/8 hover:text-[#F6F2E9]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
