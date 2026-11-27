/**
 * Arawelo Luxury Abaya & Hijab Collection
 * Core Global Client Script
 */

// ==========================================
// 1. CART MANAGEMENT (Stored in localStorage)
// ==========================================
const CART_STORAGE_KEY = 'arawelo_luxury_cart';

function getCart() {
  const cartJson = localStorage.getItem(CART_STORAGE_KEY);
  return cartJson ? JSON.parse(cartJson) : [];
}

function saveCart(cart) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  updateCartBadge();
  renderMiniCart();
}

function addToCart(product, size = '54 (M)', quantity = 1) {
  const cart = getCart();
  const existingIndex = cart.findIndex(item => item.id === product.id && item.size === size);

  if (existingIndex > -1) {
    cart[existingIndex].quantity += quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      currency: product.currency || 'KSH',
      size: size,
      color: product.color || 'Signature',
      image: product.image,
      quantity: quantity
    });
  }

  saveCart(cart);
  showToast(`Added "${product.name}" to your luxury bag.`);
  openMiniCart();
}

function removeFromCart(id, size) {
  let cart = getCart();
  cart = cart.filter(item => !(item.id === id && item.size === size));
  saveCart(cart);
  showToast('Item removed from bag');
  if (window.location.pathname.includes('cart.html')) {
    renderCartPage();
  }
}

function updateCartQuantity(id, size, change) {
  const cart = getCart();
  const item = cart.find(item => item.id === id && item.size === size);
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(id, size);
      return;
    }
    saveCart(cart);
    if (window.location.pathname.includes('cart.html')) {
      renderCartPage();
    }
  }
}

function getCartTotal() {
  const cart = getCart();
  return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
}

function getCartCount() {
  const cart = getCart();
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function formatKsh(amount) {
  return 'KSH ' + Number(amount).toLocaleString();
}

function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-count-badge');
  const count = getCartCount();
  badges.forEach(badge => {
    badge.textContent = count;
    if (count > 0) {
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  });
}

// ==========================================
// 2. MINI-CART SLIDE-OVER DRAWER
// ==========================================
function openMiniCart() {
  const drawer = document.getElementById('mini-cart-drawer');
  const overlay = document.getElementById('mini-cart-overlay');
  if (drawer && overlay) {
    drawer.classList.remove('translate-x-full');
    overlay.classList.remove('opacity-0', 'pointer-events-none');
    renderMiniCart();
  }
}

function closeMiniCart() {
  const drawer = document.getElementById('mini-cart-drawer');
  const overlay = document.getElementById('mini-cart-overlay');
  if (drawer && overlay) {
    drawer.classList.add('translate-x-full');
    overlay.classList.add('opacity-0', 'pointer-events-none');
  }
}

function renderMiniCart() {
  const container = document.getElementById('mini-cart-items');
  const subtotalElem = document.getElementById('mini-cart-subtotal');
  if (!container) return;

  const cart = getCart();

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="py-16 text-center text-stone-500">
        <svg class="w-12 h-12 mx-auto mb-4 text-stone-300 stroke-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
        <p class="font-serif text-lg tracking-wide text-stone-800">Your shopping bag is empty</p>
        <p class="text-xs text-stone-400 mt-1">Discover our royal collection of abayas and hijabs.</p>
        <a href="shop.html" class="inline-block mt-6 px-6 py-2.5 bg-maroon-primary text-white text-xs uppercase tracking-widest hover:bg-stone-900 transition">
          Explore Collection
        </a>
      </div>
    `;
    if (subtotalElem) subtotalElem.textContent = 'KSH 0';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="flex gap-4 py-4 border-b border-stone-100 items-start">
      <img src="${item.image}" alt="${item.name}" class="w-20 h-24 object-cover object-top border border-stone-100 flex-shrink-0" />
      <div class="flex-1 min-w-0">
        <h4 class="font-serif text-sm font-semibold text-stone-900 truncate">${item.name}</h4>
        <p class="text-xs text-stone-500 mt-0.5">Size: <span class="text-stone-800 font-medium">${item.size}</span></p>
        <p class="text-xs text-maroon-primary font-medium mt-1">${formatKsh(item.price)}</p>
        <div class="flex items-center gap-3 mt-3">
          <div class="flex items-center border border-stone-200">
            <button onclick="updateCartQuantity('${item.id}', '${item.size}', -1)" class="px-2 py-0.5 text-stone-500 hover:text-stone-900 text-xs">-</button>
            <span class="px-2 text-xs font-medium text-stone-800">${item.quantity}</span>
            <button onclick="updateCartQuantity('${item.id}', '${item.size}', 1)" class="px-2 py-0.5 text-stone-500 hover:text-stone-900 text-xs">+</button>
          </div>
          <button onclick="removeFromCart('${item.id}', '${item.size}')" class="text-xs text-stone-400 hover:text-rose-700 underline underline-offset-2 ml-auto">
            Remove
          </button>
        </div>
      </div>
    </div>
  `).join('');

  if (subtotalElem) {
    subtotalElem.textContent = formatKsh(getCartTotal());
  }
}

// ==========================================
// 3. TOAST NOTIFICATION
// ==========================================
function showToast(message) {
  let toast = document.getElementById('luxury-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'luxury-toast';
    toast.className = 'fixed bottom-6 right-6 z-50 bg-stone-900 text-white px-5 py-3 shadow-2xl text-xs uppercase tracking-widest flex items-center gap-3 border-l-4 border-maroon-primary transition duration-300 transform translate-y-10 opacity-0 pointer-events-none';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `
    <svg class="w-4 h-4 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
    </svg>
    <span>${message}</span>
  `;

  toast.classList.remove('translate-y-10', 'opacity-0', 'pointer-events-none');

  setTimeout(() => {
    toast.classList.add('translate-y-10', 'opacity-0', 'pointer-events-none');
  }, 3500);
}

// ==========================================
// 4. MOBILE MENU & SETUP ON LOAD
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  updateCartBadge();

  // Mobile menu toggle
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }

  // Mini cart triggers
  const cartTriggerBtns = document.querySelectorAll('.cart-drawer-trigger');
  cartTriggerBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openMiniCart();
    });
  });

  const cartCloseBtn = document.getElementById('mini-cart-close');
  const cartOverlay = document.getElementById('mini-cart-overlay');
  if (cartCloseBtn) cartCloseBtn.addEventListener('click', closeMiniCart);
  if (cartOverlay) cartOverlay.addEventListener('click', closeMiniCart);
});
