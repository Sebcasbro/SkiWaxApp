const API_URL = "https://skiwaxapp.onrender.com/wax";

const PLACE_NAMES = {
  SMR: "Snow Mountain Ranch (SMR)",
  DTR: "Devil's Thumb Ranch (DTR)",
};

let selectedPlace = "";
let selectedDate = "";
let selectedTime = "";

function formatLocalDate(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, "0");
  const day = String(dateObj.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  const localDate = new Date(
    Number(parts[0]),
    Number(parts[1]) - 1,
    Number(parts[2])
  );
  return localDate.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatDisplayTime(hhmm) {
  const hour = parseInt(hhmm.split(":")[0], 10);
  const period = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:00 ${period} (${hhmm})`;
}

function initializePickers() {
  const dateInput = document.getElementById("skiDate");
  const timeSelect = document.getElementById("skiTime");

  const today = new Date();
  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + 7);

  const todayStr = formatLocalDate(today);
  const maxDateStr = formatLocalDate(maxDate);

  dateInput.min = todayStr;
  dateInput.max = maxDateStr;
  dateInput.value = todayStr;

  const currentHour = String(today.getHours()).padStart(2, "0") + ":00";

  timeSelect.innerHTML = "";
  for (let h = 0; h < 24; h++) {
    const value = String(h).padStart(2, "0") + ":00";
    const option = document.createElement("option");
    option.value = value;
    option.textContent = formatDisplayTime(value);
    if (value === currentHour) {
      option.selected = true;
    }
    timeSelect.appendChild(option);
  }
}

function setStep(stepNumber) {
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`stepIndicator${i}`);
    if (!el) continue;
    el.classList.remove("is-active", "is-done");
    el.removeAttribute("aria-current");

    if (i === stepNumber) {
      el.classList.add("is-active");
      el.setAttribute("aria-current", "step");
    } else if (i < stepNumber) {
      el.classList.add("is-done");
    }
  }
}

function showScreen(screenId, stepNumber) {
  document.getElementById("screen1").style.display = "none";
  document.getElementById("screen2").style.display = "none";
  document.getElementById("screen3").style.display = "none";

  document.getElementById(screenId).style.display = "block";
  setStep(stepNumber);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goToscreen1() {
  showScreen("screen1", 1);
}

function goToscreen2(place) {
  selectedPlace = place;
  const label = PLACE_NAMES[place] || place;
  document.getElementById("selectedPlaceLabel").textContent = label;
  document.getElementById("formError").style.display = "none";
  showScreen("screen2", 2);
}

function backToScreen2() {
  showScreen("screen2", 2);
}

function startOver() {
  selectedPlace = "";
  selectedDate = "";
  selectedTime = "";
  initializePickers();
  showScreen("screen1", 1);
}

function handleGetWax(event) {
  event.preventDefault();
  const dateInput = document.getElementById("skiDate");
  const timeSelect = document.getElementById("skiTime");
  const formError = document.getElementById("formError");

  const chosenDate = dateInput.value;
  const chosenTime = timeSelect.value;

  if (!chosenDate || !chosenTime) {
    formError.textContent = "Please choose both a date and a start hour.";
    formError.style.display = "block";
    return;
  }

  if (chosenDate < dateInput.min || chosenDate > dateInput.max) {
    formError.textContent = "Please select a date within the next 7 days.";
    formError.style.display = "block";
    return;
  }

  formError.style.display = "none";
  selectedDate = chosenDate;
  selectedTime = chosenTime;
  goToscreen3();
}

function goToscreen3() {
  const placeText = PLACE_NAMES[selectedPlace] || selectedPlace;
  const dateText = formatDisplayDate(selectedDate);
  const timeText = formatDisplayTime(selectedTime).split(" (")[0];

  document.getElementById(
    "tripSummary"
  ).textContent = `${placeText} · ${dateText} · ${timeText}`;

  showScreen("screen3", 3);
  doAction();
}

function retryAction() {
  doAction();
}

function getSwatchClass(waxName) {
  const text = waxName.toLowerCase().replace(/\s*\/\s*/g, "/");
  if (text.includes("red silver")) return "swatch-red-silver";
  if (text.includes("blue/red")) return "swatch-blue-red";
  if (text.includes("red/yellow")) return "swatch-red-yellow";
  if (text.includes("light blue")) return "swatch-light-blue";
  if (text.includes("blue extra")) return "swatch-blue-extra";
  if (text.includes("x-cold") || text.includes("polar")) return "swatch-polar";
  if (text.includes("black")) return "swatch-black";
  if (text.includes("green")) return "swatch-green";
  if (text.includes("blue")) return "swatch-blue";
  if (text.includes("violet") || text.includes("purple")) return "swatch-violet";
  if (text.includes("red")) return "swatch-red";
  if (text.includes("yellow")) return "swatch-yellow";
  if (text.includes("orange")) return "swatch-orange";
  if (text.includes("pink")) return "swatch-pink";
  if (text.includes("silver")) return "swatch-silver";
  if (text.includes("white")) return "swatch-white";
  if (text.includes("gold")) return "swatch-gold";
  return "swatch-default";
}

function parseSingleWaxItem(rawItem) {
  const cleaned = rawItem.trim();
  if (!cleaned) return null;

  const parenMatch = cleaned.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  if (parenMatch) {
    const waxText = parenMatch[1]
      .trim()
      .replace(/\//g, " / ")
      .replace(/\b\w/g, (ch) => ch.toUpperCase())
      .replace(/\bOr\b/g, "or");
    const brandRaw = parenMatch[2].trim();
    const brand =
      brandRaw.charAt(0).toUpperCase() + brandRaw.slice(1).toLowerCase();
    return { brand, wax: waxText };
  }

  const twoWordBrandMatch = cleaned.match(/^(Fast Wax|Green Ice)\s+(.+)$/i);
  if (twoWordBrandMatch) {
    return {
      brand: twoWordBrandMatch[1].trim(),
      wax: twoWordBrandMatch[2].trim(),
    };
  }

  const firstSpace = cleaned.indexOf(" ");
  if (firstSpace > 0) {
    return {
      brand: cleaned.slice(0, firstSpace).trim(),
      wax: cleaned.slice(firstSpace + 1).trim(),
    };
  }

  return { brand: "", wax: cleaned };
}

function parseRecommendationString(recommendationText) {
  const glideEntries = [];
  const kickEntries = [];

  const segments = recommendationText
    .split(/(?=\b(?:Glide|Kick)\s*:)/i)
    .map((s) => s.trim())
    .filter(Boolean);

  segments.forEach((segment) => {
    const match = segment.match(/^(Glide|Kick)\s*:\s*(.+)$/i);
    if (!match) return;

    const category = match[1].toLowerCase();
    const body = match[2].replace(/,\s*$/, "").trim();

    body
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .forEach((item) => {
        const parsed = parseSingleWaxItem(item);
        if (!parsed) return;
        if (category === "glide") {
          glideEntries.push(parsed);
        } else {
          kickEntries.push(parsed);
        }
      });
  });

  return { glideEntries, kickEntries };
}

function renderBrandList(containerId, entries, emptyMessage) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  if (entries.length === 0) {
    const emptyEl = document.createElement("p");
    emptyEl.className = "empty-card-note";
    emptyEl.textContent = emptyMessage;
    container.appendChild(emptyEl);
    return;
  }

  entries.forEach(({ brand, wax }) => {
    const row = document.createElement("div");
    row.className = "brand-row-card";

    const swatch = document.createElement("span");
    swatch.className = `wax-swatch ${getSwatchClass(wax)}`;
    swatch.setAttribute("aria-hidden", "true");

    const info = document.createElement("div");
    info.className = "brand-info";

    if (brand) {
      const brandEl = document.createElement("span");
      brandEl.className = "brand-label";
      brandEl.textContent = brand;
      info.appendChild(brandEl);
    }

    const waxEl = document.createElement("span");
    waxEl.className = "wax-value";
    waxEl.textContent = wax;
    info.appendChild(waxEl);

    row.appendChild(swatch);
    row.appendChild(info);
    container.appendChild(row);
  });
}

function updateCardDescriptions(glideCount, kickCount) {
  const glideDesc = document.getElementById("glideDesc");
  const kickDesc = document.getElementById("kickDesc");

  const glideSuffix =
    glideCount > 0
      ? ` · ${glideCount} ${glideCount === 1 ? "option" : "options"}`
      : "";
  const kickSuffix =
    kickCount > 0
      ? ` · ${kickCount} ${kickCount === 1 ? "option" : "options"}`
      : "";

  if (glideDesc) {
    glideDesc.textContent = `Tip & tail zones${glideSuffix}`;
  }
  if (kickDesc) {
    kickDesc.textContent = `Center grip zone${kickSuffix}`;
  }
}

function renderRecommendation(recommendationText) {
  const waxResults = document.getElementById("waxResults");
  const fallbackBox = document.getElementById("fallbackBox");
  const fallbackText = document.getElementById("fallbackText");

  const { glideEntries, kickEntries } =
    parseRecommendationString(recommendationText);

  if (glideEntries.length > 0 || kickEntries.length > 0) {
    renderBrandList(
      "glideList",
      glideEntries,
      "No glide wax matched for this snow temperature."
    );
    renderBrandList(
      "kickList",
      kickEntries,
      "No kick wax matched for this snow temperature."
    );
    updateCardDescriptions(glideEntries.length, kickEntries.length);

    fallbackBox.style.display = "none";
    waxResults.style.display = "grid";
  } else {
    waxResults.style.display = "none";
    fallbackText.textContent = recommendationText;
    fallbackBox.style.display = "block";
  }
}

async function doAction() {
  const loadingBox = document.getElementById("loadingBox");
  const outputEl = document.getElementById("Output");
  const errorBox = document.getElementById("errorBox");
  const errorMessage = document.getElementById("errorMessage");
  const waxResults = document.getElementById("waxResults");
  const fallbackBox = document.getElementById("fallbackBox");

  loadingBox.style.display = "block";
  outputEl.textContent = "Loading...";
  errorBox.style.display = "none";
  waxResults.style.display = "none";
  fallbackBox.style.display = "none";

  const url = `${API_URL}?place=${encodeURIComponent(
    selectedPlace
  )}&date=${encodeURIComponent(selectedDate)}&time=${encodeURIComponent(
    selectedTime
  )}`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }
    const data = await response.json();

    if (!data || !data.recommendation) {
      throw new Error("No wax recommendation received.");
    }

    loadingBox.style.display = "none";
    renderRecommendation(data.recommendation);
  } catch (err) {
    loadingBox.style.display = "none";
    errorMessage.textContent =
      "Unable to reach the wax forecast server right now.";
    errorBox.style.display = "block";
  }
}

document.addEventListener("DOMContentLoaded", initializePickers);
