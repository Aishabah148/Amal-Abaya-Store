/**
 * Amal Abaya - Luxury Modest Fashion & Hijab Store
 * Frontend Application Logic
 * Location: Serrekunda | Phone: 877042515 | Email: babybah22@icloud.com
 */

const state = {
  products: [],
  filteredProducts: [],
  activeCategory: 'all',
  searchQuery: '',
  bag: [],
  selectedModalProduct: null,
  selectedModalSize: '54',
  ownerPhone: '877042515',
  ownerEmail: 'babybah22@icloud.com'
};

// ================= INITIALIZATION =================
document.addEventListener('DOMContentLoaded', async () => {
  loadBagFromStorage();
  updateBagBadge();
  setupEventListeners();

  await fetchProducts();
});

function setupEventListeners() {
  // Mobile Nav Toggle
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
    });
  }

  // Shopping Bag Drawer
  const openBagBtn = document.getElementById('openBagBtn');
  const bagDrawerBackdrop = document.getElementById('bagDrawerBackdrop');
  if (openBagBtn) openBagBtn.addEventListener('click', openBagDrawer);
  if (bagDrawerBackdrop) {
    bagDrawerBackdrop.addEventListener('click', (e) => {
      if (e.target === bagDrawerBackdrop) closeBagDrawer();
    });
  }

  // Live Search Input
  const searchInput = document.getElementById('abayaSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value.trim().toLowerCase();
      applyFilters();
    });
  }
}

// ================= FETCH PRODUCTS =================
async function fetchProducts() {
  try {
    const res = await fetch('/api/products');
    const data = await res.json();
    if (data.success && data.data) {
      state.products = data.data;
      state.filteredProducts = [...data.data];

      renderNewArrivalsGrid();
      renderFullCollectionGrid();

      const totalCountElem = document.getElementById('totalAbayaCount');
      if (totalCountElem) totalCountElem.textContent = state.products.length;
    }
  } catch (err) {
    console.error('Failed to load abayas:', err);
    showToast('Failed to load collections. Please refresh.', 'error');
  }
}

