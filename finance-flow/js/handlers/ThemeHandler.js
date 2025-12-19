export function toggleDarkMode() {
  const toggles = document.querySelectorAll("#darkModeToggle")
  const html = document.documentElement
  const currentTheme = localStorage.getItem('theme') || 'light'
  html.classList.add(currentTheme)

  toggles.forEach(toggle => {
    toggle.checked = currentTheme === 'dark'

    toggle.addEventListener("change", () => {
      if (html.classList.contains('dark')) {
        html.classList.remove('dark')
        html.classList.add('light')
        localStorage.setItem('theme', 'light')
      } else {
        html.classList.remove('light')
        html.classList.add('dark')
        localStorage.setItem('theme', 'dark')
      }
    })
  })
}