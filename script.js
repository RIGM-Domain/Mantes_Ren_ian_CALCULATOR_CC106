const display = document.getElementById("display");
const warning = document.getElementById("warning");
const historyList = document.getElementById("historyList");
const themeToggle = document.getElementById("themeToggle");

const INPUT_LIMIT = 20;
let history = [];
let lastAction = "input"; // track last button type (input or equals)

// ===== Load saved theme =====
document.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "light") {
    document.body.classList.add("light-mode");
    themeToggle.textContent = "☀️";
  } else {
    themeToggle.textContent = "🌙";
  }
});

// ===== Toggle theme =====
function toggleTheme() {
  document.body.classList.toggle("light-mode");
  const isLight = document.body.classList.contains("light-mode");
  themeToggle.textContent = isLight ? "☀️" : "🌙";
  localStorage.setItem("theme", isLight ? "light" : "dark");
}

// ===== Append Value =====
function appendValue(value) {
  let rawValue = display.value.replace(/,/g, "");

  // If previous action was "=" and new input is a number → start new
  if (lastAction === "equals" && /[0-9.]/.test(value)) {
    display.value = value;
    lastAction = "input";
    warning.textContent = "";
    return;
  }

  // Prevent leading zero like 02
  if (rawValue === "0" && /[0-9]/.test(value)) {
    display.value = value;
    warning.textContent = "";
    return;
  }

  // Input limit check
  if (rawValue.length >= INPUT_LIMIT) {
    warning.textContent = "Input limit reached!";
    return;
  }

  display.value = formatWithCommas(rawValue + value);
  warning.textContent = "";
  lastAction = "input";
}

// ===== Delete last character =====
function deleteLast() {
  let rawValue = display.value.replace(/,/g, "");
  rawValue = rawValue.slice(0, -1);
  display.value = formatWithCommas(rawValue);
  warning.textContent = "";
  lastAction = "input";
}

// ===== Clear display =====
function clearDisplay() {
  display.value = "";
  warning.textContent = "";
  lastAction = "input";
}

// ===== Format numbers with commas =====
function formatWithCommas(value) {
  if (/^[\d.]+$/.test(value)) {
    const parts = value.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join(".");
  }
  return value;
}

// ===== Handle Percentages =====
function processPercent(expression) {
  // Convert "number%" → "(number/100)"
  expression = expression.replace(/(\d+(\.\d+)?)%/g, "($1/100)");

  // Handle "A + B%" → "A + (A * B / 100)"
  expression = expression.replace(
    /(\d+(\.\d+)?)([\+\-])(\d+(\.\d+)?)%/g,
    "($1$3($1*$4/100))"
  );

  // Handle "A * B%" or "A / B%"
  expression = expression.replace(
    /(\d+(\.\d+)?)([\*\/])(\d+(\.\d+)?)%/g,
    "($1$3($4/100))"
  );

  return expression;
}

// ===== Calculate =====
function calculate() {
  try {
    let expression = display.value.replace(/,/g, "");
    expression = processPercent(expression);

    const result = eval(expression);
    if (isNaN(result)) throw new Error("Invalid");

    const formattedResult = formatWithCommas(result.toString());
    addToHistory(display.value, formattedResult);
    display.value = formattedResult;
    warning.textContent = "";
    lastAction = "equals"; // Mark last action
  } catch {
    warning.textContent = "Invalid expression!";
  }
}

// ===== Add to History (10 entries max) =====
function addToHistory(expression, result) {
  const item = `${expression} = ${result}`;
  history.unshift(item);
  if (history.length > 10) history.pop();
  historyList.innerHTML = history.map(h => `<li>${h}</li>`).join("");
}
