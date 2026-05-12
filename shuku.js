// ===== SHUKRANI SHOES - Main Application Logic =====

// --- Navigation ---
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const navLinksContainer = document.getElementById('nav-links');

function showSection(sectionId) {
  sections.forEach(s => s.classList.remove('active'));
  navLinks.forEach(l => l.classList.remove('active'));
  const target = document.getElementById(sectionId);
  if (target) target.classList.add('active');
  const activeLink = document.querySelector(`[data-section="${sectionId}"]`);
  if (activeLink) activeLink.classList.add('active');
  navLinksContainer.classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

navLinks.forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    showSection(link.dataset.section);
  });
});

document.getElementById('logo-link').addEventListener('click', (e) => {
  e.preventDefault();
  showSection('hero-section');
});

document.getElementById('hero-shop-btn').addEventListener('click', () => showSection('shop-section'));
mobileMenuBtn.addEventListener('click', () => navLinksContainer.classList.toggle('open'));

// --- Toast Notifications ---
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const icon = document.getElementById('toast-icon');
  const msg = document.getElementById('toast-message');
  toast.className = 'toast ' + type;
  icon.textContent = type === 'success' ? '✓' : '✗';
  msg.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

// --- Format Currency ---
function formatPrice(amount) {
  return 'KSh ' + Number(amount).toLocaleString();
}

// =============================================
// SHOP - Load and Display Shoes
// =============================================
let allShoes = [];

async function loadShoes() {
  const { data, error } = await window.db
    .from('shoes')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error loading shoes:', error);
    return;
  }

  allShoes = data;
  renderShoeGrid();
  document.getElementById('stat-shoes').textContent = allShoes.length;

  // Real-time subscription
  window.db.channel('public:shoes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'shoes' }, () => loadShoes())
    .subscribe();
}

function renderShoeGrid() {
  const grid = document.getElementById('shoe-grid');
  const empty = document.getElementById('shop-empty');
  if (allShoes.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';
  grid.innerHTML = allShoes.map(shoe => `
    <div class="shoe-card">
      <div class="shoe-card-image-wrapper">
        <img src="${shoe.image_url}" alt="${shoe.name}" class="shoe-card-image" loading="lazy">
      </div>
      <div class="shoe-card-body">
        <h3 class="shoe-card-name">${shoe.name}</h3>
        <div class="shoe-card-price">${formatPrice(shoe.price)}</div>
        <div class="shoe-card-sizes">
          ${shoe.sizes.split(',').map(s => `<span class="size-tag">${s.trim()}</span>`).join('')}
        </div>
        <button class="btn btn-primary" onclick="openOrderModal('${shoe.id}')">Order Now</button>
      </div>
    </div>
  `).join('');
}

// =============================================
// ORDER MODAL
// =============================================
function openOrderModal(shoeId) {
  const shoe = allShoes.find(s => s.id === shoeId);
  if (!shoe) return;
  const modal = document.getElementById('order-modal');
  const info = document.getElementById('modal-shoe-info');
  const sizeSelect = document.getElementById('order-shoe-size');

  info.innerHTML = `
    <img src="${shoe.imageUrl}" alt="${shoe.name}" class="modal-shoe-img">
    <div>
      <div class="modal-shoe-name">${shoe.name}</div>
      <div class="modal-shoe-price">${formatPrice(shoe.price)}</div>
    </div>
  `;

  document.getElementById('order-shoe-id').value = shoe.id;
  document.getElementById('order-shoe-name-val').value = shoe.name;
  document.getElementById('order-shoe-price-val').value = shoe.price;
  document.getElementById('order-shoe-image-val').value = shoe.image_url;

  sizeSelect.innerHTML = '<option value="">Choose a size</option>';
  shoe.sizes.split(',').forEach(size => {
    const s = size.trim();
    sizeSelect.innerHTML += `<option value="${s}">${s}</option>`;
  });

  modal.style.display = 'flex';
}

document.getElementById('modal-close').addEventListener('click', () => {
  document.getElementById('order-modal').style.display = 'none';
});

document.getElementById('order-modal').addEventListener('click', (e) => {
  if (e.target === e.currentTarget) e.currentTarget.style.display = 'none';
});

// --- Place Order ---
document.getElementById('order-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.getElementById('place-order-btn');
  const btnText = document.getElementById('order-btn-text');
  const btnLoad = document.getElementById('order-btn-loading');
  btn.disabled = true; btnText.style.display = 'none'; btnLoad.style.display = 'inline-flex';

  try {
    const { error } = await window.db.from('orders').insert([{
      client_name: document.getElementById('order-client-name').value.trim(),
      client_phone: document.getElementById('order-client-phone').value.trim(),
      shoe_name: document.getElementById('order-shoe-name-val').value,
      shoe_size: document.getElementById('order-shoe-size').value,
      shoe_price: Number(document.getElementById('order-shoe-price-val').value),
      shoe_image: document.getElementById('order-shoe-image-val').value,
      shoe_id: document.getElementById('order-shoe-id').value,
      status: 'pending'
    }]);

    if (error) throw error;
    showToast('Order placed successfully! 🎉');
    document.getElementById('order-modal').style.display = 'none';
    document.getElementById('order-form').reset();
  } catch (err) {
    console.error('Order error:', err);
    showToast('Failed to place order. Try again.', 'error');
  } finally {
    btn.disabled = false; btnText.style.display = 'inline'; btnLoad.style.display = 'none';
  }
});

