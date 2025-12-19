// Selectors: Form Inputs
const noteTitle = document.getElementById('noteTitle');
const noteContent = document.getElementById('noteContent');
const noteCategory = document.getElementById('noteCategory');
const addNoteBtn = document.getElementById('addNoteBtn');

// Selectors: Error Displays
const errorTitle = document.getElementById('errorTitle');
const errorCategory = document.getElementById('errorCategory');
const errorDescription = document.getElementById('errorDescription');

// Selectors: Layout & Search
const notesContainer = document.getElementById('notesContainer');
const noteCount = document.getElementById('noteCount');
const noteCountText = document.getElementById('noteCountText');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.querySelectorAll('.categoryFilter');

// State: Data management
let notes = getNotes();
let isEditing = false;
let editingId = null;
let searchTimeout;

// Initial Render
renderNotes();

// Events: Input Validation
noteTitle.addEventListener('input', () => validateField(noteTitle, errorTitle));
noteCategory.addEventListener('change', () =>
  validateField(noteCategory, errorCategory)
);
noteContent.addEventListener('input', () =>
  validateField(noteContent, errorDescription)
);

// Events: Add/Update Note
addNoteBtn.addEventListener('click', (e) => {
  e.preventDefault();

  const validTitle = validateField(noteTitle, errorTitle);
  const validCategory = validateField(noteCategory, errorCategory);
  const validDescription = validateField(noteContent, errorDescription);

  if (!validTitle || !validCategory || !validDescription) return;

  const newNote = {
    id: Date.now(),
    title: noteTitle.value.trim(),
    description: noteContent.value.trim(),
    category: noteCategory.value.trim(),
  };

  if (isEditing) {
    notes = notes.filter((n) => n.id !== editingId);
    const oldCard = document.querySelector(`[data-id="${editingId}"]`);
    if (oldCard && oldCard.parentElement) oldCard.parentElement.remove();
    addNoteBtn.textContent = 'Add Note';
    isEditing = false;
    editingId = null;
  }

  notes.push(newNote);
  updateNote(newNote);
  setNotes(notes);
  updateEmptyState(notes);
  updateCount(notes);

  noteTitle.value = '';
  noteContent.value = '';
  noteCategory.value = '';
});

// Events: Search with Debounce
searchInput.addEventListener('input', () => {
  const searchTerm = searchInput.value.trim().toLowerCase();
  clearTimeout(searchTimeout);

  searchTimeout = setTimeout(() => {
    const filtered = notes.filter(
      (n) =>
        n.title.toLowerCase().includes(searchTerm) ||
        n.description.toLowerCase().includes(searchTerm)
    );
    renderNotes(filtered);
  }, 400);
});

// Events: Category Filter
categoryFilter.forEach((cat) => {
  cat.addEventListener('click', () => {
    const selectedCat = cat.getAttribute('data-category');
    categoryFilter.forEach((btn) => btn.classList.remove('bg-gray-900'));

    cat.classList.add('bg-gray-900', 'text-white');
    if (selectedCat === '') {
      renderNotes(notes);
    } else {
      const filtered = notes.filter((n) => n.category.includes(selectedCat));
      renderNotes(filtered);
    }
  });
});

// Events: Edit/Delete Actions (Delegation)
notesContainer.addEventListener('click', (e) => {
  const card = e.target.closest('.note-card');
  if (!card) return;
  const id = parseFloat(card.dataset.id);

  if (e.target.closest('.delete-btn')) {
    const ok = confirm('Sure to delete?');
    if (!ok) return;

    notes = notes.filter((n) => n.id !== id);
    setNotes(notes);
    card.parentElement.remove();
    updateEmptyState(notes);
    updateCount(notes);
  }

  if (e.target.closest('.edit-btn')) {
    const findCard = notes.find((n) => n.id === id);
    noteTitle.value = findCard.title;
    noteContent.value = findCard.description;
    addNoteBtn.textContent = 'Update Note';
    isEditing = true;
    editingId = id;
  }
});

// Logic: Form Validation
function validateField(field, errorElement) {
  if (!field.value.trim()) {
    field.classList.add('border-red-500');
    errorElement.classList.remove('hidden');
    setTimeout(() => (errorElement.style.opacity = 1), 100);
    return false;
  } else {
    field.classList.remove('border-red-500');
    errorElement.style.opacity = 0;
    setTimeout(() => errorElement.classList.add('hidden'), 100);
    return true;
  }
}

// Logic: Local Storage
function getNotes() {
  return JSON.parse(localStorage.getItem('notes')) || [];
}

function setNotes(note) {
  localStorage.setItem('notes', JSON.stringify(note));
}

// DOM Rendering: Note Card
function updateNote(note) {
  const newDiv = document.createElement('div');
  newDiv.innerHTML = `
    <div
      data-id="${note.id}"
      class="note-card bg-gray-300 border border-gray-400 border-opacity-50 rounded-xl p-3"
    >
      <div class="flex justify-between items-start mb-1">
        <h3 class="note-title text-xl font-semibold text-gray-900">
          ${note.title}
        </h3>
        <div>
          <button class="edit-btn text-green-600 py-1 rounded-lg mr-3">
            <i class="bi bi-pencil-square"></i>
          </button>
          <button class="delete-btn text-red-600 py-1 rounded-lg">
            <i class="bi bi-trash-fill"></i>
          </button>
        </div>
      </div>
      <p class="note-text text-gray-800 text-sm leading-relaxed">
        ${note.description}
      </p>
      <div class="flex items-center mt-1">
        <div class="text-gray-700 text-sm">
          <span class="day">Today</span>
          <span>at</span>
          <span class="time">2:30 PM</span>
        </div>
        <p class="ml-2 bg-gray-600 px-3 text-sm rounded text-white">${note.category}</p>
      </div>
    </div>
  `;
  notesContainer.append(newDiv);
}

// DOM Rendering: Main List Update
function renderNotes(list = notes) {
  notesContainer.innerHTML = '';
  list.forEach((note) => updateNote(note));
  updateEmptyState(list);
  updateCount(list);
}

// DOM Rendering: UI State Helpers
function updateEmptyState(list = notes) {
  if (list.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
  }
}

function updateCount(list = notes) {
  noteCount.textContent = list.length;
  noteCountText.textContent = list.length === 1 ? ' note' : ' notes';
}
