let selectedEmergency = null;
let isEmergency = false;
let isCriticalEmergency = false;

const emergencyCards = document.querySelectorAll(".emergency-card");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const regularButtons = document.getElementById("regularButtons");
const actionButtons = document.getElementById("actionButtons");
const redirectModal = document.getElementById("redirectModal");
const modalContinueBtn = document.getElementById("modalContinueBtn");
const continueAnywayBtn = document.getElementById("continueAnywayBtn");
const loadingOverlay = document.getElementById("loadingOverlay");

const STORAGE_KEY = "collins_appointment_data";

const emergencyData = {
  none: { name: "None of these", emergency: false, critical: false },
  bleeding_unstoppable: {
    name: "Bleeding that will not stop",
    emergency: true,
    critical: true,
  },
  bleeding_no_cause: {
    name: "Bleeding without obvious cause",
    emergency: true,
    critical: true,
  },
  blood_thinner: {
    name: "Blood-thinning medication",
    emergency: true,
    critical: false,
  },
  bruises_no_cause: {
    name: "Multiple bruises without a cause",
    emergency: true,
    critical: false,
  },
  self_care_not_helping: {
    name: "Self-care is not helping",
    emergency: true,
    critical: false,
  },
  severe_ongoing_bleeding: {
    name: "Severe, ongoing bleeding",
    emergency: true,
    critical: true,
  },
  sudden_rash: {
    name: "Sudden widespread rash",
    emergency: true,
    critical: false,
  },
};

function loadSavedData() {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const data = JSON.parse(saved);
      if (data.emergencySymptom) {
        selectedEmergency = data.emergencySymptom;
        isEmergency = data.isEmergency || false;
        isCriticalEmergency = data.isCriticalEmergency || false;

        emergencyCards.forEach((card) => {
          const value = card.getAttribute("data-value");
          if (value === selectedEmergency) {
            card.classList.add("selected");
          }
        });

        updateUIForEmergency();
      }
      console.log("📦 Loaded emergency data:", {
        selectedEmergency,
        isEmergency,
      });
    } catch (e) {
      console.error("Error loading data:", e);
    }
  }
  validateForm();
}

function updateUIForEmergency() {
  if (isEmergency) {

    regularButtons.style.display = "none";
    actionButtons.style.display = "flex";


    if (isCriticalEmergency && !sessionStorage.getItem("modal_shown")) {
      setTimeout(() => {
        redirectModal.classList.add("active");
        sessionStorage.setItem("modal_shown", "true");
      }, 500);
    }
  } else {

    regularButtons.style.display = "flex";
    actionButtons.style.display = "none";
  }
}

function selectEmergency(card, value) {

  emergencyCards.forEach((c) => c.classList.remove("selected"));


  card.classList.add("selected");
  selectedEmergency = value;

  const emergencyInfo = emergencyData[value];
  isEmergency = emergencyInfo ? emergencyInfo.emergency : false;
  isCriticalEmergency = emergencyInfo ? emergencyInfo.critical : false;

  updateUIForEmergency();
  saveToSessionStorage();
  validateForm();

  if (isEmergency) {
    showToast(`⚠️ Emergency symptom selected: ${emergencyInfo.name}`, "error");
  } else {
    showToast(
      `✅ ${emergencyInfo.name} - Continuing with standard booking`,
      "success",
    );
  }
}

function validateForm() {
  const hasSelection = selectedEmergency !== null;
  nextBtn.disabled = !hasSelection;
  return hasSelection;
}

function saveToSessionStorage() {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  let formData = saved ? JSON.parse(saved) : {};

  formData.emergencySymptom = selectedEmergency;
  formData.isEmergency = isEmergency;
  formData.isCriticalEmergency = isCriticalEmergency;
  formData.currentStep = 4;
  formData.lastUpdated = new Date().toISOString();

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  console.log("💾 Emergency data saved:", { selectedEmergency, isEmergency });
}

function showLoading() {
  loadingOverlay.classList.add("active");
}

function goToNextPage() {
  if (!validateForm()) {
    showToast("Please select an option", "warning");
    return;
  }

  saveToSessionStorage();
  showLoading();

  if (isEmergency) {
    redirectModal.classList.add("active");
    hideLoading();
    return;
  }

  setTimeout(() => {
    window.location.href = "page5-details.html";
  }, 300);
}

function goToPreviousPage() {
  saveToSessionStorage();
  showLoading();
  setTimeout(() => {
    window.location.href = "page3-symptoms.html";
  }, 200);
}

function continueWithBooking() {
  redirectModal.classList.remove("active");
  showLoading();
  setTimeout(() => {
    window.location.href = "page5-details.html";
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
  if (type === "error") icon = "fa-exclamation-circle";
  toast.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function hideLoading() {
  loadingOverlay.classList.remove("active");
}

function setupEventListeners() {
  emergencyCards.forEach((card) => {
    card.addEventListener("click", () => {
      const value = card.getAttribute("data-value");
      selectEmergency(card, value);
    });
  });

  nextBtn.addEventListener("click", goToNextPage);
  prevBtn.addEventListener("click", goToPreviousPage);
  modalContinueBtn.addEventListener("click", continueWithBooking);
  continueAnywayBtn.addEventListener("click", continueWithBooking);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && redirectModal.classList.contains("active")) {
      redirectModal.classList.remove("active");
    }
    if (e.key === "Enter" && !nextBtn.disabled && !isEmergency) {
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


function checkClinicalUrgency() {

  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved) {
    const data = JSON.parse(saved);
    const age = parseInt(data.age);
    const symptoms = data.selectedSymptoms || [];

    if (age < 1) {
      console.warn("👶 Infant patient - requires priority care");
    }
    if (age > 80) {
      console.warn("👴 Elderly patient - requires careful assessment");
    }

    const criticalSymptoms = [
      "Chest pain",
      "Shortness of breath",
      "Severe bleeding",
      "Unconsciousness",
    ];
    const hasCritical = symptoms.some((s) => criticalSymptoms.includes(s.name));
    if (hasCritical && !isEmergency) {
      console.warn("⚠️ Critical symptoms detected but emergency not selected");
      showToast(
        "Your symptoms suggest clinical urgency - please review emergency options",
        "warning",
      );
    }
  }
}

window.debug = {
  getData: () => sessionStorage.getItem(STORAGE_KEY),
  clearData: () => sessionStorage.removeItem(STORAGE_KEY),
  getEmergencyStatus: () => ({
    selectedEmergency,
    isEmergency,
    isCriticalEmergency,
  }),
  resetEmergency: () => {
    selectedEmergency = null;
    isEmergency = false;
    isCriticalEmergency = false;
    emergencyCards.forEach((c) => c.classList.remove("selected"));
    updateUIForEmergency();
    validateForm();
    saveToSessionStorage();
  },
};

function init() {
  console.log("🚀 Emergency Check Page Initialized");
  console.log("⚠️ Critical symptom detection active");

  loadSavedData();
  setupEventListeners();
  setupAnimations();
  checkClinicalUrgency();

  showToast("Please review emergency symptoms carefully", "info");
}

init();
