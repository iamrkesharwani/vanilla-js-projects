import { allTransactions } from "./MainHandler.js";

const sections = {
  dashboard: document.querySelector("#dashboard"),
  reports: document.querySelector("#reports"),
  allTransactions: document.querySelector("#allTransactions"),
  emptyStateMain: document.querySelector("#emptyStateMain"),
  sideEntryEmpty: document.querySelector("#sideEntryEmpty"),
  settings: document.querySelector("#settings"),
  budget: document.querySelector("#budget"),
};

const buttons = {
  dashboard: document.querySelector("#sideDashboard"),
  transactions: document.querySelector("#sideTransactions"),
  reports: document.querySelector("#sideReports"),
  budget: document.querySelector("#sideBudget"),
  settings: document.querySelector("#sideSettings"),
};

const classesForButtons = [
  "focus:bg-gradient-to-r",
  "focus:from-blue-600",
  "focus:to-indigo-700",
  "focus:text-white",
  "focus:shadow-lg",
];

const bottom = {
  viewAllTransactions: document.querySelector("#viewAllTransactions"),
  loadMoreButton: document.querySelector("#loadMoreButton"),
};

let currentSection = "dashboard";

export function hideShowSection(){
  setupButtonListeners()
  showSection("dashboard")
}

export function setupButtonListeners() {
  buttons.dashboard?.addEventListener("click", () => showSection("dashboard"));
  buttons.transactions?.addEventListener("click", () =>
    showSection("transactions"),
  );
  buttons.budget?.addEventListener("click", () => showSection("budget"));
  buttons.reports?.addEventListener("click", () => showSection("reports"));
  buttons.settings?.addEventListener("click", () => showSection("settings"));
}

function showSection(sectionName) {
  currentSection = sectionName;

  hideAllSections();
  removeActiveFromButtons();

  if (sectionName === "dashboard") {
    if (allTransactions.length > 0) {
      sections.dashboard?.classList.remove("hidden");
    } else {
      sections.dashboard?.classList.add("hidden");
      sections.emptyStateMain?.classList.remove("hidden");
    }
  } else {
    const targetSection =
      sections[
        sectionName === "transactions" ? "allTransactions" : sectionName
      ];
    targetSection?.classList.remove("hidden");
  }

  buttons[sectionName]?.classList.add(...classesForButtons);
  updateEmptyStates();
}

function hideAllSections() {
  Object.values(sections).forEach((section) => {
    section?.classList.add("hidden");
  });
}

function removeActiveFromButtons() {
  Object.values(buttons).forEach((button) => {
    button?.classList.remove(...classesForButtons);
  });
}

function updateEmptyStates() {
  if (allTransactions.length > 0) {
    sections.sideEntryEmpty.classList.add("hidden");
  } else {
    sections.sideEntryEmpty.classList.remove("hidden");
  }
}

export function refreshAfterDataChange() {
  showSection(currentSection)
}

export function goToSection(){
  showSection(currentSection)
}