const form = document.querySelector("#sensi-form");
const phoneInput = document.querySelector("#phone-model");
const includeDpi = document.querySelector("#include-dpi");
const generateButton = document.querySelector("#generate-button");
const loading = document.querySelector("#loading");
const loadingMessage = document.querySelector("#loading-message");
const result = document.querySelector("#result");
const resetButton = document.querySelector("#reset-button");

const loadingSteps = [
  "Lendo o modelo do celular",
  "Calculando a sensibilidade",
  "Ajustando o botão de tiro"
];

// A ordem é importante: a primeira expressão correspondente será utilizada.
const profiles = [
  { pattern: /iphone.*(pro max|plus)/i, values: [150, 76, 114, 42] },
  { pattern: /iphone ?(1[4-9])/i, values: [157, 80, 116, 44] },
  { pattern: /iphone ?(1[23])/i, values: [163, 82, 118, 45] },
  { pattern: /iphone/i, values: [170, 85, 120, 46] },
  { pattern: /s2\d|poco ?f|ultra|edge/i, values: [154, 78, 114, 43] },
  { pattern: /a5\d|poco ?x/i, values: [161, 81, 116, 45] },
  { pattern: /a3\d|g8\d/i, values: [167, 84, 118, 45] },
  { pattern: /a2\d|g5\d|note/i, values: [174, 87, 120, 46] },
  { pattern: /a1\d|g[23]\d/i, values: [182, 91, 122, 47] },
  { pattern: /a0\d|g0\d|redmi|moto ?e/i, values: [192, 95, 125, 48] }
];

let stepInterval = null;
let generationTimeout = null;

function findProfile(model) {
  const profile = profiles.find((item) => item.pattern.test(model));

  if (profile) {
    return { values: profile.values, recognized: true };
  }

  return { values: [175, 88, 120, 47], recognized: false };
}

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

function clearTimers() {
  window.clearInterval(stepInterval);
  window.clearTimeout(generationTimeout);
  stepInterval = null;
  generationTimeout = null;
}

function showResult(model) {
  const { values, recognized } = findProfile(model);
  const [general, awm, look, fire] = values;

  setText("result-model", model);
  setText("general-value", general);
  setText("awm-value", awm);
  setText("look-value", look);
  setText("fire-value", `${fire}%`);
  setText("red-dot-value", general - 8);
  setText("scope-2x-value", general - 16);
  setText("scope-4x-value", general - 22);

  const warning = document.querySelector("#profile-warning");
  warning.classList.toggle("hidden", recognized);
  warning.textContent = recognized
    ? ""
    : "Modelo não reconhecido. Foi utilizado um perfil intermediário como ponto de partida.";

  const dpiCard = document.querySelector("#dpi-card");
  const dpiNote = document.querySelector("#dpi-note");
  dpiCard.classList.add("hidden");
  dpiNote.classList.add("hidden");
  dpiNote.textContent = "";

  if (includeDpi.checked) {
    dpiCard.classList.remove("hidden");

    if (/iphone|ipad/i.test(model)) {
      setText("dpi-label", "DPI");
      setText("dpi-value", "N/A");
      dpiNote.textContent = "No iPhone ou iPad, não é possível alterar o DPI (menor largura) como nos aparelhos Android.";
      dpiNote.classList.remove("hidden");
    } else {
      const dpi = general >= 180 ? 480 : general >= 165 ? 450 : 420;
      setText("dpi-label", "DPI (MENOR LARGURA)");
      setText("dpi-value", dpi);
      dpiNote.textContent = "Para alterar: Opções do desenvolvedor > Menor largura. Anote o valor original antes de mudar. Essa configuração altera o tamanho de textos, ícones e outros elementos de toda a tela.";
      dpiNote.classList.remove("hidden");
    }
  }

  loading.classList.add("hidden");
  loading.setAttribute("aria-hidden", "true");
  result.classList.remove("hidden");
  generateButton.disabled = false;
  generateButton.textContent = "GERAR SENSIBILIDADE ↗";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const model = phoneInput.value.trim();

  if (!model) {
    phoneInput.focus();
    return;
  }

  clearTimers();
  result.classList.add("hidden");
  loading.classList.remove("hidden");
  loading.setAttribute("aria-hidden", "false");
  generateButton.disabled = true;
  generateButton.textContent = "GERANDO...";

  let currentStep = 0;
  loadingMessage.textContent = loadingSteps[currentStep];

  stepInterval = window.setInterval(() => {
    currentStep = (currentStep + 1) % loadingSteps.length;
    loadingMessage.textContent = loadingSteps[currentStep];
  }, 900);

  generationTimeout = window.setTimeout(() => {
    clearTimers();
    showResult(model);
  }, 2700);
});

resetButton.addEventListener("click", () => {
  clearTimers();
  result.classList.add("hidden");
  loading.classList.add("hidden");
  generateButton.disabled = false;
  generateButton.textContent = "GERAR SENSIBILIDADE ↗";
  phoneInput.focus();
});

phoneInput.addEventListener("input", () => {
  if (!result.classList.contains("hidden")) {
    result.classList.add("hidden");
  }
});
