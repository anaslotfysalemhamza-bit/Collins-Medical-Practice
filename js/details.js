let symptomDetails = "";
let selectedSymptomsList = [];
let patientData = {};

const symptomTextarea = document.getElementById("symptomDetails");
const charCounter = document.getElementById("charCounter");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const loadingOverlay = document.getElementById("loadingOverlay");
const symptomTagsContainer = document.getElementById("symptomTags");
const aiSuggestionsDiv = document.getElementById("aiSuggestions");
const suggestionButtons = document.getElementById("suggestionButtons");

const STORAGE_KEY = "collins_appointment_data";
const MAX_CHARS = 5000;
const MIN_CHARS_REQUIRED = 20;

const aiSuggestionsDB = {
  Pain: [
    "The pain started [number] days ago as a [dull/sharp/burning/stabbing] sensation. It is located in the [area] and [radiates/does not radiate] to other areas. The pain is [constant/intermittent] and has a severity of [X/10]. It is worse when [activity] and better when [rest/medication].",
    "I first noticed the pain [time frame]. It began [suddenly/gradually] after [activity/meal/event]. The character has changed from [initial description] to [current description]. No previous history of similar pain.",
  ],
  Bleeding: [
    "The bleeding started [time frame]. It is [light/moderate/heavy] and [continuous/on and off]. The blood is [bright red/dark red/clotted]. I have taken [medication] to help stop it. There is [pain/no pain] associated.",
    "I noticed bleeding without any apparent injury. It occurs [frequency]. I am taking blood-thinning medication: [Yes/No - specify medication]. Previous similar episodes: [details].",
  ],
  Fever: [
    "Fever started [time frame]. Temperature reached [X]°F/°C. Associated with [chills/sweating/body aches]. I have taken [medication] which [helped/did not help]. The fever [comes and goes/is constant].",
    "The fever began after [possible exposure/activity]. I have [traveled/been in contact with sick individuals]. Other family members [are/are not] affected.",
  ],
  Headache: [
    "Headache started [time frame]. The pain is [throbbing/constant/pressure-like] and located [location]. Intensity [X/10]. Associated symptoms: [nausea/sensitivity to light/vision changes]. Triggers include [stress/food/weather].",
    "This is [new/recurring] type of headache. Previous diagnosis: [if any]. Current medications: [list]. The headache [worsens/improves] with [activity/rest].",
  ],
  "Shortness of breath": [
    "Shortness of breath began [time frame]. It occurs [at rest/with exertion/at night]. I feel [tight/wheezy/unable to get enough air]. Associated with [cough/chest pain/dizziness]. Oxygen levels [normal/low].",
    "The breathing difficulty started [suddenly/gradually]. I have [asthma/COPD/heart condition]. Triggered by [allergens/exercise/cold air]. Relieved by [inhaler/position change].",
  ],
  default: [
    "The symptom started [time frame]. It began [suddenly/gradually] and has [improved/worsened/remained the same] since onset. The severity is currently [mild/moderate/severe]. Factors that help: [details]. Factors that worsen: [details].",
    "I have [had/not had] this symptom before. Past medical history: [relevant conditions]. Current medications: [list]. Any recent changes: [diet/activity/stress/medication].",
    "The symptom affects my daily activities [not at all/somewhat/significantly]. I have tried [home remedies/over-the-counter medications] which [helped/did not help].",
  ],
};

function loadPatientData() {
  const saved = sessionStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const data = JSON.parse(saved);
      patientData = data;
      selectedSymptomsList = data.selectedSymptoms || [];

      if (data.symptomDetails) {
        symptomDetails = data.symptomDetails;
        symptomTextarea.value = symptomDetails;
        updateCharCounter();
      }

      displaySymptomTags();

      generateAISuggestions();

      console.log("📦 Patient data loaded:", {
        symptoms: selectedSymptomsList.length,
        hasDetails: !!data.symptomDetails,
      });
    } catch (e) {
      console.error("Error loading data:", e);
    }
  }

  validateForm();
}

