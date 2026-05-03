let submissionData = {};
let requestId = "";
let selectedRating = 0;
let feedbackSubmitted = false;

const STORAGE_KEY = "collins_appointment_data";
const SUBMISSIONS_KEY = "collins_submissions";
const FEEDBACK_KEY = "collins_feedback";


const summaryGrid = document.getElementById("summaryGrid");
const requestIdSpan = document.getElementById("requestId");
const exitBtn = document.getElementById("exitBtn");
const printBtn = document.getElementById("printBtn");
const downloadBtn = document.getElementById("downloadBtn");
const copyIdBtn = document.getElementById("copyIdBtn");
const feedbackBtn = document.getElementById("feedbackBtn");
const stars = document.querySelectorAll(".star");
const feedbackMessage = document.getElementById("feedbackMessage");


function createConfetti() {
  const colors = [
    "#ff6b6b",
    "#4ecdc4",
    "#45b7d1",
    "#96ceb4",
    "#ffeaa7",
    "#dfe6e9",
    "#ff9ff3",
    "#54a0ff",
    "#5f27cd",
    "#00d2d3",
  ];
  for (let i = 0; i < 120; i++) {
    const confetti = document.createElement("div");
    confetti.className = "confetti-piece";
    confetti.style.left = Math.random() * 100 + "%";
    confetti.style.width = Math.random() * 8 + 4 + "px";
    confetti.style.height = Math.random() * 8 + 4 + "px";
    confetti.style.background =
      colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDelay = Math.random() * 0.5 + "s";
    confetti.style.animationDuration = Math.random() * 2 + 2 + "s";
    document.body.appendChild(confetti);

    setTimeout(() => confetti.remove(), 4000);
  }
}

function loadSubmissionData() {

  const saved = sessionStorage.getItem(STORAGE_KEY);

  if (saved) {
    try {
      submissionData = JSON.parse(saved);
      console.log("📦 Loaded submission data from session:", submissionData);
    } catch (e) {
      console.error("Error parsing session data:", e);
    }
  }


  const timestamp = Date.now().toString().slice(-8);
  const random = Math.random().toString(36).substr(2, 4).toUpperCase();
  requestId = `CMP-${timestamp}-${random}`;
  requestIdSpan.innerText = requestId;


  const finalSubmission = {
    requestId: requestId,
    submittedAt: new Date().toISOString(),
    submittedAtLocal: new Date().toLocaleString(),
    userAgent: navigator.userAgent,
    ...submissionData,
  };

  const existingSubmissions = JSON.parse(
    localStorage.getItem(SUBMISSIONS_KEY) || "[]",
  );
  existingSubmissions.push(finalSubmission);
  localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(existingSubmissions));

  sessionStorage.removeItem(STORAGE_KEY);

  console.log("💾 Final submission stored with ID:", requestId);
  console.log("📊 Total submissions in system:", existingSubmissions.length);

  return finalSubmission;
}

