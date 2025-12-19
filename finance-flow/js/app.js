import { toggleDarkMode } from "./handlers/ThemeHandler.js";

import { initDatePicker, switchFlatpickrTheme } from "./handlers/Flatpickr.js";

import { hideShowSection } from "./handlers/SectionOpenClose.js";

import {
  openCategoryDropdown,
  stepUpDownButton,
} from "./handlers/SmallHandler.js";

import {
  setupPopupBehavior,
  setupFormHandling,
  loadAllTransactions,
} from "./handlers/MainHandler.js";

document.addEventListener("DOMContentLoaded", function () {
  toggleDarkMode();
  initDatePicker();
  switchFlatpickrTheme();
  openCategoryDropdown();
  stepUpDownButton();
  loadAllTransactions();
  setupPopupBehavior();
  setupFormHandling();
  hideShowSection();
});