function displaySymptomTags() {
  if (!selectedSymptomsList || selectedSymptomsList.length === 0) {
    symptomTagsContainer.innerHTML =
      '<span style="color: var(--gray-500);">No symptoms selected yet</span>';
    return;
  }

  const uniqueSymptoms = [
    ...new Map(selectedSymptomsList.map((s) => [s.name, s])).values(),
  ];
  const displaySymptoms = uniqueSymptoms.slice(0, 8);

  symptomTagsContainer.innerHTML = displaySymptoms
    .map(
      (symptom) => `
            <div class="symptom-tag">
                <i class="fas fa-tag"></i> ${symptom.name}
            </div>
        `,
    )
    .join("");

  if (uniqueSymptoms.length > 8) {
    symptomTagsContainer.innerHTML += `<div class="symptom-tag">+${uniqueSymptoms.length - 8} more</div>`;
  }
}

function generateAISuggestions() {
  if (!selectedSymptomsList || selectedSymptomsList.length === 0) {
    aiSuggestionsDiv.style.display = "none";
    return;
  }

  const symptomNames = selectedSymptomsList.map((s) => s.name);
  let suggestions = [];

  for (const [key, value] of Object.entries(aiSuggestionsDB)) {
    if (
      key !== "default" &&
      symptomNames.some((name) =>
        name.toLowerCase().includes(key.toLowerCase()),
      )
    ) {
      suggestions = value;
      break;
    }
  }

  if (suggestions.length === 0) {
    suggestions = aiSuggestionsDB["default"];
  }

  suggestionButtons.innerHTML = suggestions
    .map(
      (suggestion, index) => `
            <button class="suggestion-btn" data-suggestion-index="${index}">
                <i class="fas fa-magic"></i> Suggestion ${index + 1}
            </button>
        `,
    )
    .join("");

  document.querySelectorAll(".suggestion-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = parseInt(btn.getAttribute("data-suggestion-index"));
      if (!isNaN(index) && suggestions[index]) {
        insertSuggestionIntoTextarea(suggestions[index]);
      }
    });
  });

  aiSuggestionsDiv.style.display = "block";
}

function insertSuggestionIntoTextarea(suggestion) {
  const currentText = symptomTextarea.value;
  const newText = currentText
    ? currentText + "\n\n---\n\n" + suggestion
    : suggestion;
  symptomTextarea.value = newText;
  symptomDetails = newText;
  updateCharCounter();
  validateForm();
  saveToSessionStorage();
  showToast("✨ AI suggestion added to your description", "success");

  symptomTextarea.focus();
  symptomTextarea.setSelectionRange(newText.length, newText.length);
}

function updateCharCounter() {
  const length = symptomTextarea.value.length;
  charCounter.innerHTML = `<i class="fas fa-keyboard"></i> ${length} / ${MAX_CHARS} characters`;

  if (length > MAX_CHARS * 0.9) {
    charCounter.classList.add("danger");
    charCounter.classList.remove("warning");
  } else if (length > MAX_CHARS * 0.7) {
    charCounter.classList.add("warning");
    charCounter.classList.remove("danger");
  } else {
    charCounter.classList.remove("warning", "danger");
  }

  if (length >= MIN_CHARS_REQUIRED && length <= MAX_CHARS) {
    charCounter.style.color = "var(--success)";
  } else if (length < MIN_CHARS_REQUIRED) {
    charCounter.style.color = "var(--warning)";
  } else {
    charCounter.style.color = "var(--error)";
  }
}

function validateForm() {
  symptomDetails = symptomTextarea.value;
  const length = symptomDetails.length;
  const isValid = length >= MIN_CHARS_REQUIRED && length <= MAX_CHARS;

  nextBtn.disabled = !isValid;
  return isValid;
}

function saveToSessionStorage() {
  if (!symptomDetails) return;

  const saved = sessionStorage.getItem(STORAGE_KEY);
  let formData = saved ? JSON.parse(saved) : {};

  formData.symptomDetails = symptomDetails;
  formData.currentStep = 5;
  formData.lastUpdated = new Date().toISOString();
  formData.completionProgress = "clinical_details_complete";

  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  console.log("💾 Symptom details saved, length:", symptomDetails.length);
}

