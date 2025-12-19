/* 1. DOM ELEMENTS & SELECTORS */

// Form & Inputs
const studentForm = document.getElementById('studentForm');
const studentIdInput = document.getElementById('studentId');
const studentNameInput = document.getElementById('studentName');
const gradeInputsContainer = document.getElementById('gradeInputs');
const addSubjectBtn = document.getElementById('addSubjectBtn');
const submitBtn = document.getElementById('submitBtn');

// Filter & Sort Controls
const minGradeInput = document.getElementById('minGrade');
const maxGradeInput = document.getElementById('maxGrade');
const sortBySelect = document.getElementById('sortBy');
const sortOrderSelect = document.getElementById('sortOrder');
const filterBtn = document.getElementById('filterBtn');
const sortBtn = document.getElementById('sortBtn');
const resetBtn = document.getElementById('resetBtn');
const exportJsonBtn = document.getElementById('exportJsonBtn');

// Statistics Display
const totalStudentsEl = document.getElementById('totalStudents');
const classAverageEl = document.getElementById('classAverage');
const highestAvgEl = document.getElementById('highestAvg');
const lowestAvgEl = document.getElementById('lowestAvg');

// List & Search
const studentList = document.getElementById('studentList');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');

// Error Messages
const errorForName = document.getElementById('errorForName');
const errorForID = document.getElementById('errorForID');
const errorForSubject = document.getElementById('errorForSubject');
const errorForGrade = document.getElementById('errorForGrade');
const errorForFilter = document.getElementById('errorForFilter');
const errorForSort = document.getElementById('errorForSort');

/* 2. STATE & INITIALIZATION */
let students = getStudents();
let isEditing = false;
let editingID = null;

// Initial render
updateUI();
renderStudents();

/* 3. EVENT LISTENERS */

// --- Form Handling ---
studentForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!handleEmptyInputs()) return;

  const subjectInputs = Array.from(document.querySelectorAll('.subject-input'));
  const gradeInputs = document.querySelectorAll('.grade-input');
  const subjectsArray = [];

  // Gather subject data
  subjectInputs.map((input, index) => {
    return subjectsArray.push({
      subject: input.value.trim(),
      grade: parseFloat(gradeInputs[index].value.trim()),
    });
  });

  let newStudent = {
    id: studentIdInput.value.trim(),
    name: studentNameInput.value.trim(),
    subjects: subjectsArray,
  };

  // Handle Update vs Create
  if (isEditing) {
    students = students.filter((s) => s.id !== editingID);

    const oldCard = document.querySelector(`[data-id="${editingID}"]`);
    if (oldCard && oldCard.parentElement) {
      oldCard.parentElement.remove();
    }

    isEditing = false;
    editingID = null;
    submitBtn.textContent = 'Add Student';
    submitBtn.classList.replace('from-green-600', 'from-blue-600');
    submitBtn.classList.replace('to-green-700', 'to-blue-700');
  }

  students.push(newStudent);
  addStudentsToDom(newStudent);
  setStudents(students);

  resetFormRows();
  studentForm.reset();
  handleEmpty();
  updateUI();
});

// Add dynamic subject row
addSubjectBtn.addEventListener('click', () => {
  const newDiv = document.createElement('div');
  newDiv.className = 'flex gap-2 mb-2 items-center';
  newDiv.innerHTML = `
    <input
      type="text"
      placeholder="Subject"
      class="subject-input flex-1 bg-slate-900/50 border border-blue-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
    />
    <input
      type="number"
      placeholder="Grade"
      min="0"
      max="100"
      class="grade-input w-20 bg-slate-900/50 border border-blue-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
    />
    <button type="button" class="remove-subject text-red-400 hover:text-red-300 px-1">
      <i class="bi bi-x-lg"></i>
    </button>
    `;
  gradeInputsContainer.append(newDiv);
});

// Remove dynamic subject row
gradeInputsContainer.addEventListener('click', (e) => {
  if (e.target.closest('.remove-subject')) {
    e.target.closest('div').remove();
  }
});

