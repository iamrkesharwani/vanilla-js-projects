// Selectors: Inputs
const firstInput = document.getElementById('num1');
const secondInput = document.getElementById('num2');

// Selectors: Operators
const opAdd = document.getElementById('op-add');
const opSubtract = document.getElementById('op-subtract');
const opMultiply = document.getElementById('op-multiply');
const opDivide = document.getElementById('op-divide');

// Selectors: Control Buttons
const calculateBtn = document.getElementById('calculate-btn');
const clearBtn = document.getElementById('clear-btn');

// Selectors: Output & Error Display
const resultContainer = document.getElementById('result-container');
const resultDisplay = document.getElementById('result');
const errorContainer = document.getElementById('error-container');
const errorMessage = document.getElementById('error-message');

// State
let operator = '';
let calculationResult = '';

// Events: Operator Selection
opAdd.addEventListener('click', () => (operator = '+'));
opSubtract.addEventListener('click', () => (operator = '-'));
opMultiply.addEventListener('click', () => (operator = '*'));
opDivide.addEventListener('click', () => (operator = '/'));

// Events: Execute Calculation
calculateBtn.addEventListener('click', () => {
  const firstStr = firstInput.value.trim();
  const secondStr = secondInput.value.trim();

  if (!firstStr || !secondStr) {
    return showError('Enter both the numbers.');
  }

  if (!isValidNumber(firstStr) || !isValidNumber(secondStr)) {
    return showError('Enter valid numbers.');
  }

  const firstNum = parseFloat(firstStr);
  const secondNum = parseFloat(secondStr);

  if (!operator) {
    return showError('Select an operator.');
  }

  if (secondNum === 0 && operator === '/') {
    return showError('Division by zero is not allowed.');
  }

  switch (operator) {
    case '+':
      calculationResult = firstNum + secondNum;
      break;
    case '-':
      calculationResult = firstNum - secondNum;
      break;
    case '*':
      calculationResult = firstNum * secondNum;
      break;
    case '/':
      calculationResult = firstNum / secondNum;
      break;
    default:
      break;
  }

  showResult(calculationResult);
});

// Events: Reset App State
clearBtn.addEventListener('click', () => {
  firstInput.value = '';
  secondInput.value = '';
  operator = '';
  calculationResult = '';

  resultContainer.classList.add('hidden');
  errorContainer.classList.add('hidden');
});

// Helper: Regex validation for numbers
function isValidNumber(str) {
  return /^-?\d*\.?\d+$/.test(str.trim());
}

// Helper: UI Error update
function showError(message) {
  errorMessage.textContent = message;
  errorContainer.classList.remove('hidden');
  resultContainer.classList.add('hidden');
}

// Helper: UI Result update
function showResult(value) {
  resultDisplay.textContent = value;
  resultContainer.classList.remove('hidden');
  errorContainer.classList.add('hidden');
}
