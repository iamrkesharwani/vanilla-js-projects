// Import storage functions
import { saveEntries } from "./LocalStorage.js";
import { loadEntries } from "./LocalStorage.js";

// Get all webpage elements
const DOM = {
  popups: {
    addTransaction: document.querySelector("#transactionModal"),
    successMessage: document.querySelector("#successModal"),
    background: document.querySelector("#addModalBackdrop"),
  },
  buttons: {
    openAddForm: document.querySelectorAll("#addTransaction"),
    closeForm: document.querySelectorAll("#closeAddTransactionModal"),
    closeSuccess: document.querySelector("#closeSuccessModal"),
    addAnother: document.querySelector("#addAnotherBtn"),
    categorySelect: document.querySelector("#catButton"),
  },
  formInputs: {
    transactionType: document.querySelector("#transactionType"),
    amount: document.querySelector("#amountInput"),
    date: document.querySelector("#dateInput"),
    description: document.querySelector("#descInput"),
    category: document.querySelector("#categoryInput"),
  },
  errorMessages: {
    amount: document.querySelector("#amountError"),
    date: document.querySelector("#dateError"),
    description: document.querySelector("#descError"),
    category: document.querySelector("#catError"),
  },
  displayElements: {
    selectedCategory: document.querySelector("#selectedCat"),
    typeToggleButtons: document.querySelector("#modalIncExp"),
    successIcon: document.querySelector("#successIcon"),
    successIconContainer: document.querySelector("#successIconContainer"),
    successDescription: document.querySelector("#successDesc"),
    successCategory: document.querySelector("#successCategory"),
    successDate: document.querySelector("#successDate"),
    successAmount: document.querySelector("#successAmount"),
  },
  transactionLists: {
    mainList: document.querySelector("#mainEntryContainer"),
    sideList: document.querySelector("#sideEntryContainer"),
    mainTemplate: document.querySelector("#mainEntryCard"),
    sideTemplate: document.querySelector("#sideEntryCard"),
  },
};

const incomeButton =
  DOM.displayElements.typeToggleButtons.querySelector(
    '[data-type="income"]',
  );
const expenseButton =
  DOM.displayElements.typeToggleButtons.querySelector(
    '[data-type="expense"]',
  );

// Button appearance styles
const buttonStyles = {
  inactive: [
    "text-slate-600",
    "bg-white",
    "dark:bg-slate-800",
    "dark:text-slate-300",
    "hover:bg-slate-400",
    "hover:text-white",
    "dark:hover:bg-slate-500",
  ],
  active: ["bg-red-500", "dark:bg-red-600", "text-white"],
};

// Category colors and icons
const categoryStyles = {
  Food: {
    icon: "fa-utensils",
    background: "bg-orange-100 dark:bg-orange-900/30",
    textColor: "text-orange-600 dark:text-orange-400",
  },
  Transport: {
    icon: "fa-car",
    background: "bg-purple-100 dark:bg-purple-900/30",
    textColor: "text-purple-600 dark:text-purple-400",
  },
  Shopping: {
    icon: "fa-shopping-bag",
    background: "bg-pink-100 dark:bg-pink-900/30",
    textColor: "text-pink-600 dark:text-pink-400",
  },
  Bills: {
    icon: "fa-receipt",
    background: "bg-yellow-100 dark:bg-yellow-900/30",
    textColor: "text-yellow-600 dark:text-yellow-400",
  },
  Health: {
    icon: "fa-hospital",
    background: "bg-red-100 dark:bg-red-900/30",
    textColor: "text-red-600 dark:text-red-400",
  },
  Salary: {
    icon: "fa-indian-rupee-sign",
    background: "bg-green-100 dark:bg-green-900/30",
    textColor: "text-green-600 dark:text-green-400",
  },
  Entertainment: {
    icon: "fa-film",
    background: "bg-indigo-100 dark:bg-indigo-900/30",
    textColor: "text-indigo-600 dark:text-indigo-400",
  },
  Other: {
    icon: "fa-question",
    background: "bg-slate-100 dark:bg-slate-700",
    textColor: "text-slate-600 dark:text-slate-400",
  },
};

export let allTransactions = [];

let editingTransactionId = null;
let successTimer = null;

function showSuccessMessage(transaction) {
  fillSuccessPopup(transaction);
  DOM.popups.successMessage.classList.remove("hidden");
  startSuccessTimer();
}

