import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createH3MaterialLibrary } from './h3-materials';
import { playDetentClick, playKeyThock } from './lab-audio';

export type H3CameraPreset = 'iso' | 'front' | 'right' | 'back' | 'top' | 'left';
export type H3ScreenMode = 'glass' | 'terminal';

export interface H3ViewerOptions {
  host: HTMLElement;
  initialPreset?: H3CameraPreset;
  onStatusChange?: (status: {
    preset: H3CameraPreset | 'free';
    exploded: number;
    screenMode: H3ScreenMode;
    autoRotate: boolean;
    tapePlaying: boolean;
    telemetrySwitches: [boolean, boolean];
  }) => void;
  onInteractHint?: (label: string | null) => void;
}

export interface H3ViewerAPI {
  setPreset: (preset: H3CameraPreset) => void;
  setExploded: (amount: number) => void;
  setScreenMode: (mode: H3ScreenMode) => void;
  setAutoRotate: (enabled: boolean) => void;
  toggleTape: () => void;
  resetView: () => void;
  dispose: () => void;
}

// =========================================================================
// REUSABLE SCRATCH MATH (Zero GC inside render loop)
// =========================================================================
const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _rayMouse = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function makeRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
  s.moveTo(x + rr, y);
  s.lineTo(x + w - rr, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rr);
  s.lineTo(x + w, y + h - rr);
  s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  s.lineTo(x + rr, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rr);
  s.lineTo(x, y + rr);
  s.quadraticCurveTo(x, y, x + rr, y);
  return s;
}

function makeRoundedFrameShape(
  outerW: number,
  outerH: number,
  outerR: number,
  holeW: number,
  holeH: number,
  holeR: number,
  holeOffsetY: number
): THREE.Shape {
  const outer = makeRoundedRectShape(outerW, outerH, outerR);
  const hole = new THREE.Path();
  const x = -holeW / 2;
  const y = -holeH / 2 + holeOffsetY;
  const rr = Math.min(holeR, holeW / 2 - 0.001, holeH / 2 - 0.001);
  hole.moveTo(x + rr, y);
  hole.lineTo(x + holeW - rr, y);
  hole.quadraticCurveTo(x + holeW, y, x + holeW, y + rr);
  hole.lineTo(x + holeW, y + holeH - rr);
  hole.quadraticCurveTo(x + holeW, y + holeH, x + holeW - rr, y + holeH);
  hole.lineTo(x + rr, y + holeH);
  hole.quadraticCurveTo(x, y + holeH, x, y + holeH - rr);
  hole.lineTo(x, y + rr);
  hole.quadraticCurveTo(x, y, x + rr, y);
  outer.holes.push(hole);
  return outer;
}

// Helper to build a single InstancedMesh from a list of transforms (position, rotation, scale)
interface InstanceSpec {
  pos: [number, number, number];
  rot?: [number, number, number];
  scale?: [number, number, number];
}

function createInstancedGroup(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  specs: InstanceSpec[],
  castShadow: boolean
): THREE.InstancedMesh {
  const mesh = new THREE.InstancedMesh(geo, mat, specs.length);
  const d = new THREE.Object3D();
  specs.forEach((sp, i) => {
    d.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
    if (sp.rot) d.rotation.set(sp.rot[0], sp.rot[1], sp.rot[2]);
    else d.rotation.set(0, 0, 0);
    if (sp.scale) d.scale.set(sp.scale[0], sp.scale[1], sp.scale[2]);
    else d.scale.set(1, 1, 1);
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
  });
  mesh.instanceMatrix.needsUpdate = true;
  mesh.computeBoundingSphere();
  mesh.castShadow = castShadow;
  mesh.receiveShadow = castShadow;
  return mesh;
}