// ================= RENDER NEW ARRIVALS (MATCHING REFERENCE EXACTLY) =================
function renderNewArrivalsGrid() {
  const container = document.getElementById('newArrivalsGrid');
  if (!container) return;

  // Select top items for New Arrivals (the first 6 items or items marked is_new_arrival)
  const newArrivals = state.products.filter(p => p.is_new_arrival).slice(0, 6);
  const itemsToRender = newArrivals.length >= 6 ? newArrivals : state.products.slice(0, 6);

  container.innerHTML = itemsToRender.map(product => {
    return `
      <div class="editorial-card group flex flex-col cursor-pointer" onclick="openQuickViewModal(${product.id})">
        
        <!-- Portrait Image (Clean, No Distractions) -->
        <div class="aspect-[3/4] bg-stone-100 overflow-hidden relative mb-4">
          <img src="${product.image_url}" 
               alt="${product.name}" 
               class="img-zoom w-full h-full object-cover object-top">
          
          <!-- Hover Quick Action Bar -->
          <div class="absolute inset-x-0 bottom-0 p-3 bg-white/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-between text-[11px] uppercase tracking-wider font-semibold text-stone-900">
            <span>Quick View & Sizes</span>
            <i data-lucide="arrow-right" class="w-3.5 h-3.5 text-maroon-800"></i>
          </div>
        </div>

        <!-- Typography strictly matching reference screenshot -->
        <div class="space-y-1">
          <p class="font-sans text-xs sm:text-sm font-semibold text-stone-900 tracking-wide">
            ${product.currency || 'KSH'} ${parseFloat(product.price).toFixed(0)}.
          </p>
          <h3 class="font-serif text-xs text-stone-600 tracking-wide uppercase line-clamp-1 group-hover:text-maroon-800 transition-colors">
            ${product.name}
          </h3>
        </div>

      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons();
}

// ================= RENDER FULL COLLECTION =================
function renderFullCollectionGrid() {
  const container = document.getElementById('fullCollectionGrid');
  if (!container) return;

  if (state.filteredProducts.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center text-xs tracking-widest uppercase text-stone-600">
        <p class="font-serif text-lg text-stone-800">No abayas found matching your search</p>
        <button onclick="clearCollectionFilter()" class="mt-4 bg-maroon-800 text-white px-6 py-2.5 font-medium">
          Show All Abayas
        </button>
      </div>
    `;
    return;
  }

  container.innerHTML = state.filteredProducts.map(product => {
    return `
      <div class="editorial-card group flex flex-col bg-white p-3 border border-stone-100 shadow-sm hover:shadow-md transition-all">
        
        <!-- Image with Quick View trigger -->
        <div class="aspect-[3/4] bg-stone-100 overflow-hidden relative cursor-pointer" onclick="openQuickViewModal(${product.id})">
          <img src="${product.image_url}" 
               alt="${product.name}" 
               class="img-zoom w-full h-full object-cover object-top">
          
          <span class="absolute top-3 left-3 bg-white/90 text-maroon-800 text-[10px] uppercase tracking-widest px-2.5 py-1 font-bold">
            ${product.category_name || 'Haute Modest'}
          </span>
        </div>

        <!-- Content -->
        <div class="pt-4 flex-1 flex flex-col justify-between space-y-3">
          <div>
            <div class="flex items-baseline justify-between">
              <span class="font-sans text-sm font-bold text-stone-900">
                ${product.currency || 'KSH'} ${parseFloat(product.price).toFixed(0)}.
              </span>
              <span class="text-[10px] text-stone-600 font-mono">Sizes 52 - 60</span>
            </div>

            <h4 class="font-serif text-xs font-medium text-stone-800 uppercase tracking-wide mt-1 cursor-pointer hover:text-maroon-800 transition-colors" onclick="openQuickViewModal(${product.id})">
              ${product.name}
            </h4>

            <p class="text-[11px] text-stone-600 mt-1 line-clamp-2 leading-relaxed">
              ${product.description}
            </p>
          </div>

          <!-- Action Buttons -->
          <div class="pt-3 border-t border-stone-100 grid grid-cols-2 gap-2 text-[11px] uppercase tracking-wider font-semibold">
            <button onclick="openQuickViewModal(${product.id})" 
                    class="py-2.5 border border-stone-300 hover:border-maroon-800 text-stone-800 transition-colors">
              Details
            </button>
            <button onclick="quickAddProductToBag(${product.id})" 
                    class="py-2.5 bg-maroon-800 hover:bg-maroon-900 text-white transition-colors">
              Add To Bag
            </button>
          </div>

        </div>

      </div>
    `;
  }).join('');

  if (window.lucide) window.lucide.createIcons();
}

function filterCategory(slug) {
  state.activeCategory = slug;

  document.querySelectorAll('.cat-pill').forEach(btn => {
    btn.classList.remove('bg-maroon-800', 'text-white', 'active');
    btn.classList.add('bg-white', 'text-stone-700');
  });

  const activeBtn = event.currentTarget || document.querySelector(`.cat-pill[onclick*="'${slug}'"]`);
  if (activeBtn) {
    activeBtn.classList.remove('bg-white', 'text-stone-700');
    activeBtn.classList.add('bg-maroon-800', 'text-white', 'active');
  }

  applyFilters();
}

function applyFilters() {
  let list = [...state.products];

  if (state.activeCategory !== 'all') {
    list = list.filter(p => p.category_slug === state.activeCategory || (p.category_name && p.category_name.toLowerCase().replace(/\s+/g, '-').includes(state.activeCategory)));
  }

  if (state.searchQuery) {
    list = list.filter(p => 
      p.name.toLowerCase().includes(state.searchQuery) ||
      (p.tagline && p.tagline.toLowerCase().includes(state.searchQuery)) ||
      (p.description && p.description.toLowerCase().includes(state.searchQuery)) ||
      (p.fabric && p.fabric.toLowerCase().includes(state.searchQuery))
    );
  }

  state.filteredProducts = list;
  renderFullCollectionGrid();
}

function clearCollectionFilter() {
  state.searchQuery = '';
  const searchInput = document.getElementById('abayaSearchInput');
  if (searchInput) searchInput.value = '';
  filterCategory('all');
}

// ================= QUICK VIEW & SIZING MODAL =================
function openQuickViewModal(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  state.selectedModalProduct = product;
  state.selectedModalSize = '54'; // Default medium size

  document.getElementById('modalProductImage').src = product.image_url;
  document.getElementById('modalProductCategory').textContent = product.category_name || 'Amal Abaya Couture';
  document.getElementById('modalProductName').textContent = product.name;
  document.getElementById('modalProductPrice').textContent = `${product.currency || 'KSH'} ${parseFloat(product.price).toFixed(0)}.`;
  document.getElementById('modalProductDescription').textContent = product.description;
  document.getElementById('modalProductFabric').textContent = product.fabric || 'Imperial Crepe & Nida Silk';
  document.getElementById('modalProductColor').textContent = product.color_name || 'Signature';

  // Reset size buttons
  document.querySelectorAll('#modalSizeButtons .size-btn').forEach(btn => {
    btn.classList.remove('selected');
    if (btn.textContent.trim() === '54') btn.classList.add('selected');
  });

  const modal = document.getElementById('quickViewModal');
  if (modal) modal.classList.remove('hidden');
}

function closeQuickViewModal() {
  const modal = document.getElementById('quickViewModal');
  if (modal) modal.classList.add('hidden');
}

function selectModalSize(size) {
  state.selectedModalSize = size;
  document.querySelectorAll('#modalSizeButtons .size-btn').forEach(btn => {
    btn.classList.remove('selected');
    if (btn.textContent.trim() === size) {
      btn.classList.add('selected');
    }
  });
}

function addModalProductToBag() {
  if (!state.selectedModalProduct) return;

  const item = {
    id: `${state.selectedModalProduct.id}-${state.selectedModalSize}`,
    product_id: state.selectedModalProduct.id,
    name: state.selectedModalProduct.name,
    size: state.selectedModalSize,
    color: state.selectedModalProduct.color_name || 'Signature',
    price: parseFloat(state.selectedModalProduct.price),
    currency: state.selectedModalProduct.currency || 'KSH',
    image_url: state.selectedModalProduct.image_url,
    quantity: 1
  };

  const existingIdx = state.bag.findIndex(i => i.id === item.id);
  if (existingIdx > -1) {
    state.bag[existingIdx].quantity += 1;
  } else {
    state.bag.unshift(item);
  }

  saveBagToStorage();
  updateBagBadge();
  closeQuickViewModal();
  showToast(`Added to your shopping bag (Size ${state.selectedModalSize}) ✨`, 'success');
  openBagDrawer();
}

function quickAddProductToBag(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  const item = {
    id: `${product.id}-54`,
    product_id: product.id,
    name: product.name,
    size: '54',
    color: product.color_name || 'Signature',
    price: parseFloat(product.price),
    currency: product.currency || 'KSH',
    image_url: product.image_url,
    quantity: 1
  };

  const existingIdx = state.bag.findIndex(i => i.id === item.id);
  if (existingIdx > -1) {
    state.bag[existingIdx].quantity += 1;
  } else {
    state.bag.unshift(item);
  }

  saveBagToStorage();
  updateBagBadge();
  showToast(`Added ${product.name} (Size 54) to bag`, 'success');
}

function orderModalProductViaWhatsApp() {
  if (!state.selectedModalProduct) return;

  const p = state.selectedModalProduct;
  const size = state.selectedModalSize;
  const price = `${p.currency || 'KSH'} ${parseFloat(p.price).toFixed(0)}`;

  const text = encodeURIComponent(
    `Hello Amal Abaya (Serrekunda)!\nI would like to order:\n` +
    `• *${p.name}*\n` +
    `• *Size:* ${size} (Height guide)\n` +
    `• *Price:* ${price}\n` +
    `Please confirm availability and delivery.`
  );

  const cleanPhone = state.ownerPhone.replace(/\D/g, '');
  const waPhone = cleanPhone.startsWith('220') ? cleanPhone : `220${cleanPhone}`;
  window.open(`https://wa.me/${waPhone}?text=${text}`, '_blank');
}

// ================= SHOPPING BAG DRAWER =================
function openBagDrawer() {
  const backdrop = document.getElementById('bagDrawerBackdrop');
  const panel = document.getElementById('bagDrawerPanel');
  if (backdrop && panel) {
    backdrop.classList.remove('hidden');
    setTimeout(() => panel.classList.remove('translate-x-full'), 10);
    renderBagDrawer();
  }
}

function closeBagDrawer() {
  const backdrop = document.getElementById('bagDrawerBackdrop');
  const panel = document.getElementById('bagDrawerPanel');
  if (backdrop && panel) {
    panel.classList.add('translate-x-full');
    setTimeout(() => backdrop.classList.add('hidden'), 300);
  }
}

function renderBagDrawer() {
  const listContainer = document.getElementById('bagItemsList');
  const emptyView = document.getElementById('emptyBagView');
  const footer = document.getElementById('bagFooterSection');
  if (!listContainer) return;

  if (state.bag.length === 0) {
    listContainer.innerHTML = '';
    if (emptyView) emptyView.classList.remove('hidden');
    if (footer) footer.classList.add('hidden');
    return;
  }

  if (emptyView) emptyView.classList.add('hidden');
  if (footer) footer.classList.remove('hidden');

  let subtotal = 0;

  listContainer.innerHTML = state.bag.map((item, index) => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;

    return `
      <div class="flex items-start gap-4 p-3 border border-stone-200 bg-white">
        <img src="${item.image_url}" alt="${item.name}" class="w-16 h-20 object-cover object-top bg-stone-100 flex-shrink-0">
        
        <div class="flex-1 min-w-0">
          <div class="flex items-start justify-between gap-1">
            <h4 class="font-serif text-xs font-semibold uppercase tracking-wider text-stone-900 truncate">${item.name}</h4>
            <button onclick="removeBagItem(${index})" class="text-stone-600 hover:text-maroon-800 p-0.5">
              <i data-lucide="x" class="w-4 h-4"></i>
            </button>
          </div>

          <div class="text-[11px] text-stone-600 space-y-0.5 mt-1">
            <p><strong>Size:</strong> ${item.size}</p>
            <p class="font-bold text-maroon-800">${item.currency || 'KSH'} ${item.price.toFixed(0)}</p>
          </div>

          <div class="flex items-center justify-between mt-2 pt-2 border-t border-stone-100">
            <div class="flex items-center border border-stone-300 px-2 py-0.5 text-xs">
              <button onclick="updateBagQuantity(${index}, -1)" class="text-stone-600 hover:text-black font-bold px-1.5">-</button>
              <span class="px-2 font-mono font-semibold">${item.quantity}</span>
              <button onclick="updateBagQuantity(${index}, 1)" class="text-stone-600 hover:text-black font-bold px-1.5">+</button>
            </div>
            <span class="text-xs font-bold font-serif">${item.currency || 'KSH'} ${itemTotal.toFixed(0)}</span>
          </div>

        </div>
      </div>
    `;
  }).join('');

  const bagTotalText = document.getElementById('bagTotalText');
  if (bagTotalText) bagTotalText.textContent = `KSH ${subtotal.toFixed(2)}`;

  if (window.lucide) window.lucide.createIcons();
}

