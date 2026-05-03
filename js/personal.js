const canvas = document.getElementById("signatureCanvas");
let ctx = null;
let isDrawing = false;
let lastX = 0;
let lastY = 0;
let signatureSaved = false;
let canvasInitialized = false;

function resizeCanvas() {
  if (!canvas) return;
  
  const container = canvas.parentElement;
  const rect = container.getBoundingClientRect();
  const width = rect.width;
  const height = 180;

  canvas.width = width;
  canvas.height = height;
  
  ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "#1f2937";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  
  canvasInitialized = true;
}

function startDrawing(e) {
  if (!ctx || !canvasInitialized) return;
  isDrawing = true;
  const pos = getCoordinates(e);
  lastX = pos.x;
  lastY = pos.y;
  ctx.beginPath();
  ctx.moveTo(lastX, lastY);
  e.preventDefault();
}

function draw(e) {
  if (!isDrawing || !ctx || !canvasInitialized) return;
  const pos = getCoordinates(e);
  const currentX = pos.x;
  const currentY = pos.y;

  ctx.lineTo(currentX, currentY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(currentX, currentY);

  lastX = currentX;
  lastY = currentY;
  e.preventDefault();
}

function stopDrawing() {
  isDrawing = false;
  if (ctx) {
    ctx.beginPath();
  }
  checkSignature();
}

function getCoordinates(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;

  let clientX, clientY;
  if (e.touches) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  } else {
    clientX = e.clientX;
    clientY = e.clientY;
  }

  let x = (clientX - rect.left) * scaleX;
  let y = (clientY - rect.top) * scaleY;

  x = Math.max(0, Math.min(x, canvas.width));
  y = Math.max(0, Math.min(y, canvas.height));

  return { x, y };
}

function clearSignature() {
  if (!ctx || !canvasInitialized) return;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#1f2937";
  signatureSaved = false;
  const badge = document.getElementById("signedBadge");
  if (badge) badge.classList.remove("show");
  validateForm();
  showToast("Signature cleared", "info");
}

function checkSignature() {
  if (!ctx || !canvasInitialized) {
    signatureSaved = false;
    const badge = document.getElementById("signedBadge");
    if (badge) badge.classList.remove("show");
    validateForm();
    return;
  }
  
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let hasPixels = false;
  for (let i = 0; i < imageData.data.length; i += 4) {

    if (
      imageData.data[i] < 250 ||
      imageData.data[i + 1] < 250 ||
      imageData.data[i + 2] < 250
    ) {
      hasPixels = true;
      break;
    }
  }
  signatureSaved = hasPixels;
  const badge = document.getElementById("signedBadge");
  if (badge) {
    if (signatureSaved) {
      badge.classList.add("show");
    } else {
      badge.classList.remove("show");
    }
  }
  validateForm();
}

function getSignatureDataURL() {
  if (!canvas) return null;
  return canvas.toDataURL("image/png");
}

let formData = {
  onBehalf: false,
  firstName: "",
  lastName: "",
  dob: "",
  countryCode: "+353",
  phoneNumber: "",
  address: "",
  email: "",
  landline: "",
  postalCode: "",
  medicalCard: "",
  contactSms: true,
  contactEmail: false,
  contactPhone: true,
  consentGiven: false,
  signature: null,
};

const firstName = document.getElementById("firstName");
const lastName = document.getElementById("lastName");
const dob = document.getElementById("dob");
const countryCode = document.getElementById("countryCode");
const phoneNumber = document.getElementById("phoneNumber");
const address = document.getElementById("address");
const email = document.getElementById("email");
const consentCheckbox = document.getElementById("consentCheckbox");
const submitBtn = document.getElementById("submitBtn");
const prevBtn = document.getElementById("prevBtn");
const loadingOverlay = document.getElementById("loadingOverlay");
const clearSignatureBtn = document.getElementById("clearSignatureBtn");

const errors = {
  firstName: document.getElementById("firstNameError"),
  lastName: document.getElementById("lastNameError"),
  dob: document.getElementById("dobError"),
  phone: document.getElementById("phoneError"),
  address: document.getElementById("addressError"),
  email: document.getElementById("emailError"),
};

const STORAGE_KEY = "collins_appointment_data";

