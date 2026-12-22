/* Real-time 3D rigged human athlete renderer (Three.js + MIT Microsoft Rocketbox avatar).
   Exposes window.createAthlete3D(canvas, opts) so figure.js drives all 32 exercises with smooth
   60 fps skeletal animation, 3D PBR gym equipment, glowing 3D muscle highlights, and full 360° orbit. */
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/meshopt_decoder.module.js';

let cachedGltfPromise = null;
function loadAthleteAsset() {
 if (!cachedGltfPromise) {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const url = new URL('./assets/athlete.glb', import.meta.url).href;
  cachedGltfPromise = new Promise((resolve, reject) => {
   loader.load(url, resolve, undefined, err => {
    cachedGltfPromise = null;
    reject(err);
   });
  });
 }
 return cachedGltfPromise;
}

// Clones a skinned GLTF hierarchy while cleanly rebinding every SkinnedMesh to its cloned Skeleton.
function cloneSkinned(source) {
 const sourceLookup = new Map();
 const cloneLookup = new Map();
 const clone = source.clone(true);
 const parallelTraverse = (a, b, fn) => {
  fn(a, b);
  for (let i = 0; i < a.children.length; i++) parallelTraverse(a.children[i], b.children[i], fn);
 };
 parallelTraverse(source, clone, (sNode, cNode) => {
  sourceLookup.set(cNode, sNode);
  cloneLookup.set(sNode, cNode);
 });
 clone.traverse(node => {
  if (!node.isSkinnedMesh) return;
  const srcMesh = sourceLookup.get(node);
  const srcBones = srcMesh.skeleton.bones;
  const newBones = srcBones.map(b => cloneLookup.get(b));
  node.bind(new THREE.Skeleton(newBones, srcMesh.skeleton.boneInverses.map(m => m.clone())), node.bindMatrix);
  node.material = Array.isArray(srcMesh.material) ? srcMesh.material.map(m => m.clone()) : srcMesh.material.clone();
 });
 return clone;
}

// Procedural seamless radial-alpha dark speckled gym studio floor texture (melts cleanly into #050608 OLED black).
let sharedFloorTex = null;
function getFloorTexture() {
 if (sharedFloorTex) return sharedFloorTex;
 const c = document.createElement('canvas');
 c.width = 512; c.height = 512;
 const ctx = c.getContext('2d');
 ctx.clearRect(0, 0, 512, 512);
 const g = ctx.createRadialGradient(256, 256, 14, 256, 256, 248);
 g.addColorStop(0, 'rgba(32, 36, 46, 1)');
 g.addColorStop(0.42, 'rgba(20, 23, 30, 0.92)');
 g.addColorStop(0.74, 'rgba(10, 12, 16, 0.45)');
 g.addColorStop(1, 'rgba(5, 6, 8, 0)');
 ctx.fillStyle = g;
 ctx.fillRect(0, 0, 512, 512);
 // Deterministic speckled gym rubber micro-grain
 let seed = 1337;
 const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
 for (let i = 0; i < 6000; i++) {
  const x = rand() * 512, y = rand() * 512;
  const d = Math.hypot(x - 256, y - 256) / 256;
  if (d < 0.72) {
   ctx.fillStyle = `rgba(255,255,255,${(1 - d / 0.72) * 0.042 * rand()})`;
   ctx.fillRect(x, y, 1.5, 1.5);
  }
 }
 ctx.strokeStyle = 'rgba(140, 185, 245, 0.08)';
 ctx.lineWidth = 1.6;
 ctx.beginPath();
 ctx.arc(256, 256, 106, 0, Math.PI * 2);
 ctx.stroke();
 sharedFloorTex = new THREE.CanvasTexture(c);
 return sharedFloorTex;
}

