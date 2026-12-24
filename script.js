/* =========================================================
   URBANLY E-COMMERCE — APP LOGIC
   ========================================================= */

// ── Product Catalog ─────────────────────────────────────────
const PRODUCTS = [
  { id:1,  name:'Wireless Earbuds Pro',        cat:'Electronics', price:1499, oldPrice:2499, rating:4.6, emoji:'🎧', badge:'Best Seller', desc:'Premium wireless earbuds with active noise cancellation and 30-hour battery life.' },
  { id:2,  name:'Smart Watch Series 5',         cat:'Electronics', price:4599, oldPrice:5999, rating:4.7, emoji:'⌚', badge:'New', desc:'Track fitness, heart rate, and notifications with this sleek smartwatch.' },
  { id:3,  name:'Mechanical Keyboard RGB',      cat:'Electronics', price:3299, oldPrice:4999, rating:4.4, emoji:'⌨️', badge:'Sale', desc:'Tactile mechanical keys with customizable RGB backlight for gaming and work.' },
  { id:4,  name:'Bluetooth Speaker Mini',       cat:'Electronics', price:1299, oldPrice:1899, rating:4.3, emoji:'🔊', badge:null, desc:'Compact speaker with rich bass, waterproof design, 12-hour playtime.' },
  { id:5,  name:'Denim Jacket Classic',         cat:'Fashion',     price:2199, oldPrice:3199, rating:4.3, emoji:'🧥', badge:null, desc:'Timeless denim jacket made from premium cotton, perfect for any season.' },
  { id:6,  name:'Running Sneakers',             cat:'Fashion',     price:1999, oldPrice:2999, rating:4.5, emoji:'👟', badge:'Popular', desc:'Lightweight running shoes with breathable mesh and cushioned sole.' },
  { id:7,  name:'Casual Cotton T-Shirt',        cat:'Fashion',     price:499,  oldPrice:799,  rating:4.1, emoji:'👕', badge:'Sale', desc:'Soft, breathable 100% cotton t-shirt available in multiple colors.' },
  { id:8,  name:'Leather Wallet',               cat:'Fashion',     price:899,  oldPrice:1299, rating:4.4, emoji:'👛', badge:null, desc:'Genuine leather wallet with multiple card slots and coin pocket.' },
  { id:9,  name:'Minimalist Desk Lamp',         cat:'Home',        price:799,  oldPrice:1199, rating:4.3, emoji:'💡', badge:'New', desc:'Adjustable LED desk lamp with touch dimming and USB charging port.' },
  { id:10, name:'Ceramic Dinner Set (16pc)',    cat:'Home',        price:1899, oldPrice:2599, rating:4.6, emoji:'🍽️', badge:null, desc:'Elegant 16-piece ceramic dinnerware set for everyday dining.' },
  { id:11, name:'Scented Candle Collection',     cat:'Home',        price:449,  oldPrice:649,  rating:4.2, emoji:'🕯️', badge:null, desc:'Set of 3 aromatic candles — lavender, vanilla, and sandalwood scents.' },
  { id:12, name:'Cotton Bedsheet Set',          cat:'Home',        price:1299, oldPrice:1799, rating:4.5, emoji:'🛏️', badge:'Best Seller', desc:'Soft 300-thread-count cotton bedsheet with two matching pillow covers.' },
  { id:13, name:'Vitamin C Face Serum',         cat:'Beauty',      price:649,  oldPrice:899,  rating:4.7, emoji:'🧴', badge:'Best Seller', desc:'Brightening serum with vitamin C and hyaluronic acid for glowing skin.' },
  { id:14, name:'Matte Lipstick Set',           cat:'Beauty',      price:549,  oldPrice:799,  rating:4.4, emoji:'💄', badge:'Sale', desc:'Long-lasting matte lipstick set in 4 trending shades.' },
  { id:15, name:'Herbal Shampoo 500ml',         cat:'Beauty',      price:399,  oldPrice:549,  rating:4.3, emoji:'🧴', badge:null, desc:'Sulfate-free herbal shampoo for healthy, nourished hair.' },
  { id:16, name:'Yoga Mat Premium',             cat:'Sports',      price:999,  oldPrice:1499, rating:4.5, emoji:'🧘', badge:'Best Seller', desc:'Extra-thick non-slip yoga mat with carry strap, eco-friendly material.' },
  { id:17, name:'Resistance Bands Set',          cat:'Sports',      price:549,  oldPrice:799,  rating:4.3, emoji:'💪', badge:null, desc:'5-piece resistance band set for strength training and rehab workouts.' },
  { id:18, name:'Hydration Backpack',           cat:'Sports',      price:1699, oldPrice:2299, rating:4.6, emoji:'🎒', badge:'New', desc:'Lightweight backpack with 2L water bladder, ideal for hiking and cycling.' },
];