// =============================================
// MY ORDERS - Client Order Lookup
// =============================================
document.getElementById('lookup-btn').addEventListener('click', lookupOrders);
document.getElementById('lookup-phone').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') lookupOrders();
});

async function lookupOrders() {
  const phone = document.getElementById('lookup-phone').value.trim();
  if (!phone) { showToast('Please enter your phone number', 'error'); return; }

  const { data: orders, error } = await window.db
    .from('orders')
    .select('*')
    .eq('client_phone', phone)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Lookup error:', error);
    showToast('Error looking up orders. Try again.', 'error');
    return;
  }

  const container = document.getElementById('client-orders-container');
  const list = document.getElementById('client-orders-list');
  const summary = document.getElementById('orders-summary');

  if (!orders || orders.length === 0) {
    container.style.display = 'none';
    showToast('No orders found for this phone number', 'error');
    return;
  }

  const total = orders.reduce((sum, o) => sum + (o.shoe_price || 0), 0);

  summary.innerHTML = `
    <h3>Your Orders (${orders.length})</h3>
    <div class="total">Total: ${formatPrice(total)}</div>
  `;

  list.innerHTML = orders.map(order => `
    <div class="order-card">
      <img src="${order.shoe_image}" alt="${order.shoe_name}" class="order-card-image">
      <div class="order-card-info">
        <div class="order-card-name">${order.shoe_name}</div>
        <div class="order-card-detail">Size: ${order.shoe_size}</div>
      </div>
      <div class="order-card-price">${formatPrice(order.shoe_price)}</div>
      <span class="order-status ${order.status}">${order.status}</span>
    </div>
  `).join('');

  container.style.display = 'block';
}

// =============================================
// MANAGER - Authentication
// =============================================
const MANAGER_PASSWORD = 'ShukraniS';
let managerAuth = false;

document.getElementById('manager-login-btn').addEventListener('click', managerLogin);
document.getElementById('manager-password').addEventListener('keypress', (e) => {
  if (e.key === 'Enter') managerLogin();
});

function managerLogin() {
  const pw = document.getElementById('manager-password').value;
  if (pw === MANAGER_PASSWORD) {
    managerAuth = true;
    document.getElementById('manager-gate').style.display = 'none';
    document.getElementById('manager-dashboard').style.display = 'block';
    document.getElementById('gate-error').style.display = 'none';
    loadManagerData();
  } else {
    document.getElementById('gate-error').style.display = 'block';
  }
}

document.getElementById('manager-logout-btn').addEventListener('click', () => {
  managerAuth = false;
  document.getElementById('manager-dashboard').style.display = 'none';
  document.getElementById('manager-gate').style.display = 'flex';
  document.getElementById('manager-password').value = '';
});

// =============================================
// MANAGER - Add Shoe (Image Upload + Firestore)
// =============================================
const shoeImageInput = document.getElementById('shoe-image');
const imagePreview = document.getElementById('image-preview');
const uploadPlaceholder = document.getElementById('upload-placeholder');
let selectedImageFile = null;

shoeImageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    selectedImageFile = file;
    const reader = new FileReader();
    reader.onload = (ev) => {
      imagePreview.src = ev.target.result;
      imagePreview.style.display = 'block';
      uploadPlaceholder.style.display = 'none';
    };
    reader.readAsDataURL(file);
  }
});

document.getElementById('add-shoe-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!selectedImageFile) { showToast('Please select a shoe image', 'error'); return; }

  const btn = document.getElementById('add-shoe-btn');
  const btnText = document.getElementById('add-shoe-text');
  const btnLoad = document.getElementById('add-shoe-loading');
  btn.disabled = true; btnText.style.display = 'none'; btnLoad.style.display = 'inline-flex';

  try {
    const fileName = Date.now() + '_' + selectedImageFile.name;
    const { data: uploadData, error: uploadError } = await window.db.storage
      .from('shoes')
      .upload(fileName, selectedImageFile);

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = window.db.storage
      .from('shoes')
      .getPublicUrl(fileName);

    const imageUrl = publicUrlData.publicUrl;

    const { error: dbError } = await window.db.from('shoes').insert([{
      name: document.getElementById('shoe-name').value.trim(),
      price: Number(document.getElementById('shoe-price').value),
      sizes: document.getElementById('shoe-sizes').value.trim(),
      image_url: imageUrl
    }]);

    if (dbError) throw dbError;

    showToast('Shoe added to collection! 👟');
    document.getElementById('add-shoe-form').reset();
    imagePreview.style.display = 'none';
    uploadPlaceholder.style.display = 'flex';
    selectedImageFile = null;
  } catch (err) {
    console.error('Add shoe error:', err);
    showToast('Failed to add shoe. Try again.', 'error');
  } finally {
    btn.disabled = false; btnText.style.display = 'inline'; btnLoad.style.display = 'none';
  }
});