function updateBagQuantity(index, delta) {
  if (!state.bag[index]) return;
  state.bag[index].quantity += delta;
  if (state.bag[index].quantity <= 0) {
    state.bag.splice(index, 1);
  }
  saveBagToStorage();
  updateBagBadge();
  renderBagDrawer();
}

function removeBagItem(index) {
  if (!state.bag[index]) return;
  state.bag.splice(index, 1);
  saveBagToStorage();
  updateBagBadge();
  renderBagDrawer();
  showToast('Removed item from bag', 'info');
}

function saveBagToStorage() {
  localStorage.setItem('amal_abaya_bag', JSON.stringify(state.bag));
}

function loadBagFromStorage() {
  try {
    const raw = localStorage.getItem('amal_abaya_bag');
    if (raw) state.bag = JSON.parse(raw);
  } catch (e) {
    state.bag = [];
  }
}

function updateBagBadge() {
  const badge = document.getElementById('bagCountBadge');
  if (badge) {
    const count = state.bag.reduce((sum, i) => sum + i.quantity, 0);
    badge.textContent = count;
  }
}

// ================= WHATSAPP ORDER DIRECT DISPATCH =================
function checkoutViaWhatsApp() {
  if (state.bag.length === 0) {
    showToast('Your shopping bag is empty!', 'info');
    return;
  }

  let subtotal = 0;
  let lines = `✨ *AMAL ABAYA ORDER INQUIRY*\n`;
  lines += `*Atelier Location:* Serrekunda\n\n`;
  lines += `*Selected Abayas:*\n`;

  state.bag.forEach((item, idx) => {
    const itemTotal = item.price * item.quantity;
    subtotal += itemTotal;
    lines += `${idx + 1}. ${item.name}\n   - Size: ${item.size}\n   - Qty: ${item.quantity}\n   - Price: ${item.currency || 'KSH'} ${itemTotal}\n`;
  });

  lines += `\n*Total Amount:* KSH ${subtotal.toFixed(2)}\n`;
  lines += `*Delivery:* Serrekunda Pick-up / Direct Courier\n\n`;
  lines += `Please confirm my order. Thank you!`;

  const cleanPhone = state.ownerPhone.replace(/\D/g, '');
  const waPhone = cleanPhone.startsWith('220') ? cleanPhone : `220${cleanPhone}`;
  window.open(`https://wa.me/${waPhone}?text=${encodeURIComponent(lines)}`, '_blank');
}