function hideSuccessMessage() {
  clearTimeout(successTimer);
  DOM.popups.successMessage.classList.add("hidden");
}

function startSuccessTimer() {
  clearTimeout(successTimer);
  successTimer = setTimeout(() => {
    hideSuccessMessage();
    closeFormAndReset();
  }, 4000);
}

function fillSuccessPopup(transaction) {
  const categoryInfo =
    categoryStyles[transaction.category] || categoryStyles["Other"];

  DOM.displayElements.successIconContainer.className = `${categoryInfo.background} flex h-10 w-10 items-center justify-center rounded-lg`;

  DOM.displayElements.successIcon.className = `fa-solid ${categoryInfo.icon} text-sm ${categoryInfo.textColor}`;

  DOM.displayElements.successDescription.textContent =
    transaction.description;
  DOM.displayElements.successDate.textContent = transaction.date;
  DOM.displayElements.successCategory.textContent =
    transaction.category;
  DOM.displayElements.successAmount.textContent =
    (transaction.type === "income" ? "+" : "-") + "₹" + transaction.amount;

  if (transaction.type === "income") {
    DOM.displayElements.successAmount.classList.add(
      "text-green-600",
      "dark:text-green-400",
    );
  } else {
    DOM.displayElements.successAmount.classList.add(
      "text-red-600",
      "dark:text-red-400",
    );
  }
}

DOM.buttons.addAnother.addEventListener("click", () => {
  hideSuccessMessage();
  clearFormOnly();
});

DOM.buttons.closeSuccess.addEventListener("click", () => {
  hideSuccessMessage();
  closeFormAndReset();
});

export function setupPopupBehavior() {
  // Open the add transaction form
  DOM.buttons.openAddForm.forEach((btn) => {
    btn.addEventListener("click", () => {
      DOM.popups.addTransaction.classList.remove("hidden");
    });
  });

  // Close the form
  DOM.buttons.closeForm.forEach((btn) => {
    btn.addEventListener("click", () => {
      closeFormAndReset();
    });
  });

  // Close when clicking outside the form
  DOM.popups.background.addEventListener("click", function (e) {
    if (e.target === this) {
      DOM.popups.addTransaction.classList.add("hidden");
      closeFormAndReset();
    }
  });

  // Close with Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!DOM.popups.successMessage.classList.contains("hidden")) {
        hideSuccessMessage();
        closeFormAndReset();
      } else if (
        !DOM.popups.addTransaction.classList.contains("hidden")
      ) {
        closeFormAndReset();
      }
    }
  });
}

export function setupFormHandling() {
  function makeButtonActive(activeBtn, inactiveBtn) {
    activeBtn.classList.remove(...buttonStyles.inactive);
    activeBtn.classList.add(...buttonStyles.active);

    inactiveBtn.classList.add(...buttonStyles.inactive);
    inactiveBtn.classList.remove(...buttonStyles.active);

    DOM.formInputs.transactionType.value =
      activeBtn.getAttribute("data-type");
  }

  // Income/Expense toggle buttons
  incomeButton.addEventListener("click", () =>
    makeButtonActive(incomeButton, expenseButton),
  );
  expenseButton.addEventListener("click", () =>
    makeButtonActive(expenseButton, incomeButton),
  );

  // Handle form submission
  DOM.popups.addTransaction.addEventListener("submit", (e) => {
    e.preventDefault();

    // Check if amount is filled
    if (DOM.formInputs.amount.value === "") {
      DOM.errorMessages.amount.classList.remove("hidden");
      DOM.formInputs.amount.focus();
      return;
    } else {
      DOM.errorMessages.amount.classList.add("hidden");
    }

    // Check if date is filled
    if (DOM.formInputs.date.value === "") {
      DOM.errorMessages.date.classList.remove("hidden");
      DOM.formInputs.date.focus();
      return;
    } else {
      DOM.errorMessages.date.classList.add("hidden");
    }

    // Check if description is filled
    if (DOM.formInputs.description.value.trim() === "") {
      DOM.errorMessages.description.classList.remove("hidden");
      DOM.formInputs.description.focus();
      return;
    } else {
      DOM.errorMessages.description.classList.add("hidden");
    }

    // Check if category is selected
    if (
      DOM.formInputs.category.value === "" ||
      DOM.formInputs.category.value === "Choose a category"
    ) {
      DOM.errorMessages.category.classList.remove("hidden");
      DOM.buttons.categorySelect.focus();
      return;
    } else {
      DOM.errorMessages.category.classList.add("hidden");
    }

    // Create new transaction object
    const newTransaction = {
      id: editingTransactionId || Date.now(),
      type: DOM.formInputs.transactionType.value,
      amount: parseFloat(DOM.formInputs.amount.value),
      date: DOM.formInputs.date.value,
      description: DOM.formInputs.description.value.trim(),
      category: DOM.formInputs.category.value,
    };

    // Add new transaction or update existing one
    if (editingTransactionId) {
      updateTransaction(editingTransactionId, newTransaction);
    } else {
      allTransactions.push(newTransaction);
      addToMainList(newTransaction);
      addToSideList(newTransaction);
    }

    saveEntries(allTransactions);
    showSuccessMessage(newTransaction);
  });
}