function analyzeSymptomText() {
  const text = symptomDetails.toLowerCase();
  const analysis = {
    urgency: "routine",
    keywords: [],
    suggestions: [],
  };

  const highUrgencyKeywords = [
    "chest pain",
    "difficulty breathing",
    "severe bleeding",
    "unconscious",
    "stroke",
    "heart attack",
    "can't breathe",
  ];
  const mediumUrgencyKeywords = [
    "fever",
    "vomiting",
    "diarrhea",
    "infection",
    "pain",
  ];

  for (const keyword of highUrgencyKeywords) {
    if (text.includes(keyword)) {
      analysis.urgency = "high";
      analysis.keywords.push(keyword);
    }
  }

  if (analysis.urgency === "routine") {
    for (const keyword of mediumUrgencyKeywords) {
      if (text.includes(keyword)) {
        analysis.urgency = "medium";
        analysis.keywords.push(keyword);
      }
    }
  }

  return analysis;
}

function showLoading() {
  loadingOverlay.classList.add("active");
}

function hideLoading() {
  loadingOverlay.classList.remove("active");
}

function goToNextPage() {
  if (!validateForm()) {
    const length = symptomDetails.length;
    if (length < MIN_CHARS_REQUIRED) {
      showToast(
        `Please provide at least ${MIN_CHARS_REQUIRED} characters describing your symptoms`,
        "warning",
      );
    } else if (length > MAX_CHARS) {
      showToast(`Description exceeds ${MAX_CHARS} characters limit`, "warning");
    } else {
      showToast("Please describe your symptoms in more detail", "warning");
    }
    return;
  }

  saveToSessionStorage();

  const analysis = analyzeSymptomText();
  if (analysis.urgency === "high") {
    showToast(
      "⚠️ Your description contains urgent symptoms - clinical team will prioritize",
      "warning",
    );
  }

  showLoading();
  setTimeout(() => {
    window.location.href = "page6-treatment.html";
  }, 300);
}

function goToPreviousPage() {
  saveToSessionStorage();
  showLoading();
  setTimeout(() => {
    window.location.href = "page4-emergency.html";
  }, 200);
}

function getWordCount() {
  const text = symptomDetails;
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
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

let autoSaveTimeout;
function handleTextareaChange() {
  symptomDetails = symptomTextarea.value;
  updateCharCounter();
  validateForm();

  clearTimeout(autoSaveTimeout);
  autoSaveTimeout = setTimeout(() => {
    saveToSessionStorage();
    const wordCount = getWordCount();
    console.log(
      `📝 Auto-saved: ${symptomDetails.length} chars, ${wordCount} words`,
    );
  }, 800);
}

function setupEventListeners() {
  symptomTextarea.addEventListener("input", handleTextareaChange);
  nextBtn.addEventListener("click", goToNextPage);
  prevBtn.addEventListener("click", goToPreviousPage);

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      if (!nextBtn.disabled) {
        goToNextPage();
      }
    }
    if (e.key === "ArrowLeft" && !e.target.matches("textarea")) {
      goToPreviousPage();
    }
  });
}

function logStatistics() {
  console.log("📊 Symptom Details Statistics:");
  console.log(`   - Selected symptoms: ${selectedSymptomsList.length}`);
  console.log(`   - Description length: ${symptomDetails.length} chars`);
  console.log(`   - Word count: ${getWordCount()}`);
  console.log(`   - Last updated: ${new Date().toLocaleString()}`);
}

window.debug = {
  getData: () => sessionStorage.getItem(STORAGE_KEY),
  clearData: () => sessionStorage.removeItem(STORAGE_KEY),
  getStats: () => ({
    charCount: symptomDetails.length,
    wordCount: getWordCount(),
    symptomsCount: selectedSymptomsList.length,
    analysis: analyzeSymptomText(),
  }),
  insertSuggestion: (text) => insertSuggestionIntoTextarea(text),
};

function init() {
  console.log("🚀 Symptom Details Page Initialized");
  console.log("🧠 AI-powered suggestion engine active");
  console.log(`📝 Minimum required: ${MIN_CHARS_REQUIRED} characters`);

  loadPatientData();
  setupEventListeners();

  document.querySelectorAll(".animate-fadeUp").forEach((el, i) => {
    el.style.animationDelay = `${i * 0.1}s`;
  });

  setTimeout(() => {
    if (!symptomDetails || symptomDetails.length < 50) {
      symptomTextarea.focus();
      showToast(
        "Please describe your symptoms in detail - the more information, the better",
        "info",
      );
    } else {
      showToast(
        `📝 Welcome back! You have ${symptomDetails.length} characters saved`,
        "success",
      );
    }
  }, 500);

  logStatistics();
}

init();
