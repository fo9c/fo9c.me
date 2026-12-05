import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createDarkStudioEnvironment } from './h3-materials';

export type PortraitVisualMode = 'plaster' | 'lidar' | 'wireframe' | 'chrome';

export interface Portrait3DHandle {
  setMode: (mode: PortraitVisualMode) => void;
  resetCamera: () => void;
  dispose: () => void;
}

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

// Smooth Gaussian helper for anatomical facial sculpting
function gauss2(x: number, y: number, cx: number, cy: number, sx: number, sy: number): number {
  const dx = (x - cx) / sx;
  const dy = (y - cy) / sy;
  return Math.exp(-(dx * dx + dy * dy));
}

// Build a smooth classical/architectural stylized human head geometry via parametric deformation
function createSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.68, 96, 72);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Normalize coordinates on unit sphere
    const len = v.length();
    const nx = v.x / len;
    const ny = v.y / len;
    const nz = v.z / len;

    // Base human skull proportions (tall oval cranium, tapered lower jaw)
    let x = nx * 0.56;
    let y = ny * 0.74;
    let z = nz * 0.63;

    // Taper temples & lower jaw gracefully
    if (ny < 0.05) {
      const jawFactor = THREE.MathUtils.clamp((-ny) / 0.95, 0, 1);
      x *= 1.0 - jawFactor * 0.34;
      z *= 1.0 - jawFactor * 0.12;
    }

    // Subtle cranial fullness in back of skull (occiput)
    if (nz < -0.15) {
      const backBulge = gauss2(nx, ny, 0, 0.14, 0.72, 0.52);
      z -= backBulge * 0.075;
    }

    // Front facial anatomy (nz > 0)
    if (nz > 0.0) {
      const frontMask = Math.pow(nz, 0.65);

      // Subtle brow ridge & forehead plane
      const brow = gauss2(nx, ny, 0, 0.21, 0.54, 0.09);
      z += brow * 0.048 * frontMask;

      // Recessed orbital eye sockets (left & right)
      const eyeL = gauss2(nx, ny, -0.25, 0.09, 0.16, 0.1);
      const eyeR = gauss2(nx, ny, 0.25, 0.09, 0.16, 0.1);
      z -= (eyeL + eyeR) * 0.088 * frontMask;

      // Subtle closed/calm sculptural eyelids inside socket
      const lidL = gauss2(nx, ny, -0.25, 0.085, 0.095, 0.045);
      const lidR = gauss2(nx, ny, 0.25, 0.085, 0.095, 0.045);
      z += (lidL + lidR) * 0.028 * frontMask;

      // Sculpted straight classical nose bridge & tip
      const noseBridge = gauss2(nx, ny, 0, 0.03, 0.075, 0.19);
      const noseTip = gauss2(nx, ny, 0, -0.13, 0.085, 0.07);
      const noseWingL = gauss2(nx, ny, -0.095, -0.15, 0.055, 0.045);
      const noseWingR = gauss2(nx, ny, 0.095, -0.15, 0.055, 0.045);
      z += (noseBridge * 0.095 + noseTip * 0.085 + (noseWingL + noseWingR) * 0.034) * frontMask;

      // Cheekbones (zygomatic arches)
      const cheekL = gauss2(nx, ny, -0.36, -0.08, 0.22, 0.16);
      const cheekR = gauss2(nx, ny, 0.36, -0.08, 0.22, 0.16);
      z += (cheekL + cheekR) * 0.048 * frontMask;
      x += (cheekR - cheekL) * 0.028 * frontMask;

      // Upper & lower lips + subtle mouth parting line
      const upperLip = gauss2(nx, ny, 0, -0.31, 0.18, 0.042);
      const lowerLip = gauss2(nx, ny, 0, -0.39, 0.16, 0.045);
      const mouthSeam = gauss2(nx, ny, 0, -0.35, 0.17, 0.018);
      z += (upperLip * 0.052 + lowerLip * 0.048 - mouthSeam * 0.032) * frontMask;

      // Chin prominence + mentolabial groove
      const chinGroove = gauss2(nx, ny, 0, -0.47, 0.16, 0.045);
      const chin = gauss2(nx, ny, 0, -0.61, 0.19, 0.11);
      z += (chin * 0.07 - chinGroove * 0.028) * frontMask;
      y -= chin * 0.025 * frontMask;

      // Crisp jawline definition along sides
      const jawL = gauss2(nx, ny, -0.44, -0.38, 0.16, 0.18);
      const jawR = gauss2(nx, ny, 0.44, -0.38, 0.16, 0.18);
      x += (jawR - jawL) * 0.022;
    }

    // Subtle ear contours on left & right flanks
    const earL = gauss2(nz, ny, -0.06, -0.02, 0.12, 0.16) * Math.max(0, -nx - 0.72) * 3.4;
    const earR = gauss2(nz, ny, -0.06, -0.02, 0.12, 0.16) * Math.max(0, nx - 0.72) * 3.4;
    x -= earL * 0.065;
    x += earR * 0.065;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