// ================= WEB ORDER CHECKOUT =================
function openCheckoutModal() {
  if (state.bag.length === 0) {
    showToast('Your bag is empty!', 'info');
    return;
  }
  closeBagDrawer();

  const subtotal = state.bag.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const checkoutTotal = document.getElementById('checkoutAmountTotal');
  if (checkoutTotal) checkoutTotal.textContent = `KSH ${subtotal.toFixed(2)}`;

  const modal = document.getElementById('checkoutModal');
  if (modal) modal.classList.remove('hidden');
}

function closeCheckoutModal() {
  const modal = document.getElementById('checkoutModal');
  if (modal) modal.classList.add('hidden');
}

async function handleWebOrderSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('orderCustName').value.trim();
  const phone = document.getElementById('orderCustPhone').value.trim();
  const email = document.getElementById('orderCustEmail').value.trim();
  const address = document.getElementById('orderCustAddress').value.trim();
  const notes = document.getElementById('orderCustNotes').value.trim();
  const submitBtn = document.getElementById('submitOrderBtn');

  const payload = {
    customer_name: name,
    customer_phone: phone,
    customer_email: email,
    delivery_address: address,
    delivery_city: 'Serrekunda',
    order_notes: notes,
    items: state.bag
  };

  try {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing Order...';

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await res.json();

    if (data.success && data.order) {
      // Clear bag
      state.bag = [];
      saveBagToStorage();
      updateBagBadge();

      closeCheckoutModal();
      showReceiptModal(data.order, data.whatsappOrderUrl);
      showToast('Order received with grace! ✨', 'success');
    } else {
      showToast(data.message || 'Failed to place order.', 'error');
    }
  } catch (err) {
    console.error('Order error:', err);
    showToast('Server connection error. Please try again or order on WhatsApp.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Confirm Order';
  }
}

