// Selectors: Inputs & Controls
const inputTemp = document.getElementById('inputTemp');
const fromUnit = document.getElementById('fromUnit');
const toUnit = document.getElementById('toUnit');
const swapBtn = document.getElementById('swapBtn');
const convertBtn = document.getElementById('convertBtn');
const resetBtn = document.getElementById('resetBtn');

// Selectors: Output & Validation
const resultContainer = document.getElementById('result-container');
const result = document.getElementById('result');
const validationMsg = document.getElementById('validationMsg');

// Constants for Unit values
const C = 'celsius';
const F = 'fahrenheit';
const K = 'kelvin';

// Logic: Calculate temperature conversions
function convertTemperatures(value, from, to) {
  if (from === to) return value;

  if (from === C && to === F) return value * 1.8 + 32;
  if (from === C && to === K) return value + 273.15;

  if (from === F && to === C) return (value - 32) / 1.8;
  if (from === F && to === K) return (value - 32) / 1.8 + 273.15;

  if (from === K && to === C) return value - 273.15;
  if (from === K && to === F) return (value - 273.15) * 1.8 + 32;
}

// UI Helper: Show error message
function showValidation() {
  validationMsg.classList.remove('hidden');
  resultContainer.classList.add('hidden');
}

// UI Helper: Display calculation result
function showResult(res) {
  result.textContent = res;
  resultContainer.classList.remove('hidden');
  validationMsg.classList.add('hidden');
}

// Event Listener: Trigger conversion
convertBtn.addEventListener('click', () => {
  const value = parseFloat(inputTemp.value.trim());

  if (isNaN(value)) {
    showValidation();
    inputTemp.focus();
    return;
  }

  const from = fromUnit.value;
  const to = toUnit.value;

  const finalValue = convertTemperatures(value, from, to);

  let symbol = '';
  if (to === C) symbol = '°C';
  if (to === F) symbol = '°F';
  if (to === K) symbol = 'K';

  showResult(finalValue.toFixed(2) + ' ' + symbol);
});

// Event Listener: Swap units
swapBtn.addEventListener('click', () => {
  const temp = fromUnit.value;
  fromUnit.value = toUnit.value;
  toUnit.value = temp;
});

// Event Listener: Reset form
resetBtn.addEventListener('click', () => {
  inputTemp.value = '';
  result.textContent = '---';
  validationMsg.classList.add('hidden');
  resultContainer.classList.remove('hidden');
  inputTemp.focus();
});
