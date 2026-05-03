import * as THREE from "three";
import { OrbitControls } from "https://unpkg.com/three@0.128.0/examples/jsm/controls/OrbitControls.js";

let scene, camera, renderer, controls;
let bodyGroup;
let raycaster;
let mouse;
let selectedBodyPart = null;
let selectedBodyPartName = null;
let hoveredPart = null;

let durationValue = "";
let sexValue = "";
let ageValue = "";
let onsetDateValue = "";

const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const durationSelect = document.getElementById("durationSelect");
const sexSelect = document.getElementById("sexSelect");
const ageInput = document.getElementById("ageInput");
const onsetDateInput = document.getElementById("onsetDateInput");
const loadingOverlay = document.getElementById("loadingOverlay");
const hoverLocationDiv = document.getElementById("hoverLocation");

const STORAGE_KEY = "collins_appointment_data";

const bodyParts3D = [
  {
    id: "head",
    name: "Head",
    color: 0x3b82f6,
    position: { x: 0, y: 2.2, z: 0 },
    scale: { x: 0.8, y: 0.8, z: 0.7 },
  },
  {
    id: "chest",
    name: "Chest",
    color: 0x60a5fa,
    position: { x: 0, y: 1.4, z: 0 },
    scale: { x: 1.0, y: 0.9, z: 0.5 },
  },
  {
    id: "abdomen",
    name: "Abdomen",
    color: 0x93c5fd,
    position: { x: 0, y: 0.7, z: 0 },
    scale: { x: 0.9, y: 0.7, z: 0.5 },
  },
  {
    id: "pelvis",
    name: "Pelvis",
    color: 0xa78bfa,
    position: { x: 0, y: 0.1, z: 0 },
    scale: { x: 0.85, y: 0.5, z: 0.5 },
  },
  {
    id: "left_arm",
    name: "Left Arm",
    color: 0x34d399,
    position: { x: -1.0, y: 1.5, z: 0 },
    scale: { x: 0.4, y: 1.0, z: 0.4 },
  },
  {
    id: "right_arm",
    name: "Right Arm",
    color: 0x34d399,
    position: { x: 1.0, y: 1.5, z: 0 },
    scale: { x: 0.4, y: 1.0, z: 0.4 },
  },
  {
    id: "left_leg",
    name: "Left Leg",
    color: 0xfbbf24,
    position: { x: -0.5, y: -0.5, z: 0 },
    scale: { x: 0.45, y: 1.0, z: 0.45 },
  },
  {
    id: "right_leg",
    name: "Right Leg",
    color: 0xfbbf24,
    position: { x: 0.5, y: -0.5, z: 0 },
    scale: { x: 0.45, y: 1.0, z: 0.45 },
  },
  {
    id: "left_foot",
    name: "Left Foot",
    color: 0xf97316,
    position: { x: -0.5, y: -1.3, z: 0.2 },
    scale: { x: 0.5, y: 0.3, z: 0.7 },
  },
  {
    id: "right_foot",
    name: "Right Foot",
    color: 0xf97316,
    position: { x: 0.5, y: -1.3, z: 0.2 },
    scale: { x: 0.5, y: 0.3, z: 0.7 },
  },
  {
    id: "neck",
    name: "Neck",
    color: 0x818cf8,
    position: { x: 0, y: 1.9, z: 0 },
    scale: { x: 0.4, y: 0.3, z: 0.4 },
  },
  {
    id: "genitals",
    name: "Genitals",
    color: 0xc084fc,
    position: { x: 0, y: -0.2, z: 0.1 },
    scale: { x: 0.3, y: 0.2, z: 0.3 },
  },
];

const meshMap = new Map();

function updateTimeDisplay() {
  const timeDisplay = document.getElementById("timeDisplay");
  const now = new Date();
  timeDisplay.innerHTML = `<i class="far fa-calendar-alt"></i> ${now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}`;
}