function showReceiptModal(order, whatsappUrl) {
  const modal = document.getElementById('receiptModal');
  if (!modal) return;

  document.getElementById('receiptOrderCode').textContent = order.order_code;
  document.getElementById('receiptCustomerName').textContent = order.customer_name;
  document.getElementById('receiptTotal').textContent = `KSH ${parseFloat(order.total_amount).toFixed(2)}`;

  const waLink = document.getElementById('receiptWhatsAppLink');
  if (waLink && whatsappUrl) {
    waLink.href = whatsappUrl;
  }

  modal.classList.remove('hidden');
}

function closeReceiptModal() {
  const modal = document.getElementById('receiptModal');
  if (modal) modal.classList.add('hidden');
}

// ================= CONTACT FORM DISPATCH TO EMAIL & PHONE =================
async function handleContactSubmit(e) {
  e.preventDefault();

  const name = document.getElementById('contactName').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const phone = document.getElementById('contactPhone').value.trim();
  const subject = document.getElementById('contactSubject').value.trim();
  const message = document.getElementById('contactMessage').value.trim();
  const submitBtn = document.getElementById('contactSubmitBtn');

  try {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Sending to Atelier...</span>`;

    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, phone, subject, message })
    });

    const data = await res.json();

    if (data.success) {
      showToast('Message sent to babybah22@icloud.com! ✉️', 'success');

      // Show direct WhatsApp action
      const shortcutBox = document.getElementById('contactWhatsappShortcut');
      const waBtn = document.getElementById('contactDirectWaBtn');
      if (shortcutBox && waBtn && data.whatsappLink) {
        waBtn.href = data.whatsappLink;
        shortcutBox.classList.remove('hidden');
      }

      e.target.reset();
    } else {
      showToast(data.message || 'Error sending message', 'error');
    }
  } catch (err) {
    console.error('Contact error:', err);
    showToast('Failed to connect to email service. You can also chat on WhatsApp.', 'error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = `<span>Send Message</span> <i data-lucide="send" class="w-4 h-4"></i>`;
    if (window.lucide) window.lucide.createIcons();
  }
}

// ================= TOAST SYSTEM =================
function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  const bgStyles = {
    success: 'bg-stone-900 text-white border-l-4 border-emerald-500',
    error: 'bg-maroon-800 text-white border-l-4 border-rose-400',
    info: 'bg-stone-900 text-white border-l-4 border-sand'
  };

  toast.className = `${bgStyles[type] || bgStyles.info} px-5 py-3.5 shadow-2xl text-xs tracking-wider uppercase font-medium flex items-center gap-2 transform translate-y-4 opacity-0 transition-all duration-300 pointer-events-auto`;
  toast.innerHTML = `<span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => toast.classList.remove('translate-y-4', 'opacity-0'), 10);
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