function validateName(name) {
  return (
    name && name.trim().length >= 2 && /^[a-zA-Z\s\-']+$/.test(name.trim())
  );
}

function validateDateOfBirth(dateString) {
  if (!dateString) return false;
  const birthDate = new Date(dateString);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age >= 0 && age <= 120 && !isNaN(birthDate.getTime());
}

function validatePhoneNumber(number) {
  const cleaned = number.replace(/\s/g, "");
  return cleaned.length >= 7 && /^[0-9+\-()\s]+$/.test(cleaned);
}

function validateEmail(emailStr) {
  if (!emailStr) return true;
  return /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/.test(emailStr);
}

function validateAddress(addr) {
  return addr && addr.trim().length >= 5;
}

function validateForm() {
  let isValid = true;

  Object.values(errors).forEach((err) => {
    if (err) err.classList.remove("show");
  });
  document
    .querySelectorAll("input, select")
    .forEach((el) => el.classList.remove("error"));

  if (!validateName(firstName.value)) {
    if (errors.firstName) errors.firstName.classList.add("show");
    firstName.classList.add("error");
    isValid = false;
  }

  if (!validateName(lastName.value)) {
    if (errors.lastName) errors.lastName.classList.add("show");
    lastName.classList.add("error");
    isValid = false;
  }

  if (!validateDateOfBirth(dob.value)) {
    if (errors.dob) errors.dob.classList.add("show");
    dob.classList.add("error");
    isValid = false;
  }

  if (!validatePhoneNumber(phoneNumber.value)) {
    if (errors.phone) errors.phone.classList.add("show");
    phoneNumber.classList.add("error");
    isValid = false;
  }

  if (!validateAddress(address.value)) {
    if (errors.address) errors.address.classList.add("show");
    address.classList.add("error");
    isValid = false;
  }

  if (email.value && !validateEmail(email.value)) {
    if (errors.email) errors.email.classList.add("show");
    email.classList.add("error");
    isValid = false;
  }

  if (!consentCheckbox.checked) {
    consentCheckbox.style.outline = "2px solid var(--error)";
    isValid = false;
  } else {
    consentCheckbox.style.outline = "none";
  }

  if (!signatureSaved) {
    isValid = false;
  }

  if (submitBtn) submitBtn.disabled = !isValid;
  return isValid;
}

function saveToSessionStorage() {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  let mainData = saved ? JSON.parse(saved) : {};

  mainData.personalInfo = {
    onBehalf: document.getElementById("onBehalfCheckbox")?.checked || false,
    firstName: firstName?.value.trim() || "",
    lastName: lastName?.value.trim() || "",
    dob: dob?.value || "",
    countryCode: countryCode?.value || "+353",
    phoneNumber: phoneNumber?.value.trim() || "",
    address: address?.value.trim() || "",
    email: email?.value.trim() || "",
    landline: document.getElementById("landline")?.value.trim() || "",
    postalCode: document.getElementById("postalCode")?.value.trim() || "",
    medicalCard: document.getElementById("medicalCard")?.value || "",
    contactSms: document.getElementById("contactSms")?.checked || false,
    contactEmail: document.getElementById("contactEmail")?.checked || false,
    contactPhone: document.getElementById("contactPhone")?.checked || false,
    consentGiven: consentCheckbox?.checked || false,
    signature: getSignatureDataURL(),
  };
  mainData.currentStep = 7;
  mainData.lastUpdated = new Date().toISOString();

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(mainData));
  console.log("💾 Personal info with signature saved to sessionStorage");
}

function loadFromSessionStorage() {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const data = JSON.parse(saved);
      if (data.personalInfo) {
        const p = data.personalInfo;
        if (p.firstName && firstName) firstName.value = p.firstName;
        if (p.lastName && lastName) lastName.value = p.lastName;
        if (p.dob && dob) dob.value = p.dob;
        if (p.countryCode && countryCode) countryCode.value = p.countryCode;
        if (p.phoneNumber && phoneNumber) phoneNumber.value = p.phoneNumber;
        if (p.address && address) address.value = p.address;
        if (p.email && email) email.value = p.email;
        if (p.landline) document.getElementById("landline").value = p.landline;
        if (p.postalCode) document.getElementById("postalCode").value = p.postalCode;
        if (p.medicalCard) document.getElementById("medicalCard").value = p.medicalCard;
        if (p.onBehalf) document.getElementById("onBehalfCheckbox").checked = p.onBehalf;
        if (p.contactSms) document.getElementById("contactSms").checked = p.contactSms;
        if (p.contactEmail) document.getElementById("contactEmail").checked = p.contactEmail;
        if (p.contactPhone) document.getElementById("contactPhone").checked = p.contactPhone;
        if (p.consentGiven && consentCheckbox) consentCheckbox.checked = p.consentGiven;
        if (p.signature && canvas && ctx && canvasInitialized) {
          const img = new Image();
          img.onload = () => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            signatureSaved = true;
            const badge = document.getElementById("signedBadge");
            if (badge) badge.classList.add("show");
            validateForm();
          };
          img.src = p.signature;
        }
      }
    } catch (e) {
      console.error("Error loading personal data:", e);
    }
  }
  validateForm();
}

function showLoading() {
  if (loadingOverlay) loadingOverlay.classList.add("active");
}
function hideLoading() {
  if (loadingOverlay) loadingOverlay.classList.remove("active");
}

