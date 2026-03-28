const canvas = document.getElementById("scene");
const stopBtn = document.getElementById("stopBtn");

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0a1020, 8, 19);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const camera = new THREE.PerspectiveCamera(
  38,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);

function updateCamera() {
  const isMobile = window.innerWidth < 700;
  camera.fov = isMobile ? 42 : 38;
  camera.position.set(0, isMobile ? 2.32 : 2.12, isMobile ? 6.12 : 5.48);
  camera.lookAt(0, 1.15, 0);
  camera.updateProjectionMatrix();
}

updateCamera();

const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
scene.add(ambientLight);

const hemisphereLight = new THREE.HemisphereLight(0xc7ddff, 0x0d1524, 0.9);
scene.add(hemisphereLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
keyLight.position.set(4.9, 7.3, 5.7);
keyLight.castShadow = true;
keyLight.shadow.mapSize.width = 2048;
keyLight.shadow.mapSize.height = 2048;
keyLight.shadow.camera.left = -8;
keyLight.shadow.camera.right = 8;
keyLight.shadow.camera.top = 8;
keyLight.shadow.camera.bottom = -8;
keyLight.shadow.camera.near = 0.5;
keyLight.shadow.camera.far = 25;
keyLight.shadow.bias = -0.00025;
scene.add(keyLight);

const fillLight = new THREE.PointLight(0x8bd3ff, 8, 18, 2);
fillLight.position.set(-3.2, 2.8, 3.9);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0xa78bfa, 10, 16, 2);
rimLight.position.set(0, 3.8, -4.2);
scene.add(rimLight);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(7, 96),
  new THREE.MeshPhysicalMaterial({
    color: 0x0d1629,
    roughness: 1,
    metalness: 0.02,
    transparent: true,
    opacity: 0.96
  })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

