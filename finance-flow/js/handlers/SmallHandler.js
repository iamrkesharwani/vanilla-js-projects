// Opening of Category Options in Modal

export function openCategoryDropdown() {

  const button = document.getElementById('catButton')
  const dropdown = document.getElementById('categoryDropdown')
  const selectedCat = document.getElementById('selectedCat')
  const chevron = document.getElementById('chevronIcon')
  const hiddenInput = document.getElementById('categoryInput')
  const options = dropdown.querySelectorAll("button[data-value]")

  button.addEventListener("click", () => {
    dropdown.classList.toggle('hidden');
    chevron.classList.toggle('rotate-180');

    const rect = button.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const dropdownHeight = 200

    if (spaceBelow < dropdownHeight) {
      dropdown.classList.add("bottom-full", "mb-1")
      dropdown.classList.remove('top-full', 'mt-1')
    } else {
      dropdown.classList.add('top-full', 'mt-1')
      dropdown.classList.remove('bottom-full', 'mb-1')
    }
  })

  options.forEach(option => {
    option.addEventListener("click", function () {
      const value = this.getAttribute("data-value")
      const icon = this.querySelector("i").outerHTML
      const text = this.textContent.trim()

      selectedCat.innerHTML = `${icon} ${text}`
      selectedCat.classList.remove("text-slate-400", "dark:text-slate-500")
      selectedCat.classList.add("text-slate-800", "dark:text-slate-300")

      hiddenInput.value = value
      dropdown.classList.add("hidden")
      chevron.classList.remove("rotate-180")
    })
  })

  document.addEventListener("click", (e) => {
    if (!button.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.add("hidden")
      chevron.classList.remove("rotate-180")
    }
  })
}

// Up and down for amount field

export function stepUpDownButton() {
  const amountInput = document.querySelector("#amountInput")
  const stepUpBtn = document.querySelector("#stepUpBtn")
  const stepDownBtn = document.querySelector("#stepDownBtn")

  stepUpBtn.addEventListener("click", () => {
    amountInput.stepUp()
    amountInput.dispatchEvent(new Event("input"))
  })

  stepDownBtn.addEventListener("click", () => {
    amountInput.stepDown()
    amountInput.dispatchEvent(new Event("input"))
  })
}