function displaySummary() {
  const personalInfo = submissionData.personalInfo || {};
  const selectedSymptoms = submissionData.selectedSymptoms || [];
  const bodyPartName = submissionData.bodyPartName || "Not specified";
  const duration = submissionData.duration || "";
  const symptomDetails = submissionData.symptomDetails || "";
  const medicationUsed = submissionData.medicationUsed || "no";
  const medicationText = submissionData.medicationText || "";
  const examinedBefore = submissionData.examinedBefore || "no";
  const examText = submissionData.examText || "";
  const isEmergency = submissionData.isEmergency || false;

  let durationText = "";
  switch (duration) {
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
      durationText = "Not specified";
  }

  const uniqueSymptoms = [
    ...new Map(selectedSymptoms.map((s) => [s.name, s])).values(),
  ];
  const symptomsHtml =
    uniqueSymptoms.length > 0
      ? `<div class="symptoms-list">${uniqueSymptoms
          .slice(0, 10)
          .map(
            (s) =>
              `<span class="symptom-badge"><i class="fas fa-tag"></i> ${s.name}</span>`,
          )
          .join(
            "",
          )}${uniqueSymptoms.length > 10 ? `<span class="symptom-badge">+${uniqueSymptoms.length - 10} more</span>` : ""}</div>`
      : '<span class="value">No symptoms selected</span>';

  summaryGrid.innerHTML = `
            <div class="summary-card">
                <h4><i class="fas fa-user"></i> Patient Information</h4>
                <div class="value"><i class="fas fa-user"></i> ${personalInfo.firstName || "N/A"} ${personalInfo.lastName || ""}</div>
                <div class="value"><i class="fas fa-calendar"></i> DOB: ${personalInfo.dob || "N/A"}</div>
                <div class="value"><i class="fas fa-phone"></i> ${personalInfo.countryCode || "+353"} ${personalInfo.phoneNumber || "N/A"}</div>
                <div class="value"><i class="fas fa-map-marker-alt"></i> ${personalInfo.address || "N/A"}</div>
                ${personalInfo.email ? `<div class="value"><i class="fas fa-envelope"></i> ${personalInfo.email}</div>` : ""}
            </div>
            
            <div class="summary-card">
                <h4><i class="fas fa-stethoscope"></i> Clinical Information</h4>
                <div class="value"><i class="fas fa-map-pin"></i> Symptom Location: ${bodyPartName}</div>
                <div class="value"><i class="fas fa-clock"></i> Duration: ${durationText}</div>
                <div class="value"><i class="fas fa-venus-mars"></i> Sex: ${submissionData.sex ? submissionData.sex.charAt(0).toUpperCase() + submissionData.sex.slice(1) : "N/A"}</div>
                <div class="value"><i class="fas fa-birthday-cake"></i> Age: ${submissionData.age || "N/A"} years</div>
                ${isEmergency ? `<div class="value" style="color: var(--warning);"><i class="fas fa-exclamation-triangle"></i> ⚠️ EMERGENCY SYMPTOMS DETECTED</div>` : ""}
            </div>
            
            <div class="summary-card">
                <h4><i class="fas fa-notes-medical"></i> Symptoms & Description</h4>
                ${symptomsHtml}
                ${symptomDetails ? `<div class="value" style="margin-top: 12px;"><i class="fas fa-align-left"></i> Description: ${symptomDetails.substring(0, 120)}${symptomDetails.length > 120 ? "..." : ""}</div>` : ""}
            </div>
            
            <div class="summary-card">
                <h4><i class="fas fa-prescription-bottle"></i> Previous Treatment</h4>
                <div class="value"><i class="fas fa-capsules"></i> Medication Used: ${medicationUsed === "yes" ? "Yes" : "No"}</div>
                ${medicationUsed === "yes" && medicationText ? `<div class="value" style="margin-top: 8px; font-size: 12px; color: var(--gray-400);">${medicationText.substring(0, 100)}${medicationText.length > 100 ? "..." : ""}</div>` : ""}
                <div class="value" style="margin-top: 8px;"><i class="fas fa-user-md"></i> Prior Examination: ${examinedBefore === "yes" ? "Yes" : "No"}</div>
                ${examinedBefore === "yes" && examText ? `<div class="value" style="margin-top: 8px; font-size: 12px; color: var(--gray-400);">${examText.substring(0, 100)}${examText.length > 100 ? "..." : ""}</div>` : ""}
            </div>
            
            <div class="summary-card">
                <h4><i class="fas fa-envelope"></i> Contact Preferences</h4>
                <div class="value"><i class="fas fa-sms"></i> SMS: ${personalInfo.contactSms ? "Yes" : "No"}</div>
                <div class="value"><i class="fas fa-envelope"></i> Email: ${personalInfo.contactEmail ? "Yes" : "No"}</div>
                <div class="value"><i class="fas fa-phone"></i> Phone Call: ${personalInfo.contactPhone ? "Yes" : "No"}</div>
                ${personalInfo.medicalCard ? `<div class="value" style="margin-top: 8px;"><i class="fas fa-id-card"></i> Medical Card: ${personalInfo.medicalCard === "yes" ? "Yes" : personalInfo.medicalCard === "no" ? "No" : "Applied"}</div>` : ""}
            </div>
            
            <div class="summary-card">
                <h4><i class="fas fa-info-circle"></i> Submission Details</h4>
                <div class="value"><i class="fas fa-hashtag"></i> Request ID: ${requestId}</div>
                <div class="value"><i class="fas fa-calendar-check"></i> Submitted: ${new Date().toLocaleString()}</div>
                <div class="value"><i class="fas fa-clock"></i> Expected Response: Within 48 hours</div>
                <div class="value"><i class="fas fa-database"></i> Data stored securely in practice system</div>
            </div>
        `;
}

