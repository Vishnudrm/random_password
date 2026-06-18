const inputSlider = document.getElementById("inputSlider");
const lengthInput = document.getElementById("lengthInput");
const sliderFill = document.getElementById("sliderFill");
const passText = document.getElementById("passText");
const outputBox = document.getElementById("outputBox");
const lowercaseEl = document.getElementById("lowercase");
const uppercaseEl = document.getElementById("uppercase");
const numbersEl = document.getElementById("numbers");
const symbolsEl = document.getElementById("symbols");
const genBtn = document.getElementById("genBtn");
const copyBtn = document.getElementById("copyBtn");
const copyIcon = document.getElementById("copyIcon");
const dots = [document.getElementById("dot1"), document.getElementById("dot2"), document.getElementById("dot3"), document.getElementById("dot4")];
const strengthText = document.getElementById("strengthText");
const stepDown = document.getElementById("stepDown");
const stepUp = document.getElementById("stepUp");

const tiles = {
  lc: document.getElementById("tile-lc"),
  uc: document.getElementById("tile-uc"),
  num: document.getElementById("tile-num"),
  sym: document.getElementById("tile-sym"),
};

const LC = "abcdefghijklmnopqrstuvwxyz";
const UC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUM = "0123456789";
const SYM = "!@#$%^&*()_+-=[]{}|;':\",./<>?";

const checkSVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
const copySVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;

function updateTileStates() {
  tiles.lc.classList.toggle("active", lowercaseEl.checked);
  tiles.uc.classList.toggle("active", uppercaseEl.checked);
  tiles.num.classList.toggle("active", numbersEl.checked);
  tiles.sym.classList.toggle("active", symbolsEl.checked);
}

function syncSlider(val) {
  const min = parseInt(inputSlider.min);
  const max = parseInt(inputSlider.max);
  const clamped = Math.min(max, Math.max(min, parseInt(val) || min));
  inputSlider.value = clamped;
  lengthInput.value = clamped;
  const pct = ((clamped - min) / (max - min)) * 100;
  sliderFill.style.width = pct + "%";
}

function updateStrength(password) {
  let score = 0;
  const l = password.length;
  if (l >= 8) score++;
  if (l >= 16) score++;
  if (l >= 24) score++;
  if (l >= 40) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score = Math.max(score, 1);
  if (/[0-9]/.test(password)) score = Math.min(4, score + 0.5);
  if (/[^a-zA-Z0-9]/.test(password)) score = Math.min(4, score + 0.5);

  score = Math.round(Math.min(4, score));
  if (l < 6) score = 1;

  const level = score <= 1 ? "weak" : score <= 2 ? "medium" : "strong";
  const labels = { weak: "Weak", medium: "Fair", strong: "Strong" };
  const activeDots = score <= 1 ? 1 : score <= 2 ? 2 : score <= 3 ? 3 : 4;

  dots.forEach((d, i) => {
    d.className = "dot";
    if (i < activeDots) d.classList.add(level);
  });

  strengthText.className = "strength-text " + level;
  strengthText.textContent = labels[level];
}

function generatePassword() {
  let chars = "";
  chars += lowercaseEl.checked ? LC : "";
  chars += uppercaseEl.checked ? UC : "";
  chars += numbersEl.checked ? NUM : "";
  chars += symbolsEl.checked ? SYM : "";

  if (!chars) {
    passText.textContent = "Select at least one option";
    passText.className = "pass-text placeholder";
    outputBox.classList.remove("has-pass");
    dots.forEach(d => d.className = "dot");
    strengthText.textContent = "—";
    strengthText.className = "strength-text";
    return;
  }

  const len = parseInt(inputSlider.value);
  let pw = "";
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  for (let i = 0; i < len; i++) {
    pw += chars[arr[i] % chars.length];
  }

  passText.textContent = pw;
  passText.className = "pass-text";
  outputBox.classList.add("has-pass");
  updateStrength(pw);
}

inputSlider.addEventListener("input", () => {
  syncSlider(inputSlider.value);
  generatePassword();
});

lengthInput.addEventListener("input", () => {
  syncSlider(lengthInput.value);
  generatePassword();
});

lengthInput.addEventListener("blur", () => {
  syncSlider(lengthInput.value);
});

stepDown.addEventListener("click", () => {
  syncSlider(parseInt(inputSlider.value) - 1);
  generatePassword();
});

stepUp.addEventListener("click", () => {
  syncSlider(parseInt(inputSlider.value) + 1);
  generatePassword();
});

[lowercaseEl, uppercaseEl, numbersEl, symbolsEl].forEach(el => {
  el.addEventListener("change", () => {
    updateTileStates();
    generatePassword();
  });
});

Object.values(tiles).forEach(tile => {
  tile.addEventListener("click", () => {
    updateTileStates();
  });
});

genBtn.addEventListener("click", generatePassword);

let copyTimeout;
copyBtn.addEventListener("click", () => {
  const pw = passText.textContent;
  if (!pw || passText.classList.contains("placeholder")) return;
  navigator.clipboard.writeText(pw).then(() => {
    copyIcon.innerHTML = checkSVG;
    copyBtn.classList.add("done");
    clearTimeout(copyTimeout);
    copyTimeout = setTimeout(() => {
      copyIcon.innerHTML = copySVG;
      copyBtn.classList.remove("done");
    }, 2500);
  });
});

syncSlider(12);
updateTileStates();
generatePassword();