let selectedValue = null;
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const optionCards = document.querySelectorAll(".option-card");
const loadingOverlay = document.getElementById("loadingOverlay");
const STORAGE_KEY = "collins_appointment_data";

function saveToSessionStorage() {
  const formData = {
    visitNature: selectedValue,
    selectedPage: "nature-of-visit",
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    step: 1,
  };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  localStorage.setItem(STORAGE_KEY + "_backup", JSON.stringify(formData));
  console.log("✅ Data saved:", formData);
}

function loadFromSessionStorage() {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const data = JSON.parse(saved);
      if (data.visitNature) {
        selectedValue = data.visitNature;
        optionCards.forEach((card) => {
          if (card.getAttribute("data-value") === selectedValue) {
            card.classList.add("selected");
          }
        });
        updateNextButton();
        console.log("📦 Loaded saved data:", data);
      }
    } catch (e) {
      console.error("Error:", e);
    }
  }
}

function updateNextButton() {
  nextBtn.disabled = !selectedValue;
  nextBtn.style.opacity = selectedValue ? "1" : "0.5";
}

function selectOption(card, value) {
  optionCards.forEach((c) => c.classList.remove("selected"));
  card.classList.add("selected");
  selectedValue = value;
  updateNextButton();
  saveToSessionStorage();
  showToast(`${getOptionTitle(value)} selected`, "success");
}

function getOptionTitle(value) {
  const titles = {
    new_symptoms: "Appointment for NEW SYMPTOMS",
    existing_symptoms: "Appointment for PRE-EXISTING SYMPTOMS",
    covid_booster: "COVID Booster Vaccine Registration",
    children_flu: "Children's Nasal Flu Vaccine",
    nurse_appointment: "Nurse Appointment Request",
    flu_vaccine: "Flu Vaccine Registration",
    test_results: "Test Results",
    cancel_appointment: "Cancelling an Appointment",
    self_care: "Self Care - NHS Health A-Z",
    work_certificate: "Work & Social Welfare Certificate",
    general_enquiries: "General Enquiries",
  };
  return titles[value] || "Option selected";
}

function showToast(message, type = "info") {
  const existingToast = document.querySelector(".toast-notification");
  if (existingToast) existingToast.remove();
  const toast = document.createElement("div");
  toast.className = `toast-notification ${type}`;
  let icon = "fa-info-circle";
  if (type === "success") icon = "fa-check-circle";
  if (type === "error") icon = "fa-exclamation-circle";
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

function navigateToNextPage() {
  if (!selectedValue) {
    showToast("Please select the nature of your visit first", "warning");
    return;
  }

  saveToSessionStorage();

  let nextPage = "";

  switch (selectedValue) {
    case "new_symptoms":
    case "existing_symptoms":
      nextPage = "page2-body-map.html";
      break;
    case "covid_booster":
      nextPage = "page-covid-booster.html";
      break;
    case "flu_vaccine":
      nextPage = "page-flu-vaccine.html";
      break;
    case "children_flu":
      nextPage = "page-children-flu.html";
      break;
    case "nurse_appointment":
      nextPage = "page-nurse-booking.html";
      break;
    case "test_results":
      nextPage = "page-test-results.html";
      break;
    case "work_certificate":
      nextPage = "page-certificate-request.html";
      break;
    case "cancel_appointment":
      nextPage = "page-cancel-appointment.html";
      break;
    case "self_care":
      window.open("https://www.nhs.uk/conditions/", "_blank");
      return;
    case "general_enquiries":
      nextPage = "page-contact-form.html";
      break;
    default:
      nextPage = "page-contact-form.html";
  }

  document.body.style.opacity = "0";
  document.body.style.transition = "opacity 0.3s ease";
  setTimeout(() => {
    window.location.href = nextPage;
  }, 300);
}

function goToPreviousPage() {
  if (document.referrer && document.referrer.includes(window.location.host)) {
    window.history.back();
  } else {
    showToast("This is the first step, no previous page available", "info");
  }
}

optionCards.forEach((card) => {
  card.addEventListener("click", function (e) {
    const value = this.getAttribute("data-value");
    selectOption(this, value);
    const ripple = document.createElement("span");
    ripple.style.position = "absolute";
    ripple.style.borderRadius = "50%";
    ripple.style.backgroundColor = "rgba(59, 130, 246, 0.3)";
    ripple.style.width = "80px";
    ripple.style.height = "80px";
    ripple.style.left = `${e.clientX - this.offsetLeft - 40}px`;
    ripple.style.top = `${e.clientY - this.offsetTop - 40}px`;
    ripple.style.pointerEvents = "none";
    ripple.style.animation = "pulse 0.5s ease-out";
    this.style.position = "relative";
    this.style.overflow = "hidden";
    this.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  });
});

nextBtn.addEventListener("click", navigateToNextPage);
prevBtn.addEventListener("click", goToPreviousPage);

document.addEventListener("keydown", function (e) {
  if (e.key === "Enter" && !nextBtn.disabled) navigateToNextPage();
  if (e.key === "ArrowLeft" && !prevBtn.disabled) goToPreviousPage();
  if (e.key === "ArrowRight" && !nextBtn.disabled) navigateToNextPage();
});

function init() {
  console.log("🚀 Collins Medical Practice System Initialized");
  loadFromSessionStorage();
  optionCards.forEach((card, index) => {
    card.style.animation = `fadeInUp 0.4s ease ${index * 0.03}s both`;
  });
  const backupData = localStorage.getItem(STORAGE_KEY + "_backup");
  if (backupData && !sessionStorage.getItem(STORAGE_KEY)) {
    sessionStorage.setItem(STORAGE_KEY, backupData);
    loadFromSessionStorage();
  }
  showToast("Welcome to Collins Medical Practice", "success");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

window.debug = {
  getSelectedValue: () => selectedValue,
  clearSelection: () => {
    selectedValue = null;
    optionCards.forEach((c) => c.classList.remove("selected"));
    updateNextButton();
    sessionStorage.removeItem(STORAGE_KEY);
    showToast("Selection cleared", "info");
  },
  getStorageData: () => sessionStorage.getItem(STORAGE_KEY),
};