function attachMuscleShader(mat, muscleUniforms) {
 mat.onBeforeCompile = shader => {
  Object.assign(shader.uniforms, muscleUniforms);
  shader.vertexShader = 'varying vec3 vBindPos;\n' + shader.vertexShader.replace(
   '#include <begin_vertex>',
   '#include <begin_vertex>\nvBindPos = position;'
  );
  shader.fragmentShader = `
uniform vec4 uMU0;
uniform vec4 uMU1;
uniform vec4 uMU2;
uniform vec4 uMU3;
uniform float uAct;
varying vec3 vBindPos;
float mEll(vec3 p, vec3 c, vec3 r){
 float d = length((p - c) / r);
 return smoothstep(1.18, 0.32, d);
}
float mSeg(vec3 p, vec3 a, vec3 b, float r){
 vec3 pa = p - a, ba = b - a;
 float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
 return smoothstep(r * 1.32, r * 0.35, length(pa - ba * h));
}
void accM(float w, float lvl, inout float mW, inout float hW){
 if(lvl > 1.5) mW = max(mW, w);
 else if(lvl > 0.5) hW = max(hW, w);
}
` + shader.fragmentShader.replace(
   '#include <color_fragment>',
   `#include <color_fragment>
   float gMuscleMain = 0.0, gMuscleHelp = 0.0;
   {
    vec3 bp = vec3(vBindPos.x, vBindPos.y * 1.07 + 0.94, vBindPos.z);
    vec3 bm = vec3(abs(bp.x), bp.y, bp.z);
    float mW = 0.0, hW = 0.0;
    // 0: chest, frontDelts, sideDelts, rearDelts
    accM(mEll(bm, vec3(0.085, 1.36, 0.095), vec3(0.098, 0.078, 0.075)), uMU0.x, mW, hW);
    accM(mEll(bm, vec3(0.195, 1.43, 0.042), vec3(0.072, 0.072, 0.062)), uMU0.y, mW, hW);
    accM(mEll(bm, vec3(0.228, 1.44, -0.012), vec3(0.078, 0.076, 0.062)), uMU0.z, mW, hW);
    accM(mEll(bm, vec3(0.185, 1.42, -0.075), vec3(0.074, 0.070, 0.064)), uMU0.w, mW, hW);
    // 1: biceps, triceps, forearms, lats
    accM(mSeg(bm, vec3(0.25, 1.39, 0.015), vec3(0.41, 1.24, 0.025), 0.072) * smoothstep(-0.055, 0.005, bp.z), uMU1.x, mW, hW);
    accM(mSeg(bm, vec3(0.24, 1.37, -0.05), vec3(0.41, 1.22, -0.04), 0.074) * smoothstep(0.015, -0.045, bp.z), uMU1.y, mW, hW);
    accM(mSeg(bm, vec3(0.43, 1.21, 0.0), vec3(0.58, 1.06, 0.065), 0.068), uMU1.z, mW, hW);
    accM(mEll(bm, vec3(0.135, 1.27, -0.072), vec3(0.082, 0.15, 0.085)), uMU1.w, mW, hW);
    // 2: upperBack, lowerBack, abs, obliques
    accM(max(mEll(bm, vec3(0.075, 1.39, -0.10), vec3(0.10, 0.10, 0.07)), mEll(bm, vec3(0.082, 1.49, -0.05), vec3(0.10, 0.06, 0.072))), uMU2.x, mW, hW);
    accM(mEll(bm, vec3(0.055, 1.09, -0.095), vec3(0.078, 0.12, 0.068)), uMU2.y, mW, hW);
    accM(mEll(bp, vec3(0.0, 1.16, 0.11), vec3(0.09, 0.148, 0.075)), uMU2.z, mW, hW);
    accM(mEll(bm, vec3(0.125, 1.12, 0.025), vec3(0.062, 0.115, 0.082)), uMU2.w, mW, hW);
    // 3: glutes, quads, hamstrings, calves
    accM(mEll(bm, vec3(0.085, 0.90, -0.105), vec3(0.095, 0.098, 0.085)), uMU3.x, mW, hW);
    accM(mEll(bm, vec3(0.10, 0.69, 0.065), vec3(0.09, 0.20, 0.085)), uMU3.y, mW, hW);
    accM(mEll(bm, vec3(0.10, 0.69, -0.065), vec3(0.088, 0.195, 0.082)), uMU3.z, mW, hW);
    accM(mEll(bm, vec3(0.115, 0.35, -0.055), vec3(0.072, 0.135, 0.078)), uMU3.w, mW, hW);

    gMuscleMain = mW;
    gMuscleHelp = hW * (1.0 - mW * 0.85);
    float pulse = 0.78 + 0.34 * uAct;
    vec3 mainGlow = vec3(0.98, 0.04, 0.14);
    vec3 helpGlow = vec3(0.99, 0.44, 0.02);
    diffuseColor.rgb = mix(diffuseColor.rgb, mainGlow * 0.92 + diffuseColor.rgb * 0.26, gMuscleMain * 0.78 * pulse);
    diffuseColor.rgb = mix(diffuseColor.rgb, helpGlow * 0.88 + diffuseColor.rgb * 0.30, gMuscleHelp * 0.66 * pulse);
   }`
  ).replace(
   '#include <emissivemap_fragment>',
   `#include <emissivemap_fragment>
   {
    float ePulse = 0.75 + 0.42 * uAct;
    totalEmissiveRadiance += vec3(0.96, 0.04, 0.14) * gMuscleMain * 0.24 * ePulse;
    totalEmissiveRadiance += vec3(0.98, 0.42, 0.02) * gMuscleHelp * 0.15 * ePulse;
   }`
  );
 };
 mat.needsUpdate = true;
}

const upY = new THREE.Vector3(0, 1, 0);