function createRadialTexture(innerColor, outerColor) {
  const size = 256;
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = size;
  textureCanvas.height = size;
  const ctx = textureCanvas.getContext("2d");

  const gradient = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  gradient.addColorStop(0, innerColor);
  gradient.addColorStop(1, outerColor);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const shadowTexture = createRadialTexture("rgba(0,0,0,0.82)", "rgba(0,0,0,0)");
const glowTexture = createRadialTexture("rgba(124,58,237,0.55)", "rgba(124,58,237,0)");
const groundGlowTexture = createRadialTexture("rgba(56,189,248,0.28)", "rgba(56,189,248,0)");

const shadow = new THREE.Mesh(
  new THREE.PlaneGeometry(2.45, 2.45),
  new THREE.MeshBasicMaterial({
    map: shadowTexture,
    transparent: true,
    opacity: 0.34,
    depthWrite: false
  })
);
shadow.rotation.x = -Math.PI / 2;
shadow.position.y = 0.012;
scene.add(shadow);

const glow = new THREE.Mesh(
  new THREE.PlaneGeometry(3.2, 3.2),
  new THREE.MeshBasicMaterial({
    map: glowTexture,
    transparent: true,
    opacity: 0.11,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
glow.rotation.x = -Math.PI / 2;
glow.position.y = 0.013;
scene.add(glow);

const groundGlow = new THREE.Mesh(
  new THREE.PlaneGeometry(4.6, 4.6),
  new THREE.MeshBasicMaterial({
    map: groundGlowTexture,
    transparent: true,
    opacity: 0.06,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  })
);
groundGlow.rotation.x = -Math.PI / 2;
groundGlow.position.y = 0.011;
scene.add(groundGlow);

function createFaceTexture(number) {
  const size = 256;
  const center = size / 2;
  const offset = 58;
  const pipRadius = 22;

  const faceCanvas = document.createElement("canvas");
  faceCanvas.width = size;
  faceCanvas.height = size;
  const ctx = faceCanvas.getContext("2d");

  const faceGradient = ctx.createLinearGradient(0, 0, size, size);
  faceGradient.addColorStop(0, "#ffffff");
  faceGradient.addColorStop(1, "#eef2f7");
  ctx.fillStyle = faceGradient;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = "rgba(203, 213, 225, 0.8)";
  ctx.lineWidth = 9;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  ctx.fillStyle = "#111827";

  const positions = {
    tl: [center - offset, center - offset],
    tr: [center + offset, center - offset],
    ml: [center - offset, center],
    mr: [center + offset, center],
    bl: [center - offset, center + offset],
    br: [center + offset, center + offset],
    c: [center, center]
  };

  const faceMap = {
    1: ["c"],
    2: ["tl", "br"],
    3: ["tl", "c", "br"],
    4: ["tl", "tr", "bl", "br"],
    5: ["tl", "tr", "c", "bl", "br"],
    6: ["tl", "tr", "ml", "mr", "bl", "br"]
  };

  faceMap[number].forEach((key) => {
    const [x, y] = positions[key];
    ctx.beginPath();
    ctx.arc(x, y, pipRadius, 0, Math.PI * 2);
    ctx.fill();
  });

  const texture = new THREE.CanvasTexture(faceCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createRoundedBoxGeometry(width, height, depth, radius, segments) {
  const geometry = new THREE.BoxGeometry(
    width,
    height,
    depth,
    segments,
    segments,
    segments
  );

  const position = geometry.attributes.position;
  const vertex = new THREE.Vector3();
  const inner = new THREE.Vector3();
  const half = new THREE.Vector3(
    width / 2 - radius,
    height / 2 - radius,
    depth / 2 - radius
  );

  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i);

    inner.set(
      THREE.MathUtils.clamp(vertex.x, -half.x, half.x),
      THREE.MathUtils.clamp(vertex.y, -half.y, half.y),
      THREE.MathUtils.clamp(vertex.z, -half.z, half.z)
    );

    vertex.sub(inner).normalize().multiplyScalar(radius).add(inner);
    position.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }

  geometry.computeVertexNormals();
  return geometry;
}

const diceMaterials = [
  new THREE.MeshPhysicalMaterial({
    map: createFaceTexture(3),
    roughness: 0.26,
    metalness: 0.03,
    clearcoat: 0.35,
    clearcoatRoughness: 0.34
  }),
  new THREE.MeshPhysicalMaterial({
    map: createFaceTexture(4),
    roughness: 0.26,
    metalness: 0.03,
    clearcoat: 0.35,
    clearcoatRoughness: 0.34
  }),
  new THREE.MeshPhysicalMaterial({
    map: createFaceTexture(1),
    roughness: 0.26,
    metalness: 0.03,
    clearcoat: 0.35,
    clearcoatRoughness: 0.34
  }),
  new THREE.MeshPhysicalMaterial({
    map: createFaceTexture(6),
    roughness: 0.26,
    metalness: 0.03,
    clearcoat: 0.35,
    clearcoatRoughness: 0.34
  }),
  new THREE.MeshPhysicalMaterial({
    map: createFaceTexture(2),
    roughness: 0.26,
    metalness: 0.03,
    clearcoat: 0.35,
    clearcoatRoughness: 0.34
  }),
  new THREE.MeshPhysicalMaterial({
    map: createFaceTexture(5),
    roughness: 0.26,
    metalness: 0.03,
    clearcoat: 0.35,
    clearcoatRoughness: 0.34
  })
];

const diceGroup = new THREE.Group();
scene.add(diceGroup);

const dice = new THREE.Mesh(
  createRoundedBoxGeometry(1.9, 1.9, 1.9, 0.18, 10),
  diceMaterials
);
dice.castShadow = true;
dice.receiveShadow = true;
diceGroup.add(dice);

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
const dragPoint = new THREE.Vector3();
const dragOffset = new THREE.Vector3();

const state = {
  stopped: false,
  dragging: false,
  phase: 0,
  cycleSpeed: 1.24,
  bounceHeight: 0.86,
  restY: 0.98,
  targetX: 0,
  targetY: 0.98,
  currentX: 0,
  currentY: 0.98,
  spinX: 1.16,
  spinY: 1.84,
  spinZ: 0.62
};

diceGroup.position.set(0, state.restY, 0);
dice.rotation.set(0.56, 0.74, 0.18);

function updatePointer(clientX, clientY) {
  pointer.x = (clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
}

function getPointFromEvent(event) {
  if (event.touches && event.touches.length > 0) {
    return {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY
    };
  }

  return {
    x: event.clientX,
    y: event.clientY
  };
}

function startDrag(event) {
  const point = getPointFromEvent(event);
  updatePointer(point.x, point.y);

  const hits = raycaster.intersectObject(dice, false);
  if (hits.length === 0) return;

  state.dragging = true;
  canvas.style.cursor = "grabbing";

  raycaster.ray.intersectPlane(dragPlane, dragPoint);
  dragOffset.copy(diceGroup.position).sub(dragPoint);

  event.preventDefault();
}

function moveDrag(event) {
  if (!state.dragging) return;

  const point = getPointFromEvent(event);
  updatePointer(point.x, point.y);

  if (raycaster.ray.intersectPlane(dragPlane, dragPoint)) {
    const next = dragPoint.clone().add(dragOffset);
    state.targetX = THREE.MathUtils.clamp(next.x, -2.1, 2.1);
    state.targetY = THREE.MathUtils.clamp(next.y, 0.82, 2.35);
  }

  event.preventDefault();
}

function endDrag() {
  state.dragging = false;
  canvas.style.cursor = "grab";

  if (!state.stopped) {
    state.targetY = state.restY;
  }
}

canvas.addEventListener("mousedown", startDrag);
window.addEventListener("mousemove", moveDrag);
window.addEventListener("mouseup", endDrag);

canvas.addEventListener("touchstart", startDrag, { passive: false });
window.addEventListener("touchmove", moveDrag, { passive: false });
window.addEventListener("touchend", endDrag);
window.addEventListener("touchcancel", endDrag);

stopBtn.addEventListener("click", () => {
  state.stopped = true;
  stopBtn.disabled = true;
});

window.addEventListener("resize", () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  camera.aspect = window.innerWidth / window.innerHeight;
  updateCamera();
});

const clock = new THREE.Clock();
const tempScaleA = new THREE.Vector3();
const tempScaleB = new THREE.Vector3();
const baseDiceScale = new THREE.Vector3(1, 1, 1);

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.033);

  if (!state.stopped) {
    if (!state.dragging) {
      state.phase += dt * state.cycleSpeed;
    }

    const cycle = state.phase % 1;
    const parabola = 4 * cycle * (1 - cycle);
    const lift = Math.pow(Math.max(parabola, 0), 0.92) * state.bounceHeight;

    const distToContact = Math.min(cycle, 1 - cycle);
    const contact = Math.exp(-Math.pow(distToContact / 0.1, 2));

    const smoothX = state.dragging ? 0.22 : 0.08;
    const smoothY = state.dragging ? 0.24 : 0.12;

    state.currentX = THREE.MathUtils.lerp(state.currentX, state.targetX, smoothX);
    state.currentY = THREE.MathUtils.lerp(
      state.currentY,
      state.dragging ? state.targetY : state.restY + lift,
      smoothY
    );

    diceGroup.position.x = state.currentX;
    diceGroup.position.y = state.currentY;
    diceGroup.position.z = 0;

    if (!state.dragging) {
      dice.rotation.x += dt * (state.spinX + 0.08 * Math.sin(state.phase * 5.2));
      dice.rotation.y += dt * (state.spinY + 0.1 * Math.cos(state.phase * 4.1));
      dice.rotation.z += dt * (state.spinZ + 0.05 * Math.sin(state.phase * 6.4));

      const squash = contact * 0.085;
      tempScaleA.set(1 + squash * 0.55, 1 - squash, 1 + squash * 0.55);
      dice.scale.lerp(tempScaleA, 0.18);
    } else {
      dice.scale.lerp(baseDiceScale, 0.16);
      dice.rotation.x += dt * 0.75;
      dice.rotation.y += dt * 1.05;
      dice.rotation.z += dt * 0.32;
    }
  } else {
    dice.scale.lerp(baseDiceScale, 0.12);

    if (state.dragging) {
      state.currentX = THREE.MathUtils.lerp(state.currentX, state.targetX, 0.24);
      state.currentY = THREE.MathUtils.lerp(state.currentY, state.targetY, 0.24);
      diceGroup.position.x = state.currentX;
      diceGroup.position.y = state.currentY;
    }
  }

  const heightAboveFloor = Math.max(0, diceGroup.position.y - state.restY);
  const heightRatio = THREE.MathUtils.clamp(heightAboveFloor / state.bounceHeight, 0, 1);

  shadow.position.x = diceGroup.position.x;
  shadow.position.z = diceGroup.position.z;
  shadow.material.opacity = 0.34 - heightRatio * 0.18;
  tempScaleA.setScalar(1 + heightRatio * 0.55);
  shadow.scale.lerp(tempScaleA, 0.18);

  glow.position.x = diceGroup.position.x;
  glow.position.z = diceGroup.position.z;
  glow.material.opacity = 0.09 + (1 - heightRatio) * 0.03;
  tempScaleB.setScalar(1 + heightRatio * 0.35);
  glow.scale.lerp(tempScaleB, 0.16);

  groundGlow.material.opacity = state.stopped ? 0.035 : 0.045 + (1 - heightRatio) * 0.025;
  groundGlow.scale.setScalar(1 + Math.sin(state.phase * 6.28) * 0.02);

  renderer.render(scene, camera);
}

animate();