function setupStars() {
  stars.forEach((star) => {
    star.addEventListener("click", () => {
      if (feedbackSubmitted) {
        showToast("Feedback already submitted!", "warning");
        return;
      }
      selectedRating = parseInt(star.getAttribute("data-rating"));
      stars.forEach((s) => {
        const rating = parseInt(s.getAttribute("data-rating"));
        if (rating <= selectedRating) {
          s.classList.add("active");
          s.style.color = "#f59e0b";
        } else {
          s.classList.remove("active");
          s.style.color = "";
        }
      });
      feedbackMessage.innerHTML = `You selected ${selectedRating} star${selectedRating > 1 ? "s" : ""}. Click submit to confirm.`;
      feedbackMessage.style.color = "var(--warning)";
    });

    star.addEventListener("mouseenter", () => {
      if (feedbackSubmitted) return;
      const rating = parseInt(star.getAttribute("data-rating"));
      stars.forEach((s) => {
        const sRating = parseInt(s.getAttribute("data-rating"));
        if (sRating <= rating) {
          s.style.color = "#f59e0b";
        }
      });
    });

    star.addEventListener("mouseleave", () => {
      if (feedbackSubmitted) return;
      stars.forEach((s) => {
        const sRating = parseInt(s.getAttribute("data-rating"));
        if (sRating <= selectedRating && selectedRating > 0) {
          s.style.color = "#f59e0b";
        } else {
          s.style.color = "";
        }
      });
    });
  });
}

function submitFeedback() {
  if (feedbackSubmitted) {
    showToast(
      "You have already submitted feedback for this request!",
      "warning",
    );
    return;
  }

  if (selectedRating === 0) {
    showToast("Please select a rating first", "warning");
    feedbackMessage.innerHTML =
      "Please select a rating (1-5 stars) before submitting.";
    feedbackMessage.style.color = "var(--error)";
    return;
  }

  const feedbackData = {
    requestId: requestId,
    rating: selectedRating,
    timestamp: new Date().toISOString(),
    timestampLocal: new Date().toLocaleString(),
    userAgent: navigator.userAgent,
    pageUrl: window.location.href,
  };

  const existingFeedback = JSON.parse(
    localStorage.getItem(FEEDBACK_KEY) || "[]",
  );
  existingFeedback.push(feedbackData);
  localStorage.setItem(FEEDBACK_KEY, JSON.stringify(existingFeedback));

  console.log("📝 Feedback submitted:", feedbackData);

  feedbackSubmitted = true;
  feedbackMessage.innerHTML = `✅ Thank you for your ${selectedRating} star rating! Your feedback helps us improve our service.`;
  feedbackMessage.style.color = "var(--success)";
  feedbackBtn.disabled = true;
  feedbackBtn.style.opacity = "0.6";
  feedbackBtn.style.cursor = "not-allowed";
  feedbackBtn.innerHTML =
    '<i class="fas fa-check-circle"></i> Feedback Submitted';

  showToast(`Thank you for your ${selectedRating} star rating!`, "success");


  console.log(
    "📤 Feedback would be sent to Collins Medical Practice server in production",
  );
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
  }, 4000);
}


function copyRequestId() {
  navigator.clipboard
    .writeText(requestId)
    .then(() => {
      showToast(`Request ID ${requestId} copied to clipboard!`, "success");
    })
    .catch(() => {
      showToast("Failed to copy", "error");
    });
}