// =========================================================================
// MAIN 3D VIEWER FACTORY
// =========================================================================
export function mountH3ModelViewer(options: H3ViewerOptions): H3ViewerAPI {
  const { host, initialPreset = 'iso', onStatusChange, onInteractHint } = options;
  const isSoftwareGl = detectSoftwareGl();

  const width = host.clientWidth || window.innerWidth;
  const height = host.clientHeight || window.innerHeight;

  // Matte dark charcoal photographic cyclorama matched to site --dark-room (#16171A)
  const BG_HEX = 0x16171a;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG_HEX);
  scene.fog = new THREE.FogExp2(BG_HEX, 0.028);

  // Telephoto studio product lens (32 deg FOV eliminates cheap wide-angle distortion!)
  const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 80);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.innerHTML = '';
  host.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Build custom Dark-Studio Softbox HDR environment + Full Normal/Roughness/Metalness PBR Library
  const mats = createH3MaterialLibrary(renderer, maxAniso);
  scene.environment = mats.envRT.texture;

  // =========================================================================
  // PHOTOGRAPHIC 3-POINT + DUAL SOFTBOX STUDIO LIGHTING RIG
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0xc2d5f2, 0x16171b, 0.58);
  scene.add(hemiLight);

  // Warm key directional light with tight 2048px soft shadow frustum
  const keyLight = new THREE.DirectionalLight(0xfff3e2, 2.55);
  keyLight.position.set(4.2, 6.4, 5.4);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1.2;
  keyLight.shadow.camera.far = 18;
  keyLight.shadow.camera.left = -2.8;
  keyLight.shadow.camera.right = 2.8;
  keyLight.shadow.camera.top = 3.2;
  keyLight.shadow.camera.bottom = -1.6;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.018;
  keyLight.shadow.radius = 2.5;
  scene.add(keyLight);

  // Cool sculpted fill light from front-left
  const fillLight = new THREE.DirectionalLight(0xa3c2ee, 0.92);
  fillLight.position.set(-5.5, 3.0, 3.2);
  scene.add(fillLight);

  // Crisp silhouette rim kicker from rear-top
  const rimLight = new THREE.DirectionalLight(0xd9e8ff, 1.65);
  rimLight.position.set(-1.6, 4.8, -5.8);
  scene.add(rimLight);

  if (!isSoftwareGl) {
    RectAreaLightUniformsLib.init();
    const overheadSoftbox = new THREE.RectAreaLight(0xf2f6ff, 3.6, 5.2, 2.6);
    overheadSoftbox.position.set(0.2, 5.0, 1.3);
    overheadSoftbox.lookAt(0, 1.25, 0);
    scene.add(overheadSoftbox);

    const frontDiagonalStrip = new THREE.RectAreaLight(0xfff6eb, 2.4, 2.4, 3.8);
    frontDiagonalStrip.position.set(-3.4, 2.6, 3.8);
    frontDiagonalStrip.lookAt(0, 1.35, 0);
    scene.add(frontDiagonalStrip);

    const sideAccentStrip = new THREE.RectAreaLight(0xdbe8ff, 2.0, 2.2, 3.4);
    sideAccentStrip.position.set(4.4, 2.2, 1.6);
    sideAccentStrip.lookAt(0, 1.25, 0);
    scene.add(sideAccentStrip);
  }

  // Subtle dark studio tabletop floor + crisp radial contact shadow grounding
  const studioFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 46),
    new THREE.MeshStandardMaterial({
      color: 0x13161b,
      roughness: 0.88,
      metalness: 0.08,
    })
  );
  studioFloor.rotation.x = -Math.PI / 2;
  studioFloor.position.y = -0.002;
  studioFloor.receiveShadow = !isSoftwareGl;
  scene.add(studioFloor);

  const contactPlane = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.7), mats.matContactShadow);
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.y = 0.003;
  scene.add(contactPlane);

  // =========================================================================
  // GPU STUDIO POST-PROCESSING (GTAO Ambient Occlusion + Selective LED Bloom)
  // =========================================================================
  let composer: EffectComposer | null = null;
  let gtaoPass: GTAOPass | null = null;
  let bloomPass: UnrealBloomPass | null = null;

  if (!isSoftwareGl) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    composer.setSize(width, height);

    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    gtaoPass = new GTAOPass(scene, camera, width, height);
    gtaoPass.output = GTAOPass.OUTPUT.Default;
    gtaoPass.updateGtaoMaterial({
      radius: 0.24,
      distanceExponent: 1.6,
      thickness: 0.65,
      distanceFallOff: 0.9,
      scale: 1.0,
      samples: 14,
    });
    gtaoPass.updatePdMaterial({
      lumaPhi: 8,
      depthPhi: 2,
      normalPhi: 3,
      radius: 3,
      rings: 2,
      samples: 12,
    });
    gtaoPass.blendIntensity = 0.72;
    composer.addPass(gtaoPass);

    // High threshold so ONLY emissive LEDs & lit phosphor waveform glow
    bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.28, 0.34, 1.15);
    composer.addPass(bloomPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);
  }

  // =========================================================================
  // ASSEMBLE HIGH-PRECISION H3 HARDWARE MODEL (ROOT PIVOT AT Y = 0)
  // =========================================================================
  const h3Root = new THREE.Group();
  h3Root.name = 'H3_Hardware_Root';
  scene.add(h3Root);

  interface ExplodablePart {
    group: THREE.Group;
    restPos: THREE.Vector3;
    explodeDelta: THREE.Vector3;
  }
  const explodableParts: ExplodablePart[] = [];
  const registerAssembly = (
    name: string,
    restPos: [number, number, number],
    explodeDelta: [number, number, number]
  ): THREE.Group => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(restPos[0], restPos[1], restPos[2]);
    h3Root.add(g);
    explodableParts.push({
      group: g,
      restPos: new THREE.Vector3(...restPos),
      explodeDelta: new THREE.Vector3(...explodeDelta),
    });
    return g;
  };

  const interactiveMeshes: THREE.Object3D[] = [];
  const registerInteractive = (obj: THREE.Object3D, label: string, onClick: () => void) => {
    obj.userData.interactiveLabel = label;
    obj.userData.onClick = onClick;
    interactiveMeshes.push(obj);
  };

  const markShadows = (obj: THREE.Object3D) => {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = !isSoftwareGl;
        child.receiveShadow = !isSoftwareGl;
      }
    });
  };

  // Shared micro-geometries for InstancedMesh hardware fasteners & SMD electronics
  const screwHeadGeo = new THREE.CylinderGeometry(0.017, 0.017, 0.014, 12);
  const goldPinGeo = new THREE.BoxGeometry(0.008, 0.044, 0.008);
  const dupontPlugGeo = new THREE.BoxGeometry(0.022, 0.042, 0.022);
  const smdTinyGeo = new THREE.BoxGeometry(0.026, 0.014, 0.014);

  // -------------------------------------------------------------------------
  // 1. BASE DECK, DUAL EXPOSED PCBs & MACHINED STEEL PEDESTAL (Y: 0 -> 0.56)
  // -------------------------------------------------------------------------
  const baseGroup = registerAssembly('BaseDeck', [0, 0, 0], [0, -0.42, 0]);

  // Chamfered brushed-steel pedestal foot plate flush on Y = 0
  const footPlate = new THREE.Mesh(
    new RoundedBoxGeometry(1.18, 0.044, 1.04, 3, 0.01),
    mats.matFootSteel
  );
  footPlate.position.set(0.02, 0.024, -0.02);
  baseGroup.add(footPlate);

  // 4 Low-profile rubber corner feet underneath steel plate
  const footPads: InstanceSpec[] = [
    { pos: [-0.48, 0.006, 0.41] },
    { pos: [0.52, 0.006, 0.41] },
    { pos: [-0.48, 0.006, -0.45] },
    { pos: [0.52, 0.006, -0.45] },
  ];
  baseGroup.add(
    createInstancedGroup(
      new THREE.CylinderGeometry(0.045, 0.048, 0.012, 16),
      mats.matMatteBlackAbs,
      footPads,
      !isSoftwareGl
    )
  );

  // Stepped machined swivel pedestal collar + knurled locking ring
  const neckFlange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.34, 0.052, 36),
    mats.matAnodizedCharcoal
  );
  neckFlange.position.set(0.02, 0.072, -0.02);
  baseGroup.add(neckFlange);

  const neckBrassRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.268, 0.268, 0.018, 32),
    mats.matSatinBrass
  );
  neckBrassRing.position.set(0.02, 0.105, -0.02);
  baseGroup.add(neckBrassRing);

  const neckColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.255, 0.135, 36),
    mats.matMatteBlackAbs
  );
  neckColumn.position.set(0.02, 0.17, -0.02);
  baseGroup.add(neckColumn);

  // Dual-layer exposed emerald green PCB decks (beveled edges!)
  const lowerPcb = new THREE.Mesh(
    new RoundedBoxGeometry(1.66, 0.04, 1.38, 2, 0.006),
    mats.matGreenPcbDeck
  );
  lowerPcb.position.set(0.04, 0.262, -0.02);
  baseGroup.add(lowerPcb);

  const upperPcb = new THREE.Mesh(
    new RoundedBoxGeometry(1.68, 0.04, 1.4, 2, 0.006),
    mats.matGreenPcbDeck
  );
  upperPcb.position.set(0.04, 0.342, -0.02);
  baseGroup.add(upperPcb);

  // 6 Hex brass standoffs + top screws securing the dual PCBs
  const standoffCoords: [number, number][] = [
    [-0.73, 0.59],
    [0.79, 0.59],
    [-0.73, -0.63],
    [0.79, -0.63],
    [0.03, 0.59],
    [0.03, -0.63],
  ];
  baseGroup.add(
    createInstancedGroup(
      new THREE.CylinderGeometry(0.025, 0.025, 0.145, 6),
      mats.matSatinBrass,
      standoffCoords.map(([sx, sz]) => ({ pos: [sx, 0.302, sz] })),
      !isSoftwareGl
    )
  );

  // Extruded black anodized heatsink fin stacks on base PCB (left top + underside!)
  const baseFinsTop: InstanceSpec[] = [];
  for (let i = 0; i < 12; i++) {
    baseFinsTop.push({ pos: [-0.69 + i * 0.053, 0.455, 0.22] });
  }
  baseGroup.add(
    createInstancedGroup(
      new RoundedBoxGeometry(0.022, 0.185, 0.72, 2, 0.004),
      mats.matHeatsinkBlack,
      baseFinsTop,
      !isSoftwareGl
    )
  );

  const baseFinsUnder: InstanceSpec[] = [];
  for (let i = 0; i < 10; i++) {
    baseFinsUnder.push({ pos: [-0.64 + i * 0.054, 0.212, 0.12] });
  }
  baseGroup.add(
    createInstancedGroup(
      new RoundedBoxGeometry(0.022, 0.055, 0.58, 2, 0.004),
      mats.matHeatsinkBlack,
      baseFinsUnder,
      !isSoftwareGl
    )
  );

  // Front-center monochrome LCD status module (`UNIT 4 / SYSTEM`) with chamfered bezel
  const lcdBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.73, 0.215, 0.34, 3, 0.016),
    mats.matAnodizedCharcoal
  );
  lcdBox.position.set(0.34, 0.455, 0.51);
  baseGroup.add(lcdBox);

  const lcdBezelRecess = new THREE.Mesh(
    new RoundedBoxGeometry(0.54, 0.142, 0.03, 2, 0.008),
    mats.matMatteBlackAbs
  );
  lcdBezelRecess.position.set(0.3, 0.474, 0.672);
  baseGroup.add(lcdBezelRecess);

  const lcdScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.122), mats.matMiniLcd);
  lcdScreen.position.set(0.3, 0.474, 0.688);
  baseGroup.add(lcdScreen);

  // Micro up/down triangular arrows + 4 tactile micro buttons below LCD
  for (let i = 0; i < 4; i++) {
    const btn = new THREE.Mesh(
      new RoundedBoxGeometry(0.064, 0.025, 0.024, 2, 0.004),
      mats.matMatteBlackAbs
    );
    btn.position.set(0.145 + i * 0.095, 0.382, 0.676);
    baseGroup.add(btn);
  }
  for (let i = 0; i < 2; i++) {
    const navBtn = new THREE.Mesh(
      new RoundedBoxGeometry(0.05, 0.044, 0.024, 2, 0.005),
      mats.matMatteBlackAbs
    );
    navBtn.position.set(0.625, 0.495 - i * 0.056, 0.676);
    baseGroup.add(navBtn);
  }

  // Right-bottom brushed-silver vented aluminum enclosure (chamfered!)
  const silverVentBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.45, 0.22, 0.94, 3, 0.016),
    mats.matSilverVented
  );
  silverVentBox.position.set(0.66, 0.455, -0.14);
  baseGroup.add(silverVentBox);

  // 15 Recessed dark vertical cooling louver slots on silver vent box
  const ventSlits: InstanceSpec[] = [];
  for (let i = 0; i < 15; i++) {
    ventSlits.push({ pos: [0.883, 0.455, 0.255 - i * 0.039] });
  }
  baseGroup.add(
    createInstancedGroup(
      new THREE.BoxGeometry(0.016, 0.14, 0.016),
      mats.matHeatsinkBlack,
      ventSlits,
      !isSoftwareGl
    )
  );

  // White QR sticker on rear-right face of silver vent box (Side View match)
  const baseQrMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.155, 0.175), mats.matQrBase);
  baseQrMesh.rotation.y = Math.PI / 2;
  baseQrMesh.position.set(0.887, 0.455, -0.46);
  baseGroup.add(baseQrMesh);

  // Lower-rear IEC C14 AC Power Socket Module (Back View match)
  const psuBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.78, 0.22, 0.36, 3, 0.016),
    mats.matAnodizedCharcoal
  );
  psuBox.position.set(0.24, 0.455, -0.54);
  baseGroup.add(psuBox);

  const iecFrame = new THREE.Mesh(
    new RoundedBoxGeometry(0.27, 0.175, 0.036, 2, 0.008),
    mats.matMatteBlackAbs
  );
  iecFrame.position.set(0.42, 0.455, -0.712);
  baseGroup.add(iecFrame);

  const iecRecess = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.13, 0.042), mats.matHeatsinkBlack);
  iecRecess.position.set(0.42, 0.455, -0.715);
  baseGroup.add(iecRecess);

  const prongCoords: [number, number][] = [
    [0.42, 0.484],
    [0.362, 0.43],
    [0.478, 0.43],
  ];
  prongCoords.forEach(([px, py]) => {
    const prong = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.034, 0.052), mats.matSatinBrass);
    prong.position.set(px, py, -0.71);
    baseGroup.add(prong);
  });

  // Stepped rubber cable strain-relief grommet beside IEC socket
  const grommetOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.022, 14, 28),
    mats.matMatteBlackAbs
  );
  grommetOuter.position.set(0.11, 0.455, -0.722);
  baseGroup.add(grommetOuter);

  const grommetInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.052, 0.04, 20),
    mats.matHeatsinkBlack
  );
  grommetInner.rotation.x = Math.PI / 2;
  grommetInner.position.set(0.11, 0.455, -0.722);
  baseGroup.add(grommetInner);

  // -------------------------------------------------------------------------
  // 2. CENTRAL MATTE-BLACK MACHINED CORE CHASSIS + TOP PIN-HEADER DECK
  // -------------------------------------------------------------------------
  const coreGroup = registerAssembly('CoreChassis', [0, 1.36, -0.06], [0, 0, 0]);

  const coreMain = new THREE.Mesh(
    new RoundedBoxGeometry(1.66, 1.56, 1.24, 3, 0.032),
    mats.matMatteBlackAbs
  );
  coreGroup.add(coreMain);

  // Stepped machined top plate matching 90° Top View
  const topDeckPlate = new THREE.Mesh(
    new RoundedBoxGeometry(1.52, 0.048, 1.12, 3, 0.014),
    mats.matMatteBlackAbs
  );
  topDeckPlate.position.set(0, 0.785, 0);
  coreGroup.add(topDeckPlate);

  // Raised sub-panel plate in center of top deck (matches Top View contour!)
  const topSubPlate = new THREE.Mesh(
    new RoundedBoxGeometry(0.76, 0.026, 0.62, 2, 0.008),
    mats.matAnodizedCharcoal
  );
  topSubPlate.position.set(0.14, 0.812, -0.02);
  coreGroup.add(topSubPlate);

  // Deep recessed top cooling louver arrays (left & rear banks matching Top View!)
  const topVents: InstanceSpec[] = [];
  for (let i = 0; i < 7; i++) {
    topVents.push({ pos: [-0.52, 0.812, -0.24 + i * 0.056], scale: [1.0, 1, 1] });
  }
  for (let i = 0; i < 5; i++) {
    topVents.push({ pos: [-0.36, 0.812, 0.14 + i * 0.05], scale: [0.8, 1, 1] });
  }
  for (let i = 0; i < 4; i++) {
    topVents.push({ pos: [0.42, 0.812, -0.47 + i * 0.044], scale: [1.1, 1, 1] });
  }
  coreGroup.add(
    createInstancedGroup(
      new THREE.BoxGeometry(0.15, 0.016, 0.022),
      mats.matHeatsinkBlack,
      topVents,
      !isSoftwareGl
    )
  );

  // 3 Exposed Top Green PCB Pin-Header Breakout Boards + Real Gold Pins & Black DuPont Plugs!
  const topPinSpecs: InstanceSpec[] = [];
  const topPlugSpecs: InstanceSpec[] = [];
  const topScrewSpecs: InstanceSpec[] = [
    { pos: [-0.66, 0.814, -0.46] },
    { pos: [0.66, 0.814, -0.46] },
    { pos: [-0.66, 0.814, 0.46] },
    { pos: [0.66, 0.814, 0.46] },
    { pos: [-0.21, 0.826, -0.28] },
    { pos: [0.48, 0.826, -0.28] },
    { pos: [-0.21, 0.826, 0.24] },
    { pos: [0.48, 0.826, 0.24] },
  ];

  // Front-top header strip
  const frontStrip = new THREE.Mesh(
    new RoundedBoxGeometry(0.72, 0.028, 0.19, 2, 0.005),
    mats.matGreenPcbDeck
  );
  frontStrip.position.set(0.14, 0.822, 0.52);
  coreGroup.add(frontStrip);
  for (let i = 0; i < 12; i++) {
    const px = -0.14 + i * 0.046;
    topPinSpecs.push({ pos: [px, 0.855, 0.52] });
    if (i % 2 === 0) topPlugSpecs.push({ pos: [px, 0.855, 0.52] });
  }

  // Rear-top header strip
  const rearStrip = new THREE.Mesh(
    new RoundedBoxGeometry(0.72, 0.028, 0.17, 2, 0.005),
    mats.matGreenPcbDeck
  );
  rearStrip.position.set(0.12, 0.822, -0.45);
  coreGroup.add(rearStrip);
  for (let i = 0; i < 10; i++) {
    const px = -0.14 + i * 0.056;
    topPinSpecs.push({ pos: [px, 0.855, -0.45] });
    if (i < 4 || i > 6) topPlugSpecs.push({ pos: [px, 0.855, -0.45] });
  }

  // Right-top header strip
  const rightStrip = new THREE.Mesh(
    new RoundedBoxGeometry(0.2, 0.028, 0.78, 2, 0.005),
    mats.matGreenPcbDeck
  );
  rightStrip.position.set(0.64, 0.822, 0.04);
  coreGroup.add(rightStrip);
  for (let i = 0; i < 12; i++) {
    const pz = -0.28 + i * 0.054;
    topPinSpecs.push({ pos: [0.64, 0.855, pz] });
    if (i > 1 && i < 10) topPlugSpecs.push({ pos: [0.64, 0.855, pz] });
  }

  // Central black cable retention clip holding crossing wire looms (exact match to Top View!)
  const cableClip = new THREE.Mesh(
    new RoundedBoxGeometry(0.068, 0.044, 0.12, 2, 0.008),
    mats.matMatteBlackAbs
  );
  cableClip.position.set(0.06, 0.84, 0.06);
  coreGroup.add(cableClip);

  coreGroup.add(createInstancedGroup(goldPinGeo, mats.matGoldPin, topPinSpecs, !isSoftwareGl));
  coreGroup.add(
    createInstancedGroup(dupontPlugGeo, mats.matDupontHousing, topPlugSpecs, !isSoftwareGl)
  );
  coreGroup.add(
    createInstancedGroup(screwHeadGeo, mats.matHeatsinkBlack, topScrewSpecs, !isSoftwareGl)
  );

  // Brick-red quick-release latch tab at top-front-left (Front & Top view signature!)
  const topRedLatch = new THREE.Mesh(
    new RoundedBoxGeometry(0.145, 0.115, 0.135, 3, 0.018),
    mats.matRedAccent
  );
  topRedLatch.position.set(-0.36, 0.835, 0.56);
  coreGroup.add(topRedLatch);

  // -------------------------------------------------------------------------
  // 3. CNC BRUSHED-ALUMINUM FRONT DISPLAY CONSOLE (TRUE RECESSED BEZEL!)
  // -------------------------------------------------------------------------
  const frontGroup = registerAssembly('FrontConsole', [0.02, 1.32, 0.68], [0, 0, 0.64]);
  frontGroup.rotation.x = -0.092; // Authentic ~5.3° ergonomic tilt

  // Rear solid aluminum chassis shell behind the screen
  const rearShellShape = makeRoundedRectShape(1.69, 1.49, 0.095);
  const rearShellGeo = new THREE.ExtrudeGeometry(rearShellShape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.022,
    bevelSegments: 4,
  });
  rearShellGeo.center();
  const frontRearShell = new THREE.Mesh(rearShellGeo, mats.matBrushedAlum);
  frontRearShell.position.z = -0.028;
  frontGroup.add(frontRearShell);

  // TRUE HOLLOW FRONT CNC BEZEL FRAME (with recessed rectangular cutout for the obsidian display!)
  const frontBezelFrameShape = makeRoundedFrameShape(1.69, 1.49, 0.095, 1.43, 0.91, 0.042, 0.175);
  const frontBezelFrameGeo = new THREE.ExtrudeGeometry(frontBezelFrameShape, {
    depth: 0.072,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 5,
  });
  frontBezelFrameGeo.center();
  const frontBezelFrame = new THREE.Mesh(frontBezelFrameGeo, mats.matBrushedAlum);
  frontBezelFrame.position.z = 0.095;
  frontGroup.add(frontBezelFrame);

  // Dark inner chamfered screen gasket lining the screen cavity
  const gasketFrameShape = makeRoundedFrameShape(1.44, 0.92, 0.04, 1.37, 0.85, 0.024, 0);
  const gasketGeo = new THREE.ExtrudeGeometry(gasketFrameShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  gasketGeo.center();
  const screenGasket = new THREE.Mesh(gasketGeo, mats.matMatteBlackAbs);
  screenGasket.position.set(0, 0.175, 0.102);
  frontGroup.add(screenGasket);

  // Recessed Deep Obsidian Glass Screen sitting physically INSIDE the CNC aluminum bezel!
  const mainScreenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.385, 0.865),
    mats.matMainScreen
  );
  mainScreenMesh.position.set(0, 0.175, 0.095);
  frontGroup.add(mainScreenMesh);

  // Lower aluminum deck panel with Normal-Mapped 52×8 CNC speaker perforations & key slots
  const lowerDeckPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 0.43),
    mats.matFrontLowerDeck
  );
  lowerDeckPlate.position.set(0, -0.495, 0.155);
  frontGroup.add(lowerDeckPlate);

  // 4 Interactive Chamfered Mechanical Keys (`SELECT`, `MENU`, `ENTER`, `BACK`)
  const keyNames = ['SELECT', 'MENU', 'ENTER', 'BACK'];
  const keyMeshes: THREE.Mesh[] = [];
  const keyPressState = [0, 0, 0, 0];
  keyNames.forEach((keyLabel, idx) => {
    const kShape = makeRoundedRectShape(0.184, 0.048, 0.016);
    const kGeo = new THREE.ExtrudeGeometry(kShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.006,
      bevelSegments: 3,
    });
    kGeo.center();
    const kMesh = new THREE.Mesh(kGeo, mats.matBrushedAlum);
    kMesh.position.set(-0.562 + idx * 0.222, -0.432, 0.168);
    frontGroup.add(kMesh);
    keyMeshes.push(kMesh);
    registerInteractive(kMesh, `按键 [${keyLabel}]`, () => {
      playKeyThock(idx);
      keyPressState[idx] = 1.0;
      if (idx === 0) {
        setScreenMode(screenMode === 'glass' ? 'terminal' : 'glass');
      } else if (idx === 1) {
        toggleTape();
      } else if (idx === 2) {
        setExploded(targetExploded > 0.1 ? 0 : 0.65);
      } else {
        setPreset('iso');
      }
    });
  });

  // Pinpoint Emerald Status LED with recessed machined collar (static glow, zero pulse)
  const ledBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.025, 0.018, 20),
    mats.matAnodizedCharcoal
  );
  ledBezel.rotation.x = Math.PI / 2;
  ledBezel.position.set(0.285, -0.432, 0.156);
  frontGroup.add(ledBezel);

  const ledDot = new THREE.Mesh(new THREE.SphereGeometry(0.013, 16, 12), mats.matGreenLed);
  ledDot.position.set(0.285, -0.432, 0.164);
  frontGroup.add(ledDot);

  // CNC-Turned & Diamond-Knurled Rotary Dial Knob (Lower Right!)
  const knobGroup = new THREE.Group();
  knobGroup.position.set(0.552, -0.498, 0.156);
  frontGroup.add(knobGroup);

  const knobWellRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.162, 0.008, 12, 36),
    mats.matHeatsinkBlack
  );
  knobWellRing.position.z = 0.004;
  knobGroup.add(knobWellRing);

  const knobCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.146, 0.152, 0.128, 48),
    mats.matAnodizedCharcoal
  );
  knobCylinder.rotation.x = Math.PI / 2;
  knobCylinder.position.z = 0.056;
  knobGroup.add(knobCylinder);

  // 48 Dense CNC Knurling Flutes around rotary dial circumference (InstancedMesh)
  const knurlSpecs: InstanceSpec[] = [];
  const knurlCount = 48;
  for (let i = 0; i < knurlCount; i++) {
    const a = (i / knurlCount) * Math.PI * 2;
    knurlSpecs.push({
      pos: [Math.cos(a) * 0.149, Math.sin(a) * 0.149, 0.054],
      rot: [0, 0, a],
    });
  }
  knobGroup.add(
    createInstancedGroup(
      new THREE.BoxGeometry(0.0065, 0.0065, 0.104),
      mats.matHeatsinkBlack,
      knurlSpecs,
      !isSoftwareGl
    )
  );

  // Bright chamfered metallic bevel ring at front face of knob
  const knobChamfer = new THREE.Mesh(
    new THREE.CylinderGeometry(0.134, 0.148, 0.018, 48),
    mats.matChromeSteel
  );
  knobChamfer.rotation.x = Math.PI / 2;
  knobChamfer.position.z = 0.122;
  knobGroup.add(knobChamfer);

  // Radial-lathe brushed aluminum cap
  const knobCap = new THREE.Mesh(new THREE.CircleGeometry(0.133, 48), mats.matKnobFace);
  knobCap.position.z = 0.132;
  knobGroup.add(knobCap);

  // Subtle machined indicator notch on rotary dial cap
  const knobNotch = new THREE.Mesh(
    new RoundedBoxGeometry(0.014, 0.044, 0.012, 2, 0.003),
    mats.matMatteBlackAbs
  );
  knobNotch.position.set(0, 0.088, 0.132);
  knobGroup.add(knobNotch);

  let knobTargetRot = 0;
  registerInteractive(knobCap, '旋钮 [点击旋转切换屏幕]', () => {
    playDetentClick(1.1);
    knobTargetRot -= Math.PI / 3;
    setScreenMode(screenMode === 'glass' ? 'terminal' : 'glass');
  });

  // 4 Recessed Corner Hex Torx Screws on Front Bezel
  const frontScrews: InstanceSpec[] = [
    { pos: [-0.765, 0.665, 0.152], rot: [Math.PI / 2, 0, 0] },
    { pos: [0.765, 0.665, 0.152], rot: [Math.PI / 2, 0, 0] },
    { pos: [-0.765, -0.665, 0.152], rot: [Math.PI / 2, 0, 0] },
    { pos: [0.765, -0.665, 0.152], rot: [Math.PI / 2, 0, 0] },
  ];
  frontGroup.add(
    createInstancedGroup(screwHeadGeo, mats.matHeatsinkBlack, frontScrews, !isSoftwareGl)
  );

  // 3 Satin Oxidized-Brass Clamping Brackets straddling top bezel edge (with rivets & rubber pads!)
  const brassLatchX = [-0.56, -0.14, 0.36];
  brassLatchX.forEach((lx) => {
    const latch = new THREE.Group();
    latch.position.set(lx, 0.742, 0.025);

    const rubberPad = new THREE.Mesh(
      new RoundedBoxGeometry(0.11, 0.022, 0.3, 2, 0.004),
      mats.matMatteBlackAbs
    );
    rubberPad.position.set(0, 0.042, -0.01);
    latch.add(rubberPad);

    const frontTab = new THREE.Mesh(
      new RoundedBoxGeometry(0.098, 0.175, 0.036, 3, 0.008),
      mats.matSatinBrass
    );
    frontTab.position.set(0, -0.042, 0.132);
    latch.add(frontTab);

    const topStrap = new THREE.Mesh(
      new RoundedBoxGeometry(0.098, 0.036, 0.31, 3, 0.008),
      mats.matSatinBrass
    );
    topStrap.position.set(0, 0.064, -0.01);
    latch.add(topStrap);

    // Dual countersunk brass/steel rivet screws on front tab & top strap
    const rPos: [number, number, number, number][] = [
      [0, -0.014, 0.15, Math.PI / 2],
      [0, -0.084, 0.15, Math.PI / 2],
      [0, 0.082, 0.04, 0],
      [0, 0.082, -0.08, 0],
    ];
    rPos.forEach(([rx, ry, rz, rotX]) => {
      const rv = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, 0.016, 12),
        mats.matAnodizedCharcoal
      );
      rv.rotation.x = rotX;
      rv.position.set(rx, ry, rz);
      latch.add(rv);
    });

    frontGroup.add(latch);
  });

  // -------------------------------------------------------------------------
  // 4. BACK EXPOSED GREEN MOTHERBOARD + DUAL HEATSINKS + 90+ 3D SMD PARTS
  // -------------------------------------------------------------------------
  const backGroup = registerAssembly('BackMotherboard', [0, 1.38, -0.72], [0, 0, -0.64]);

  const rearPcb = new THREE.Mesh(
    new RoundedBoxGeometry(1.52, 1.46, 0.044, 2, 0.008),
    mats.matGreenPcbBack
  );
  rearPcb.position.set(-0.08, 0.0, 0);
  backGroup.add(rearPcb);

  // Upper-center-right dense vertical extruded heatsink fin array (12 fins!)
  const rearVertBase = new THREE.Mesh(
    new RoundedBoxGeometry(0.58, 0.56, 0.042, 2, 0.008),
    mats.matHeatsinkBlack
  );
  rearVertBase.position.set(0.14, 0.32, -0.04);
  backGroup.add(rearVertBase);

  const rearVertFins: InstanceSpec[] = [];
  for (let i = 0; i < 12; i++) {
    rearVertFins.push({ pos: [-0.12 + i * 0.047, 0.32, -0.115] });
  }
  backGroup.add(
    createInstancedGroup(
      new RoundedBoxGeometry(0.02, 0.54, 0.145, 2, 0.003),
      mats.matHeatsinkBlack,
      rearVertFins,
      !isSoftwareGl
    )
  );

  // Upper-left horizontal extruded heatsink fin array (10 fins!)
  const rearHorizBase = new THREE.Mesh(
    new RoundedBoxGeometry(0.37, 0.44, 0.042, 2, 0.008),
    mats.matHeatsinkBlack
  );
  rearHorizBase.position.set(-0.46, 0.34, -0.04);
  backGroup.add(rearHorizBase);

  const rearHorizFins: InstanceSpec[] = [];
  for (let i = 0; i < 10; i++) {
    rearHorizFins.push({ pos: [-0.46, 0.15 + i * 0.042, -0.108] });
  }
  backGroup.add(
    createInstancedGroup(
      new RoundedBoxGeometry(0.35, 0.019, 0.125, 2, 0.003),
      mats.matHeatsinkBlack,
      rearHorizFins,
      !isSoftwareGl
    )
  );

  // Lower-center secondary compact heatsink block (exact match to Back View!)
  const lowerRearFins: InstanceSpec[] = [];
  for (let i = 0; i < 8; i++) {
    lowerRearFins.push({ pos: [0.06 + i * 0.038, -0.34, -0.088] });
  }
  backGroup.add(
    createInstancedGroup(
      new RoundedBoxGeometry(0.017, 0.34, 0.095, 2, 0.003),
      mats.matHeatsinkBlack,
      lowerRearFins,
      !isSoftwareGl
    )
  );

  // 3D Black QFP/BGA IC Chips + Silver Pin Borders on Rear PCB
  const icSpecs: [number, number, number, number][] = [
    [-0.2, -0.2, 0.21, 0.21],
    [-0.5, -0.16, 0.14, 0.2],
    [-0.44, -0.46, 0.18, 0.13],
    [-0.18, -0.52, 0.15, 0.11],
  ];
  icSpecs.forEach(([ix, iy, iw, ih]) => {
    const chip = new THREE.Mesh(
      new RoundedBoxGeometry(iw, ih, 0.048, 2, 0.006),
      mats.matChipBlack
    );
    chip.position.set(ix, iy, -0.044);
    backGroup.add(chip);
  });

  // 14 Metallic Electrolytic Capacitor Cans + 42 Instanced 3D SMD Resistors/Inductors on Rear PCB!
  const capSpecs: InstanceSpec[] = [
    { pos: [-0.64, 0.58, -0.062], rot: [Math.PI / 2, 0, 0] },
    { pos: [-0.53, 0.58, -0.062], rot: [Math.PI / 2, 0, 0] },
    { pos: [-0.42, 0.58, -0.062], rot: [Math.PI / 2, 0, 0] },
    { pos: [-0.31, 0.58, -0.062], rot: [Math.PI / 2, 0, 0] },
    { pos: [-0.04, 0.62, -0.056], rot: [Math.PI / 2, 0, 0], scale: [0.8, 0.8, 0.8] },
    { pos: [0.06, 0.62, -0.056], rot: [Math.PI / 2, 0, 0], scale: [0.8, 0.8, 0.8] },
    { pos: [0.16, 0.62, -0.056], rot: [Math.PI / 2, 0, 0], scale: [0.8, 0.8, 0.8] },
    { pos: [-0.64, 0.02, -0.056], rot: [Math.PI / 2, 0, 0], scale: [0.85, 0.85, 0.85] },
    { pos: [-0.64, -0.09, -0.056], rot: [Math.PI / 2, 0, 0], scale: [0.85, 0.85, 0.85] },
    { pos: [-0.02, -0.56, -0.056], rot: [Math.PI / 2, 0, 0], scale: [0.85, 0.85, 0.85] },
    { pos: [-0.34, -0.04, -0.056], rot: [Math.PI / 2, 0, 0], scale: [0.75, 0.75, 0.75] },
  ];
  backGroup.add(
    createInstancedGroup(
      new THREE.CylinderGeometry(0.032, 0.032, 0.075, 16),
      mats.matChromeSteel,
      capSpecs,
      !isSoftwareGl
    )
  );

  // High-density 3D SMD surface-mount component array across exposed green PCB
  const backSmdSpecs: InstanceSpec[] = [];
  for (let i = 0; i < 48; i++) {
    const sx = -0.68 + ((i * 197) % 100) * 0.01;
    const sy = -0.62 + ((i * 313) % 120) * 0.0085;
    // Skip under the big heatsinks
    if (sx > -0.18 && sx < 0.44 && sy > 0.0 && sy < 0.6) continue;
    if (sx > -0.66 && sx < -0.26 && sy > 0.1 && sy < 0.56) continue;
    backSmdSpecs.push({
      pos: [sx, sy, -0.03],
      rot: [0, 0, i % 3 === 0 ? Math.PI / 2 : 0],
      scale: [0.9 + (i % 3) * 0.35, 1, 1],
    });
  }
  backGroup.add(
    createInstancedGroup(smdTinyGeo, mats.matChipBlack, backSmdSpecs, !isSoftwareGl)
  );

  // Rear PCB corner brass/steel mounting screws & shielded USB/Ethernet port cage
  const rearScrewSpecs: InstanceSpec[] = [
    { pos: [-0.76, 0.65, -0.03], rot: [Math.PI / 2, 0, 0] },
    { pos: [0.36, 0.65, -0.03], rot: [Math.PI / 2, 0, 0] },
    { pos: [-0.76, -0.65, -0.03], rot: [Math.PI / 2, 0, 0] },
    { pos: [0.36, -0.65, -0.03], rot: [Math.PI / 2, 0, 0] },
  ];
  backGroup.add(
    createInstancedGroup(screwHeadGeo, mats.matChromeSteel, rearScrewSpecs, !isSoftwareGl)
  );

  const rearPortShield = new THREE.Mesh(
    new RoundedBoxGeometry(0.16, 0.125, 0.095, 2, 0.008),
    mats.matSilverVented
  );
  rearPortShield.position.set(-0.62, -0.54, -0.062);
  backGroup.add(rearPortShield);

  const rearPortHole = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.065, 0.02),
    mats.matHeatsinkBlack
  );
  rearPortHole.position.set(-0.62, -0.54, -0.106);
  backGroup.add(rearPortHole);

  // Stepped matte-black rear louvered shroud (chamfered RoundedBoxGeometry!)
  const rearShroud = new THREE.Mesh(
    new RoundedBoxGeometry(0.42, 1.34, 0.19, 3, 0.032),
    mats.matMatteBlackAbs
  );
  rearShroud.position.set(0.62, -0.05, -0.085);
  backGroup.add(rearShroud);

  const shroudVents: InstanceSpec[] = [];
  for (let i = 0; i < 18; i++) {
    shroudVents.push({ pos: [0.695, 0.38 - i * 0.042, -0.178] });
  }
  backGroup.add(
    createInstancedGroup(
      new THREE.BoxGeometry(0.165, 0.017, 0.02),
      mats.matHeatsinkBlack,
      shroudVents,
      !isSoftwareGl
    )
  );

  // White QR sticker on lower face of rear shroud (Back View match)
  const rearQr = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.21), mats.matQrBack);
  rearQr.rotation.y = Math.PI;
  rearQr.position.set(0.54, -0.49, -0.182);
  backGroup.add(rearQr);

  // -------------------------------------------------------------------------
  // 5. RIGHT FLANK: WEATHERED BRICK-RED TELEMETRY BOX + MICRO-CASSETTE DECK + WHIP ANTENNA
  // -------------------------------------------------------------------------
  const rightGroup = registerAssembly('RightFlankModules', [0.96, 1.24, -0.08], [0.68, 0, 0]);

  // 5A. Upper Brick-Red Metal Telemetry Box (`UNIT 4 / TELEMETRY`)
  const redBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.39, 0.56, 0.87, 3, 0.022),
    mats.matRedMetal
  );
  redBox.position.set(0.05, 0.55, 0.0);
  rightGroup.add(redBox);

  const redFacePlate = new THREE.Mesh(new THREE.PlaneGeometry(0.83, 0.52), mats.matRedFace);
  redFacePlate.rotation.y = Math.PI / 2;
  redFacePlate.position.set(0.247, 0.55, 0.0);
  rightGroup.add(redFacePlate);

  // 4 Corner Steel Fastener Screws on Red Telemetry Box
  const redScrews: InstanceSpec[] = [
    { pos: [0.248, 0.78, -0.37], rot: [0, 0, Math.PI / 2] },
    { pos: [0.248, 0.78, 0.37], rot: [0, 0, Math.PI / 2] },
    { pos: [0.248, 0.32, -0.37], rot: [0, 0, Math.PI / 2] },
    { pos: [0.248, 0.32, 0.37], rot: [0, 0, Math.PI / 2] },
  ];
  rightGroup.add(
    createInstancedGroup(screwHeadGeo, mats.matChromeSteel, redScrews, !isSoftwareGl)
  );

  // 2 Interactive Recessed Toggle Switches with Machined Chrome Bat-Handles!
  const telemetryStates: [boolean, boolean] = [true, false];
  const toggleLevers: THREE.Group[] = [];
  [-0.24, -0.095].forEach((tz, idx) => {
    const swRecess = new THREE.Mesh(
      new RoundedBoxGeometry(0.032, 0.145, 0.078, 2, 0.008),
      mats.matHeatsinkBlack
    );
    swRecess.position.set(0.244, 0.585, tz);
    rightGroup.add(swRecess);

    const hexNut = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.018, 6),
      mats.matChromeSteel
    );
    hexNut.rotation.z = Math.PI / 2;
    hexNut.position.set(0.258, 0.585, tz);
    rightGroup.add(hexNut);

    const leverGrp = new THREE.Group();
    leverGrp.position.set(0.26, 0.585, tz);
    leverGrp.rotation.z = telemetryStates[idx] ? 0.42 : -0.42;

    const batShaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.009, 0.014, 0.078, 12),
      mats.matChromeSteel
    );
    batShaft.rotation.z = -Math.PI / 2;
    batShaft.position.x = 0.036;
    leverGrp.add(batShaft);

    const batTip = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 10), mats.matMatteBlackAbs);
    batTip.position.x = 0.075;
    leverGrp.add(batTip);

    rightGroup.add(leverGrp);
    toggleLevers.push(leverGrp);

    registerInteractive(batTip, `遥测开关 [CH-${idx === 0 ? 'A' : 'B'}]`, () => {
      playDetentClick(idx === 0 ? 1.25 : 0.9);
      telemetryStates[idx] = !telemetryStates[idx];
      emitStatus();
      requestRender();
    });
    registerInteractive(batShaft, `遥测开关 [CH-${idx === 0 ? 'A' : 'B'}]`, () => {
      playDetentClick(idx === 0 ? 1.25 : 0.9);
      telemetryStates[idx] = !telemetryStates[idx];
      emitStatus();
      requestRender();
    });
  });

  // Glowing Emerald Telemetry LED in chrome bezel
  const redLedBezel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.024, 0.016, 16),
    mats.matChromeSteel
  );
  redLedBezel.rotation.z = Math.PI / 2;
  redLedBezel.position.set(0.246, 0.59, 0.02);
  rightGroup.add(redLedBezel);

  const redLed = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 12), mats.matGreenLed);
  redLed.position.set(0.252, 0.59, 0.02);
  rightGroup.add(redLed);

  // 7 Recessed louver cooling vents on red telemetry box
  const redVents: InstanceSpec[] = [];
  for (let i = 0; i < 7; i++) {
    redVents.push({ pos: [0.245, 0.59, 0.115 + i * 0.034] });
  }
  rightGroup.add(
    createInstancedGroup(
      new THREE.BoxGeometry(0.02, 0.145, 0.014),
      mats.matHeatsinkBlack,
      redVents,
      !isSoftwareGl
    )
  );

  // Exposed green PCB collar atop red telemetry box
  const redTopPcb = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.036, 0.78, 2, 0.006),
    mats.matGreenPcbDeck
  );
  redTopPcb.position.set(0.04, 0.85, 0.0);
  rightGroup.add(redTopPcb);

  // 5B. Lower Vintage Warm-Grey Micro-Cassette Tape Deck (Full Recessed 3D Cassette Interior!)
  const deckBody = new THREE.Mesh(
    new RoundedBoxGeometry(0.43, 0.79, 1.19, 3, 0.024),
    mats.matCassetteGrey
  );
  deckBody.position.set(0.08, -0.22, -0.02);
  rightGroup.add(deckBody);

  const deckFace = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.74), mats.matCassetteFace);
  deckFace.rotation.y = Math.PI / 2;
  deckFace.position.set(0.296, -0.22, -0.02);
  rightGroup.add(deckFace);

  // Chamfered cassette door bezel framing the deeply recessed tape bay
  const tapeDoorFrame = new THREE.Mesh(
    new RoundedBoxGeometry(0.038, 0.34, 0.52, 2, 0.01),
    mats.matAnodizedCharcoal
  );
  tapeDoorFrame.position.set(0.285, -0.09, 0.25);
  rightGroup.add(tapeDoorFrame);

  const tapeBay = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.275, 0.445), mats.matHeatsinkBlack);
  tapeBay.position.set(0.282, -0.09, 0.25);
  rightGroup.add(tapeBay);

  // Physical Micro-Cassette Cartridge Shell inside the tape bay!
  const cassetteShell = new THREE.Mesh(
    new RoundedBoxGeometry(0.024, 0.235, 0.395, 2, 0.008),
    mats.matMatteBlackAbs
  );
  cassetteShell.position.set(0.296, -0.09, 0.25);
  rightGroup.add(cassetteShell);

  // Subtle cream label stripe across upper edge of cassette shell
  const cassetteLabel = new THREE.Mesh(
    new THREE.BoxGeometry(0.006, 0.045, 0.34),
    new THREE.MeshStandardMaterial({ color: 0xdad5c8, roughness: 0.78 })
  );
  cassetteLabel.position.set(0.308, -0.005, 0.25);
  rightGroup.add(cassetteLabel);

  // Dual 6-tooth spinning white/chrome cassette reels!
  const tapeReels: THREE.Group[] = [];
  const hubMat = new THREE.MeshStandardMaterial({ color: 0xe6e8ea, roughness: 0.42, metalness: 0.1 });
  [0.145, 0.355].forEach((rz) => {
    const reel = new THREE.Group();
    reel.position.set(0.306, -0.098, rz);

    const tapeRoll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.076, 0.076, 0.014, 24),
      new THREE.MeshStandardMaterial({ color: 0x2a1d17, roughness: 0.38, metalness: 0.15 })
    );
    tapeRoll.rotation.z = Math.PI / 2;
    reel.add(tapeRoll);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 18), hubMat);
    hub.rotation.z = Math.PI / 2;
    reel.add(hub);

    const innerHole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.024, 14),
      mats.matHeatsinkBlack
    );
    innerHole.rotation.z = Math.PI / 2;
    reel.add(innerHole);

    for (let s = 0; s < 6; s++) {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.046, 0.007), mats.matMatteBlackAbs);
      spk.rotation.x = (s / 6) * Math.PI;
      reel.add(spk);
    }
    rightGroup.add(reel);
    tapeReels.push(reel);
  });

  // Clear coated acrylic cassette window
  const tapeGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.285),
    new THREE.MeshPhysicalMaterial({
      color: 0xdce8f2,
      transparent: true,
      opacity: 0.2,
      roughness: 0.05,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      depthWrite: false,
    })
  );
  tapeGlass.rotation.y = Math.PI / 2;
  tapeGlass.position.set(0.322, -0.09, 0.25);
  rightGroup.add(tapeGlass);
  registerInteractive(tapeGlass, '磁带舱 [点击播放 / 暂停]', () => {
    playKeyThock(1);
    toggleTape();
  });

  // 5 Stepped Mechanical Piano Transport Keys (1st key oxide-red REC!)
  for (let i = 0; i < 5; i++) {
    const tKey = new THREE.Mesh(
      new RoundedBoxGeometry(0.072, 0.068, 0.084, 2, 0.009),
      i === 0 ? mats.matRedAccent : mats.matMatteBlackAbs
    );
    tKey.position.set(0.315, -0.47, 0.44 - i * 0.105);
    rightGroup.add(tKey);
    if (i === 1) {
      registerInteractive(tKey, '磁带 PLAY 键', () => {
        playKeyThock(2);
        toggleTape();
      });
    }
  }

  // 3 Ribbed Black Knobs + Chrome 3.5mm Headphone Jack on Cassette Deck Right Column
  const deckKnobPos: [number, number][] = [
    [-0.08, -0.455],
    [-0.46, -0.455],
    [-0.46, -0.225],
  ];
  deckKnobPos.forEach(([ky, kz]) => {
    const dk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.062, 0.085, 24),
      mats.matMatteBlackAbs
    );
    dk.rotation.z = Math.PI / 2;
    dk.position.set(0.325, ky, kz);
    rightGroup.add(dk);

    const dkCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.044, 0.044, 0.014, 20),
      mats.matKnobFace
    );
    dkCap.rotation.z = Math.PI / 2;
    dkCap.position.set(0.37, ky, kz);
    rightGroup.add(dkCap);
  });

  // Chrome 3.5mm PHONES jack socket
  const phoneJackRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.028, 0.018, 16),
    mats.matChromeSteel
  );
  phoneJackRim.rotation.z = Math.PI / 2;
  phoneJackRim.position.set(0.3, -0.27, -0.455);
  rightGroup.add(phoneJackRim);

  const phoneJackHole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 0.022, 12),
    mats.matHeatsinkBlack
  );
  phoneJackHole.rotation.z = Math.PI / 2;
  phoneJackHole.position.set(0.304, -0.27, -0.455);
  rightGroup.add(phoneJackHole);

  // 5C. Tall 6-Stage Brushed Chrome Telescopic Whip Antenna (Rear-Right Corner!)
  const antennaGroup = new THREE.Group();
  antennaGroup.position.set(0.12, 0.24, -0.52);
  rightGroup.add(antennaGroup);

  const antHexNut = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.072, 0.045, 6),
    mats.matChromeSteel
  );
  antHexNut.position.y = 0.02;
  antennaGroup.add(antHexNut);

  const antCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.06, 0.11, 24),
    mats.matChromeSteel
  );
  antCollar.position.y = 0.09;
  antennaGroup.add(antCollar);

  const stages: [number, number, number][] = [
    [0.025, 0.44, 0.35],
    [0.02, 0.44, 0.77],
    [0.0155, 0.44, 1.19],
    [0.0115, 0.42, 1.59],
    [0.0082, 0.36, 1.95],
  ];
  stages.forEach(([rad, len, cy]) => {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(rad * 0.92, rad, len, 18),
      mats.matChromeSteel
    );
    seg.position.y = cy;
    antennaGroup.add(seg);

    // Tiny chrome ferrule step ring between telescoping sections
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(rad * 1.18, rad * 1.18, 0.024, 16),
      mats.matAnodizedCharcoal
    );
    ring.position.y = cy - len / 2 + 0.012;
    antennaGroup.add(ring);
  });

  const antTip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.02, 0.06, 20),
    mats.matChromeSteel
  );
  antTip.position.y = 2.14;
  antennaGroup.add(antTip);

  // -------------------------------------------------------------------------
  // 6. LEFT FLANK: MATTE-BLACK QR MODULE + SIDE POD + EXPOSED GREEN PCB
  // -------------------------------------------------------------------------
  const leftGroup = registerAssembly('LeftFlankModules', [-0.96, 1.32, -0.02], [-0.66, 0, 0]);

  const leftMainBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.35, 0.96, 0.93, 3, 0.024),
    mats.matMatteBlackAbs
  );
  leftMainBox.position.set(-0.02, 0.26, 0.0);
  leftGroup.add(leftMainBox);

  // Machined steel retention strap bracket + Torx bolt
  const leftStrap = new THREE.Mesh(
    new RoundedBoxGeometry(0.39, 0.11, 0.46, 2, 0.012),
    mats.matSilverVented
  );
  leftStrap.position.set(-0.02, 0.44, 0.24);
  leftGroup.add(leftStrap);

  const strapBolt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.025, 12),
    mats.matHeatsinkBlack
  );
  strapBolt.rotation.x = Math.PI / 2;
  strapBolt.position.set(-0.02, 0.44, 0.472);
  leftGroup.add(strapBolt);

  // Satin brass side clamping clasp matching Front View
  const leftBrassClasp = new THREE.Mesh(
    new RoundedBoxGeometry(0.115, 0.095, 0.068, 2, 0.01),
    mats.matSatinBrass
  );
  leftBrassClasp.position.set(0.08, 0.3, 0.48);
  leftGroup.add(leftBrassClasp);

  // White QR Decal on Front Face of Left Module (`BATCH: SP04`)
  const leftFrontQr = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.29), mats.matQrLeft);
  leftFrontQr.position.set(-0.02, 0.06, 0.468);
  leftGroup.add(leftFrontQr);

  // Outer Slim Side Sensor/Recorder Pod bolted to outer-left wall
  const outerPod = new THREE.Mesh(
    new RoundedBoxGeometry(0.17, 0.47, 0.37, 3, 0.018),
    mats.matMatteBlackAbs
  );
  outerPod.position.set(-0.24, 0.12, -0.06);
  leftGroup.add(outerPod);

  // Mini side control buttons on outer pod
  for (let i = 0; i < 2; i++) {
    const pKnob = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.03, 0.036, 16),
      mats.matAnodizedCharcoal
    );
    pKnob.rotation.z = Math.PI / 2;
    pKnob.position.set(-0.33, 0.22 - i * 0.18, 0.02);
    leftGroup.add(pKnob);
  }

  const outerPodQr = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.17), mats.matQrLeft);
  outerPodQr.rotation.y = Math.PI;
  outerPodQr.position.set(-0.24, 0.02, -0.247);
  leftGroup.add(outerPodQr);

  // Exposed Lower-Left Green PCB Daughterboard + QFP IC + SMD Chips
  const leftPcb = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.52, 0.72, 2, 0.008),
    mats.matGreenPcbDeck
  );
  leftPcb.position.set(0.0, -0.44, 0.06);
  leftGroup.add(leftPcb);

  const leftIc = new THREE.Mesh(
    new RoundedBoxGeometry(0.145, 0.165, 0.042, 2, 0.006),
    mats.matChipBlack
  );
  leftIc.position.set(0.01, -0.44, 0.435);
  leftGroup.add(leftIc);

  const leftSmds: InstanceSpec[] = [];
  for (let i = 0; i < 12; i++) {
    leftSmds.push({
      pos: [-0.08 + (i % 4) * 0.055, -0.26 - Math.floor(i / 4) * 0.14, 0.425],
      scale: [0.9, 1, 1],
    });
  }
  leftGroup.add(createInstancedGroup(smdTinyGeo, mats.matChipBlack, leftSmds, !isSoftwareGl));

  // -------------------------------------------------------------------------
  // 7. SCULPTURAL MULTI-COLOR JUMPER WIRE HARNESSES + TOP CROSSING LOOMS
  // -------------------------------------------------------------------------
  const wiresGroup = registerAssembly('WiringHarness', [0, 0, 0], [0, 0.24, 0]);

  const addWire = (pts: [number, number, number][], colorIdx: number, radius = 0.012) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
    const geo = new THREE.TubeGeometry(curve, 32, radius, 10, false);
    const mesh = new THREE.Mesh(
      geo,
      mats.wireMaterials[colorIdx % mats.wireMaterials.length]
    );
    wiresGroup.add(mesh);
  };

  // A. Top-left sweeping arcs from left black pod over top deck into front header
  for (let i = 0; i < 6; i++) {
    const o = (i - 2.5) * 0.024;
    addWire(
      [
        [-0.98, 1.88, 0.14 + o],
        [-1.08, 2.28 + (i % 3) * 0.025, 0.24 + o],
        [-0.58, 2.47 + (i % 2) * 0.024, 0.36 + o],
        [-0.08 + o * 0.8, 2.22, 0.46],
      ],
      i
    );
  }

  // B. Top-deck crossing looms routed right through the central black cable clip (Top View signature!)
  for (let i = 0; i < 5; i++) {
    const o = (i - 2) * 0.016;
    addWire(
      [
        [0.06 + o * 1.4, 2.22, 0.46],
        [0.06 + o * 0.7, 2.25, 0.26],
        [0.06 + o * 0.5, 2.23, 0.02],
        [0.14 + o * 1.2, 2.24, -0.22],
        [0.18 + o * 1.6, 2.22, -0.49],
      ],
      i + 1,
      0.011
    );
  }

  // C. Top-center-right arch bundle bridging front console top headers to red telemetry box
  for (let i = 0; i < 6; i++) {
    const o = (i - 2.5) * 0.022;
    addWire(
      [
        [0.18 + o, 2.22, 0.48],
        [0.28 + o, 2.44 + (i % 3) * 0.03, 0.35 + o * 0.5],
        [0.65 + o * 0.6, 2.42 + (i % 2) * 0.024, 0.18 + o],
        [0.92, 2.13, 0.08 + o * 1.4],
      ],
      i + 2
    );
  }

  // D. Right-side cascading harness sweeping down seam between front aluminum bezel and cassette deck!
  for (let i = 0; i < 8; i++) {
    const o = (i - 3.5) * 0.016;
    addWire(
      [
        [0.54 + o, 2.22, 0.44],
        [0.86 + o * 0.45, 2.35, 0.46 + o * 0.38],
        [0.96 + o * 0.38, 1.88, 0.52 + o * 0.28],
        [0.95 + o * 0.3, 1.38, 0.55 + o * 0.24],
        [0.93 + o * 0.38, 0.92, 0.53 + o * 0.28],
        [0.82 + o * 0.55, 0.54, 0.44 + o * 0.55],
        [0.62 + o * 0.75, 0.36, 0.32 + o * 0.75],
      ],
      i + 3,
      0.011
    );
  }

  // E. Rear top arches looping from rear header strip into back green PCB & left rear flank
  for (let i = 0; i < 6; i++) {
    const o = (i - 2.5) * 0.022;
    addWire(
      [
        [-0.3 + o, 2.22, -0.52],
        [-0.56 + o, 2.44 + (i % 2) * 0.03, -0.66],
        [-0.84 + o * 0.4, 2.15, -0.62],
        [-0.86 + o * 0.4, 1.56, -0.56],
        [-0.78 + o * 0.5, 1.02, -0.64],
      ],
      i + 4
    );
  }

  // F. Rear right arch into back PCB & lower bundle curving cleanly into IEC rubber grommet
  for (let i = 0; i < 5; i++) {
    const o = (i - 2) * 0.02;
    addWire(
      [
        [0.34 + o, 2.22, -0.52],
        [0.64 + o, 2.4 + (i % 3) * 0.02, -0.64],
        [0.86 + o * 0.4, 1.98, -0.64],
      ],
      i
    );
    addWire(
      [
        [-0.22 + o * 0.55, 0.72, -0.76],
        [-0.08 + o * 0.45, 0.56, -0.82],
        [0.11 + o * 0.25, 0.455, -0.74],
      ],
      i + 1,
      0.0105
    );
  }

  // G. Lower-left harness curving cleanly from left green daughterboard into lower base PCB
  for (let i = 0; i < 6; i++) {
    const o = (i - 2.5) * 0.018;
    addWire(
      [
        [-0.96, 0.66, 0.16 + o],
        [-1.02, 0.45 - (i % 3) * 0.012, 0.24 + o],
        [-0.82, 0.34, 0.34 + o],
        [-0.62, 0.34, 0.38 + o],
      ],
      i + 5,
      0.011
    );
  }

  markShadows(h3Root);

  // =========================================================================
  // INTERACTIVE SCREEN RENDERING (Clean Obsidian Glass vs Live Phosphor Scope)
  // =========================================================================
  let screenMode: H3ScreenMode = 'glass';
  let tapePlaying = false;

  function drawScreenTexture(t: number) {
    const ctx = mats.screenCtx;
    const cw = mats.screenCanvas.width;
    const ch = mats.screenCanvas.height;

    if (screenMode === 'glass') {
      // Photoreal dark obsidian glass with subtle diagonal studio softbox sheen
      const g = ctx.createLinearGradient(0, 0, cw, ch);
      g.addColorStop(0, '#161b22');
      g.addColorStop(0.28, '#0b0e13');
      g.addColorStop(0.55, '#07090c');
      g.addColorStop(1, '#040507');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);

      // Soft photographic diagonal reflection gradient matching the front turnaround!
      const ref = ctx.createLinearGradient(0, 0, cw * 0.8, ch * 0.9);
      ref.addColorStop(0, 'rgba(180, 200, 224, 0.11)');
      ref.addColorStop(0.38, 'rgba(180, 200, 224, 0.04)');
      ref.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = ref;
      ctx.fillRect(0, 0, cw, ch);

      mats.matMainScreen.emissiveIntensity = 0.0;
    } else {
      ctx.fillStyle = '#040906';
      ctx.fillRect(0, 0, cw, ch);

      ctx.strokeStyle = 'rgba(34, 197, 94, 0.12)';
      ctx.lineWidth = 1;
      for (let x = 32; x < cw; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 24);
        ctx.lineTo(x, ch - 24);
        ctx.stroke();
      }
      for (let y = 32; y < ch; y += 48) {
        ctx.beginPath();
        ctx.moveTo(24, y);
        ctx.lineTo(cw - 24, y);
        ctx.stroke();
      }

      ctx.fillStyle = '#4ade80';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText(
        `FO9C // H3-UNIT4   CH-A:${telemetryStates[0] ? 'ON' : 'OFF'}   CH-B:${telemetryStates[1] ? 'ON' : 'OFF'}`,
        32,
        48
      );

      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      const midY = ch * 0.52;
      for (let x = 32; x <= cw - 32; x += 4) {
        const nx = (x - 32) / (cw - 64);
        const env = Math.sin(nx * Math.PI);
        const y =
          midY +
          Math.sin(nx * 18.0 + t * 3.4) * 58 * env * (telemetryStates[0] ? 1.0 : 0.35) +
          Math.cos(nx * 31.0 - t * 2.1) * 22 * env * (telemetryStates[1] ? 1.0 : 0.25);
        if (x === 32) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(134, 239, 172, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = 32; x <= cw - 32; x += 6) {
        const nx = (x - 32) / (cw - 64);
        const y = midY + Math.sin(nx * 11.0 - t * 2.2) * 34 * Math.sin(nx * Math.PI);
        if (x === 32) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.fillStyle = 'rgba(134, 239, 172, 0.72)';
      ctx.font = '500 15px "JetBrains Mono", monospace';
      ctx.fillText(
        `DECK: ${tapePlaying ? 'PLAYING 023' : 'STANDBY 023'}   BUS: 12.4V   ORBIT: 360° FREE`,
        32,
        ch - 32
      );

      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      for (let y = 0; y < ch; y += 4) {
        ctx.fillRect(0, y, cw, 1);
      }
      mats.matMainScreen.emissiveIntensity = 1.05;
    }
    mats.screenTex.needsUpdate = true;
  }
  drawScreenTexture(0);

  // =========================================================================
  // FULL 360° UNRESTRICTED ORBIT CONTROLS + DAMPED CAMERA PRESETS
  // =========================================================================
  const orbitTargetRest = new THREE.Vector3(0.05, 1.24, -0.02);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(orbitTargetRest);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.enableRotate = true;
  controls.enableZoom = true;
  controls.enablePan = true;
  controls.rotateSpeed = 0.92;
  controls.zoomSpeed = 0.95;
  controls.minDistance = 2.4;
  controls.maxDistance = 12.0;
  controls.minAzimuthAngle = -Infinity;
  controls.maxAzimuthAngle = Infinity;
  controls.minPolarAngle = 0.04;
  controls.maxPolarAngle = Math.PI - 0.06;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 1.4;

  const PRESET_POSITIONS: Record<H3CameraPreset, [number, number, number]> = {
    iso: [2.75, 1.98, 4.9],
    front: [0.05, 1.32, 5.7],
    right: [5.7, 1.32, -0.02],
    back: [0.05, 1.32, -5.7],
    left: [-5.7, 1.32, -0.02],
    top: [0.05, 6.25, 0.45],
  };

  let activePreset: H3CameraPreset | 'free' = initialPreset;
  let camGoalPos: THREE.Vector3 | null = null;
  let camGoalTarget: THREE.Vector3 | null = null;
  let currentExploded = 0;
  let targetExploded = 0;
  let autoRotateEnabled = false;

  camera.position.set(...PRESET_POSITIONS[initialPreset]);
  camera.lookAt(orbitTargetRest);
  controls.update();

  function emitStatus() {
    onStatusChange?.({
      preset: activePreset,
      exploded: targetExploded,
      screenMode,
      autoRotate: autoRotateEnabled,
      tapePlaying,
      telemetrySwitches: [telemetryStates[0], telemetryStates[1]],
    });
  }

  controls.addEventListener('start', () => {
    camGoalPos = null;
    camGoalTarget = null;
    if (activePreset !== 'free') {
      activePreset = 'free';
      emitStatus();
    }
    renderer.domElement.classList.add('is-grabbing');
  });
  controls.addEventListener('end', () => {
    renderer.domElement.classList.remove('is-grabbing');
  });
  controls.addEventListener('change', () => {
    requestRender();
  });

  // =========================================================================
  // RAYCASTING FOR TACTILE HARDWARE CLICKS
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  let pointerDownX = 0;
  let pointerDownY = 0;
  let lastHoverCheck = 0;

  function updatePointerNdc(e: PointerEvent) {
    const rect = renderer.domElement.getBoundingClientRect();
    _rayMouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _rayMouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  const onPointerDown = (e: PointerEvent) => {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  };

  const onPointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (dist > 6) return;
    updatePointerNdc(e);
    raycaster.setFromCamera(_rayMouse, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0 && typeof hits[0].object.userData.onClick === 'function') {
      hits[0].object.userData.onClick();
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 55) return;
    lastHoverCheck = now;
    if (e.buttons !== 0) {
      onInteractHint?.(null);
      return;
    }
    updatePointerNdc(e);
    raycaster.setFromCamera(_rayMouse, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      renderer.domElement.style.cursor = 'pointer';
      onInteractHint?.(hits[0].object.userData.interactiveLabel || null);
    } else {
      renderer.domElement.style.cursor = 'grab';
      onInteractHint?.(null);
    }
  };

  renderer.domElement.style.cursor = 'grab';
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointermove', onPointerMove);

  // =========================================================================
  // RENDER SCHEDULER (Coalesced On-Demand + GPU Post-Processing + Software Guard)
  // =========================================================================
  let disposed = false;
  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastFrameMs = performance.now();
  let elapsedSec = 0;

  function afterDraw(cb: () => void) {
    if (disposed) return;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
    if (!sync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    gl.flush();
    const poll = () => {
      if (disposed) {
        gl.deleteSync(sync);
        return;
      }
      const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function stepAnimation(dt: number): boolean {
    let stillAnimating = false;
    elapsedSec += dt;

    if (camGoalPos && camGoalTarget) {
      const k = 1 - Math.exp(-6.5 * dt);
      camera.position.lerp(camGoalPos, k);
      controls.target.lerp(camGoalTarget, k);
      if (
        camera.position.distanceTo(camGoalPos) < 0.01 &&
        controls.target.distanceTo(camGoalTarget) < 0.01
      ) {
        camera.position.copy(camGoalPos);
        controls.target.copy(camGoalTarget);
        camGoalPos = null;
        camGoalTarget = null;
      } else {
        stillAnimating = true;
      }
    }

    if (Math.abs(currentExploded - targetExploded) > 0.0008) {
      currentExploded = THREE.MathUtils.damp(currentExploded, targetExploded, 7.5, dt);
      if (Math.abs(currentExploded - targetExploded) <= 0.0008) {
        currentExploded = targetExploded;
      } else {
        stillAnimating = true;
      }
      explodableParts.forEach((p) => {
        _tmpVecA.copy(p.explodeDelta).multiplyScalar(currentExploded);
        p.group.position.copy(p.restPos).add(_tmpVecA);
      });
    }

    for (let i = 0; i < keyPressState.length; i++) {
      if (keyPressState[i] > 0.005) {
        keyPressState[i] = THREE.MathUtils.damp(keyPressState[i], 0, 12, dt);
        keyMeshes[i].position.z = 0.168 - keyPressState[i] * 0.02;
        stillAnimating = true;
      } else if (keyPressState[i] !== 0) {
        keyPressState[i] = 0;
        keyMeshes[i].position.z = 0.168;
      }
    }

    if (Math.abs(knobGroup.rotation.z - knobTargetRot) > 0.004) {
      knobGroup.rotation.z = THREE.MathUtils.damp(knobGroup.rotation.z, knobTargetRot, 10, dt);
      stillAnimating = true;
    }

    for (let i = 0; i < toggleLevers.length; i++) {
      const targetAngle = telemetryStates[i] ? 0.42 : -0.42;
      if (Math.abs(toggleLevers[i].rotation.z - targetAngle) > 0.004) {
        toggleLevers[i].rotation.z = THREE.MathUtils.damp(
          toggleLevers[i].rotation.z,
          targetAngle,
          14,
          dt
        );
        stillAnimating = true;
      }
    }

    if (tapePlaying) {
      tapeReels[0].rotation.x += dt * 2.5;
      tapeReels[1].rotation.x += dt * 2.5;
      stillAnimating = true;
    }

    if (screenMode === 'terminal') {
      drawScreenTexture(elapsedSec);
      stillAnimating = true;
    }

    if (autoRotateEnabled && !isSoftwareGl) {
      stillAnimating = true;
    }

    _tmpVecB.copy(camera.position);
    controls.update();
    if (!isSoftwareGl && _tmpVecB.distanceToSquared(camera.position) > 1e-8) {
      stillAnimating = true;
    }

    return stillAnimating;
  }

  function requestRender() {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame(() => {
      if (disposed) return;
      renderDirty = false;
      const now = performance.now();
      const dt = Math.min(0.06, Math.max(0.001, (now - lastFrameMs) * 0.001));
      lastFrameMs = now;

      const keepGoing = stepAnimation(dt);
      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      const done = () => {
        renderBusy = false;
        if (renderDirty || keepGoing) {
          requestRender();
        }
      };
      if (isSoftwareGl) afterDraw(done);
      else done();
    });
  }

  const onResize = () => {
    if (disposed) return;
    const nw = host.clientWidth || window.innerWidth;
    const nh = host.clientHeight || window.innerHeight;
    if (nw <= 0 || nh <= 0) return;
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
    if (composer) {
      composer.setSize(nw, nh);
    }
    if (gtaoPass) {
      gtaoPass.setSize(nw, nh);
    }
    if (bloomPass) {
      bloomPass.setSize(nw, nh);
    }
    requestRender();
  };
  window.addEventListener('resize', onResize);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  ro?.observe(host);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
  emitStatus();
  requestRender();

  // =========================================================================
  // PUBLIC CONTROL API
  // =========================================================================
  function setPreset(preset: H3CameraPreset) {
    activePreset = preset;
    camGoalPos = new THREE.Vector3(...PRESET_POSITIONS[preset]);
    camGoalTarget = orbitTargetRest.clone();
    emitStatus();
    requestRender();
  }

  function setExploded(amount: number) {
    targetExploded = THREE.MathUtils.clamp(amount, 0, 1);
    emitStatus();
    requestRender();
  }

  function setScreenMode(mode: H3ScreenMode) {
    screenMode = mode;
    drawScreenTexture(elapsedSec);
    emitStatus();
    requestRender();
  }

  function setAutoRotate(enabled: boolean) {
    autoRotateEnabled = enabled;
    controls.autoRotate = enabled && !isSoftwareGl;
    emitStatus();
    requestRender();
  }

  function toggleTape() {
    tapePlaying = !tapePlaying;
    emitStatus();
    requestRender();
  }

  function resetView() {
    targetExploded = 0;
    setAutoRotate(false);
    setPreset('iso');
  }

  function dispose() {
    disposed = true;
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    window.removeEventListener('resize', onResize);
    ro?.disconnect();
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    renderer.domElement.removeEventListener('pointerup', onPointerUp);
    renderer.domElement.removeEventListener('pointermove', onPointerMove);
    controls.dispose();
    composer?.dispose();
    gtaoPass?.dispose();
    bloomPass?.dispose();
    scene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
    });
    mats.disposables.forEach((d) => d.dispose());
    mats.envRT.dispose();
    renderer.dispose();
  }

  return {
    setPreset,
    setExploded,
    setScreenMode,
    setAutoRotate,
    toggleTape,
    resetView,
    dispose,
  };
}
