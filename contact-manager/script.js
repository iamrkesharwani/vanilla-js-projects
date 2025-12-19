// Selectors: Controls & Inputs
const searchInput = document.querySelector('#searchInput');
const contactForm = document.querySelector('#contactForm');
const fullNameInput = document.querySelector('#fullNameInput');
const emailInput = document.querySelector('#emailInput');
const countryInput = document.querySelector('#countryInput');
const phoneInput = document.querySelector('#phoneInput');
const addContactBtn = document.querySelector('#addContactBtn');

// Selectors: Output Lists & Displays
const contactList = document.querySelector('#contactList');
const contactCount = document.querySelector('#contactCount');

// State: App Variables
let totalContact = getContacts();
let isEditing = false;
let editingId = null;
let searchTimeout;

// Initialization: Load initial contacts
renderContacts();

// Events: Form Submission (Add/Edit)
contactForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const newContact = {
    id: isEditing ? editingId : Date.now(),
    name: fullNameInput.value.trim(),
    email: emailInput.value.trim(),
    country: countryInput.value,
    phone: phoneInput.value.trim(),
  };

  if (isEditing) {
    totalContact = totalContact.map((c) =>
      c.id === editingId ? newContact : c
    );
    isEditing = false;
    editingId = null;
    addContactBtn.textContent = 'Add Contact';
    addContactBtn.classList.replace('bg-green-500', 'bg-teal-500');
  } else {
    totalContact.push(newContact);
  }

  setContacts(totalContact);
  renderContacts();
  contactForm.reset();
});

// Events: Search functionality
searchInput.addEventListener('input', () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => searchItem(), 400);
});

// Events: List Actions (Edit/Delete delegation)
contactList.addEventListener('click', (e) => {
  const card = e.target.closest('[data-id]');
  if (!card) return;

  const id = card.dataset.id;

  if (e.target.closest('.delete-btn')) {
    deleteContact(id);
  }

  if (e.target.closest('.edit-btn')) {
    editContact(id);
  }
});

// Logic: Search filtering
function searchItem() {
  const searchTerm = searchInput.value.toLowerCase().trim();
  const filtered = totalContact.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm) ||
      c.phone.includes(searchTerm) ||
      c.email.toLowerCase().includes(searchTerm)
  );
  renderContacts(filtered);
}

// Logic: Contact Management (CRUD)
function deleteContact(id) {
  const ok = confirm('Are you sure you wish to delete?');
  if (!ok) return;

  totalContact = totalContact.filter((con) => con.id !== Number(id));
  setContacts(totalContact);
  renderContacts();
}

function editContact(editId) {
  const editCard = totalContact.find((con) => con.id === Number(editId));
  if (!editCard) return;

  fullNameInput.value = editCard.name;
  emailInput.value = editCard.email;
  countryInput.value = editCard.country;
  phoneInput.value = editCard.phone;

  editingId = Number(editId);
  isEditing = true;

  addContactBtn.textContent = 'Update Contact';
  addContactBtn.classList.replace('bg-teal-500', 'bg-green-500');
}

// Logic: Data Storage
function setContacts(contacts) {
  localStorage.setItem('contacts', JSON.stringify(contacts));
}

function getContacts() {
  return JSON.parse(localStorage.getItem('contacts')) || [];
}

// Logic: UI Rendering
function renderContacts(list = totalContact) {
  contactList.innerHTML = '';

  if (list.length === 0) {
    const isSearching = searchInput.value.trim().length > 0;
    const message = isSearching
      ? 'No contacts found for this search.'
      : 'No contacts yet. Add one to get started.';

    contactList.innerHTML = `
      <div id="emptyState" class="flex pt-24 flex-col items-center justify-center text-gray-400 py-8">
        <i class="bi bi-person-lines-fill text-4xl mb-2"></i>
        <p class="text-sm">${message}</p>
      </div>
    `;
    contactCount.textContent = '0 contacts';
    return;
  }

  list.forEach((con) => updateContacts(con));
  contactCount.textContent = `${list.length} ${
    list.length === 1 ? 'contact' : 'contacts'
  }`;
}

function updateContacts(contacts) {
  let countryCode = getDialCode(contacts.country);

  const newDiv = document.createElement('div');

  newDiv.innerHTML = `
    <div
      data-id="${contacts.id}"
      class="bg-gradient-to-br from-gray-50 to-emerald-50/50 backdrop-blur-sm border border-emerald-200/30 hover:border-emerald-300 hover:shadow-md transition-all duration-300 rounded-xl px-5 py-2"
    >
      <div class="flex items-start justify-between">
        <div class="flex items-center gap-4 flex-1">
          <div
            class="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold text-2xl"
          >
            <i class="bi bi-person-fill"></i>
          </div>
          <div class="flex-1">
            <h3 class="text-gray-800 font-semibold text-lg">
              ${contacts.name}
            </h3>
            <span class="text-gray-500 text-sm mt-0.5">
              ${countryCode}-${contacts.phone}
            </span>
            <span class="text-gray-400 text-sm mt-0.5"> ● </span>
            <span class="text-gray-600 text-sm mt-1">
              ${contacts.email}
            </span>
          </div>
        </div>
        <div class="flex gap-2">
          <button
            class="edit-btn w-7 h-7 rounded-md bg-emerald-100 hover:bg-emerald-200 transition-colors duration-200 flex items-center justify-center text-emerald-600"
          >
            <i class="bi bi-pencil-square"></i>
          </button>
          <button
            class="delete-btn w-7 h-7 rounded-md bg-red-100 hover:bg-red-200 transition-colors duration-200 flex items-center justify-center text-red-600"
          >
            <i class="bi bi-trash-fill"></i>
          </button>
        </div>
      </div>
    </div>
  `;
  contactList.append(newDiv);
}

// Helpers: Data Formatting
function getDialCode(countryKey) {
  switch (countryKey) {
    case 'IND':
      return '+91';
    case 'USA':
      return '+1';
    case 'JPY':
      return '+81';
    case 'RUS':
      return '+7';
    case 'CHN':
      return '+86';
    default:
      return '';
  }
}
