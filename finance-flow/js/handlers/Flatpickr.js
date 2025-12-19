export function initDatePicker() {
  flatpickr("#dateInput", {
    dateFormat: "d-M-Y",
    allowInput: true
  });
}

export function switchFlatpickrTheme() {
  const flatpickrStylesheet = document.querySelector("#flatpickr-css")

  if (document.documentElement.classList.contains("dark")) {
    flatpickrStylesheet.href = ""
    flatpickrStylesheet.href = "https://cdn.jsdelivr.net/npm/flatpickr/dist/themes/dark.css"
  } else {
    flatpickrStylesheet.href = "https://cdn.jsdelivr.net/npm/flatpickr/dist/themes/material_blue.css"
  }
}