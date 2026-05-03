let selectedSymptoms = []; 
let patientData = {
  bodyPart: null,
  bodyPartName: null,
  duration: null,
  sex: null,
  age: null,
};

const localSymptomsDB = {
  head: [
    "Headache",
    "Dizziness",
    "Facial pain",
    "Ear pain",
    "Eye pain",
    "Blurred vision",
    "Ringing in ears",
    "Nosebleed",
    "Scalp tenderness",
    "Facial swelling",
    "Jaw pain",
    "Tooth pain",
    "Hair loss",
  ],
  chest: [
    "Chest pain",
    "Shortness of breath",
    "Palpitations",
    "Cough",
    "Wheezing",
    "Heartburn",
    "Tightness",
    "Pain when breathing",
    "Crackling sound",
    "Sweating",
    "Anxiety",
  ],
  abdomen: [
    "Abdominal pain",
    "Nausea",
    "Bloating",
    "Cramping",
    "Heartburn",
    "Indigestion",
    "Gas",
    "Tenderness",
    "Swelling",
    "Pain after eating",
  ],
  pelvis: [
    "Pelvic pain",
    "Lower back pain",
    "Hip pain",
    "Groin pain",
    "Pain during intercourse",
    "Urinary frequency",
    "Constipation",
  ],
  left_arm: [
    "Arm pain",
    "Weakness",
    "Numbness",
    "Swelling",
    "Redness",
    "Limited movement",
    "Pain radiating",
    "Muscle ache",
  ],
  right_arm: [
    "Arm pain",
    "Weakness",
    "Numbness",
    "Swelling",
    "Redness",
    "Limited movement",
    "Pain radiating",
    "Muscle ache",
  ],
  left_leg: [
    "Leg pain",
    "Swelling",
    "Numbness",
    "Weakness",
    "Cramping",
    "Varicose veins",
    "Restless legs",
    "Pain when walking",
  ],
  right_leg: [
    "Leg pain",
    "Swelling",
    "Numbness",
    "Weakness",
    "Cramping",
    "Varicose veins",
    "Restless legs",
    "Pain when walking",
  ],
  neck: [
    "Neck pain",
    "Stiffness",
    "Limited movement",
    "Swollen glands",
    "Tenderness",
    "Clicking sound",
    "Pain radiating to arm",
  ],
  genitals: [
    "Pain",
    "Itching",
    "Discharge",
    "Bleeding",
    "Swelling",
    "Lump",
    "Burning sensation",
    "Rash",
    "Ulceration",
  ],
  default: [
    "Pain",
    "Swelling",
    "Redness",
    "Itching",
    "Burning",
    "Numbness",
    "Tingling",
    "Stiffness",
    "Weakness",
  ],
};

const generalSymptomsDB = [
  "Fever",
  "Fatigue",
  "Weight loss",
  "Weight gain",
  "Night sweats",
  "Chills",
  "Loss of appetite",
  "Sleep problems",
  "Mood changes",
  "Anxiety",
  "Depression",
  "Memory problems",
  "Confusion",
  "Thirst",
  "Dry mouth",
  "Muscle aches",
  "Joint pain",
];

const differentLocationSymptomsDB = [
  "Confusion",
  "Constipation",
  "Diarrhoea",
  "Difficulty seeing",
  "Difficulty walking",
  "Dry mouth",
  "Headache",
  "Heartburn",
  "Limited movement",
  "Muscle ache",
  "Muscle weakness",
  "Nausea",
  "Numbness",
  "Poo leak (incontinence)",
  "Sore throat",
  "Stiffness",
  "Symptoms worsen with exertion",
  "Vomiting",
  "Warmth",
];

const localGrid = document.getElementById("localSymptomsGrid");
const generalGrid = document.getElementById("generalSymptomsGrid");
const differentGrid = document.getElementById("differentSymptomsGrid");
const selectedTagsContainer = document.getElementById("selectedTagsContainer");
const totalSelectedSpan = document.getElementById("totalSelectedCount");
const symptomCount1 = document.getElementById("symptomCount1");
const symptomCount2 = document.getElementById("symptomCount2");
const symptomCount3 = document.getElementById("symptomCount3");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const loadingOverlay = document.getElementById("loadingOverlay");
const locationNameSpan = document.getElementById("locationName");
const clearAllBtn = document.getElementById("clearAllBtn");