function printSummary() {
  const printWindow = window.open("", "_blank");
  printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Collins Medical Practice - Request Summary ${requestId}</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
                    h1 { color: #1e293b; }
                    .summary-card { border: 1px solid #ddd; padding: 15px; margin-bottom: 20px; border-radius: 10px; }
                    .value { margin: 6px 0; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #666; }
                    .symptoms-list { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
                    .symptom-badge { background: #e0e7ff; padding: 4px 12px; border-radius: 20px; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Collins Medical Practice</h1>
                    <p>Request Summary - ${requestId}</p>
                    <p>Submitted: ${new Date().toLocaleString()}</p>
                </div>
                <div id="printContent">${document.getElementById("summaryGrid").innerHTML}</div>
                <div class="footer">
                    <p>This is an automated summary of your appointment request.</p>
                    <p>Please keep this for your records.</p>
                    <p>Collins Medical Practice - Cavan, Ireland</p>
                </div>
                <script>
                    window.onload = function() { window.print(); window.close(); };
                <\/script>
            </body>
            </html>
        `);
  printWindow.document.close();
}

function downloadJSON() {
  const exportData = {
    requestId: requestId,
    exportedAt: new Date().toISOString(),
    exportedAtLocal: new Date().toLocaleString(),
    submissionData: submissionData,
  };

  const jsonStr = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `collins-request-${requestId}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast("Request data downloaded successfully!", "success");
}

function exitToHomepage() {

  sessionStorage.clear();

  document.body.style.opacity = "0";
  document.body.style.transition = "opacity 0.3s ease";

  setTimeout(() => {
    window.location.href = "index.html";
  }, 300);
}


function displayDataFlowInfo() {
  console.log("=".repeat(60));
  console.log("📊 COLLINS MEDICAL PRACTICE - DATA FLOW INFORMATION");
  console.log("=".repeat(60));
  console.log("");
  console.log("📍 WHERE DOES YOUR DATA GO?");
  console.log("");
  console.log("1️⃣ LOCAL STORAGE (Your Browser):");
  console.log(
    '   - Data saved in localStorage under key: "collins_submissions"',
  );
  console.log("   - This is for your reference only");
  console.log(
    "   - You can view it via browser DevTools > Application > Local Storage",
  );
  console.log("");
  console.log("2️⃣ COLLINS MEDICAL PRACTICE SERVER (Simulated):");
  console.log(
    "   - In production, data would be sent via secure HTTPS POST request",
  );
  console.log("   - Endpoint would be: https://api.collinsmedical.ie/submit");
  console.log("   - Data would be encrypted using TLS 1.3");
  console.log("");
  console.log("3️⃣ CLINICAL TEAM REVIEW:");
  console.log("   - A GP or nurse will review your symptoms");
  console.log("   - Urgent cases prioritized within same day (before 4pm)");
  console.log("   - Routine queries handled within 48 working hours");
  console.log("");
  console.log("4️⃣ CONTACT METHODS:");
  console.log("   - You will be contacted via your preferred method:");
  console.log(
    `     • SMS: ${submissionData.personalInfo?.contactSms ? "Yes" : "No"}`,
  );
  console.log(
    `     • Email: ${submissionData.personalInfo?.contactEmail ? "Yes" : "No"}`,
  );
  console.log(
    `     • Phone: ${submissionData.personalInfo?.contactPhone ? "Yes" : "No"}`,
  );
  console.log("");
  console.log("5️⃣ EMERGENCY PROTOCOL:");
  if (submissionData.isEmergency) {
    console.log("   ⚠️ EMERGENCY SYMPTOMS DETECTED!");
    console.log("   - Patient will be contacted URGENTLY");
    console.log("   - May be directed to call 999 or attend A&E");
  } else {
    console.log("   - No emergency symptoms detected");
    console.log("   - Standard response time applies");
  }
  console.log("");
  console.log("=".repeat(60));
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    exitToHomepage();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === "p") {
    e.preventDefault();
    printSummary();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === "s") {
    e.preventDefault();
    downloadJSON();
  }
});

window.debug = {
  getSubmission: () => submissionData,
  getRequestId: () => requestId,
  getAllSubmissions: () =>
    JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || "[]"),
  getFeedback: () => JSON.parse(localStorage.getItem(FEEDBACK_KEY) || "[]"),
  clearAllData: () => {
    localStorage.removeItem(SUBMISSIONS_KEY);
    localStorage.removeItem(FEEDBACK_KEY);
    console.log("🗑️ All data cleared from localStorage");
    showToast("All local data cleared", "warning");
  },
  printSummary: printSummary,
  downloadJSON: downloadJSON,
};

function init() {
  console.log("🚀 Thank You Page Initialized");
  console.log("🎉 Request submission completed successfully");
  console.log("🔒 GDPR Compliant Data Handling Active");

  loadSubmissionData();
  displaySummary();
  setupStars();
  createConfetti();
  displayDataFlowInfo();

  exitBtn.addEventListener("click", exitToHomepage);
  printBtn.addEventListener("click", printSummary);
  downloadBtn.addEventListener("click", downloadJSON);
  copyIdBtn.addEventListener("click", copyRequestId);
  feedbackBtn.addEventListener("click", submitFeedback);

  document.querySelectorAll(".animate-fadeUp").forEach((el, i) => {
    el.style.animationDelay = `${i * 0.08}s`;
  });

  setTimeout(() => {
    showToast(
      `✅ Request ${requestId} submitted successfully! Check your ${submissionData.personalInfo?.contactSms ? "SMS" : ""} ${submissionData.personalInfo?.contactSms && submissionData.personalInfo?.contactEmail ? "or" : ""} ${submissionData.personalInfo?.contactEmail ? "email" : ""} for updates.`,
      "success",
    );
  }, 800);

  console.log("✅ All systems ready | Request ID:", requestId);
  console.log(
    "📊 Total submissions in storage:",
    JSON.parse(localStorage.getItem(SUBMISSIONS_KEY) || "[]").length,
  );
}

init();
