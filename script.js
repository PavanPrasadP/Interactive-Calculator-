const homeView = document.getElementById("home-view");
const detailsView = document.getElementById("details-view");
const countdownView = document.getElementById("countdown-view");
const calculatorView = document.getElementById("calculator-view");
const welcomeForm = document.getElementById("welcome-form");
const nameInput = document.getElementById("name");
const birthdateInput = document.getElementById("birthdate");
const formError = document.getElementById("form-error");
const countdownName = document.getElementById("countdown-name");
const countdownNumber = document.getElementById("countdown-number");
const workspaceName = document.getElementById("workspace-name");
const displayExpression = document.getElementById("display-expression");
const displayValue = document.getElementById("display-value");
const calculatorGrid = document.querySelector(".calculator-grid");

let birthDate = null;
let ageTimer = null;
let countdownTimer = null;
let expression = "";
let justCalculated = false;

function showView(view) {
  homeView.hidden = view !== "home";
  detailsView.hidden = view !== "details";
  countdownView.hidden = view !== "countdown";
  calculatorView.hidden = view !== "calculator";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateNavigation(activePage) {
  document.querySelectorAll(".main-nav a").forEach((link) => {
    if (link.dataset.nav === activePage) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

function openHome() {
  showView("home");
  updateNavigation("home");
}

function openDetails() {
  showView("details");
  updateNavigation("calculator");
  window.setTimeout(() => nameInput.focus(), 200);
}

function openCalculator() {
  if (birthDate) {
    showView("calculator");
    updateNavigation("calculator");
  } else {
    openDetails();
  }
}

document.querySelectorAll("[data-nav='home']").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openHome();
  });
});

document.querySelector("[data-nav='calculator']").addEventListener("click", (event) => {
  event.preventDefault();
  openCalculator();
});

document.querySelector("[data-action='get-started']").addEventListener("click", openDetails);

welcomeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const dateValue = birthdateInput.value;

  if (!name) {
    formError.textContent = "Please enter your full name.";
    nameInput.focus();
    return;
  }

  if (!dateValue) {
    formError.textContent = "Please select your date of birth.";
    birthdateInput.focus();
    return;
  }

  const selectedDate = new Date(`${dateValue}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (Number.isNaN(selectedDate.getTime()) || selectedDate > today) {
    formError.textContent = "Please select a date that is not in the future.";
    birthdateInput.focus();
    return;
  }

  formError.textContent = "";
  birthDate = selectedDate;
  countdownName.textContent = name;
  workspaceName.textContent = name;
  startCountdown();
});

nameInput.addEventListener("input", () => {
  formError.textContent = "";
});

birthdateInput.addEventListener("input", () => {
  formError.textContent = "";
});

function startCountdown() {
  if (countdownTimer) window.clearInterval(countdownTimer);
  if (ageTimer) window.clearInterval(ageTimer);
  ageTimer = null;

  showView("countdown");
  updateNavigation("");
  let count = 3;
  renderCountdownNumber(count);

  countdownTimer = window.setInterval(() => {
    count -= 1;
    if (count > 0) {
      renderCountdownNumber(count);
      return;
    }

    window.clearInterval(countdownTimer);
    countdownTimer = null;
    showView("calculator");
    updateNavigation("calculator");
    updateAge();
    ageTimer = window.setInterval(updateAge, 1000);
  }, 900);
}

function renderCountdownNumber(value) {
  countdownNumber.textContent = value;
  countdownNumber.style.animation = "none";
  void countdownNumber.offsetWidth;
  countdownNumber.style.animation = "count-in 700ms ease both";
}

function updateAge() {
  if (!birthDate) return;

  const now = new Date();
  let years = now.getFullYear() - birthDate.getFullYear();
  const anniversary = new Date(
    now.getFullYear(),
    birthDate.getMonth(),
    birthDate.getDate()
  );
  if (now < anniversary) years -= 1;

  const elapsedSeconds = Math.max(0, Math.floor((now.getTime() - birthDate.getTime()) / 1000));
  const days = Math.floor(elapsedSeconds / 86400);
  const hours = Math.floor((elapsedSeconds % 86400) / 3600);
  const minutes = Math.floor((elapsedSeconds % 3600) / 60);
  const seconds = elapsedSeconds % 60;

  document.getElementById("age-years").textContent = years.toLocaleString();
  document.getElementById("age-days").textContent = days.toLocaleString();
  document.getElementById("age-hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("age-minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("age-seconds").textContent = String(seconds).padStart(2, "0");
}

document.getElementById("change-user-button").addEventListener("click", () => {
  if (ageTimer) window.clearInterval(ageTimer);
  if (countdownTimer) window.clearInterval(countdownTimer);
  ageTimer = null;
  countdownTimer = null;
  birthDate = null;
  welcomeForm.reset();
  formError.textContent = "";
  clearCalculator();
  openDetails();
});

function formatExpression(value) {
  return value
    .replaceAll("*", " × ")
    .replaceAll("/", " ÷ ")
    .replaceAll("-", " − ")
    .replaceAll("+", " + ");
}

function updateCalculatorDisplay() {
  displayExpression.textContent = expression ? formatExpression(expression) : "\u00A0";

  if (!expression) {
    displayValue.textContent = "0";
    return;
  }

  const currentNumber = expression.match(/(\d*\.?\d+)$/);
  displayValue.textContent = currentNumber ? currentNumber[1] : expression;
}

function clearCalculator() {
  expression = "";
  justCalculated = false;
  updateCalculatorDisplay();
}

function appendValue(value) {
  if (justCalculated && !["+", "-", "*", "/"].includes(value)) {
    expression = "";
    updateCalculatorDisplay();
  }
  justCalculated = false;

  const isOperator = ["+", "-", "*", "/"].includes(value);
  const lastCharacter = expression.slice(-1);

  if (isOperator) {
    if (!expression) {
      if (value === "-") expression = "-";
      else return;
    } else if (["+", "-", "*", "/"].includes(lastCharacter)) {
      const previousCharacter = expression.slice(-2, -1);
      const isUnaryMinus = value === "-" && ["*", "/", "+"].includes(lastCharacter);
      if (isUnaryMinus) {
        expression += value;
      } else if (lastCharacter === "-" && ["*", "/", "+"].includes(previousCharacter)) {
        expression = expression.slice(0, -2) + value;
      } else {
        expression = expression.slice(0, -1) + value;
      }
    } else {
      expression += value;
    }
  } else if (value === ".") {
    const currentNumber = expression.match(/(\d*\.?\d*)$/);
    if (currentNumber && currentNumber[1].includes(".")) return;
    if (!expression || ["+", "-", "*", "/"].includes(lastCharacter)) {
      expression += "0.";
    } else {
      expression += ".";
    }
  } else {
    expression += value;
  }

  updateCalculatorDisplay();
}

function backspace() {
  if (justCalculated) {
    clearCalculator();
    return;
  }

  expression = expression.slice(0, -1);
  updateCalculatorDisplay();
}

function evaluateExpression(source) {
  const tokens = source.match(/(?:\d+\.?\d*|\.\d+)|[+\-*/]/g);
  if (!tokens || tokens.join("") !== source) {
    throw new Error("Invalid expression");
  }

  let position = 0;

  function parseNumber() {
    const token = tokens[position];
    if (!token || !/^(?:\d+\.?\d*|\.\d+)$/.test(token)) {
      throw new Error("Expected a number");
    }
    position += 1;
    return Number(token);
  }

  function parseUnary() {
    if (tokens[position] === "+") {
      position += 1;
      return parseUnary();
    }
    if (tokens[position] === "-") {
      position += 1;
      return -parseUnary();
    }
    return parseNumber();
  }

  function parseProduct() {
    let result = parseUnary();
    while (tokens[position] === "*" || tokens[position] === "/") {
      const operator = tokens[position];
      position += 1;
      const next = parseUnary();
      result = operator === "*" ? result * next : result / next;
    }
    return result;
  }

  function parseSum() {
    let result = parseProduct();
    while (tokens[position] === "+" || tokens[position] === "-") {
      const operator = tokens[position];
      position += 1;
      const next = parseProduct();
      result = operator === "+" ? result + next : result - next;
    }
    return result;
  }

  const result = parseSum();
  if (position !== tokens.length || !Number.isFinite(result)) {
    throw new Error("Invalid result");
  }
  return result;
}

function calculate() {
  if (!expression || /[+\-*/.]$/.test(expression)) return;

  try {
    const result = evaluateExpression(expression);
    const formatted = Number.isInteger(result)
      ? String(result)
      : String(Number(result.toFixed(10)));

    displayExpression.textContent = `${formatExpression(expression)} =`;
    displayValue.textContent = formatted;
    expression = formatted;
    justCalculated = true;
  } catch {
    displayExpression.textContent = "Unable to calculate";
    displayValue.textContent = "Error";
    expression = "";
    justCalculated = true;
  }
}

calculatorGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.action === "clear") {
    clearCalculator();
  } else if (button.dataset.action === "backspace") {
    backspace();
  } else if (button.dataset.action === "equals") {
    calculate();
  } else if (button.dataset.value) {
    appendValue(button.dataset.value);
  }
});

document.addEventListener("keydown", (event) => {
  if (calculatorView.hidden) return;

  if (/^[0-9.]$/.test(event.key)) {
    appendValue(event.key);
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    appendValue(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculate();
  } else if (event.key === "Backspace" || event.key === "Delete") {
    event.preventDefault();
    backspace();
  } else if (event.key === "Escape") {
    clearCalculator();
  }
});

const today = new Date();
birthdateInput.max = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

updateNavigation("home");
updateCalculatorDisplay();