export function clearFormOnly() {
  // Hide error messages
  DOM.errorMessages.amount.classList.add("hidden");
  DOM.errorMessages.date.classList.add("hidden");
  DOM.errorMessages.description.classList.add("hidden");
  DOM.errorMessages.category.classList.add("hidden");

  // Reset buttons to default
  incomeButton.classList.remove(...buttonStyles.active);
  incomeButton.classList.add(...buttonStyles.inactive);
  expenseButton.classList.remove(...buttonStyles.active);
  expenseButton.classList.add(...buttonStyles.inactive);

  // Clear form fields
  DOM.formInputs.amount.value = "";
  DOM.formInputs.date.value = "";
  DOM.formInputs.description.value = "";
  DOM.formInputs.category.value = "";
  DOM.formInputs.transactionType.value = "expense";

  // Reset category display
  DOM.displayElements.selectedCategory.innerHTML = "Choose a category";
  DOM.displayElements.selectedCategory.classList.add(
    "text-slate-400",
    "dark:text-slate-500",
  );
  DOM.displayElements.selectedCategory.classList.remove(
    "text-slate-800",
    "dark:text-slate-300",
  );
}

export function closeFormAndReset() {
  editingTransactionId = null;
  DOM.popups.addTransaction.classList.add("hidden");
  hideSuccessMessage();
  clearFormOnly();
}

export function addToMainList(transaction) {
  const template =
    DOM.transactionLists.mainTemplate.content.cloneNode(true);
  const container = template.querySelector("div");
  container.setAttribute(`data-id`, transaction.id);

  const descriptionElement = template.querySelector("#mainCardDesc");
  const categoryElement = template.querySelector("#mainCardCat");
  const dateElement = template.querySelector("#mainCardDate");
  const iconContainer = template.querySelector("#mainCardIconContainer");
  const iconElement = template.querySelector("#mainCardIcon");
  const amountElement = template.querySelector("#mainCardAmount");
  const deleteBtn = template.querySelector("#deleteButton");
  const editBtn = template.querySelector("#editButton");

  // Fill in transaction data
  descriptionElement.textContent = transaction.description;
  dateElement.textContent = transaction.date;
  amountElement.textContent =
    (transaction.type === "income" ? "+" : "-") + "₹ " + transaction.amount;

  // Style category and icon
  const categoryInfo =
    categoryStyles[transaction.category] || categoryStyles["Other"];

  iconContainer.className = `${categoryInfo.background} flex h-12 w-12 items-center justify-center rounded-lg`;
  iconElement.className = `fa-solid ${categoryInfo.icon} text-lg ${categoryInfo.textColor}`;
  categoryElement.className = `${categoryInfo.background} rounded-full px-2 py-1 text-xs ${categoryInfo.textColor}`;
  categoryElement.textContent = transaction.category;

  // Color amount based on type
  if (transaction.type === "income") {
    amountElement.classList.add("text-green-600", "dark:text-green-400");
  } else {
    amountElement.classList.add("text-red-600", "dark:text-red-400");
  }

  // Add button behaviors
  deleteBtn.addEventListener("click", () => {
    if (confirm(`Delete "${transaction.description}"?`)) {
      removeTransaction(transaction.id);
    }
  });

  editBtn.addEventListener("click", () => {
    editingTransactionId = transaction.id;
    fillFormWithTransaction(transaction);
    DOM.popups.addTransaction.classList.remove("hidden");
  });

  DOM.transactionLists.mainList.appendChild(template);
}

