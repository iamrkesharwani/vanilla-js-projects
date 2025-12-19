/* 1. DOM ELEMENTS */

// Cart & Product Containers
const productsContainer = document.getElementById('productsContainer');
const summaryContainer = document.getElementById('summaryContainer');
const countItems = document.getElementById('countItems');

// Cost Breakdown Elements
const subtotal = document.getElementById('subtotal');
const tax = document.getElementById('tax');
const shipping = document.getElementById('shipping');
const total = document.getElementById('total');

// Discount & Coupon Elements
const coupon = document.getElementById('coupon');
const applyCoupon = document.getElementById('applyCoupon');
const discountSection = document.getElementById('discountSection');
const discount = document.getElementById('discount');

// Actions
const checkoutBtn = document.getElementById('checkoutBtn');

/* 2. STATE & STORAGE MANAGEMENT */

const products = [
  { id: 1, name: 'Premium Headphones', price: 2899, inventory: 3 },
  { id: 2, name: 'Bluetooth Speaker', price: 1799, inventory: 6 },
  { id: 3, name: 'Wireless Mouse', price: 499, inventory: 9 },
  { id: 4, name: 'Mechanical Keyboard', price: 3499, inventory: 2 },
  { id: 5, name: 'USB-C Fast Charger', price: 699, inventory: 7 },
  { id: 6, name: 'Laptop Stand', price: 1199, inventory: 4 },
  { id: 7, name: 'Webcam 1080p', price: 1699, inventory: 5 },
  { id: 8, name: 'Desk Lamp LED', price: 899, inventory: 8 },
  { id: 9, name: 'Portable SSD 1TB', price: 6499, inventory: 3 },
  { id: 10, name: 'Noise Cancelling Earbuds', price: 2499, inventory: 4 },
  { id: 11, name: 'Smartwatch Lite', price: 1999, inventory: 2 },
  { id: 12, name: 'Gaming Mousepad XL', price: 299, inventory: 10 },
  { id: 13, name: 'Type-C Cable 1.5m', price: 149, inventory: 12 },
  { id: 14, name: 'Notebook Set (3 pcs)', price: 249, inventory: 6 },
  { id: 15, name: 'Sticky Notes Pack', price: 99, inventory: 11 },
];

// Load initial state
const saved = JSON.parse(localStorage.getItem('cartState')) || {
  cart: [],
  discountAmount: 0,
};

let cart = saved.cart;
let discountAmount = saved.discountAmount;

function saveData() {
  localStorage.setItem('cartState', JSON.stringify({ cart, discountAmount }));
}

/* 3. INITIALIZATION & RENDERING */

// 1. Initialize Discount UI
if (discountAmount > 0) {
  discountSection.classList.remove('hidden');
  discount.textContent = `₹${discountAmount.toFixed(2)}`;
} else {
  discountSection.classList.add('hidden');
}

// 2. Initialize Cart Summary
if (cart.length > 0) {
  updateSummary();
} else {
  summaryContainer.innerHTML = `<p class="text-blue-300 text-sm">Your cart is empty</p>`;
}

// 3. Render Product List (from import)
productsContainer.innerHTML = products.map(
  (prod) => `
    <div class="product-card rounded-xl py-2 px-4 shadow-lg" data-product-id="${prod.id}">
      <div class="flex items-center justify-between">
        <div class="flex-1">
          <h3 class="text-xl font-semibold text-white mb-1">${prod.name}
            <span class="text-blue-400 text-lg font-medium" data-price="${prod.price}">
              ₹${prod.price}
            </span>
          </h3>
        </div>
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-2 bg-slate-900/50 rounded-lg px-3 py-2">
            <button class="quantity-btn w-8 h-8 rounded-lg text-white font-bold text-lg" data-action="decrease">-</button>
            <span class="qty text-white font-semibold text-lg w-8 text-center">1</span>
            <button class="quantity-btn w-8 h-8 rounded-lg text-white font-bold text-lg" data-action="increase">+</button>
          </div>
          <button class="btn-success text-white px-4 py-2 rounded-lg font-medium shadow-lg" data-action="add">
            Add
          </button>
        </div>
      </div>
    </div>
    `
);

/* 4. EVENT LISTENERS */

// --- Product Card Interactions (Add/Inc/Dec) ---
const productCards = document.querySelectorAll('.product-card');
productCards.forEach((card) => {
  card.addEventListener('click', (e) => {
    const btn = e.target;
    const id = Number(card.dataset.productId);

    if (btn.dataset.action === 'increase') handleQty(card, 'inc');
    if (btn.dataset.action === 'decrease') handleQty(card, 'dec');
    if (btn.dataset.action === 'add') addToCart(id, card);
  });
});

// --- Cart Summary Interactions (Remove/Inc/Dec) ---
summaryContainer.addEventListener('click', (e) => {
  const btn = e.target;

  // Remove Item
  if (btn.classList.contains('btn-remove')) {
    const id = Number(btn.dataset.id);
    removeFromCart(id);
    return;
  }

  // Change Quantity inside Cart
  if (btn.dataset.action === 'increase' || btn.dataset.action === 'decrease') {
    const cartItem = btn.closest('.cart-item');
    const id = Number(cartItem.dataset.id);

    const item = cart.find((p) => p.id === id);
    if (!item) return;

    if (btn.dataset.action === 'increase') {
      item.qty++;
    } else if (btn.dataset.action === 'decrease' && item.qty > 1) {
      item.qty--;
    } else if (btn.dataset.action === 'decrease' && item.qty === 1) {
      removeFromCart(id);
    }

    updateSummary();
    saveData();
  }
});