// =============================================
// MANAGER - Load Orders & Stats (Real-time)
// =============================================
let allOrders = [];
let currentFilter = 'all';

async function loadManagerData() {
  // Initial load
  const loadAll = async () => {
    const { data: orders, error: ordersError } = await window.db
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!ordersError) {
      allOrders = orders;
      updateStats();
      renderManagerOrders();
      const uniquePhones = new Set(allOrders.map(o => o.client_phone));
      document.getElementById('stat-clients').textContent = uniquePhones.size;
    }

    const { data: shoes, error: shoesError } = await window.db
      .from('shoes')
      .select('*')
      .order('created_at', { ascending: false });

    if (!shoesError) {
      const grid = document.getElementById('inventory-grid');
      let html = '';
      shoes.forEach(shoe => {
        html += `
          <div class="inventory-card">
            <button class="delete-shoe-btn" onclick="deleteShoe('${shoe.id}', '${shoe.image_url}')" title="Delete">✕</button>
            <img src="${shoe.image_url}" alt="${shoe.name}" loading="lazy">
            <div class="inventory-card-body">
              <div class="inventory-card-name">${shoe.name}</div>
              <div class="inventory-card-price">${formatPrice(shoe.price)}</div>
              <div class="inventory-card-sizes">Sizes: ${shoe.sizes}</div>
            </div>
          </div>
        `;
      });
      grid.innerHTML = html || '<div class="empty-state"><span class="empty-icon">📦</span><h3>No shoes in inventory</h3></div>';
    }
  };

  await loadAll();

  // Subscriptions
  window.db.channel('manager-updates')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => loadAll())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'shoes' }, () => loadAll())
    .subscribe();
}

function updateStats() {
  const totalOrders = allOrders.length;
  const soldOrders = allOrders.filter(o => o.status === 'sold');
  const pendingOrders = allOrders.filter(o => o.status === 'pending');
  const totalRevenue = soldOrders.reduce((sum, o) => sum + (o.shoe_price || 0), 0);

  document.getElementById('total-orders').textContent = totalOrders;
  document.getElementById('total-sold').textContent = soldOrders.length;
  document.getElementById('total-revenue').textContent = formatPrice(totalRevenue);
  document.getElementById('pending-orders').textContent = pendingOrders.length;
}

function renderManagerOrders() {
  const tbody = document.getElementById('manager-orders-body');
  const emptyEl = document.getElementById('orders-empty');
  let filtered = allOrders;

  if (currentFilter !== 'all') {
    filtered = allOrders.filter(o => o.status === currentFilter);
  }

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    emptyEl.style.display = 'block';
    return;
  }
  emptyEl.style.display = 'none';

  tbody.innerHTML = filtered.map(order => `
    <tr>
      <td>${order.client_name}</td>
      <td>${order.client_phone}</td>
      <td>${order.shoe_name}</td>
      <td>${order.shoe_size}</td>
      <td>${formatPrice(order.shoe_price)}</td>
      <td><span class="order-status ${order.status}">${order.status}</span></td>
      <td>
        ${order.status === 'pending'
          ? `<button class="btn btn-success btn-sm" onclick="markSold('${order.id}')">Mark Sold</button>`
          : '<span style="color:var(--text-muted);">Completed</span>'}
      </td>
    </tr>
  `).join('');
}

// Filter buttons
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderManagerOrders();
  });
});

// --- Mark Order as Sold ---
async function markSold(orderId) {
  try {
    const { error } = await window.db.from('orders').update({ status: 'sold' }).eq('id', orderId);
    if (error) throw error;
    showToast('Order marked as sold! 💰');
  } catch (err) {
    console.error('Mark sold error:', err);
    showToast('Failed to update order', 'error');
  }
}

// --- Delete Shoe ---
async function deleteShoe(shoeId, imageUrl) {
  if (!confirm('Are you sure you want to delete this shoe?')) return;
  try {
    const { error: dbError } = await window.db.from('shoes').delete().eq('id', shoeId);
    if (dbError) throw dbError;

    if (imageUrl) {
      const fileName = imageUrl.split('/').pop();
      await window.db.storage.from('shoes').remove([fileName]);
    }
    showToast('Shoe deleted from inventory');
  } catch (err) {
    console.error('Delete error:', err);
    showToast('Failed to delete shoe', 'error');
  }
}

// =============================================
// INIT - Load shoes on page load
// =============================================
loadShoes();
