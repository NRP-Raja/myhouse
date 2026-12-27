import React, {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/examples/jsm/loaders/DRACOLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Camera, ChevronRight, Image as ImageIcon, Layers, Sun, Moon, Sunrise, X} from 'lucide-react';

export type FloorKey = 'all' | 'ground' | 'first' | 'rooftop' | 'garden';

export interface CameraPreset {
  id: string;
  label: string;
  floor: FloorKey;
  pos: [number, number, number];
  target: [number, number, number];
}

// Exact Three.js Y-up coordinates converted from our polished Blender cameras (X, Z, -Y)
export const PRESETS: CameraPreset[] = [
  {id: 'hero',     label: 'Exterior Hero',   floor: 'all',     pos: [10.8, 3.2, 15.6],  target: [-0.4, 3.8, 0.8]},
  {id: 'garden',   label: 'Garden & Fountain', floor: 'garden', pos: [8.5, 2.6, 15.2],  target: [2.2, 1.3, 6.2]},
  {id: 'portico',  label: 'Portico & RX-7',  floor: 'ground',  pos: [-10.2, 2.1, 10.6], target: [-4.9, 1.0, 1.2]},
  {id: 'living',   label: 'Living Room',     floor: 'ground',  pos: [1.65, 1.55, 3.65], target: [5.35, 1.48, 1.65]},
  {id: 'kitchen',  label: 'Modular Kitchen', floor: 'ground',  pos: [2.05, 1.58, -0.92], target: [4.55, 1.48, -3.55]},
  {id: 'bedroom',  label: 'Master Bedroom',  floor: 'first',   pos: [2.65, 5.42, 1.85], target: [6.05, 5.20, 2.05]},
  {id: 'rooftop',  label: 'Rooftop Chhat',   floor: 'rooftop', pos: [-6.25, 9.05, 4.45], target: [2.25, 8.80, -0.95]},
  {id: 'aerial',   label: 'Aerial Plan',     floor: 'all',     pos: [16.5, 18.5, 20.5], target: [0.0, 3.0, 0.0]},
];

const LIFT_FLOORS: {key: FloorKey; code: string; label: string; desc: string}[] = [
  {key: 'all',     code: 'G+2', label: 'Full Residence', desc: 'Complete exterior view'},
  {key: 'rooftop', code: 'T3',  label: 'Chhat Terrace',  desc: 'Pergola & Dachi Apa pavilion'},
  {key: 'first',   code: 'T2',  label: 'First Floor',    desc: '4 bedrooms & balconies'},
  {key: 'ground',  code: 'T1',  label: 'Ground Floor',   desc: 'Living, kitchen & portico'},
  {key: 'garden',  code: 'GDN', label: 'Water Garden',   desc: 'Fountain, driveway & lawn'},
];

const GALLERY_RENDERS = [
  {src: '/renders/01_exterior.jpg',   title: 'Exterior Hero — Golden Hour'},
  {src: '/renders/02_livingroom.jpg', title: 'Ground Floor — Living Room'},
  {src: '/renders/03_kitchen.jpg',    title: 'Ground Floor — Modular Kitchen'},
  {src: '/renders/04_bedroom.jpg',    title: 'First Floor — Master Bedroom'},
  {src: '/renders/05_rooftop.jpg',    title: 'Second Floor — Rooftop Chhat'},
];

interface MeshGroupItem {
  obj: THREE.Object3D;
  baseY: number;
  level: 'ground' | 'first' | 'rooftop' | 'site';
}

const classifyObjectLevel = (name: string, centerY: number): 'ground' | 'first' | 'rooftop' | 'site' => {
  const n = name.toUpperCase();
  if (n.includes('SITE_') || n.includes('BOUNDARY_') || n.includes('GARDEN_') || n.includes('DRIVEWAY') || n.includes('STEPSTONE') || n.includes('ENTRY_FLOWER')) {
    return 'site';
  }
  if (n.startsWith('SF_') || n.includes('PERGOLA') || n.includes('PAVILION') || n.includes('CHHAT') || centerY >= 7.25) {
    return 'rooftop';
  }
  if (n.startsWith('FF_') || (centerY >= 3.85 && centerY < 7.25)) {
    return 'first';
  }
  if (centerY < 0.15 && !n.includes('GF_')) {
    return 'site';
  }
  return 'ground';
};

