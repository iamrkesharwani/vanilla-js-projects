// DOM Elements
const billAmount = document.getElementById('billAmount'),
  tip15 = document.getElementById('tip15'),
  tip18 = document.getElementById('tip18'),
  tip20 = document.getElementById('tip20'),
  customTip = document.getElementById('customTip'),
  numPeople = document.getElementById('numPeople'),
  calculateBtn = document.getElementById('calculateBtn'),
  resetBtn = document.getElementById('resetBtn'),
  tipAmount = document.getElementById('tipAmount'),
  totalBill = document.getElementById('totalBill'),
  perPerson = document.getElementById('perPerson');

// State variables
let percentage = 0;
const tipButtons = [tip15, tip18, tip20];

// Update visual state of tip buttons
function setActive(button) {
  tipButtons.map((btn) => {
    btn.classList.remove('bg-rose-600', 'border-rose-500');
    btn.classList.add('bg-gray-800', 'border-gray-700');
  });

  button.classList.remove('bg-gray-800', 'border-gray-700');
  button.classList.add('bg-rose-600', 'border-rose-500');
}

// Main calculation logic
function calculate() {
  const amount = parseFloat(billAmount.value.trim());
  const numOfPeople = parseInt(numPeople.value.trim());
  const people = !isNaN(numOfPeople) && numOfPeople > 0 ? numOfPeople : 1;

  const custom = parseFloat(customTip.value.trim());
  const tipPercent = !isNaN(custom) ? custom : percentage;

  if (isNaN(amount) || amount <= 0) {
    tipAmount.textContent = '$0.00';
    totalBill.textContent = '$0.00';
    perPerson.textContent = '$0.00';
    return;
  }

  const tipValue = (amount * tipPercent) / 100;
  const total = tipValue + amount;
  const perHead = total / people;

  tipAmount.textContent = `$${tipValue.toFixed(2)}`;
  totalBill.textContent = `$${total.toFixed(2)}`;
  perPerson.textContent = `$${perHead.toFixed(2)}`;
}

// Event listeners for fixed tip buttons
tip15.addEventListener('click', () => {
  percentage = 15;
  setActive(tip15);
  customTip.value = '';
  calculate();
});

tip18.addEventListener('click', () => {
  percentage = 18;
  setActive(tip18);
  customTip.value = '';
  calculate();
});

tip20.addEventListener('click', () => {
  percentage = 20;
  setActive(tip20);
  customTip.value = '';
  calculate();
});

// Reset button state on custom input
customTip.addEventListener('input', () => {
  percentage = 0;
  tipButtons.map((btn) => {
    btn.classList.remove('bg-rose-600', 'border-rose-500');
    btn.classList.add('bg-gray-800', 'border-gray-700');
  });
  calculate();
});

// Event listeners for inputs triggering calculation
calculateBtn.addEventListener('click', calculate);
customTip.addEventListener('input', calculate);
numPeople.addEventListener('input', calculate);

// Reset application state
resetBtn.addEventListener('click', () => {
  billAmount.value = '';
  customTip.value = '';
  numPeople.value = 1;
  percentage = 0;

  tipButtons.map((btn) => {
    btn.classList.remove('bg-rose-600', 'border-rose-500');
    btn.classList.add('bg-gray-800', 'border-gray-700');
  });

  tipAmount.textContent = '$0.00';
  totalBill.textContent = '$0.00';
  perPerson.textContent = '$0.00';
});