// --- Coupon Logic ---
applyCoupon.addEventListener('click', () => {
  const code = coupon.value.trim().toUpperCase();

  if (code === 'SAVE10') {
    discountAmount =
      cart.reduce((prev, curr) => prev + curr.price * curr.qty, 0) * 0.1;
    discountSection.classList.remove('hidden');
    discount.textContent = `₹${discountAmount.toFixed(2)}`;
    calculateTotals();
    saveData();
  } else {
    alert('Invalid Coupon, try again!');
    discountAmount = 0;
    discountSection.classList.add('hidden');
    calculateTotals();
    coupon.value = '';
    coupon.focus();
  }
});

// --- Checkout Logic ---
checkoutBtn.addEventListener('click', () => {
  alert('Order Placed!');
  cart = [];
  updateSummary();
  discountAmount = 0;
  saveData();
  summaryContainer.innerHTML = `<p class="text-blue-300 text-sm">Your cart is empty</p>`;
});

/* 5. CORE LOGIC (CART ACTIONS) */

// Handle UI Quantity on Product Card
function handleQty(card, type) {
  const qtySpan = card.querySelector('.qty');
  let qty = Number(qtySpan.textContent);

  if (type === 'inc') qty++;
  if (type === 'dec' && qty > 1) qty--;

  qtySpan.textContent = qty;
}

function addToCart(id, card) {
  const qtySpan = card.querySelector('.qty');
  let qty = Number(qtySpan.textContent);
  const product = products.find((p) => p.id === id);

  const existing = cart.find((item) => item.id === id);

  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id,
      name: product.name,
      price: product.price,
      qty,
    });
  }

  saveData();
  updateSummary();
}

function removeFromCart(id) {
  cart = cart.filter((item) => item.id != id);
  updateSummary();
  saveData();
}

/* 6. CALCULATIONS & UI UPDATES */

// Calculate Subtotal, Tax, Shipping & Total
function calculateTotals() {
  let sub = cart.reduce((prev, curr) => prev + curr.price * curr.qty, 0);

  // Re-verify discount based on new subtotal
  if (discountAmount > 0) {
    discountAmount = sub * 0.1;
    saveData();
  }

  subtotal.textContent = `₹${sub.toFixed(2)}`;

  let taxAmount = sub * 0.1;
  tax.textContent = `₹${taxAmount.toFixed(2)}`;

  // Shipping rules: >5000 is 50, 0 is 0, else 100
  let shippingCost = sub > 5000 ? 50 : sub === 0 ? 0 : 100;
  shipping.textContent = `₹${shippingCost.toFixed(2)}`;

  let totalAmount = sub + taxAmount + shippingCost - discountAmount;
  total.textContent = `₹${totalAmount.toFixed(2)}`;

  countItems.textContent = cart.reduce((prev, curr) => prev + curr.qty, 0);

  if (discountAmount > 0) {
    discountSection.classList.remove('hidden');
    discount.textContent = `₹${discountAmount.toFixed(2)}`;
  } else {
    discountSection.classList.add('hidden');
    discount.textContent = `₹0.00`;
  }
}

// Render Cart HTML
function updateSummary() {
  if (!cart.length) {
    summaryContainer.innerHTML = `<p class="text-blue-300 text-sm">Your cart is empty</p>`;
    calculateTotals();
    return;
  }

  summaryContainer.innerHTML = cart
    .map((item) => {
      return `
      <div 
        class="cart-item rounded-lg py-2 px-3 bg-slate-900/40 mb-2"
        data-id="${item.id}"
      >
        <div class="flex items-start justify-between">
          <div class="flex flex-col flex-1">
            <h4 class="text-white font-semibold text-sm leading-tight">
              ${item.name}
            </h4>
            <div class="flex items-center gap-3 mt-1">
              <div class="flex items-center gap-2">
                <div class="flex items-center gap-1">
                  <button 
                    class="quantity-btn w-5 h-5 rounded text-white font-bold text-sm flex items-center justify-center" 
                    data-action="decrease"
                  >-</button>
                  <span class="qty text-white font-semibold text-sm w-6 text-center">
                    ${item.qty}
                  </span>
                  <button 
                    class="quantity-btn w-5 h-5 rounded text-white font-bold text-sm flex items-center justify-center" 
                    data-action="increase"
                  >+</button>
                </div>
              </div>
              <span class="text-white text-xs font-semibold">
                ₹${(item.price * item.qty).toFixed(2)}
              </span>
            </div>
          </div>
          <button
            class="text-white font-bold text-sm btn-remove w-6 h-6 flex items-center justify-center rounded bg-red-500/30 hover:bg-red-500/50"
            data-id="${item.id}"
          >x</button>
        </div>
      </div>
    `;
    })
    .join('');

  calculateTotals();
}