export function addToSideList(transaction) {
  const template =
    DOM.transactionLists.sideTemplate.content.cloneNode(true);
  const container = template.querySelector("div");
  container.setAttribute(`data-side-id`, transaction.id);

  const iconContainer = template.querySelector("#sideEntryIconContainer");
  const iconElement = template.querySelector("#sideEntryIcon");
  const descriptionElement = template.querySelector("#sideEntryDesc");
  const dateElement = template.querySelector("#sideEntryDate");
  const amountElement = template.querySelector("#sideEntryAmount");
  const deleteBtn = template.querySelector("#deleteButton");
  const editBtn = template.querySelector("#editButton");

  descriptionElement.textContent = transaction.description;
  dateElement.textContent = transaction.date;
  amountElement.textContent =
    (transaction.type === "income" ? "+" : "-") + "₹ " + transaction.amount;
  amountElement.className =
    transaction.type === "income"
      ? "text-green-600 dark:text-green-400"
      : "text-red-600 dark:text-red-400";

  const categoryInfo =
    categoryStyles[transaction.category] || categoryStyles["Other"];
  iconElement.className = `fa-solid ${categoryInfo.icon} ${categoryInfo.textColor}`;
  iconContainer.className = `${categoryInfo.background} flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg`;

  deleteBtn.addEventListener("click", () => {
    if (confirm(`Delete "${transaction.description}"?`)) {
      removeTransaction(transaction.id);
    }
  });

  editBtn.addEventListener("click", () => {
    editingTransactionId = transaction.id;
    fillFormWithTransaction(transaction);
    DOM.popups.addTransaction.classList.remove("hidden");
  });

  DOM.transactionLists.sideList.appendChild(template);
}

export function loadAllTransactions() {
  const savedTransactions = loadEntries();
  allTransactions.length = 0;
  allTransactions.push(...savedTransactions);

  allTransactions.forEach((transaction) => {
    addToMainList(transaction);
  });

  allTransactions.forEach((transaction) => {
    addToSideList(transaction);
  });
}

function removeTransaction(transactionId) {
  const index = allTransactions.findIndex(
    (transaction) => transaction.id === transactionId,
  );
  if (index !== -1) {
    allTransactions.splice(index, 1);
  }

  saveEntries(allTransactions);

  const mainElement = document.querySelector(`[data-id="${transactionId}"]`);
  const sideElement = document.querySelector(
    `[data-side-id="${transactionId}"]`,
  );

  mainElement.remove();
  sideElement.remove();
}

function fillFormWithTransaction(transaction) {
  DOM.formInputs.amount.value = transaction.amount;
  DOM.formInputs.date.value = transaction.date;
  DOM.formInputs.description.value = transaction.description;
  DOM.formInputs.category.value = transaction.category;
  DOM.formInputs.transactionType.value = transaction.type;

  // Update category display
  DOM.displayElements.selectedCategory.textContent =
    transaction.category;
  DOM.displayElements.selectedCategory.classList.remove(
    "text-slate-400",
    "dark:text-slate-500",
  );
  DOM.displayElements.selectedCategory.classList.add(
    "text-slate-800",
    "dark:text-slate-300",
  );

  // Update type buttons
  if (transaction.type === "income") {
    incomeButton.classList.remove(...buttonStyles.inactive);
    incomeButton.classList.add(...buttonStyles.active);
    expenseButton.classList.add(...buttonStyles.inactive);
    expenseButton.classList.remove(...buttonStyles.active);
  } else {
    expenseButton.classList.remove(...buttonStyles.inactive);
    expenseButton.classList.add(...buttonStyles.active);
    incomeButton.classList.add(...buttonStyles.inactive);
    incomeButton.classList.remove(...buttonStyles.active);
  }
}

function updateTransaction(transactionId, newData) {
  const index = allTransactions.findIndex(
    (transaction) => transaction.id === transactionId,
  );
  if (index !== -1) {
    allTransactions[index] = { ...allTransactions[index], ...newData };

    // Remove old elements from page
    const mainElement = document.querySelector(`[data-id="${transactionId}"]`);
    const sideElement = document.querySelector(
      `[data-side-id="${transactionId}"]`,
    );

    if (mainElement) mainElement.remove();
    if (sideElement) sideElement.remove();

    // Add updated elements
    addToMainList(allTransactions[index]);
    addToSideList(allTransactions[index]);
  }

  editingTransactionId = null;
}
