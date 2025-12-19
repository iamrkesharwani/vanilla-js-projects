/* 1. SELECTORS & DOM ELEMENTS */

// Form & Inputs
const transactionForm = document.getElementById('transactionForm');
const description = document.getElementById('description');
const amount = document.getElementById('amount');
const category = document.getElementById('category');
const date = document.getElementById('date');

// Buttons
const incomeBtn = document.getElementById('incomeBtn');
const expenseBtn = document.getElementById('expenseBtn');
const submitBtn = document.getElementById('submitBtn');

// Display Stats
const balanceValue = document.getElementById('balanceValue');
const incomeValue = document.getElementById('incomeValue');
const expenseValue = document.getElementById('expenseValue');
const transactionCount = document.getElementById('transactionCount');

// List & Containers
const transactionList = document.getElementById('transactionList');
const transactionContainer = document.getElementById('transactionContainer');
const emptyState = document.getElementById('emptyState');

/* 2. STATE & INITIALIZATION */
let trans = loadTransactions();
let isIncome = true;
let typeSelected = false;

// Initial Render
renderTrans();

/* 3. EVENT LISTENERS */

// --- Toggle Transaction Type ---
incomeBtn.addEventListener('click', () => {
  isIncome = true;
  typeSelected = true;
});

expenseBtn.addEventListener('click', () => {
  isIncome = false;
  typeSelected = true;
});

// --- Handle Form Submission ---
transactionForm.addEventListener('submit', (e) => {
  e.preventDefault();

  if (!checkFormValues()) return;

  const tran = {
    id: Date.now(),
    desc: description.value.trim(),
    amount: parseFloat(amount.value.trim()),
    category: category.value,
    date: date.value.trim(),
    income: isIncome,
  };

  trans.push(tran);
  updateSummary(tran);
  saveTransactions();
  updateUI();
  transactionForm.reset();
});

// --- Handle Delete (Event Delegation) ---
transactionList.addEventListener('click', (e) => {
  if (!e.target.closest('#delete-btn')) return;

  const card = e.target.closest('#transaction-card');
  const id = Number(card.dataset.id);

  trans = trans.filter((t) => t.id !== id);
  saveTransactions();
  renderTrans();
});

/* 4. DOM RENDERING LOGIC */

// Render all transactions
function renderTrans() {
  transactionList.innerHTML = '';
  trans.forEach((tran) => {
    updateSummary(tran);
  });
  updateUI();
}

// Create and append a single transaction card
function updateSummary(tran) {
  const incExp = tran.income ? '+' : '-';
  const amountClasses = tran.income ? 'text-green-400' : 'text-red-400';
  const formatDate = formatDateInput(tran.date);
  const formatCategory = firstLetterCap(tran.category);
  const formatAmount = `${incExp}₹${tran.amount}`;
  const formatName = tran.desc.toUpperCase();

  const newTran = document.createElement('div');
  newTran.innerHTML = `
  <div
    id="transaction-card"
    data-id="${tran.id}"
    class="gradient-border rounded-xl w-full bg-slate-800 py-2 px-4 hover:bg-slate-800/30 transition group"
  >
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4 flex-1">
        <div class="flex-1">
          <h3 id="transaction-title" class="text-white font-medium">${formatName}</h3>
          <div class="flex items-center gap-3 text-sm">
            <span id="transaction-type" class="text-slate-400">${formatCategory}</span>
            <span class="text-slate-600">•</span>
            <span id="transaction-date" class="text-slate-400">${formatDate}</span>
          </div>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <span id="transaction-amount" class="${amountClasses} font-bold text-lg">${formatAmount}</span>
        <button
          id="delete-btn"
          class="opacity-0 group-hover:opacity-100 bg-red-500/20 hover:bg-red-500/30 text-red-400 w-8 h-8 rounded-lg transition flex items-center justify-center"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>
    </div>
  </div>
  `;
  transactionList.append(newTran);
}

// Master UI Update (Stats & Empty State)
function updateUI() {
  updateCount();
  handleEmptyState();
  updateBalance();
  updateExpense();
  updateIncome();
}

function updateCount() {
  transactionCount.textContent = trans.length;
}

function handleEmptyState() {
  if (trans.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
  }
}

/* 5. FINANCIAL CALCULATIONS */

function updateBalance() {
  const finalBalance = trans.reduce((prev, curr) => {
    return curr.income ? prev + curr.amount : prev - curr.amount;
  }, 0);

  balanceValue.textContent = `₹${finalBalance}`;
}

function updateIncome() {
  const incTrans = trans.filter((t) => t.income);
  const finalIncome = incTrans.reduce((prev, curr) => prev + curr.amount, 0);

  incomeValue.textContent = `₹${finalIncome}`;
}

function updateExpense() {
  const expTrans = trans.filter((t) => !t.income);
  const finalExpense = expTrans.reduce((prev, curr) => prev + curr.amount, 0);

  expenseValue.textContent = `₹${finalExpense}`;
}

/* 6. HELPERS & UTILITIES */

// LocalStorage Management
function loadTransactions() {
  return JSON.parse(localStorage.getItem('trans')) || [];
}

function saveTransactions() {
  localStorage.setItem('trans', JSON.stringify(trans));
}

// Validation
function checkFormValues() {
  if (!description.value) {
    alert('Add Description');
    return false;
  }
  if (!amount.value) {
    alert('Add Amount');
    return false;
  }
  if (!category.value) {
    alert('Select category');
    return false;
  }
  if (!date.value) {
    alert('Select Date');
    return false;
  }
  if (!typeSelected) {
    alert('Select Income or Expense');
    return false;
  }
  return true;
}

// Formatting
function formatDateInput(dateStr) {
  const [year, month, day] = dateStr.split('-');
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${months[month - 1]} ${day}, ${year}`;
}

function firstLetterCap(str) {
  return str.length === 0 ? '' : str.charAt(0).toUpperCase() + str.slice(1);
}