// --- List Interactions (Edit/Delete) ---
studentList.addEventListener('click', (e) => {
  const card = e.target.closest('.record-card');
  if (!card) return;
  const id = card.dataset.id;

  // Delete Action
  if (e.target.closest('[data-type="delete"]')) {
    students = students.filter((s) => s.id !== id);
    setStudents(students);
    card.parentElement.remove();
    handleEmpty();
    updateUI();
    return;
  }

  // Edit Action
  if (e.target.closest('[data-type="edit"]')) {
    const student = students.find((s) => s.id === id);

    studentIdInput.value = student.id;
    studentNameInput.value = student.name;

    // Repopulate form inputs
    gradeInputsContainer.innerHTML = '';
    student.subjects.map((sub) => {
      const newDiv = document.createElement('div');
      newDiv.className = 'flex gap-2 mb-2 items-center';
      newDiv.innerHTML = `
        <input
          type="text"
          value="${sub.subject}"
          placeholder="Subject"
          class="subject-input flex-1 bg-slate-900/50 border border-blue-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
        />
        <input
          type="number"
          value="${sub.grade}"
          placeholder="Grade"
          min="0"
          max="100"
          class="grade-input w-20 bg-slate-900/50 border border-blue-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
        />
        <button type="button" class="remove-subject text-red-400 hover:text-red-300 px-1">
          <i class="fa-solid fa-x"></i>
        </button>
        `;
      gradeInputsContainer.append(newDiv);
    });

    isEditing = true;
    editingID = id;

    // Change button state
    submitBtn.textContent = 'Update Student';
    submitBtn.classList.replace('from-blue-600', 'from-green-600');
    submitBtn.classList.replace('to-blue-700', 'to-green-700');

    studentForm.scrollIntoView({ behavior: 'smooth' });
  }
});

// --- Search, Filter & Sort ---
searchInput.addEventListener('input', () => {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const filteredList = students.filter((student) => {
    return (
      student.name.toLowerCase().includes(searchTerm) ||
      student.id.toLowerCase().includes(searchTerm)
    );
  });
  renderStudents(filteredList);
});

filterBtn.addEventListener('click', () => {
  if (!minGradeInput.value && !maxGradeInput.value) {
    errorForFilter.classList.remove('hidden');
    return;
  } else {
    errorForFilter.classList.add('hidden');
  }

  const min = parseFloat(minGradeInput.value) || 0;
  const max = parseFloat(maxGradeInput.value) || 100;

  const filteredList = students.filter((student) => {
    const avg = getStudentAverages(student);
    return avg >= min && avg <= max;
  });

  renderStudents(filteredList);
});

sortBtn.addEventListener('click', () => {
  const criteria = sortBySelect.value;
  const order = sortOrderSelect.value;

  if (!criteria) {
    errorForSort.classList.remove('hidden');
    return;
  } else {
    errorForSort.classList.add('hidden');
  }

  const sortedList = [...students].sort((a, b) => {
    if (criteria === 'name') {
      const nameA = a.name.toLowerCase();
      const nameB = b.name.toLowerCase();
      if (order === 'asc') return nameA.localeCompare(nameB);
      return nameB.localeCompare(nameA);
    }
    if (criteria === 'roll') {
      if (order === 'asc')
        return a.id.localeCompare(b.id, undefined, { numeric: true });
      return b.id.localeCompare(b.id, undefined, { numeric: true });
    }
    if (criteria === 'grade') {
      const avgA = getStudentAverages(a);
      const avgB = getStudentAverages(b);
      if (order === 'asc') return avgA - avgB;
      return avgB - avgA;
    }
  });

  renderStudents(sortedList);
});

resetBtn.addEventListener('click', () => {
  minGradeInput.value = '';
  maxGradeInput.value = '';
  searchInput.value = '';
  sortBySelect.value = '';
  sortOrderSelect.value = 'asc';
  renderStudents(students);
});

/* 4. DOM RENDERING LOGIC */

// Render the entire list
function renderStudents(list = students) {
  studentList.innerHTML = '';
  list.map((student) => {
    addStudentsToDom(student);
  });
  handleEmpty(list);
}

// Render individual student card
function addStudentsToDom(student) {
  const newStudentDiv = document.createElement('div');
  const total = student.subjects.reduce((prev, curr) => prev + curr.grade, 0);
  const avg = (total / student.subjects.length).toFixed(1);

  const subjectHTML = student.subjects
    .map(
      (sub) => `
      <span
        class="px-2 py-0.5 text-[10px] bg-slate-800 text-blue-300 border border-blue-500/20 rounded-md"
      >
        ${sub.subject} • ${sub.grade}
      </span>
    `
    )
    .join('');

  newStudentDiv.innerHTML = `
    <div
      data-id="${student.id}"
      class="record-card group bg-slate-900/40 border border-blue-500/20 rounded-lg p-3 flex items-center justify-between"
    >
      <div class="flex flex-col gap-1">
        <div>
          <span class="text-white font-semibold text-sm">${student.name}</span>
          <span class="text-blue-300/60 text-xs">ID: ${student.id} • Avg: ${avg}%</span>
        </div>
        <div class="ind-subjects flex flex-wrap gap-1 mt-1">
          ${subjectHTML}
        </div>
      </div>
      <div
        class="flex items-center gap-3 ml-4 opacity-0 group-hover:opacity-100 transition-opacity duration-150"
      >
        <button data-type="edit" class="text-blue-400 hover:text-blue-300 text-sm">
          <i class="bi bi-pencil-square"></i>
        </button>
        <button data-type="delete" class="text-red-400 hover:text-red-300 text-sm">
          <i class="bi bi-trash-fill"></i>
        </button>
      </div>
    </div>`;

  studentList.append(newStudentDiv);
}