function loadPreviousData() {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const data = JSON.parse(saved);
      if (data.bodyPart && data.bodyPartName) {
        selectedBodyPart = data.bodyPart;
        selectedBodyPartName = data.bodyPartName;
        updateLocationUI();
        highlight3DPart(selectedBodyPart);
      }
      if (data.duration) durationSelect.value = data.duration;
      if (data.sex) sexSelect.value = data.sex;
      if (data.age) ageInput.value = data.age;
      if (data.onsetDate) onsetDateInput.value = data.onsetDate;

      durationValue = data.duration || "";
      sexValue = data.sex || "";
      ageValue = data.age || "";
      onsetDateValue = data.onsetDate || "";

      console.log("📦 Loaded previous data:", data);
    } catch (e) {
      console.error("Error loading data:", e);
    }
  }
  validateForm();
}

function saveToSessionStorage() {
  const existingData = sessionStorage.getItem(STORAGE_KEY);
  let formData = {};
  if (existingData) {
    formData = JSON.parse(existingData);
  }

  formData.bodyPart = selectedBodyPart;
  formData.bodyPartName = selectedBodyPartName;
  formData.duration = durationValue;
  formData.sex = sexValue;
  formData.age = ageValue;
  formData.onsetDate = onsetDateValue;
  formData.lastUpdated = new Date().toISOString();
  formData.currentStep = 2;

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  console.log("💾 Data saved to sessionStorage");
}

function init3DScene() {
  const canvas = document.getElementById("bodyCanvas");
  const container = canvas.parentElement;
  const width = container.clientWidth;
  const height = 550;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050b14);
  scene.fog = new THREE.FogExp2(0x050b14, 0.008);

  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(3, 1.5, 4);
  camera.lookAt(0, 0.8, 0);

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = true;
  renderer.setPixelRatio(window.devicePixelRatio);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.autoRotate = false;
  controls.enableZoom = true;
  controls.enablePan = true;
  controls.zoomSpeed = 1.2;
  controls.rotateSpeed = 1.0;
  controls.target.set(0, 0.8, 0);

  const ambientLight = new THREE.AmbientLight(0x404060);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xffffff, 1);
  mainLight.position.set(2, 5, 3);
  mainLight.castShadow = true;
  mainLight.receiveShadow = false;
  scene.add(mainLight);

  const fillLight = new THREE.PointLight(0x4466cc, 0.3);
  fillLight.position.set(0, -1, 0);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0xffaa66, 0.4);
  rimLight.position.set(0, 1.5, -2);
  scene.add(rimLight);

  const leftAccent = new THREE.PointLight(0x3b82f6, 0.2);
  leftAccent.position.set(-2, 1, 1);
  scene.add(leftAccent);

  const rightAccent = new THREE.PointLight(0x8b5cf6, 0.2);
  rightAccent.position.set(2, 1, 1);
  scene.add(rightAccent);

  const gridHelper = new THREE.GridHelper(8, 20, 0x3b82f6, 0x1e293b);
  gridHelper.position.y = -1.5;
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.15;
  scene.add(gridHelper);

  const floorGlowGeometry = new THREE.CircleGeometry(3, 16);
  const floorGlowMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    emissive: 0x1e3a8a,
    emissiveIntensity: 0.15,
    transparent: true,
    opacity: 0.3,
  });
  const floorGlow = new THREE.Mesh(floorGlowGeometry, floorGlowMaterial);
  floorGlow.rotation.x = -Math.PI / 2;
  floorGlow.position.y = -1.45;
  scene.add(floorGlow);

  createBodyParts();

  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener("resize", onWindowResize, false);
  function onWindowResize() {
    const newWidth = container.clientWidth;
    const newHeight = 550;
    camera.aspect = newWidth / newHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(newWidth, newHeight);
  }
}