// Build smooth classical sculpted neck + museum bust shoulders pedestal
function createBustPedestalGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.001, -1.24),
    new THREE.Vector2(0.42, -1.24),
    new THREE.Vector2(0.44, -1.16),
    new THREE.Vector2(0.32, -1.11),
    new THREE.Vector2(0.28, -0.96),
    new THREE.Vector2(0.66, -0.84),
    new THREE.Vector2(0.76, -0.68),
    new THREE.Vector2(0.54, -0.58),
    new THREE.Vector2(0.28, -0.5),
    new THREE.Vector2(0.25, -0.3),
    new THREE.Vector2(0.24, -0.1),
  ];
  const geo = new THREE.LatheGeometry(pts, 64);
  // Gently flatten shoulders front-to-back so it reads like real human shoulders
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y < -0.46 && y > -0.94) {
      const t = Math.sin(((y + 0.94) / 0.48) * Math.PI);
      pos.setXYZ(i, x * (1 + t * 0.24), y, z * (1 - t * 0.44));
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function mountAboutPortrait3D(
  host: HTMLElement,
  initialMode: PortraitVisualMode = 'plaster'
): Portrait3DHandle {
  const isSoftwareGl = detectSoftwareGl();
  const width = host.clientWidth || 540;
  const height = host.clientHeight || 540;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d0f13);
  scene.fog = new THREE.FogExp2(0x0d0f13, 0.06);

  const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 40);
  camera.position.set(0.35, 0.15, 4.45);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.innerHTML = '';
  host.appendChild(renderer.domElement);

  const envRT = createDarkStudioEnvironment(renderer);
  scene.environment = envRT.texture;

  // Dramatic chiaroscuro studio portrait lighting (Warm Key + Cool Rim + Subtle Emerald Accent)
  const hemi = new THREE.HemisphereLight(0xdce6f7, 0x16171b, 0.55);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff1df, 2.65);
  keyLight.position.set(3.2, 3.8, 3.6);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xaad0ff, 1.85);
  rimLight.position.set(-3.4, 2.2, -3.2);
  scene.add(rimLight);

  const greenKick = new THREE.PointLight(0x22c55e, 1.15, 6.5, 2);
  greenKick.position.set(-1.6, -0.4, 1.6);
  scene.add(greenKick);

  // Sculpted Portrait Root
  const root = new THREE.Group();
  root.position.y = 0.22;
  scene.add(root);

  const bustGeo = createBustPedestalGeometry();
  const headGeo = createSculptedHeadGeometry();

  // Materials for the 4 signature portrait modes
  const matPlaster = new THREE.MeshPhysicalMaterial({
    color: 0xe6e3dc,
    roughness: 0.72,
    metalness: 0.04,
    clearcoat: 0.08,
    clearcoatRoughness: 0.65,
    envMapIntensity: 0.85,
  });

  const matChrome = new THREE.MeshPhysicalMaterial({
    color: 0xe8edf3,
    roughness: 0.1,
    metalness: 0.98,
    clearcoat: 0.6,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.55,
  });

  const matDarkCore = new THREE.MeshStandardMaterial({
    color: 0x0e1014,
    roughness: 0.88,
    metalness: 0.15,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });

  const matWireOverlay = new THREE.MeshBasicMaterial({
    color: 0xdfe4ea,
    wireframe: true,
    transparent: true,
    opacity: 0.26,
  });

  // Shoulders / Pedestal Group (stays grounded)
  const bustMesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material> = new THREE.Mesh(bustGeo, matPlaster);
  bustMesh.castShadow = !isSoftwareGl;
  bustMesh.receiveShadow = !isSoftwareGl;
  root.add(bustMesh);

  const bustWire = new THREE.Mesh(bustGeo, matWireOverlay);
  bustWire.scale.setScalar(1.003);
  root.add(bustWire);

  // Head Group (rotates smoothly toward cursor gaze!)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.22, 0.02);
  root.add(headGroup);

  const headMesh: THREE.Mesh<THREE.BufferGeometry, THREE.Material> = new THREE.Mesh(headGeo, matPlaster);
  headMesh.castShadow = !isSoftwareGl;
  headMesh.receiveShadow = !isSoftwareGl;
  headGroup.add(headMesh);

  const headWire = new THREE.Mesh(headGeo, matWireOverlay);
  headWire.scale.setScalar(1.004);
  headGroup.add(headWire);

  // Subtle architectural optical calibration halo orbiting the portrait
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.96, 0.0045, 10, 96),
    new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.55,
    })
  );
  haloRing.rotation.x = Math.PI * 0.42;
  haloRing.rotation.y = 0.24;
  haloRing.position.set(0, 0.18, 0);
  root.add(haloRing);

  // LiDAR Point Cloud overlay built directly from Head + Bust vertices (with sweeping emerald scan!)
  const lidarUniforms = {
    uScanY: { value: 0.0 },
    uSize: { value: isSoftwareGl ? 2.4 : 3.2 },
  };
  const lidarMat = new THREE.ShaderMaterial({
    uniforms: lidarUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      uniform float uScanY;
      uniform float uSize;
      varying float vScan;
      varying float vDepth;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        float distY = abs(position.y - uScanY);
        vScan = exp(-distY * 7.5);
        vDepth = clamp((-mvPos.z - 2.4) / 3.2, 0.0, 1.0);
        gl_PointSize = uSize * (1.0 + vScan * 0.85);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying float vScan;
      varying float vDepth;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        if (dot(c, c) > 0.25) discard;
        vec3 baseCol = mix(vec3(0.86, 0.88, 0.90), vec3(0.32, 0.36, 0.42), vDepth);
        vec3 col = mix(baseCol, vec3(0.14, 0.92, 0.46), vScan);
        float alpha = mix(0.68, 1.0, vScan);
        gl_FragColor = vec4(col, alpha);
      }
    `,
  });

  const headPoints = new THREE.Points(headGeo, lidarMat);
  headPoints.scale.setScalar(1.008);
  headGroup.add(headPoints);

  const bustPoints = new THREE.Points(bustGeo, lidarMat);
  bustPoints.scale.setScalar(1.006);
  root.add(bustPoints);

  let mode: PortraitVisualMode = initialMode;

  function applyMode(next: PortraitVisualMode) {
    mode = next;
    headMesh.visible = true;
    bustMesh.visible = true;
    headWire.visible = false;
    bustWire.visible = false;
    headPoints.visible = false;
    bustPoints.visible = false;
    haloRing.visible = true;

    if (mode === 'plaster') {
      headMesh.material = matPlaster;
      bustMesh.material = matPlaster;
      greenKick.intensity = 0.7;
    } else if (mode === 'chrome') {
      headMesh.material = matChrome;
      bustMesh.material = matChrome;
      greenKick.intensity = 1.45;
    } else if (mode === 'wireframe') {
      headMesh.material = matDarkCore;
      bustMesh.material = matDarkCore;
      headWire.visible = true;
      bustWire.visible = true;
      greenKick.intensity = 1.1;
    } else if (mode === 'lidar') {
      headMesh.material = matDarkCore;
      bustMesh.material = matDarkCore;
      headPoints.visible = true;
      bustPoints.visible = true;
      greenKick.intensity = 1.6;
    }
  }
  applyMode(initialMode);

  // OrbitControls for full 360° user inspection
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, -0.02, 0);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 2.6;
  controls.maxDistance = 6.8;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = Math.PI - 0.45;
  controls.update();

  // Cursor gaze tracking (head turns naturally toward pointer!)
  let targetYaw = 0.08;
  let targetPitch = -0.04;
  let curYaw = 0.08;
  let curPitch = -0.04;

  const onWindowPointerMove = (e: PointerEvent) => {
    const rect = host.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = THREE.MathUtils.clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1.4, 1.4);
    const ny = THREE.MathUtils.clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1.4, 1.4);
    targetYaw = nx * 0.34;
    targetPitch = ny * 0.2;
  };
  window.addEventListener('pointermove', onWindowPointerMove, { passive: true });

  // Render Loop (paced with afterDraw on software WebGL)
  let disposed = false;
  let frameId = 0;
  let lastMs = performance.now();
  let tSec = 0;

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

  function tick() {
    if (disposed) return;
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) * 0.001));
    lastMs = now;
    tSec += dt;

    // Gentle breathing + smooth cursor gaze follow
    curYaw = THREE.MathUtils.damp(curYaw, targetYaw, 5.2, dt);
    curPitch = THREE.MathUtils.damp(curPitch, targetPitch, 5.2, dt);
    headGroup.rotation.y = curYaw + Math.sin(tSec * 0.7) * 0.035;
    headGroup.rotation.x = curPitch + Math.cos(tSec * 0.55) * 0.02;
    haloRing.rotation.z = tSec * 0.22;

    if (mode === 'lidar') {
      lidarUniforms.uScanY.value = Math.sin(tSec * 1.4) * 0.85;
    }

    controls.update();
    renderer.render(scene, camera);

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);
  }

  const onResize = () => {
    if (disposed) return;
    const nw = host.clientWidth || 540;
    const nh = host.clientHeight || 540;
    if (nw <= 0 || nh <= 0) return;
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  };
  window.addEventListener('resize', onResize);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  ro?.observe(host);

  renderer.domElement.style.cursor = 'grab';
  tick();

  return {
    setMode(next) {
      applyMode(next);
    },
    resetCamera() {
      camera.position.set(0.35, 0.15, 4.45);
      controls.target.set(0, -0.02, 0);
      controls.update();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onWindowPointerMove);
      window.removeEventListener('resize', onResize);
      ro?.disconnect();
      controls.dispose();
      bustGeo.dispose();
      headGeo.dispose();
      haloRing.geometry.dispose();
      (haloRing.material as THREE.Material).dispose();
      matPlaster.dispose();
      matChrome.dispose();
      matDarkCore.dispose();
      matWireOverlay.dispose();
      lidarMat.dispose();
      envRT.texture.dispose();
      envRT.dispose();
      renderer.dispose();
    },
  };
}