// ── App State ────────────────────────────────────────────────
let activeCategory = 'all';
let cart = JSON.parse(localStorage.getItem('urbanly_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('urbanly_wishlist') || '[]');
let pendingDetailQty = 1;
let currentDetailProduct = null;

// ── Persistence ──────────────────────────────────────────────
function saveCart() { localStorage.setItem('urbanly_cart', JSON.stringify(cart)); updateBadges(); }
function saveWishlist() { localStorage.setItem('urbanly_wishlist', JSON.stringify(wishlist)); updateBadges(); }

function updateBadges() {
  document.getElementById('cart-count').textContent = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('wishlist-count').textContent = wishlist.length;
}

// ── Helpers ──────────────────────────────────────────────────
function findProduct(id) { return PRODUCTS.find(p => p.id === id); }
function formatPrice(n) { return '₹' + n.toLocaleString('en-IN'); }
function starsHtml(r) {
  const full = Math.floor(r), half = r % 1 >= 0.5;
  return '★'.repeat(full) + (half ? '☆' : '');
}
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

// ── Category & Search & Sort ─────────────────────────────────
function setCategory(cat, btn) {
  activeCategory = cat;
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts();
}

function renderProducts() {
  const query = document.getElementById('search-input').value.trim().toLowerCase();
  const sort = document.getElementById('sort-select').value;

  let data = PRODUCTS.filter(p => {
    if (activeCategory !== 'all' && p.cat !== activeCategory) return false;
    if (query && !p.name.toLowerCase().includes(query)) return false;
    return true;
  });

  if (sort === 'price-asc')   data.sort((a,b) => a.price - b.price);
  if (sort === 'price-desc')  data.sort((a,b) => b.price - a.price);
  if (sort === 'rating-desc') data.sort((a,b) => b.rating - a.rating);

  document.getElementById('result-count').textContent = data.length;

  const grid = document.getElementById('products-grid');
  if (!data.length) {
    grid.innerHTML = `<div class="no-results"><div>🔍</div><p>No products found. Try a different search or category.</p></div>`;
    return;
  }

  grid.innerHTML = data.map(p => {
    const inWishlist = wishlist.includes(p.id);
    return `
    <div class="product-card" onclick="openProductModal(${p.id})">
      <div class="product-thumb">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
        <button class="wishlist-toggle ${inWishlist ? 'active' : ''}" onclick="event.stopPropagation(); toggleWishlist(${p.id})">
          ${inWishlist ? '❤️' : '🤍'}
        </button>
        ${p.emoji}
      </div>
      <div class="product-body">
        <div class="product-cat">${p.cat}</div>
        <div class="product-title">${p.name}</div>
        <div class="product-rating"><span class="stars">${starsHtml(p.rating)}</span> ${p.rating}</div>
        <div class="product-price-row">
          <div class="price-block">
            <span class="price">${formatPrice(p.price)}</span>
            <span class="old-price">${formatPrice(p.oldPrice)}</span>
          </div>
          <button class="btn-add-cart" id="quick-add-${p.id}" onclick="event.stopPropagation(); addToCart(${p.id}, 1, true)">Add</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

// ── Product Detail Modal ──────────────────────────────────────
function openProductModal(id) {
  currentDetailProduct = findProduct(id);
  pendingDetailQty = 1;
  renderProductModal();
  document.getElementById('product-modal-overlay').classList.add('show');
}

function renderProductModal() {
  const p = currentDetailProduct;
  const inWishlist = wishlist.includes(p.id);
  document.getElementById('product-modal-box').innerHTML = `
    <div class="product-detail">
      <div class="pd-image">${p.emoji}</div>
      <div class="pd-info">
        <div class="product-cat">${p.cat}</div>
        <h2>${p.name}</h2>
        <div class="product-rating"><span class="stars">${starsHtml(p.rating)}</span> ${p.rating} / 5.0</div>
        <div class="pd-price">${formatPrice(p.price)} <span class="old-price">${formatPrice(p.oldPrice)}</span></div>
        <p class="pd-desc">${p.desc}</p>
        <div class="pd-qty-row">
          <span>Quantity:</span>
          <div class="qty-control">
            <button onclick="changeDetailQty(-1)">−</button>
            <span id="detail-qty">${pendingDetailQty}</span>
            <button onclick="changeDetailQty(1)">+</button>
          </div>
        </div>
        <div class="pd-actions">
          <button class="btn-detail-cart" onclick="addToCart(${p.id}, pendingDetailQty); closeProductModal();">Add to Cart</button>
          <button class="btn-detail-wish" onclick="toggleWishlist(${p.id})">${inWishlist ? '❤️ Wishlisted' : '🤍 Wishlist'}</button>
        </div>
      </div>
    </div>
  `;
}

function changeDetailQty(delta) {
  pendingDetailQty = Math.max(1, pendingDetailQty + delta);
  document.getElementById('detail-qty').textContent = pendingDetailQty;
}

function closeProductModal(e) {
  if (e && e.target.id !== 'product-modal-overlay') return;
  document.getElementById('product-modal-overlay').classList.remove('show');
}

// ── Cart Logic ─────────────────────────────────────────────
function addToCart(id, qty = 1, isQuickAdd = false) {
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += qty;
  else cart.push({ id, qty });
  saveCart();
  renderCartPanel();

  const p = findProduct(id);
  showToast(`🛒 ${p.name} added to cart!`);

  if (isQuickAdd) {
    const btn = document.getElementById('quick-add-' + id);
    if (btn) {
      btn.textContent = '✓ Added';
      btn.classList.add('added');
      setTimeout(() => { btn.textContent = 'Add'; btn.classList.remove('added'); }, 1200);
    }
  }
}

function changeCartQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCartPanel();
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCartPanel();
}

function cartSubtotal() {
  return cart.reduce((sum, i) => {
    const p = findProduct(i.id);
    return sum + (p ? p.price * i.qty : 0);
  }, 0);
}

function renderCartPanel() {
  const container = document.getElementById('cart-items');
  if (!cart.length) {
    container.innerHTML = `<div class="empty-panel"><div>🛒</div>Your cart is empty.</div>`;
  } else {
    container.innerHTML = cart.map(i => {
      const p = findProduct(i.id);
      if (!p) return '';
      return `
        <div class="cart-line">
          <div class="cart-line-thumb">${p.emoji}</div>
          <div class="cart-line-info">
            <div class="name">${p.name}</div>
            <div class="price">${formatPrice(p.price)}</div>
            <div class="cart-line-qty">
              <button onclick="changeCartQty(${p.id}, -1)">−</button>
              <span>${i.qty}</span>
              <button onclick="changeCartQty(${p.id}, 1)">+</button>
            </div>
          </div>
          <button class="cart-line-remove" onclick="removeFromCart(${p.id})">🗑</button>
        </div>
      `;
    }).join('');
  }
  document.getElementById('cart-subtotal').textContent = formatPrice(cartSubtotal());
}

// ── Wishlist Logic ─────────────────────────────────────────
function toggleWishlist(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(w => w !== id);
    showToast('Removed from wishlist');
  } else {
    wishlist.push(id);
    showToast('❤️ Added to wishlist');
  }
  saveWishlist();
  renderProducts();
  renderWishlistPanel();
  if (currentDetailProduct) renderProductModal();
}

function renderWishlistPanel() {
  const container = document.getElementById('wishlist-items');
  if (!wishlist.length) {
    container.innerHTML = `<div class="empty-panel"><div>❤️</div>Your wishlist is empty.</div>`;
    return;
  }
  container.innerHTML = wishlist.map(id => {
    const p = findProduct(id);
    if (!p) return '';
    return `
      <div class="wishlist-line">
        <div class="cart-line-thumb">${p.emoji}</div>
        <div class="cart-line-info">
          <div class="name">${p.name}</div>
          <div class="price">${formatPrice(p.price)}</div>
        </div>
        <button class="cart-line-remove" onclick="toggleWishlist(${p.id}); renderWishlistPanel();">🗑</button>
      </div>
    `;
  }).join('');
}

// ── Side Panels ──────────────────────────────────────────────
function toggleCartPanel() {
  const panel = document.getElementById('cart-panel');
  const overlay = document.getElementById('cart-overlay');
  const opening = !panel.classList.contains('open');
  document.querySelectorAll('.side-panel').forEach(p => p.classList.remove('open'));
  if (opening) {
    renderCartPanel();
    panel.classList.add('open');
    overlay.classList.add('show');
  } else {
    overlay.classList.remove('show');
  }
}

function toggleWishlistPanel() {
  const panel = document.getElementById('wishlist-panel');
  const overlay = document.getElementById('cart-overlay');
  const opening = !panel.classList.contains('open');
  document.querySelectorAll('.side-panel').forEach(p => p.classList.remove('open'));
  if (opening) {
    renderWishlistPanel();
    panel.classList.add('open');
    overlay.classList.add('show');
  } else {
    overlay.classList.remove('show');
  }
}

function closeAllPanels(e) {
  if (e && e.target.id !== 'cart-overlay') return;
  document.querySelectorAll('.side-panel').forEach(p => p.classList.remove('open'));
  document.getElementById('cart-overlay').classList.remove('show');
}

// ── Checkout Flow ─────────────────────────────────────────────
function openCheckout() {
  if (!cart.length) { showToast('Your cart is empty!'); return; }
  document.getElementById('checkout-form-view').style.display = 'block';
  document.getElementById('checkout-success-view').style.display = 'none';
  renderCheckoutSummary();
  document.getElementById('checkout-overlay').classList.add('show');
}

function renderCheckoutSummary() {
  const subtotal = cartSubtotal();
  const shipping = subtotal > 999 || subtotal === 0 ? 0 : 60;
  const total = subtotal + shipping;
  document.getElementById('checkout-summary').innerHTML = `
    <div class="row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
    <div class="row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
    <div class="row total"><span>Total</span><span>${formatPrice(total)}</span></div>
  `;
}

function closeCheckout(e) {
  if (e && e.target.id !== 'checkout-overlay') return;
  document.getElementById('checkout-overlay').classList.remove('show');
}
function toggleCheckoutClose() { document.getElementById('checkout-overlay').classList.remove('show'); }

function placeOrder() {
  const name = document.getElementById('cf-name').value.trim();
  const phone = document.getElementById('cf-phone').value.trim();
  const address = document.getElementById('cf-address').value.trim();
  const city = document.getElementById('cf-city').value.trim();
  const pincode = document.getElementById('cf-pincode').value.trim();

  if (!name || !phone || !address || !city || !pincode) {
    alert('Please fill in all delivery details.');
    return;
  }

  const orderId = 'URB' + Date.now().toString().slice(-8);

  document.getElementById('success-name').textContent = name;
  document.getElementById('order-id').textContent = orderId;
  document.getElementById('checkout-form-view').style.display = 'none';
  document.getElementById('checkout-success-view').style.display = 'block';

  // Clear cart after order
  cart = [];
  saveCart();
  renderCartPanel();
  ['cf-name','cf-phone','cf-address','cf-city','cf-pincode'].forEach(id => document.getElementById(id).value = '');
}

function closeCheckoutSuccess() {
  document.getElementById('checkout-overlay').classList.remove('show');
}

// ── Newsletter (mock) ────────────────────────────────────────
function subscribeNewsletter() {
  showToast('🎉 Subscribed! Check your inbox soon.');
}

// ── Init ───────────────────────────────────────────────────
renderProducts();
updateBadges();