function createBodyParts() {
  bodyGroup = new THREE.Group();

  bodyParts3D.forEach((part) => {
    let geometry;
    if (part.id === "head") {
      geometry = new THREE.SphereGeometry(0.45, 32, 32);
    } else if (
      part.id === "chest" ||
      part.id === "abdomen" ||
      part.id === "pelvis"
    ) {
      geometry = new THREE.CylinderGeometry(0.5, 0.45, 0.7, 24);
    } else if (part.id === "left_arm" || part.id === "right_arm") {
      geometry = new THREE.CylinderGeometry(0.22, 0.18, 0.9, 16);
    } else if (part.id === "left_leg" || part.id === "right_leg") {
      geometry = new THREE.CylinderGeometry(0.25, 0.2, 0.9, 16);
    } else if (part.id === "neck") {
      geometry = new THREE.CylinderGeometry(0.22, 0.22, 0.25, 12);
    } else if (part.id === "genitals") {
      geometry = new THREE.CylinderGeometry(0.2, 0.18, 0.2, 8);
    } else {
      geometry = new THREE.BoxGeometry(0.4, 0.3, 0.5);
    }

    const material = new THREE.MeshStandardMaterial({
      color: part.color,
      roughness: 0.3,
      metalness: 0.1,
      emissive: part.id === selectedBodyPart ? 0x3b82f6 : 0x000000,
      emissiveIntensity: part.id === selectedBodyPart ? 0.3 : 0,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(part.position.x, part.position.y, part.position.z);
    mesh.scale.set(part.scale.x, part.scale.y, part.scale.z);
    mesh.userData = { id: part.id, name: part.name, originalColor: part.color };
    mesh.castShadow = true;
    mesh.receiveShadow = false;

    bodyGroup.add(mesh);
    meshMap.set(part.id, mesh);
  });

  scene.add(bodyGroup);
}

function highlight3DPart(partId) {
  meshMap.forEach((mesh, id) => {
    const material = mesh.material;
    if (id === partId) {
      material.emissiveIntensity = 0.4;
      material.color.setHex(0x60a5fa);
    } else {
      const partData = bodyParts3D.find((p) => p.id === id);
      material.emissiveIntensity = 0;
      if (partData) {
        material.color.setHex(partData.color);
      }
    }
  });
}

function resetHighlight() {
  meshMap.forEach((mesh, id) => {
    const material = mesh.material;
    material.emissiveIntensity = 0;
    const partData = bodyParts3D.find((p) => p.id === id);
    if (partData) {
      material.color.setHex(partData.color);
    }
  });
}

function updateLocationUI() {
  const locationText = document.getElementById("selectedLocationText");
  if (selectedBodyPartName) {
    locationText.innerHTML = `<i class="fas fa-check-circle" style="color: #10b981;"></i> ${selectedBodyPartName}`;
  } else {
    locationText.innerHTML =
      '<i class="fas fa-times-circle" style="color: #ef4444;"></i> Not selected yet';
  }
  validateForm();
  saveToSessionStorage();
}

function selectBodyPart(partId, partName) {
  selectedBodyPart = partId;
  selectedBodyPartName = partName;
  updateLocationUI();
  highlight3DPart(partId);
  showToast(`${partName} selected as symptom location`, "success");
}

function clearLocation() {
  selectedBodyPart = null;
  selectedBodyPartName = null;
  updateLocationUI();
  resetHighlight();
  showToast("Location selection cleared", "info");
  saveToSessionStorage();
}

function validateForm() {
  let isValid = true;

  const hasLocation = selectedBodyPart !== null;
  if (!hasLocation) isValid = false;

  if (!durationValue && durationSelect.value === "") isValid = false;

  if (!sexValue && sexSelect.value === "") isValid = false;

  const age = ageInput.value;
  if (!age || age < 0 || age > 120) isValid = false;

  nextBtn.disabled = !isValid;
  return isValid;
}

function showToast(message, type = "info") {
  const existingToast = document.querySelector(".toast-notification");
  if (existingToast) existingToast.remove();

  const toast = document.createElement("div");
  toast.className = `toast-notification ${type}`;
  let icon = "fa-info-circle";
  if (type === "success") icon = "fa-check-circle";
  if (type === "warning") icon = "fa-exclamation-triangle";
  toast.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showLoading() {
  loadingOverlay.classList.add("active");
}

function goToNextPage() {
  if (!validateForm()) {
    showToast(
      "Please select a body part and complete all required fields",
      "warning",
    );
    return;
  }

  saveToSessionStorage();
  showLoading();
  setTimeout(() => {
    window.location.href = "page3-symptoms.html";
  }, 300);
}

function goToPreviousPage() {
  saveToSessionStorage();
  showLoading();
  setTimeout(() => {
    window.location.href = "index.html";
  }, 200);
}

function setup3DInteraction() {
  const canvas = document.getElementById("bodyCanvas");

  canvas.addEventListener("click", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    mouse.set(x, y);
    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(Array.from(meshMap.values()));

    if (intersects.length > 0) {
      const hit = intersects[0];
      const mesh = hit.object;
      const partId = mesh.userData.id;
      const partName = mesh.userData.name;
      selectBodyPart(partId, partName);
    }
  });

  canvas.addEventListener("mousemove", (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    mouse.set(x, y);
    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(Array.from(meshMap.values()));

    if (intersects.length > 0) {
      const hit = intersects[0];
      const partName = hit.object.userData.name;
      hoverLocationDiv.innerHTML = `<i class="fas fa-hand-pointer"></i> ${partName}`;
      document.body.style.cursor = "pointer";
    } else {
      hoverLocationDiv.innerHTML = `<i class="fas fa-mouse-pointer"></i> Hover over any body part`;
      document.body.style.cursor = "default";
    }
  });
}

function setupEventListeners() {
  document
    .getElementById("clearLocationBtn")
    .addEventListener("click", clearLocation);

  durationSelect.addEventListener("change", function () {
    durationValue = this.value;
    validateForm();
    saveToSessionStorage();
  });

  sexSelect.addEventListener("change", function () {
    sexValue = this.value;
    validateForm();
    saveToSessionStorage();
  });

  ageInput.addEventListener("input", function () {
    ageValue = this.value;
    validateForm();
    saveToSessionStorage();
  });

  onsetDateInput.addEventListener("change", function () {
    onsetDateValue = this.value;
    saveToSessionStorage();
  });

  nextBtn.addEventListener("click", goToNextPage);
  prevBtn.addEventListener("click", goToPreviousPage);

  document.getElementById("resetViewBtn").addEventListener("click", () => {
    camera.position.set(3, 1.5, 4);
    controls.target.set(0, 0.8, 0);
    controls.update();
  });

  document.getElementById("rotateLeftBtn").addEventListener("click", () => {
    camera.position.x -= 0.5;
    controls.update();
  });

  document.getElementById("rotateRightBtn").addEventListener("click", () => {
    camera.position.x += 0.5;
    controls.update();
  });
}

async function init() {
  console.log("🚀 3D Body Map Page Initialized");
  console.log("🎨 Three.js 3D Engine Starting...");

  updateTimeDisplay();
  setInterval(updateTimeDisplay, 60000);

  loadPreviousData();
  init3DScene();
  setup3DInteraction();
  setupEventListeners();

  document.querySelectorAll(".animate-fadeUp").forEach((el, i) => {
    el.style.animationDelay = `${i * 0.1}s`;
  });

  showToast(
    "✨ 3D Body Map Ready! Click on any body part to select symptom location",
    "success",
  );

  window.debug = {
    getData: () => sessionStorage.getItem(STORAGE_KEY),
    clearData: () => sessionStorage.removeItem(STORAGE_KEY),
    selectPart: (partId) => {
      const part = bodyParts3D.find((p) => p.id === partId);
      if (part) selectBodyPart(part.id, part.name);
    },
    resetCamera: () => {
      camera.position.set(3, 1.5, 4);
      controls.target.set(0, 0.8, 0);
      controls.update();
    },
  };
}

init();
