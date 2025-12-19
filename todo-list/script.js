/* 1. DOM ELEMENTS */

// Form Elements
const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskPriority = document.getElementById('taskPriority');
const submitBtn = document.getElementById('submitBtn');

// List & Containers
const taskContainer = document.getElementById('taskContainer');
const emptyState = document.getElementById('emptyState');

// Stats & Filters
const allCount = document.getElementById('all');
const activeCount = document.getElementById('active');
const completedCount = document.getElementById('completed');

// Error Messages
const taskError = document.getElementById('taskError');
const priorityError = document.getElementById('priorityError');

/* 2. STATE & INITIALIZATION */

let tasks = getTasks();
let isEditing = false;
let editingID = null;

// Initial Render
renderTasks();

/* 3. EVENT LISTENERS */

// --- Keyboard Shortcuts ---
document.addEventListener('keydown', (e) => {
  // Alt + K to focus input
  if (e.altKey && e.key === 'k') {
    taskInput.focus();
  }
});

document.addEventListener('keydown', (e) => {
  // Enter key to submit
  if (e.key === 'ENTER' && taskInput.value) {
    submitBtn.click();
  }
});

// --- Form Validation & Submission ---
taskInput.addEventListener('input', () => {
  if (!taskInput.value) {
    taskError.classList.remove('hidden');
    taskInput.focus();
    return;
  } else {
    taskError.classList.add('hidden');
  }
});

taskForm.addEventListener('submit', (e) => {
  e.preventDefault();

  // Validate Input
  if (!taskInput.value) {
    taskError.classList.remove('hidden');
    taskInput.focus();
    return;
  } else {
    taskError.classList.add('hidden');
  }

  // Validate Priority
  if (taskPriority.value === '') {
    priorityError.classList.remove('hidden');
    return;
  } else {
    priorityError.classList.add('hidden');
  }

  const newTask = {
    id: Date.now(),
    name: taskInput.value.trim(),
    priority: taskPriority.value.toLowerCase(),
    completed: false,
  };

  // Handle Edit Mode
  if (isEditing) {
    tasks = tasks.filter((t) => t.id !== editingID);
    const oldCard = document.querySelector(`[data-id="${editingID}"]`);
    if (oldCard && oldCard.parentElement) {
      oldCard.parentElement.remove();
    }

    isEditing = false;
    editingID = null;

    submitBtn.textContent = 'Add Task';
    submitBtn.classList.replace('from-green-600', 'from-blue-500');
    submitBtn.classList.replace('to-green-700', 'to-blue-600');
  }

  // Add & Save
  tasks.push(newTask);
  setTasks(tasks);
  updateTasks(newTask);
  updateUI();

  // Reset Form
  taskInput.value = '';
  taskPriority.value = '';
});

// --- Task List Interactions (Delegation) ---
taskContainer.addEventListener('click', (e) => {
  const card = e.target.closest('.task-item');
  if (!card) return;
  const id = Number(card.dataset.id);
  const task = tasks.find((t) => t.id === id);

  // Delete Task
  if (e.target.closest('.delete-btn')) {
    tasks = tasks.filter((t) => t.id !== id);
    setTasks(tasks);
    updateUI();
    card.parentElement.remove();
    return;
  }

  // Edit Task
  if (e.target.closest('.edit-btn')) {
    taskInput.value = task.name;
    taskPriority.value = task.priority;
    taskInput.focus();
    isEditing = true;
    editingID = id;

    submitBtn.textContent = 'Update Student';
    submitBtn.classList.replace('from-blue-500', 'from-green-600');
    submitBtn.classList.replace('to-blue-600', 'to-green-700');
  }

  // Toggle Completion
  if (e.target.closest('.task-checkbox')) {
    task.completed = e.target.checked;
    setTasks(tasks);
    updateUI();

    const textSpan = card.querySelector('.task-text');
    const prioritySpan = card.querySelector('.task-priority');

    if (task.completed) {
      textSpan.classList.add('line-through', 'opacity-50');
      prioritySpan.classList.add('line-through', 'opacity-50');
    } else {
      textSpan.classList.remove('line-through', 'opacity-50');
      prioritySpan.classList.remove('line-through', 'opacity-50');
    }
  }
});

// --- Filters ---
allCount.parentElement.addEventListener('click', () => {
  taskContainer.innerHTML = '';
  renderTasks(tasks);
});

completedCount.parentElement.addEventListener('click', () => {
  taskContainer.innerHTML = '';
  const completedTasks = tasks.filter((t) => t.completed);

  completedTasks.length !== 0
    ? renderTasks(completedTasks)
    : emptyState.classList.remove('hidden');
});

activeCount.parentElement.addEventListener('click', () => {
  taskContainer.innerHTML = '';
  const activeTasks = tasks.filter((t) => !t.completed);
  activeTasks.length !== 0
    ? renderTasks(activeTasks)
    : emptyState.classList.remove('hidden');
});

/* 4. DOM RENDERING LOGIC */

function renderTasks(list = tasks) {
  list.map((item) => updateTasks(item));
  updateUI();
}

function updateTasks(task) {
  const newDiv = document.createElement('div');

  const isChecked = task.completed ? 'checked' : '';
  const textDecoration = task.completed ? 'line-through opacity-50' : '';

  newDiv.innerHTML = `
    <div 
      data-id="${task.id}"
      class="task-item glass rounded-xl p-4 flex items-center gap-4"
    >
      <input type="checkbox" class="task-checkbox" ${isChecked} />
      <div class="flex-1 flex items-center gap-3">
        <span
          class="task-priority priority-${task.priority} ${textDecoration}
          text-xs px-3 py-1 rounded-full text-white font-semibold"
          >${task.priority.toUpperCase()}</span
        >
        <span class="task-text text-white ${textDecoration}"
          >${task.name}</span
        >
      </div>
      <button class="edit-btn text-blue-400 hover:text-blue-300 transition-colors">
        <i class="bi bi-pencil-fill w-5 h-5"></i>
      </button>
      <button class="delete-btn text-red-400 hover:text-red-300 transition-colors">
        <i class="bi bi-trash-fill w-5 h-5"></i>
      </button>
    </div>
  `;
  taskContainer.append(newDiv);
}

/* 5. UI & STATS UPDATES */

function updateUI() {
  updateEmptyState();
  updateAll();
  updateCompleted();
  updateActive();
}

function updateEmptyState() {
  if (tasks.length === 0) {
    emptyState.classList.remove('hidden');
  } else {
    emptyState.classList.add('hidden');
  }
}

function updateAll() {
  allCount.textContent = tasks.length;
}

function updateCompleted() {
  const completedTasks = tasks.filter((t) => t.completed);
  completedCount.textContent = completedTasks.length;
}

function updateActive() {
  const activeTasks = tasks.filter((t) => !t.completed);
  activeCount.textContent = activeTasks.length;
}

/* 6. DATA PERSISTENCE */

function getTasks() {
  return JSON.parse(localStorage.getItem('tasks')) || [];
}

function setTasks(param) {
  localStorage.setItem('tasks', JSON.stringify(param));
}