window.createAthlete3D = function createAthlete3D(canvas, { quality = 0, onReady } = {}) {
 let renderer;
 try {
  renderer = new THREE.WebGLRenderer({
   canvas,
   antialias: true,
   alpha: false,
   preserveDrawingBuffer: true,
   powerPreference: 'low-power'
  });
 } catch {
  return null;
 }
 renderer.toneMapping = THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure = 1.18;
 renderer.shadowMap.enabled = true;
 renderer.shadowMap.type = THREE.PCFSoftShadowMap;

 const scene = new THREE.Scene();
 scene.background = new THREE.Color(0x050608);

 // Cinematic 3-point gym studio lighting
 scene.add(new THREE.HemisphereLight(0xdce6ff, 0x161820, 0.7));
 const keyLight = new THREE.DirectionalLight(0xfff5ea, 2.45);
 keyLight.position.set(2.4, 4.2, 2.8);
 keyLight.castShadow = true;
 keyLight.shadow.mapSize.set(quality ? 1024 : 512, quality ? 1024 : 512);
 keyLight.shadow.camera.near = 0.5;
 keyLight.shadow.camera.far = 12;
 keyLight.shadow.camera.left = -2.2;
 keyLight.shadow.camera.right = 2.2;
 keyLight.shadow.camera.top = 2.5;
 keyLight.shadow.camera.bottom = -2.2;
 keyLight.shadow.bias = -0.0006;
 scene.add(keyLight);

 const fillLight = new THREE.DirectionalLight(0x6b95d6, 0.82);
 fillLight.position.set(-2.6, 1.8, 1.8);
 scene.add(fillLight);

 const rimLight = new THREE.DirectionalLight(0x9ec5ff, 1.25);
 rimLight.position.set(-1.5, 3.0, -2.8);
 scene.add(rimLight);

 const floor = new THREE.Mesh(
  new THREE.CircleGeometry(3.2, 64),
  new THREE.MeshStandardMaterial({
   map: getFloorTexture(),
   transparent: true,
   depthWrite: false,
   roughness: 0.85,
   metalness: 0.06
  })
 );
 floor.rotation.x = -Math.PI / 2;
 floor.position.y = 0.001;
 floor.receiveShadow = true;
 scene.add(floor);

 const gearGroup = new THREE.Group();
 scene.add(gearGroup);

 const mats = {
  chrome: new THREE.MeshStandardMaterial({ color: 0xc2cbd8, roughness: 0.22, metalness: 0.88 }),
  leather: new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.54, metalness: 0.06 }),
  frame: new THREE.MeshStandardMaterial({ color: 0x282d37, roughness: 0.36, metalness: 0.68 }),
  plate: new THREE.MeshStandardMaterial({ color: 0x191c22, roughness: 0.42, metalness: 0.40 }),
  grip: new THREE.MeshStandardMaterial({ color: 0x121318, roughness: 0.78, metalness: 0.05 }),
  mat: new THREE.MeshStandardMaterial({ color: 0x151820, roughness: 0.86, metalness: 0.02 }),
  cable: new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.28, metalness: 0.85 })
 };

 // Pooled reusable unit geometries so zero geometries are allocated/disposed per frame!
 const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 18);
 const unitBox = new THREE.BoxGeometry(1, 1, 1);
 const unitSphere = new THREE.SphereGeometry(1, 12, 10);

 function clearGear() {
  gearGroup.clear();
 }
 function addRod(aArr, bArr, r, mat) {
  const a = new THREE.Vector3(...aArr), b = new THREE.Vector3(...bArr);
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  if (len < 1e-4) return;
  const mesh = new THREE.Mesh(unitCyl, mat);
  mesh.position.addVectors(a, b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(upY, dir.normalize());
  mesh.scale.set(r, len, r);
  mesh.castShadow = true; mesh.receiveShadow = true;
  gearGroup.add(mesh);
  // Rounded end caps for smooth benches/bars
  if (r >= 0.025) {
   for (const pt of [a, b]) {
    const cap = new THREE.Mesh(unitSphere, mat);
    cap.position.copy(pt);
    cap.scale.setScalar(r);
    gearGroup.add(cap);
   }
  }
 }
 function addDisc(cVec, axisVec, r, halfH, mat) {
  const mesh = new THREE.Mesh(unitCyl, mat);
  mesh.position.copy(cVec);
  mesh.quaternion.setFromUnitVectors(upY, axisVec.clone().normalize());
  mesh.scale.set(r, halfH * 2, r);
  mesh.castShadow = true; mesh.receiveShadow = true;
  gearGroup.add(mesh);
 }
 function buildGear(gearList) {
  clearGear();
  for (const [a, b, w, k] of gearList) {
   if (k === 0) {
    addRod(a, b, w * 0.56, mats.frame);
   } else if (k === 1 || k === 2) {
    const av = new THREE.Vector3(...a), bv = new THREE.Vector3(...b);
    const u = new THREE.Vector3().subVectors(bv, av);
    const len = u.length();
    if (len < 1e-4) continue;
    u.divideScalar(len);
    const wa = Math.abs(u.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3().crossVectors(u, upY).normalize();
    const th = new THREE.Vector3().crossVectors(wa, u).normalize();
    if (th.y + 0.3 * th.z < 0) th.negate();
    // The box is symmetric, so flip one axis when needed: a mirrored basis has no valid rotation.
    if (new THREE.Vector3().crossVectors(th, u).dot(wa) < 0) wa.negate();
    const thick = k === 1 ? 0.036 : 0.019;
    const c = new THREE.Vector3().addVectors(av, bv).multiplyScalar(0.5).addScaledVector(th, -thick);
    const box = new THREE.Mesh(unitBox, k === 1 ? mats.leather : mats.frame);
    const m = new THREE.Matrix4().makeBasis(wa, th, u);
    box.position.copy(c);
    box.quaternion.setFromRotationMatrix(m);
    box.scale.set(w * 2, thick * 2, len);
    box.castShadow = true; box.receiveShadow = true;
    gearGroup.add(box);
   } else if (k === 3) {
    const av = new THREE.Vector3(...a), bv = new THREE.Vector3(...b);
    const hl = bv.length();
    if (hl < 1e-4) continue;
    const ax = bv.clone().divideScalar(hl);
    addRod(av.clone().addScaledVector(bv, -1.08).toArray(), av.clone().addScaledVector(bv, 1.08).toArray(), 0.014, mats.chrome);
    for (const s of [-1, 1]) {
     addDisc(av.clone().addScaledVector(ax, s * (hl - 0.016)), ax, 0.023, 0.01, mats.chrome);
     addDisc(av.clone().addScaledVector(ax, s * (hl + 0.008)), ax, w, 0.018, mats.plate);
     addDisc(av.clone().addScaledVector(ax, s * (hl + 0.034)), ax, w * 0.86, 0.013, mats.plate);
    }
   } else if (k === 4) {
    addRod(a, b, w * 0.8, mats.grip);
   } else if (k === 5) {
    const av = new THREE.Vector3(...a), bv = new THREE.Vector3(...b);
    const u = new THREE.Vector3().subVectors(bv, av);
    const len = u.length();
    if (len < 1e-4) continue;
    u.divideScalar(len);
    const wa = new THREE.Vector3().crossVectors(upY, u).normalize();
    const c = new THREE.Vector3().addVectors(av, bv).multiplyScalar(0.5);
    c.y = 0.008;
    const matMesh = new THREE.Mesh(unitBox, mats.mat);
    const m = new THREE.Matrix4().makeBasis(wa, upY, u);
    matMesh.position.copy(c);
    matMesh.quaternion.setFromRotationMatrix(m);
    matMesh.scale.set(w * 2, 0.014, len);
    matMesh.receiveShadow = true;
    gearGroup.add(matMesh);
   } else {
    addRod(a, b, Math.max(w, 0.005), mats.cable);
   }
  }
 }

 const muscleUniforms = {
  uMU0: { value: new THREE.Vector4() },
  uMU1: { value: new THREE.Vector4() },
  uMU2: { value: new THREE.Vector4() },
  uMU3: { value: new THREE.Vector4() },
  uAct: { value: 0 }
 };

 const camera3d = new THREE.PerspectiveCamera(40, 2, 0.05, 30);
 let avatar = null, bones = null, restQ = null, restDir = null, restLocalQ = null, restPelvisLocal = null;
 let ready = false, disposed = false, lastArgs = null;

 const wp = name => bones[name].getWorldPosition(new THREE.Vector3());

 function setBoneWorldDir(name, targetDir, poleVec, restPole) {
  const b = bones[name];
  b.parent.updateMatrixWorld(true);
  const parentWQ = b.parent.getWorldQuaternion(new THREE.Quaternion());
  const tgt = targetDir.clone().normalize();
  const pelvDelta = bones['Bip01_Pelvis'].getWorldQuaternion(new THREE.Quaternion()).multiply(restQ['Bip01_Pelvis'].clone().invert());
  const baseWQ = pelvDelta.clone().multiply(restQ[name]);
  const baseDir = restDir[name].clone().applyQuaternion(pelvDelta).normalize();
  const swing = new THREE.Quaternion().setFromUnitVectors(baseDir, tgt);
  let desiredWQ = swing.multiply(baseWQ);
  if (poleVec && restPole) {
   const curPole = restPole.clone().applyQuaternion(desiredWQ.clone().multiply(restQ[name].clone().invert()));
   const p1 = curPole.clone().addScaledVector(tgt, -curPole.dot(tgt));
   const p2 = poleVec.clone().addScaledVector(tgt, -poleVec.dot(tgt));
   if (p1.lengthSq() > 1e-4 && p2.lengthSq() > 1e-4) {
    p1.normalize(); p2.normalize();
    desiredWQ = new THREE.Quaternion().setFromUnitVectors(p1, p2).multiply(desiredWQ);
   }
  }
  b.quaternion.copy(parentWQ.invert().multiply(desiredWQ));
  b.updateMatrixWorld(true);
 }

 function swingChildBone(name, childName, targetDir) {
  const b = bones[name];
  b.updateMatrixWorld(true);
  const curDir = wp(childName).sub(wp(name)).normalize();
  const tgt = targetDir.clone().normalize();
  const swing = new THREE.Quaternion().setFromUnitVectors(curDir, tgt);
  const curWQ = b.getWorldQuaternion(new THREE.Quaternion());
  const parentWQ = b.parent.getWorldQuaternion(new THREE.Quaternion());
  b.quaternion.copy(parentWQ.invert().multiply(swing.multiply(curWQ)));
  b.updateMatrixWorld(true);
 }

 const zFwd = new THREE.Vector3(0, 0, 1);
 // Prone face-down exercises where figure.js keeps shoulders[1] at +X while chest is at -Z (chest faces floor).
 const proneLifts = new Set(['row', 'pushUp', 'plank', 'birdDog']);

 function renderScene(model, t, yawDegrees, muscles, camera, elevOverride, liftKey) {
  if (disposed || !ready) { lastArgs = arguments; return; }
  const width = canvas.width, height = canvas.height;
  renderer.setSize(width, height, false);
  camera3d.aspect = width / Math.max(height, 1);
  camera3d.updateProjectionMatrix();

  // Reset skeleton to bind pose
  for (const name of Object.keys(bones)) bones[name].quaternion.copy(restLocalQ[name]);
  bones['Bip01_Pelvis'].position.copy(restPelvisLocal);
  avatar.position.set(0, 0, 0);
  avatar.quaternion.identity();
  avatar.scale.setScalar(0.96);
  avatar.updateMatrixWorld(true);

  const sc = figureScene(model, t);
  const J = sc.joints.map(p => new THREE.Vector3(...p));
  const [sideArr, upArr, fwdArr] = sc.frame;
  const TS = new THREE.Vector3(...sideArr);
  const TU = new THREE.Vector3(...upArr);
  const TF = new THREE.Vector3(...fwdArr);
  const AN = sc.facing.map(p => new THREE.Vector3(...p));

  const prone = proneLifts.has(liftKey);
  if (prone) { TS.negate(); TF.negate(); }

  const basis = new THREE.Matrix4().makeBasis(TS, TU, TF);
  avatar.quaternion.setFromRotationMatrix(basis);
  avatar.updateMatrixWorld(true);
  avatar.position.add(J[0].clone().sub(wp('Bip01_Pelvis')));
  avatar.updateMatrixWorld(true);

  // For prone poses (flipped 180° around spine), swap left/right joint indices so each limb connects to its own side.
  const rI = prone ? 1 : 0, lI = prone ? 0 : 1;
  const rArmDir = J[5 + rI].clone().sub(J[3 + rI]);
  const rForeDir = J[7 + rI].clone().sub(J[5 + rI]);
  const lArmDir = J[5 + lI].clone().sub(J[3 + lI]);
  const lForeDir = J[7 + lI].clone().sub(J[5 + lI]);

  setBoneWorldDir('Bip01_R_UpperArm', rArmDir, prone ? AN[rI].clone().negate() : AN[rI], zFwd);
  swingChildBone('Bip01_R_Forearm', 'Bip01_R_Hand', rForeDir);
  setBoneWorldDir('Bip01_L_UpperArm', lArmDir, prone ? AN[lI].clone().negate() : AN[lI], zFwd);
  swingChildBone('Bip01_L_Forearm', 'Bip01_L_Hand', lForeDir);

  setBoneWorldDir('Bip01_R_Thigh', J[11 + rI].clone().sub(J[9 + rI]), prone ? TF : AN[2 + rI], zFwd);
  swingChildBone('Bip01_R_Calf', 'Bip01_R_Foot', J[13 + rI].clone().sub(J[11 + rI]));
  swingChildBone('Bip01_R_Foot', 'Bip01_R_Toe0', J[15 + rI].clone().sub(J[13 + rI]));
  setBoneWorldDir('Bip01_L_Thigh', J[11 + lI].clone().sub(J[9 + lI]), prone ? TF : AN[2 + lI], zFwd);
  swingChildBone('Bip01_L_Calf', 'Bip01_L_Foot', J[13 + lI].clone().sub(J[11 + lI]));
  swingChildBone('Bip01_L_Foot', 'Bip01_L_Toe0', J[15 + lI].clone().sub(J[13 + lI]));

  // Clench fingers naturally around dumbbells, bars, and handles
  const holding = !!(model.weight || model.handle || model.anchor || model.anchors || liftKey === 'pullUp');
  const gripCurl = holding ? 1.15 : 0.22;
  for (const side of ['L', 'R']) {
   for (const f of ['1', '2', '3', '4']) {
    for (const seg of ['', '1', '2']) {
     const fb = bones[`Bip01_${side}_Finger${f}${seg}`];
     if (fb) fb.rotateZ(gripCurl * (seg === '' ? 0.8 : 1.05));
    }
   }
   const thumb = bones[`Bip01_${side}_Finger01`];
   if (thumb) thumb.rotateZ(gripCurl * 0.55);
  }
  avatar.updateMatrixWorld(true);

  // Align hands cleanly on overhead pull-up bar, or ground feet cleanly on floor
  if (liftKey === 'pullUp') {
   const barY = 1.96;
   const handY = (wp('Bip01_L_Hand').y + wp('Bip01_R_Hand').y) * 0.5 + 0.04;
   avatar.position.y += (barY - handY);
   avatar.updateMatrixWorld(true);
  } else {
   const minY = Math.min(wp('Bip01_L_Toe0').y, wp('Bip01_R_Toe0').y, wp('Bip01_L_Foot').y, wp('Bip01_R_Foot').y);
   if (minY < 0.01) {
    avatar.position.y += (0.01 - minY);
    avatar.updateMatrixWorld(true);
   }
  }

  // Update 16-muscle anatomical highlight uniforms
  const lv = muscleGroups.map(g => muscles[0].includes(g) ? 2 : muscles[1].includes(g) ? 1 : 0);
  muscleUniforms.uMU0.value.set(lv[0], lv[1], lv[2], lv[3]);
  muscleUniforms.uMU1.value.set(lv[4], lv[5], lv[6], lv[7]);
  muscleUniforms.uMU2.value.set(lv[8], lv[9], lv[10], lv[11]);
  muscleUniforms.uMU3.value.set(lv[12], lv[13], lv[14], lv[15]);
  muscleUniforms.uAct.value = t;

  // Align dumbbells/handles into actual posed palms
  const gear = sc.gear.map(g => g.slice());
  if (model.weight) {
   const lPalm = wp('Bip01_L_Hand').addScaledVector(lForeDir.clone().normalize(), 0.05);
   const rPalm = wp('Bip01_R_Hand').addScaledVector(rForeDir.clone().normalize(), 0.05);
   for (const g of gear) {
    if (g[3] === 3) {
     const ga = new THREE.Vector3(...g[0]);
     const dL = ga.distanceTo(J[7 + lI]), dR = ga.distanceTo(J[7 + rI]);
     if (dL < dR && dL < 0.25) g[0] = lPalm.toArray();
     else if (dR < 0.25) g[0] = rPalm.toArray();
    }
   }
  }
  buildGear(gear);

  // Position camera using existing figureCamera framing (+ slight breathing margin so heads/hands never clip)
  const elev = elevOverride === undefined ? (model.elev || 10) : elevOverride;
  const camScaled = { ...camera, distance: camera.distance * 1.12 };
  const cBasis = cameraBasis(camScaled, yawDegrees, elev);
  camera3d.position.set(...cBasis.origin);
  camera3d.lookAt(...camera.target);

  // Center studio floor spotlight beneath the athlete
  floor.position.x = camera.target[0];
  floor.position.z = camera.target[2];

  renderer.render(scene, camera3d);
 }

 loadAthleteAsset().then(gltf => {
  if (disposed) return;
  avatar = cloneSkinned(gltf.scene);
  scene.add(avatar);
  avatar.traverse(o => {
   if (o.isMesh) {
    o.castShadow = true;
    o.receiveShadow = true;
    o.frustumCulled = false;
    attachMuscleShader(o.material, muscleUniforms);
   }
  });
  bones = {};
  avatar.traverse(o => { if (o.isBone) bones[o.name] = o; });
  avatar.updateMatrixWorld(true);

  restQ = {}; restDir = {}; restLocalQ = {};
  for (const name of Object.keys(bones)) {
   restQ[name] = bones[name].getWorldQuaternion(new THREE.Quaternion());
   restLocalQ[name] = bones[name].quaternion.clone();
  }
  const pairs = [
   ['Bip01_L_UpperArm', 'Bip01_L_Forearm'],
   ['Bip01_L_Forearm', 'Bip01_L_Hand'],
   ['Bip01_R_UpperArm', 'Bip01_R_Forearm'],
   ['Bip01_R_Forearm', 'Bip01_R_Hand'],
   ['Bip01_L_Thigh', 'Bip01_L_Calf'],
   ['Bip01_L_Calf', 'Bip01_L_Foot'],
   ['Bip01_L_Foot', 'Bip01_L_Toe0'],
   ['Bip01_R_Thigh', 'Bip01_R_Calf'],
   ['Bip01_R_Calf', 'Bip01_R_Foot'],
   ['Bip01_R_Foot', 'Bip01_R_Toe0']
  ];
  for (const [a, b] of pairs) restDir[a] = wp(b).sub(wp(a)).normalize();
  restPelvisLocal = bones['Bip01_Pelvis'].position.clone();
  ready = true;
  if (lastArgs) renderScene(...lastArgs);
  onReady?.();
 }).catch(err => {
  if (typeof console !== 'undefined') console.warn('3D athlete asset failed to load', err);
 });

 return {
  setLight() {},
  isReady: () => ready,
  draw(model, t, yawDegrees, muscles, camera, elevOverride, liftKey) {
   renderScene(model, t, yawDegrees, muscles, camera, elevOverride, liftKey);
  },
  dispose() {
   disposed = true;
   clearGear();
   unitCyl.dispose(); unitBox.dispose(); unitSphere.dispose();
   floor.geometry.dispose(); floor.material.dispose();
   for (const m of Object.values(mats)) m.dispose();
   if (avatar) {
    avatar.traverse(o => {
     if (o.isMesh && o.material) {
      if (Array.isArray(o.material)) o.material.forEach(m => m.dispose());
      else o.material.dispose();
     }
    });
   }
   renderer.dispose();
   try { renderer.getContext()?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
  },
  lost: () => disposed || !!renderer.getContext()?.isContextLost()
 };
};

// Interactive 360° 3D Muscle Heat & Recovery Atlas for #progress (reuses cached athlete.glb, zero extra downloads).
function attachHeatShader(mat, u) {
 mat.onBeforeCompile = shader => {
  Object.assign(shader.uniforms, u);
  shader.vertexShader = 'varying vec3 vBindPos;\n' + shader.vertexShader.replace(
   '#include <begin_vertex>',
   '#include <begin_vertex>\nvBindPos = position;'
  );
  shader.fragmentShader = `
uniform vec4 uH0;
uniform vec4 uH1;
uniform vec4 uH2;
uniform vec4 uH3;
uniform float uMode;
varying vec3 vBindPos;
float hEll(vec3 p, vec3 c, vec3 r){ return smoothstep(1.18, 0.30, length((p - c) / r)); }
float hSeg(vec3 p, vec3 a, vec3 b, float r){
 vec3 pa = p - a, ba = b - a;
 float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
 return smoothstep(r * 1.32, r * 0.34, length(pa - ba * h));
}
void accH(float w, float val, inout float bestW, inout float bestVal){
 if(w * (0.35 + abs(val)) > bestW * (0.35 + abs(bestVal)) && w > 0.04){ bestW = w; bestVal = val; }
}
vec3 heatRamp(float v, float mode){
 float t = clamp(v, 0.0, 1.0);
 if(mode > 0.5){
  // Recovery mode: 0 = fatigued coral-red, 0.5 = recovering amber, 1 = fresh emerald-lime
  vec3 tired = vec3(0.98, 0.22, 0.22);
  vec3 mid = vec3(1.0, 0.65, 0.06);
  vec3 fresh = vec3(0.22, 0.86, 0.42);
  return t < 0.5 ? mix(tired, mid, t * 2.0) : mix(mid, fresh, (t - 0.5) * 2.0);
 }
 // Volume mode: 0 = idle slate, 0.5 = warm amber, 1 = vibrant coral-lime peak
 vec3 low = vec3(0.98, 0.56, 0.08);
 vec3 high = vec3(0.98, 0.14, 0.24);
 return mix(low, high, t);
}
` + shader.fragmentShader.replace(
   '#include <color_fragment>',
   `#include <color_fragment>
   float gHeatW = 0.0, gHeatV = 0.0;
   {
    vec3 bp = vec3(vBindPos.x, vBindPos.y * 1.07 + 0.94, vBindPos.z);
    vec3 bm = vec3(abs(bp.x), bp.y, bp.z);
    accH(hEll(bm, vec3(0.085, 1.36, 0.095), vec3(0.098, 0.078, 0.075)), uH0.x, gHeatW, gHeatV);
    accH(hEll(bm, vec3(0.195, 1.43, 0.042), vec3(0.072, 0.072, 0.062)), uH0.y, gHeatW, gHeatV);
    accH(hEll(bm, vec3(0.228, 1.44, -0.012), vec3(0.078, 0.076, 0.062)), uH0.z, gHeatW, gHeatV);
    accH(hEll(bm, vec3(0.185, 1.42, -0.075), vec3(0.074, 0.070, 0.064)), uH0.w, gHeatW, gHeatV);
    accH(hSeg(bm, vec3(0.25, 1.39, 0.015), vec3(0.41, 1.24, 0.025), 0.072) * smoothstep(-0.055, 0.005, bp.z), uH1.x, gHeatW, gHeatV);
    accH(hSeg(bm, vec3(0.24, 1.37, -0.05), vec3(0.41, 1.22, -0.04), 0.074) * smoothstep(0.015, -0.045, bp.z), uH1.y, gHeatW, gHeatV);
    accH(hSeg(bm, vec3(0.43, 1.21, 0.0), vec3(0.58, 1.06, 0.065), 0.068), uH1.z, gHeatW, gHeatV);
    accH(hEll(bm, vec3(0.135, 1.27, -0.072), vec3(0.082, 0.15, 0.085)), uH1.w, gHeatW, gHeatV);
    accH(max(hEll(bm, vec3(0.075, 1.39, -0.10), vec3(0.10, 0.10, 0.07)), hEll(bm, vec3(0.082, 1.49, -0.05), vec3(0.10, 0.06, 0.072))), uH2.x, gHeatW, gHeatV);
    accH(hEll(bm, vec3(0.055, 1.09, -0.095), vec3(0.078, 0.12, 0.068)), uH2.y, gHeatW, gHeatV);
    accH(hEll(bp, vec3(0.0, 1.16, 0.11), vec3(0.09, 0.148, 0.075)), uH2.z, gHeatW, gHeatV);
    accH(hEll(bm, vec3(0.125, 1.12, 0.025), vec3(0.062, 0.115, 0.082)), uH2.w, gHeatW, gHeatV);
    accH(hEll(bm, vec3(0.085, 0.90, -0.105), vec3(0.095, 0.098, 0.085)), uH3.x, gHeatW, gHeatV);
    accH(hEll(bm, vec3(0.10, 0.69, 0.065), vec3(0.09, 0.20, 0.085)), uH3.y, gHeatW, gHeatV);
    accH(hEll(bm, vec3(0.10, 0.69, -0.065), vec3(0.088, 0.195, 0.082)), uH3.z, gHeatW, gHeatV);
    accH(hEll(bm, vec3(0.115, 0.35, -0.055), vec3(0.072, 0.135, 0.078)), uH3.w, gHeatW, gHeatV);
    float activeMask = uMode > 0.5 ? step(0.001, gHeatW) * 0.72 : smoothstep(0.02, 0.18, gHeatV) * 0.80;
    vec3 hc = heatRamp(gHeatV, uMode);
    diffuseColor.rgb = mix(diffuseColor.rgb, hc * 0.92 + diffuseColor.rgb * 0.22, gHeatW * activeMask);
   }`
  ).replace(
   '#include <emissivemap_fragment>',
   `#include <emissivemap_fragment>
   {
    float eMask = uMode > 0.5 ? step(0.001, gHeatW) * 0.16 : smoothstep(0.05, 0.25, gHeatV) * 0.24;
    totalEmissiveRadiance += heatRamp(gHeatV, uMode) * gHeatW * eMask;
   }`
  );
 };
 mat.needsUpdate = true;
}

window.createMuscleMap3D = function createMuscleMap3D(canvas, { onReady } = {}) {
 let renderer;
 try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: 'low-power' });
 } catch { return null; }
 renderer.toneMapping = THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure = 1.08;
 renderer.outputColorSpace = THREE.SRGBColorSpace;
 renderer.setClearColor(0x07080b, 1);

 const scene = new THREE.Scene();
 const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
 scene.add(new THREE.HemisphereLight(0xdce8ff, 0x1a1e26, 1.05));
 const key = new THREE.DirectionalLight(0xfff6ee, 2.1);
 key.position.set(2.2, 3.8, 3.0);
 scene.add(key);
 const fill = new THREE.DirectionalLight(0x9bc0ff, 0.9);
 fill.position.set(-2.6, 2.0, 1.6);
 scene.add(fill);
 const rim = new THREE.DirectionalLight(0xc8e4ff, 1.15);
 rim.position.set(0.3, 2.6, -3.2);
 scene.add(rim);

 const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(3.2, 3.2),
  new THREE.MeshBasicMaterial({ map: getFloorTexture(), transparent: true, depthWrite: false })
 );
 floor.rotation.x = -Math.PI / 2;
 floor.position.y = 0.004;
 scene.add(floor);

 const u = {
  uH0: { value: new THREE.Vector4() },
  uH1: { value: new THREE.Vector4() },
  uH2: { value: new THREE.Vector4() },
  uH3: { value: new THREE.Vector4() },
  uMode: { value: 0.0 }
 };

 let avatar = null, ready = false, disposed = false, lastState = null;

 function draw(levels, mode, yawDeg) {
  lastState = [levels, mode, yawDeg];
  if (!ready || disposed) return;
  const w = canvas.clientWidth || 300, h = canvas.clientHeight || 320;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
   renderer.setPixelRatio(dpr);
   renderer.setSize(w, h, false);
  }
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
  const a = levels || [];
  u.uH0.value.set(a[0] || 0, a[1] || 0, a[2] || 0, a[3] || 0);
  u.uH1.value.set(a[4] || 0, a[5] || 0, a[6] || 0, a[7] || 0);
  u.uH2.value.set(a[8] || 0, a[9] || 0, a[10] || 0, a[11] || 0);
  u.uH3.value.set(a[12] || 0, a[13] || 0, a[14] || 0, a[15] || 0);
  u.uMode.value = mode === 'recovery' ? 1.0 : 0.0;

  const rad = (yawDeg || 0) * Math.PI / 180;
  const dist = 3.68;
  cam.position.set(Math.sin(rad) * dist, 1.12, Math.cos(rad) * dist);
  cam.lookAt(0, 0.90, 0);
  renderer.render(scene, cam);
 }

 loadAthleteAsset().then(gltf => {
  if (disposed) return;
  avatar = cloneSkinned(gltf.scene);
  avatar.scale.setScalar(0.96);
  const bones = {};
  avatar.traverse(o => {
   if (o.isBone) bones[o.name] = o;
   if (o.isMesh) { o.frustumCulled = false; attachHeatShader(o.material, u); }
  });
  avatar.updateMatrixWorld(true);
  // Natural anatomical standing stance: swing arms smoothly down beside torso in world space
  const wp = name => bones[name].getWorldPosition(new THREE.Vector3());
  const swing = (name, childName, targetDir) => {
   const b = bones[name], c = bones[childName];
   if (!b || !c) return;
   avatar.updateMatrixWorld(true);
   const cur = wp(childName).sub(wp(name)).normalize();
   const dst = targetDir.clone().normalize();
   const deltaW = new THREE.Quaternion().setFromUnitVectors(cur, dst);
   const parentW = new THREE.Quaternion();
   b.parent.getWorldQuaternion(parentW);
   const curW = new THREE.Quaternion();
   b.getWorldQuaternion(curW);
   b.quaternion.copy(parentW.invert().multiply(deltaW.multiply(curW)));
   avatar.updateMatrixWorld(true);
  };
  swing('Bip01_L_UpperArm', 'Bip01_L_Forearm', new THREE.Vector3(0.24, -0.96, 0.04));
  swing('Bip01_L_Forearm', 'Bip01_L_Hand', new THREE.Vector3(0.14, -0.98, 0.08));
  swing('Bip01_R_UpperArm', 'Bip01_R_Forearm', new THREE.Vector3(-0.24, -0.96, 0.04));
  swing('Bip01_R_Forearm', 'Bip01_R_Hand', new THREE.Vector3(-0.14, -0.98, 0.08));
  // Ground feet neatly on studio floor
  const box = new THREE.Box3().setFromObject(avatar);
  if (Number.isFinite(box.min.y)) avatar.position.y -= box.min.y;
  scene.add(avatar);
  ready = true;
  if (lastState) draw(...lastState);
  onReady?.();
 }).catch(() => {});

 return {
  draw,
  isReady: () => ready,
  dispose() {
   disposed = true;
   floor.geometry.dispose(); floor.material.dispose();
   if (avatar) avatar.traverse(o => { if (o.isMesh && o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); });
   renderer.dispose();
   try { renderer.getContext()?.getExtension('WEBGL_lose_context')?.loseContext(); } catch {}
  }
 };
};