const STORAGE_KEY = "collins_appointment_data";

function loadPatientData() {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const data = JSON.parse(saved);
      patientData.bodyPart = data.bodyPart;
      patientData.bodyPartName =
        data.bodyPartName || data.bodyPart || "Selected area";
      patientData.duration = data.duration;
      patientData.sex = data.sex;
      patientData.age = data.age;

      document.getElementById("displaySex").innerText = patientData.sex
        ? patientData.sex.charAt(0).toUpperCase() + patientData.sex.slice(1)
        : "-";
      document.getElementById("displayAge").innerText = patientData.age || "-";
      document.getElementById("displayLocation").innerText =
        patientData.bodyPartName || "-";

      let durationText = "";
      switch (patientData.duration) {
        case "less_than_24h":
          durationText = "< 24 hours";
          break;
        case "1_to_3_days":
          durationText = "1-3 days";
          break;
        case "4_to_7_days":
          durationText = "4-7 days";
          break;
        case "8_to_14_days":
          durationText = "8-14 days";
          break;
        case "2_to_4_weeks":
          durationText = "2-4 weeks";
          break;
        case "1_to_3_months":
          durationText = "1-3 months";
          break;
        case "more_than_3_months":
          durationText = "> 3 months";
          break;
        default:
          durationText = "-";
      }
      document.getElementById("displayDuration").innerText = durationText;
      locationNameSpan.innerText =
        patientData.bodyPartName || "selected location";

      if (data.selectedSymptoms && Array.isArray(data.selectedSymptoms)) {
        selectedSymptoms = data.selectedSymptoms;
        renderAllSymptoms();
        updateSelectedSummary();
      }

      console.log("📦 Patient data loaded:", patientData);
    } catch (e) {
      console.error("Error loading patient data:", e);
    }
  }

  renderAllSymptoms();
}

function getLocalSymptoms() {
  const partId = patientData.bodyPart;
  if (partId && localSymptomsDB[partId]) {
    return localSymptomsDB[partId];
  }
  return localSymptomsDB["default"];
}

function renderAllSymptoms() {

  const localSymptoms = getLocalSymptoms();
  localGrid.innerHTML = localSymptoms
    .map(
      (symptom) => `
            <div class="symptom-card ${selectedSymptoms.some((s) => s.name === symptom && s.category === "local") ? "selected" : ""}" 
                 data-symptom="${symptom}" data-category="local">
                <div class="symptom-icon"><i class="fas fa-dot-circle"></i></div>
                <span class="symptom-name">${symptom}</span>
                <div class="symptom-check"></div>
            </div>
        `,
    )
    .join("");

  generalGrid.innerHTML = generalSymptomsDB
    .map(
      (symptom) => `
            <div class="symptom-card ${selectedSymptoms.some((s) => s.name === symptom && s.category === "general") ? "selected" : ""}" 
                 data-symptom="${symptom}" data-category="general">
                <div class="symptom-icon"><i class="fas fa-heartbeat"></i></div>
                <span class="symptom-name">${symptom}</span>
                <div class="symptom-check"></div>
            </div>
        `,
    )
    .join("");

  differentGrid.innerHTML = differentLocationSymptomsDB
    .map(
      (symptom) => `
            <div class="symptom-card ${selectedSymptoms.some((s) => s.name === symptom && s.category === "different") ? "selected" : ""}" 
                 data-symptom="${symptom}" data-category="different">
                <div class="symptom-icon"><i class="fas fa-exchange-alt"></i></div>
                <span class="symptom-name">${symptom}</span>
                <div class="symptom-check"></div>
            </div>
        `,
    )
    .join("");


  symptomCount1.innerText = selectedSymptoms.filter(
    (s) => s.category === "local",
  ).length;
  symptomCount2.innerText = selectedSymptoms.filter(
    (s) => s.category === "general",
  ).length;
  symptomCount3.innerText = selectedSymptoms.filter(
    (s) => s.category === "different",
  ).length;

  addSymptomListeners();
}