export const Residence3DViewer: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [loadPct, setLoadPct] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Single source of truth (Premier pattern)
  const [floor, setFloor] = useState<FloorKey>('all');
  const [activePreset, setActivePreset] = useState<string>('hero');
  const [hour, setHour] = useState<number>(17.2); // 12 = Noon, 17.2 = Golden Hour, 19.5 = Evening, 22 = Night
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingSent, setBookingSent] = useState(false);

  // Live refs for animation loop
  const floorRef = useRef<FloorKey>('all');
  const hourRef = useRef<number>(17.2);
  const camGoalRef = useRef<{pos: THREE.Vector3; target: THREE.Vector3; active: boolean}>({
    pos: new THREE.Vector3(10.8, 3.2, 15.6),
    target: new THREE.Vector3(-0.4, 3.8, 0.8),
    active: false,
  });

  useEffect(() => {
    floorRef.current = floor;
  }, [floor]);

  useEffect(() => {
    hourRef.current = hour;
  }, [hour]);

  const flyToPreset = (preset: CameraPreset) => {
    setActivePreset(preset.id);
    camGoalRef.current.pos.set(...preset.pos);
    camGoalRef.current.target.set(...preset.target);
    camGoalRef.current.active = true;
  };

  const handleFloorSelect = (f: FloorKey) => {
    setFloor(f);
    if (f === 'all') {
      flyToPreset(PRESETS[0]);
    } else if (f === 'rooftop') {
      flyToPreset(PRESETS.find((p) => p.id === 'rooftop')!);
    } else if (f === 'first') {
      flyToPreset({id: 'first-open', label: 'First Floor', floor: 'first', pos: [11.5, 11.2, 12.8], target: [1.5, 4.8, -0.5]});
    } else if (f === 'ground') {
      flyToPreset({id: 'ground-open', label: 'Ground Floor', floor: 'ground', pos: [10.8, 9.6, 11.8], target: [1.2, 1.4, -0.5]});
    } else if (f === 'garden') {
      flyToPreset(PRESETS.find((p) => p.id === 'garden')!);
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#272b38');
    scene.fog = new THREE.Fog('#272b38', 48, 120);

    const camera = new THREE.PerspectiveCamera(44, container.clientWidth / Math.max(container.clientHeight, 1), 0.1, 220);
    camera.position.set(10.8, 3.2, 15.6);

    const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance'});
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Subtle real-time PBR environment lighting (fixes dark/flat glTF metals, glass & walls like Blender HDRI!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.72;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.minDistance = 1.2;
    controls.maxDistance = 58;
    controls.target.set(-0.4, 3.8, 0.8);
    controls.update();

    // Stop autopilot camera fly when the user grabs the controls
    const stopFly = () => {
      camGoalRef.current.active = false;
    };
    controls.addEventListener('start', stopFly);

    // Sky/Sun + Warm 3000K interior lighting rig (matched to polished Blender golden-hour look)
    const hemiLight = new THREE.HemisphereLight('#fff3e4', '#8e7e67', 1.35);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#ffd3a6', 2.45);
    sunLight.position.set(18, 16, 18);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 75;
    const d = 22;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    sunLight.shadow.bias = -0.0006;
    sunLight.shadow.normalBias = 0.03;
    scene.add(sunLight);

    // Soft cool fill light from opposite sky side so brick & grass shadows never turn black
    const fillLight = new THREE.DirectionalLight('#cfe0f5', 0.85);
    fillLight.position.set(-16, 10, -12);
    scene.add(fillLight);

    const warmPoints: THREE.PointLight[] = [];
    const interiorPositions: [number, number, number, number][] = [
      [4.2, 3.1, 2.0, 26],   // GF Living Room
      [4.2, 3.1, -2.8, 26],  // GF Kitchen
      [-0.1, 3.1, 5.2, 16],  // Entrance soffit
      [-5.0, 3.2, 1.5, 16],  // Car Portico soffit
      [4.4, 6.6, 2.0, 24],   // FF Master Bedroom
      [-4.6, 6.6, 2.0, 20],  // FF Bedroom 2
      [-3.1, 9.8, 1.5, 22],  // Rooftop Pergola
      [4.1, 9.9, -1.3, 18],  // Dachi Apa Pavilion
    ];
    for (const [ix, iy, iz, intensity] of interiorPositions) {
      const pl = new THREE.PointLight('#ffbd73', intensity, 16, 1.5);
      pl.position.set(ix, iy, iz);
      scene.add(pl);
      warmPoints.push(pl);
    }

    // Load exact exported Blender GLB with offline local Draco decoder
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const levelItems: MeshGroupItem[] = [];
    const boxTmp = new THREE.Box3();
    const centerTmp = new THREE.Vector3();

    // Clean warm off-white plaster micro-texture (replaces patchy glTF ShaderNodeMix fallback)
    const stuccoCanvas = document.createElement('canvas');
    stuccoCanvas.width = 256;
    stuccoCanvas.height = 256;
    const sctx = stuccoCanvas.getContext('2d');
    if (sctx) {
      sctx.fillStyle = '#ece6dc';
      sctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 6000; i++) {
        const px = Math.random() * 256;
        const py = Math.random() * 256;
        const a = Math.random() * 0.045;
        sctx.fillStyle = Math.random() > 0.5 ? `rgba(255,252,245,${a})` : `rgba(175,165,150,${a})`;
        sctx.fillRect(px, py, 2 + Math.random() * 3, 2 + Math.random() * 3);
      }
    }
    const cleanStuccoTex = new THREE.CanvasTexture(stuccoCanvas);
    cleanStuccoTex.wrapS = THREE.RepeatWrapping;
    cleanStuccoTex.wrapT = THREE.RepeatWrapping;
    cleanStuccoTex.repeat.set(3, 3);
    cleanStuccoTex.colorSpace = THREE.SRGBColorSpace;

    const cleanStuccoMat = new THREE.MeshStandardMaterial({
      name: 'Clean_Warm_OffWhite_Stucco',
      color: new THREE.Color('#efe9df'),
      map: cleanStuccoTex,
      roughness: 0.88,
      metalness: 0.0,
    });
    const cleanLawnMat = new THREE.MeshStandardMaterial({
      name: 'Clean_Sunlit_Lawn',
      color: new THREE.Color('#6a774b'),
      roughness: 0.96,
      metalness: 0.0,
    });
    const cleanAluMat = new THREE.MeshStandardMaterial({
      name: 'Clean_MatteBlack_Alu',
      color: new THREE.Color('#232528'),
      roughness: 0.34,
      metalness: 0.78,
    });
    const cleanSteelMat = new THREE.MeshStandardMaterial({
      name: 'Clean_Brushed_Steel',
      color: new THREE.Color('#c5c9cf'),
      roughness: 0.26,
      metalness: 0.88,
    });

    gltfLoader.load(
      '/models/nepali_house.glb',
      (gltf) => {
        const root = gltf.scene;
        const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            const n = mesh.name.toLowerCase();
            const isTinyFoliage = n.includes('hoja') || n.includes('leaf') || n.includes('shrub') || n.includes('flower');
            // Skip shadow-casting on tiny leaf micro-meshes for silky smooth 60 FPS!
            mesh.castShadow = !isTinyFoliage && !n.includes('site_lawn');
            mesh.receiveShadow = true;

            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            const patched = mats.map((m) => {
              if (!m) return m;
              const mn = (m.name || '').toLowerCase();
              // Fix patchy glTF ShaderNodeMix stucco -> clean warm off-white plaster matching polished render!
              if (mn.includes('stucco') || mn.includes('concrete_wall_003')) {
                return cleanStuccoMat;
              }
              // Fix dark muddy lawn -> natural sunlit Nepali garden grass!
              if (mn.includes('lawn') || mn.includes('grass') || n.includes('site_lawn')) {
                return cleanLawnMat;
              }
              if (mn.includes('aluminum') || mn.includes('alu')) {
                return cleanAluMat;
              }
              if (mn.includes('steel')) {
                return cleanSteelMat;
              }
              if (mn.includes('glass')) {
                const std = m as THREE.MeshStandardMaterial;
                std.transparent = true;
                std.opacity = 0.14;
                std.roughness = 0.04;
                std.metalness = 0.08;
                std.depthWrite = false;
                return std;
              }
              const std = m as THREE.MeshStandardMaterial;
              // Crisp anisotropic filtering on brick, stone, teak & roof tiles
              if (std.map) std.map.anisotropy = maxAniso;
              if (std.normalMap) std.normalMap.anisotropy = maxAniso;
              if (std.roughnessMap) std.roughnessMap.anisotropy = maxAniso;
              // Gently brighten dark shadows on real wood & foliage
              if (mn.includes('teak') || mn.includes('wood')) {
                std.color = new THREE.Color('#d9b68c');
                std.roughness = Math.min(std.roughness || 0.5, 0.58);
              }
              return std;
            });
            mesh.material = Array.isArray(mesh.material) ? patched : patched[0];

            boxTmp.setFromObject(mesh);
            if (!boxTmp.isEmpty()) {
              boxTmp.getCenter(centerTmp);
              levelItems.push({
                obj: mesh,
                baseY: mesh.position.y,
                level: classifyObjectLevel(mesh.name, centerTmp.y),
              });
            }
          }
        });
        scene.add(root);
        setLoadPct(100);
        setLoaded(true);
      },
      (evt) => {
        if (evt.total > 0) {
          setLoadPct(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
        }
      },
      (err) => {
        console.error('GLB load failed:', err);
        setLoadError('Could not load /models/nepali_house.glb. Check console for details.');
      },
    );

    // Resize handling
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    // Animation loop: frame-rate-independent smooth time-of-day glide, floor lifting, camera fly
    let rafId = 0;
    let lastTime = performance.now();
    const skyDay = new THREE.Color('#c9d9eb');
    const skyGold = new THREE.Color('#e6c9b2');
    const skyEve = new THREE.Color('#34394a');
    const skyNight = new THREE.Color('#0c111d');
    const skyCur = new THREE.Color();
    const sunDay = new THREE.Color('#fff7eb');
    const sunGold = new THREE.Color('#ffc287');
    const sunNight = new THREE.Color('#5a75a8');

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const smooth = 1 - Math.exp(-5.5 * dt);

      // 1. Time of day lighting interpolation (12=Noon, 17.2=Golden, 19.5=Evening, 22=Night)
      const h = hourRef.current;
      let sunElev = 0.65;
      let sunInt = 2.45;
      let hemiInt = 1.35;
      let envInt = 0.72;
      let lampMult = 0.8;
      let exp = 1.2;

      if (h <= 16.5) {
        const t = THREE.MathUtils.clamp((h - 12) / 4.5, 0, 1);
        skyCur.copy(skyDay).lerp(skyGold, t);
        sunLight.color.copy(sunDay).lerp(sunGold, t);
        sunElev = THREE.MathUtils.lerp(1.15, 0.38, t);
        sunInt = THREE.MathUtils.lerp(2.7, 2.3, t);
        hemiInt = THREE.MathUtils.lerp(1.5, 1.28, t);
        envInt = THREE.MathUtils.lerp(0.85, 0.68, t);
        lampMult = THREE.MathUtils.lerp(0.4, 1.05, t);
        exp = THREE.MathUtils.lerp(1.06, 1.08, t);
      } else if (h <= 19.5) {
        const t = THREE.MathUtils.clamp((h - 16.5) / 3.0, 0, 1);
        skyCur.copy(skyGold).lerp(skyEve, t);
        sunLight.color.copy(sunGold).lerp(sunNight, t * 0.7);
        sunElev = THREE.MathUtils.lerp(0.38, 0.14, t);
        sunInt = THREE.MathUtils.lerp(2.3, 0.85, t);
        hemiInt = THREE.MathUtils.lerp(1.28, 0.62, t);
        envInt = THREE.MathUtils.lerp(0.68, 0.38, t);
        lampMult = THREE.MathUtils.lerp(1.05, 1.95, t);
        exp = THREE.MathUtils.lerp(1.08, 1.18, t);
      } else {
        const t = THREE.MathUtils.clamp((h - 19.5) / 2.5, 0, 1);
        skyCur.copy(skyEve).lerp(skyNight, t);
        sunLight.color.copy(sunNight);
        sunElev = THREE.MathUtils.lerp(0.14, 0.45, t);
        sunInt = THREE.MathUtils.lerp(0.85, 0.38, t);
        hemiInt = THREE.MathUtils.lerp(0.62, 0.34, t);
        envInt = THREE.MathUtils.lerp(0.38, 0.22, t);
        lampMult = THREE.MathUtils.lerp(1.95, 2.5, t);
        exp = THREE.MathUtils.lerp(1.28, 1.32, t);
      }

      scene.background = skyCur;
      if (scene.fog) (scene.fog as THREE.Fog).color.copy(skyCur);
      sunLight.position.set(Math.cos(0.7) * 24, Math.max(4, Math.sin(sunElev) * 30), Math.sin(0.7) * 24);
      sunLight.intensity = sunInt;
      hemiLight.intensity = hemiInt;
      scene.environmentIntensity = envInt;
      renderer.toneMappingExposure = exp;
      for (let i = 0; i < warmPoints.length; i++) {
        warmPoints[i].intensity = interiorPositions[i][3] * lampMult;
      }

      // 2. Smoothly lift upper floors away (Premier "open the floor" feel)
      const f = floorRef.current;
      for (const item of levelItems) {
        let lift = 0;
        if (f === 'ground' && (item.level === 'first' || item.level === 'rooftop')) {
          lift = 22;
        } else if (f === 'first' && item.level === 'rooftop') {
          lift = 22;
        }
        const targetY = item.baseY + lift;
        if (Math.abs(targetY - item.obj.position.y) > 0.002) {
          item.obj.position.y += (targetY - item.obj.position.y) * smooth;
        }
      }

      // 3. Smooth damped camera fly-to presets
      if (camGoalRef.current.active) {
        camera.position.lerp(camGoalRef.current.pos, smooth);
        controls.target.lerp(camGoalRef.current.target, smooth);
        if (
          camera.position.distanceTo(camGoalRef.current.pos) < 0.04 &&
          controls.target.distanceTo(camGoalRef.current.target) < 0.04
        ) {
          camGoalRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', stopFly);
      controls.dispose();
      dracoLoader.dispose();
      envTex.dispose();
      pmrem.dispose();
      cleanStuccoTex.dispose();
      cleanStuccoMat.dispose();
      cleanLawnMat.dispose();
      cleanAluMat.dispose();
      cleanSteelMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const timeLabel = hour < 15 ? 'Daylight' : hour < 18.2 ? 'Golden Hour' : hour < 20.3 ? 'Evening' : 'Night';

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b0a09] text-[#F6F2E9] select-none">
      {/* Live 3D WebGL Canvas (EXACT Blender Model) */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Preloader overlay while exact Blender GLB streams in */}
      {!loaded && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0b0a09] px-6 text-center">
          <div className="mb-3 text-xs tracking-[0.35em] text-[#D4AF37]">
            KATHMANDU VALLEY &nbsp;•&nbsp; G+2 RESIDENCE
          </div>
          <h1 className="font-serif text-4xl tracking-[0.18em] md:text-6xl">
            THE HIMALAYAN MODERN
          </h1>
          <div className="mt-8 h-[2px] w-72 overflow-hidden bg-white/15">
            <div
              className="h-full bg-[#D4AF37] transition-all duration-150"
              style={{width: `${loadPct}%`}}
            />
          </div>
          <div className="mt-3 text-xs tracking-[0.22em] text-[#F6F2E9]/65">
            {loadError ? loadError : `LOADING EXACT BLENDER 3D SCENE · ${loadPct}%`}
          </div>
        </div>
      )}

      {/* Top Brand Bar (Floating Premier Glass) */}
      <header className="pointer-events-none fixed left-0 right-0 top-0 z-20 flex items-center justify-between px-5 py-4 md:px-8">
        <div className="pointer-events-auto rounded-lg border border-[#D4AF37]/30 bg-[#0f0e0d]/70 px-4 py-2.5 backdrop-blur-md">
          <div className="text-[10px] font-medium tracking-[0.32em] text-[#D4AF37]">
            KATHMANDU &nbsp;•&nbsp; EXACT BLENDER PBR
          </div>
          <div className="font-serif text-lg tracking-[0.16em] text-[#F6F2E9] md:text-xl">
            THE HIMALAYAN MODERN
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            onClick={() => setGalleryOpen(true)}
            className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#0f0e0d]/70 px-3.5 py-2 text-xs tracking-[0.14em] text-[#F6F2E9] backdrop-blur-md transition hover:border-[#D4AF37]/60"
          >
            <ImageIcon className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span className="hidden sm:inline">CYCLES RENDERS</span>
          </button>
          <button
            onClick={() => {
              setBookingSent(false);
              setBookingOpen(true);
            }}
            className="rounded-lg border border-[#D4AF37]/70 bg-[#D4AF37] px-4 py-2 text-xs font-semibold tracking-[0.16em] text-[#0b0a09] transition hover:bg-[#e4c45a]"
          >
            BOOK VIEWING
          </button>
        </div>
      </header>

      {/* Right Narrow "LIFT" Panel (Premier-style floor selector) */}
      <aside className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-1.5 rounded-xl border border-[#D4AF37]/35 bg-[#0f0e0d]/84 p-2.5 backdrop-blur-md md:flex">
        <div className="flex items-center gap-1.5 px-2 pb-1 text-[10px] font-semibold tracking-[0.26em] text-[#D4AF37]">
          <Layers className="h-3 w-3" />
          THE LIFT
        </div>
        {LIFT_FLOORS.map((item) => {
          const active = floor === item.key;
          return (
            <button
              key={item.key}
              onClick={() => handleFloorSelect(item.key)}
              className={`group flex w-44 items-center justify-between rounded-lg border px-2.5 py-2 text-left transition ${
                active
                  ? 'border-[#D4AF37] bg-[#D4AF37]/20 text-[#F6F2E9]'
                  : 'border-white/10 bg-white/[0.03] text-[#F6F2E9]/75 hover:border-[#D4AF37]/45 hover:text-[#F6F2E9]'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className={`font-mono text-[10px] font-bold ${active ? 'text-[#D4AF37]' : 'text-white/50'}`}>
                    {item.code}
                  </span>
                  <span className="text-xs font-medium tracking-wide">{item.label}</span>
                </div>
                <div className="mt-0.5 text-[10px] text-[#F6F2E9]/55">{item.desc}</div>
              </div>
              <ChevronRight className={`h-3.5 w-3.5 transition ${active ? 'text-[#D4AF37]' : 'text-white/25 group-hover:text-white/60'}`} />
            </button>
          );
        })}
      </aside>

      {/* Bottom Floating Dock: Room Fly-In Presets + Day-to-Night Slider */}
      <footer className="fixed bottom-4 left-4 right-4 z-20 flex flex-col gap-2.5 md:bottom-6 md:left-6 md:right-6 md:flex-row md:items-end md:justify-between">
        {/* Room / Camera Presets */}
        <div className="flex max-w-full items-center gap-1.5 overflow-x-auto rounded-xl border border-[#D4AF37]/35 bg-[#0f0e0d]/84 p-2 backdrop-blur-md">
          <Camera className="mx-1.5 h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
          {PRESETS.map((p) => {
            const active = activePreset === p.id;
            return (
              <button
                key={p.id}
                onClick={() => {
                  if (p.floor !== floor && p.floor !== 'all' && p.floor !== 'garden') {
                    setFloor('all');
                  } else if (p.floor === 'all') {
                    setFloor('all');
                  }
                  flyToPreset(p);
                }}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-medium tracking-[0.10em] transition ${
                  active
                    ? 'bg-[#D4AF37] text-[#0b0a09]'
                    : 'bg-white/[0.05] text-[#F6F2E9]/80 hover:bg-white/15'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Time-of-Day Glide Slider */}
        <div className="flex items-center gap-3 rounded-xl border border-[#D4AF37]/35 bg-[#0f0e0d]/84 px-4 py-2.5 backdrop-blur-md">
          <button onClick={() => setHour(13.0)} title="Daylight" className="text-[#F6F2E9]/70 hover:text-[#D4AF37]">
            <Sun className="h-4 w-4" />
          </button>
          <input
            type="range"
            min={12}
            max={22}
            step={0.1}
            value={hour}
            onChange={(e) => setHour(parseFloat(e.target.value))}
            className="h-1 w-32 cursor-pointer appearance-none rounded-full bg-white/25 accent-[#D4AF37] sm:w-40"
          />
          <button onClick={() => setHour(17.2)} title="Golden Hour" className="text-[#D4AF37]">
            <Sunrise className="h-4 w-4" />
          </button>
          <button onClick={() => setHour(21.5)} title="Night" className="text-[#F6F2E9]/70 hover:text-[#D4AF37]">
            <Moon className="h-4 w-4" />
          </button>
          <span className="w-24 text-right font-mono text-[10px] uppercase tracking-[0.16em] text-[#D4AF37]">
            {timeLabel}
          </span>
        </div>
      </footer>

      {/* Cycles PBR Still Renders Lightbox Modal */}
      {galleryOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
          <div className="relative max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-[#D4AF37]/35 bg-[#121110] p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-[10px] tracking-[0.28em] text-[#D4AF37]">BLENDER CYCLES 1920×1080</div>
                <h2 className="font-serif text-2xl tracking-[0.12em]">Approved PBR Renders</h2>
              </div>
              <button onClick={() => setGalleryOpen(false)} className="rounded-full border border-white/15 p-2 hover:border-[#D4AF37]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {GALLERY_RENDERS.map((img) => (
                <div key={img.src} className="overflow-hidden rounded-xl border border-white/10 bg-black/40">
                  <img src={img.src} alt={img.title} className="aspect-video w-full object-cover" />
                  <div className="px-3.5 py-2.5 text-xs tracking-[0.12em] text-[#F6F2E9]/85">{img.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Book a Viewing Drawer */}
      {bookingOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md">
          <div className="relative w-full max-w-md rounded-2xl border border-[#D4AF37]/40 bg-[#121110] p-6">
            <button onClick={() => setBookingOpen(false)} className="absolute right-4 top-4 rounded-full border border-white/15 p-1.5 hover:border-[#D4AF37]">
              <X className="h-4 w-4" />
            </button>
            <div className="text-[10px] tracking-[0.28em] text-[#D4AF37]">PRIVATE ARCHITECTURAL TOUR</div>
            <h2 className="mt-1 font-serif text-2xl tracking-[0.12em]">Book a Viewing</h2>
            {bookingSent ? (
              <div className="mt-6 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-4 text-sm text-[#F6F2E9]">
                Thank you! Your viewing request for <strong className="text-[#D4AF37]">{LIFT_FLOORS.find((l) => l.key === floor)?.label}</strong> has been recorded (demo concept).
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setBookingSent(true);
                }}
                className="mt-5 flex flex-col gap-3"
              >
                <input required placeholder="Full Name" className="rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm outline-none focus:border-[#D4AF37]" />
                <input required type="email" placeholder="Email Address" className="rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm outline-none focus:border-[#D4AF37]" />
                <input readOnly value={`Selected View: ${LIFT_FLOORS.find((l) => l.key === floor)?.label}`} className="rounded-lg border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3.5 py-2.5 text-xs tracking-wider text-[#D4AF37]" />
                <button type="submit" className="mt-2 rounded-lg bg-[#D4AF37] py-2.5 text-xs font-semibold tracking-[0.2em] text-[#0b0a09] hover:bg-[#e4c45a]">
                  CONFIRM REQUEST
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Residence3DViewer;
