export function saveEntries(entry) {
  const stringEntries = JSON.stringify(entry)
  localStorage.setItem("entries", stringEntries)
}

export function loadEntries() {
  const storedEntries = localStorage.getItem("entries")
  return storedEntries ? JSON.parse(storedEntries) : []
}