function addSymptomListeners() {
  document.querySelectorAll(".symptom-card").forEach((card) => {
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      const symptomName = card.getAttribute("data-symptom");
      const category = card.getAttribute("data-category");

      const existingIndex = selectedSymptoms.findIndex(
        (s) => s.name === symptomName && s.category === category,
      );

      if (existingIndex !== -1) {
        selectedSymptoms.splice(existingIndex, 1);
        card.classList.remove("selected");
        showToast(`Removed: ${symptomName}`, "info");
      } else {
        selectedSymptoms.push({ name: symptomName, category: category });
        card.classList.add("selected");
        showToast(`Added: ${symptomName}`, "success");
      }

      updateSelectedSummary();
      saveToSessionStorage();
      validateForm();
    });
  });
}

function updateSelectedSummary() {
  const total = selectedSymptoms.length;
  totalSelectedSpan.innerText = total;

  if (total === 0) {
    selectedTagsContainer.innerHTML =
      '<span style="color: var(--gray-500);">No symptoms selected yet</span>';
  } else {
    selectedTagsContainer.innerHTML = selectedSymptoms
      .map(
        (symptom, index) => `
                <div class="selected-tag">
                    <i class="fas fa-tag"></i> ${symptom.name}
                    <button onclick="removeSymptom(${index})"><i class="fas fa-times"></i></button>
                </div>
            `,
      )
      .join("");
  }

  validateForm();
}

window.removeSymptom = function (index) {
  const removed = selectedSymptoms[index];
  selectedSymptoms.splice(index, 1);
  renderAllSymptoms();
  updateSelectedSummary();
  saveToSessionStorage();
  showToast(`Removed: ${removed.name}`, "info");
};

function clearAllSymptoms() {
  if (selectedSymptoms.length === 0) {
    showToast("No symptoms to clear", "warning");
    return;
  }
  selectedSymptoms = [];
  renderAllSymptoms();
  updateSelectedSummary();
  saveToSessionStorage();
  showToast("All symptoms cleared", "success");
}

function validateForm() {
  const hasSymptoms = selectedSymptoms.length > 0;
  nextBtn.disabled = !hasSymptoms;
  return hasSymptoms;
}

function saveToSessionStorage() {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  let formData = saved ? JSON.parse(saved) : {};

  formData.selectedSymptoms = selectedSymptoms;
  formData.currentStep = 3;
  formData.lastUpdated = new Date().toISOString();

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  console.log("💾 Symptoms saved:", selectedSymptoms.length);
}

function showLoading() {
  loadingOverlay.classList.add("active");
}

function goToNextPage() {
  if (!validateForm()) {
    showToast("Please select at least one symptom", "warning");
    return;
  }

  saveToSessionStorage();
  showLoading();
  setTimeout(() => {
    window.location.href = "page4-emergency.html";
  }, 300);
}

function goToPreviousPage() {
  saveToSessionStorage();
  showLoading();
  setTimeout(() => {
    window.location.href = "page2-body-map.html";
  }, 200);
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
  }, 2500);
}


function setupEventListeners() {
  nextBtn.addEventListener("click", goToNextPage);
  prevBtn.addEventListener("click", goToPreviousPage);
  clearAllBtn.addEventListener("click", clearAllSymptoms);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !nextBtn.disabled) {
      goToNextPage();
    }
    if (e.key === "ArrowLeft") {
      goToPreviousPage();
    }
  });
}

function setupAnimations() {
  document.querySelectorAll(".animate-fadeUp").forEach((el, i) => {
    el.style.animationDelay = `${i * 0.1}s`;
  });
}

window.debug = {
  getData: () => sessionStorage.getItem(STORAGE_KEY),
  clearData: () => sessionStorage.removeItem(STORAGE_KEY),
  getSymptoms: () => selectedSymptoms,
  clearSymptoms: clearAllSymptoms,
};

function init() {
  console.log("🚀 Symptoms Selection Page Initialized");
  console.log(
    "📋 Available symptom categories: Local, General, Different Location",
  );

  loadPatientData();
  setupEventListeners();
  setupAnimations();

  showToast("Select the symptoms you are experiencing", "info");
}

init();