// Reset form to default single row
function resetFormRows() {
  gradeInputsContainer.innerHTML = '';
  const newDiv = document.createElement('div');
  newDiv.className = 'flex gap-2 mb-2 items-center';
  newDiv.innerHTML = `
    <input
      type="text"
      placeholder="Subject"
      class="subject-input flex-1 bg-slate-900/50 border border-blue-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
    />
    <input
      type="number"
      placeholder="Grade"
      min="0"
      max="100"
      class="grade-input w-20 bg-slate-900/50 border border-blue-500/30 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20"
    />
  `;
  gradeInputsContainer.appendChild(newDiv);
}

// Show/Hide empty state message
function handleEmpty(list = students) {
  if (list.length > 0) {
    emptyState.classList.add('hidden');
  } else {
    emptyState.classList.remove('hidden');
  }
}

/* 5. DATA MANAGEMENT & VALIDATION */

// LocalStorage Helpers
function getStudents() {
  return JSON.parse(localStorage.getItem('students')) || [];
}

function setStudents(list) {
  return localStorage.setItem('students', JSON.stringify(list));
}

// Calculation Helper
function getStudentAverages(student) {
  if (student.subjects.length === 0) return 0;
  const total = student.subjects.reduce((prev, curr) => prev + curr.grade, 0);
  return total / student.subjects.length;
}

// Input Validation
function handleEmptyInputs() {
  if (!studentIdInput.value) {
    errorForID.classList.remove('hidden');
    studentIdInput.focus();
    return false;
  } else {
    errorForID.classList.add('hidden');
  }

  if (!studentNameInput.value) {
    errorForName.classList.remove('hidden');
    studentNameInput.focus();
    return false;
  } else {
    errorForName.classList.add('hidden');
  }

  const subjectInputs = document.querySelectorAll('.subject-input');
  const gradeInputs = document.querySelectorAll('.grade-input');

  for (let i = 0; i < subjectInputs.length; i++) {
    if (!subjectInputs[i].value.trim()) {
      errorForSubject.classList.remove('hidden');
      subjectInputs[i].focus();
      return false;
    } else {
      errorForSubject.classList.add('hidden');
    }

    if (!gradeInputs[i].value.trim()) {
      errorForGrade.classList.remove('hidden');
      gradeInputs[i].focus();
      return false;
    } else {
      errorForGrade.classList.add('hidden');
    }
  }

  return true;
}

/* 6. STATS & UI UPDATES */

function updateUI() {
  updateTotalStudents();
  updateClassAvg();
  updateLowHighAvg();
}

function updateTotalStudents() {
  totalStudentsEl.textContent = students.length;
}

function updateClassAvg() {
  const allGrades = students.flatMap((student) =>
    student.subjects.map((sub) => sub.grade)
  );

  if (allGrades.length === 0) {
    classAverageEl.textContent = '0.0%';
    return;
  }

  const total = allGrades.reduce((prev, curr) => prev + curr, 0);
  const classAvg = total / allGrades.length;

  classAverageEl.textContent = `${classAvg.toFixed(1)}%`;
}

function updateLowHighAvg() {
  if (students.length === 0) {
    lowestAvgEl.textContent = '0.0%';
    highestAvgEl.textContent = '0.0%';
    return;
  }

  const studentAverages = students.map((s) => {
    const total = s.subjects.reduce((prev, curr) => prev + curr.grade, 0);
    return s.subjects.length === 0 ? 0 : total / s.subjects.length;
  });

  const lowest = Math.min(...studentAverages);
  const highest = Math.max(...studentAverages);

  lowestAvgEl.textContent = `${lowest.toFixed(1)}%`;
  highestAvgEl.textContent = `${highest.toFixed(1)}%`;
}