function showToast(message, type = "info") {
  const existingToast = document.querySelector(".toast-notification");
  if (existingToast) existingToast.remove();
  const toast = document.createElement("div");
  toast.className = `toast-notification ${type}`;
  let icon =
    type === "success"
      ? "fa-check-circle"
      : type === "warning"
        ? "fa-exclamation-triangle"
        : "fa-info-circle";
  toast.innerHTML = `<i class="fas ${icon}"></i> ${message}`;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

async function submitForm() {
  if (!validateForm()) {
    showToast(
      "Please complete all required fields and provide your signature",
      "error",
    );
    return;
  }

  saveToSessionStorage();
  const saved = sessionStorage.getItem(STORAGE_KEY);
  let fullSubmission = saved ? JSON.parse(saved) : {};
  fullSubmission.submittedAt = new Date().toISOString();
  fullSubmission.submissionId =
    "CMP-" +
    Date.now() +
    "-" +
    Math.random().toString(36).substr(2, 8).toUpperCase();

  showLoading();

  try {
    const allSubmissions = JSON.parse(
      localStorage.getItem("collins_submissions") || "[]",
    );
    allSubmissions.push(fullSubmission);
    localStorage.setItem("collins_submissions", JSON.stringify(allSubmissions));
    await new Promise((resolve) => setTimeout(resolve, 1500));
    sessionStorage.removeItem(STORAGE_KEY);
    hideLoading();
    showToast("✅ Request submitted successfully! Redirecting...", "success");
    setTimeout(() => {
      window.location.href = "page8-thankyou.html";
    }, 1500);
  } catch (error) {
    hideLoading();
    showToast("Submission failed. Please try again.", "error");
  }
}

function goToPreviousPage() {
  saveToSessionStorage();
  showLoading();
  setTimeout(() => {
    window.location.href = "page6-treatment.html";
  }, 200);
}

function setupLiveValidation() {
  const inputs = [firstName, lastName, dob, phoneNumber, address, email];
  inputs.forEach((input) => {
    if (input) {
      input.addEventListener("input", () => {
        validateForm();
        saveToSessionStorage();
      });
      input.addEventListener("blur", () => {
        validateForm();
        saveToSessionStorage();
      });
    }
  });
  if (countryCode) {
    countryCode.addEventListener("change", () => {
      validateForm();
      saveToSessionStorage();
    });
  }
  if (consentCheckbox) {
    consentCheckbox.addEventListener("change", () => {
      validateForm();
      saveToSessionStorage();
    });
  }
  const contactSms = document.getElementById("contactSms");
  const contactEmail = document.getElementById("contactEmail");
  const contactPhone = document.getElementById("contactPhone");
  const medicalCard = document.getElementById("medicalCard");
  const onBehalfCheckbox = document.getElementById("onBehalfCheckbox");
  
  if (contactSms) contactSms.addEventListener("change", () => saveToSessionStorage());
  if (contactEmail) contactEmail.addEventListener("change", () => saveToSessionStorage());
  if (contactPhone) contactPhone.addEventListener("change", () => saveToSessionStorage());
  if (medicalCard) medicalCard.addEventListener("change", () => saveToSessionStorage());
  if (onBehalfCheckbox) onBehalfCheckbox.addEventListener("change", () => saveToSessionStorage());
}

function formatPhoneNumber() {
  if (!phoneNumber) return;
  let val = phoneNumber.value.replace(/\D/g, "");
  if (val.length > 10) val = val.slice(0, 10);
  phoneNumber.value = val;
}

function init() {
  console.log(
    "🚀 Personal Information Page with Digital Signature Initialized",
  );

  setTimeout(() => {
    if (canvas) {
      resizeCanvas();
    }
  }, 100);
  
  if (canvas) {
    window.addEventListener("resize", () => {
      setTimeout(resizeCanvas, 100);
    });

    canvas.addEventListener("mousedown", startDrawing);
    canvas.addEventListener("mousemove", draw);
    canvas.addEventListener("mouseup", stopDrawing);
    canvas.addEventListener("mouseleave", stopDrawing);
    canvas.addEventListener("touchstart", startDrawing);
    canvas.addEventListener("touchmove", draw);
    canvas.addEventListener("touchend", stopDrawing);
    canvas.addEventListener("touchcancel", stopDrawing);
  }

  if (clearSignatureBtn) {
    clearSignatureBtn.addEventListener("click", clearSignature);
  }

  loadFromSessionStorage();
  setupLiveValidation();
  if (phoneNumber) phoneNumber.addEventListener("input", formatPhoneNumber);
  if (submitBtn) submitBtn.addEventListener("click", submitForm);
  if (prevBtn) prevBtn.addEventListener("click", goToPreviousPage);

  if (dob) {
    const today = new Date();
    const maxDate = new Date(
      today.getFullYear() - 0,
      today.getMonth(),
      today.getDate(),
    );
    const minDate = new Date(
      today.getFullYear() - 120,
      today.getMonth(),
      today.getDate(),
    );
    dob.max = maxDate.toISOString().split("T")[0];
    dob.min = minDate.toISOString().split("T")[0];
  }

  document.querySelectorAll(".animate-fadeUp").forEach((el, i) => {
    el.style.animationDelay = `${i * 0.05}s`;
  });
  
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}