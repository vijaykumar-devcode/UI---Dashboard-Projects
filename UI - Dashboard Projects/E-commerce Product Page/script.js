// script.js
// ---------- PRODUCT DATA (simulated) ----------
const products = [
  { id: 1, name: "Wireless Headphones", category: "Electronics", price: 59.99, rating: 4.5, image: "https://picsum.photos/id/1/200/200", images: ["https://picsum.photos/id/1/200/200", "https://picsum.photos/id/2/200/200", "https://picsum.photos/id/3/200/200"] },
  { id: 2, name: "Running Shoes", category: "Sports", price: 79.99, rating: 4.2, image: "https://picsum.photos/id/2/200/200", images: ["https://picsum.photos/id/2/200/200", "https://picsum.photos/id/3/200/200"] },
  { id: 3, name: "Smart Watch", category: "Electronics", price: 199.99, rating: 4.7, image: "https://picsum.photos/id/3/200/200", images: ["https://picsum.photos/id/3/200/200", "https://picsum.photos/id/4/200/200"] },
  { id: 4, name: "Backpack", category: "Fashion", price: 39.99, rating: 4.0, image: "https://picsum.photos/id/4/200/200", images: ["https://picsum.photos/id/4/200/200", "https://picsum.photos/id/5/200/200"] },
  { id: 5, name: "Sunglasses", category: "Fashion", price: 25.50, rating: 3.9, image: "https://picsum.photos/id/5/200/200", images: ["https://picsum.photos/id/5/200/200"] },
  { id: 6, name: "Yoga Mat", category: "Sports", price: 29.99, rating: 4.8, image: "https://picsum.photos/id/6/200/200", images: ["https://picsum.photos/id/6/200/200", "https://picsum.photos/id/7/200/200"] },
  { id: 7, name: "Coffee Maker", category: "Home", price: 89.99, rating: 4.3, image: "https://picsum.photos/id/7/200/200", images: ["https://picsum.photos/id/7/200/200"] },
  { id: 8, name: "Desk Lamp", category: "Home", price: 45.00, rating: 4.1, image: "https://picsum.photos/id/8/200/200", images: ["https://picsum.photos/id/8/200/200", "https://picsum.photos/id/9/200/200"] }
];

// ---------- GLOBAL STATE ----------
let cart = JSON.parse(localStorage.getItem('shopx_cart')) || [];
let currentProducts = [...products];
let activeCategory = null;
let priceFilter = 'all';
let ratingFilter = 'all';
let sortBy = 'default';
let searchTerm = '';

// ---------- DOM ELEMENTS ----------
const productsGrid = document.getElementById('productsGrid');
const cartCountSpan = document.getElementById('cartCount');
const cartDrawer = document.getElementById('cartDrawer');
const cartOverlay = document.getElementById('cartOverlay');
const cartIcon = document.getElementById('cartIcon');
const closeCart = document.getElementById('closeCart');
const cartItemsDiv = document.getElementById('cartItems');
const cartTotalSpan = document.getElementById('cartTotal');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const sortSelect = document.getElementById('sortSelect');
const categoryList = document.getElementById('categoryList');
const priceRadios = document.querySelectorAll('input[name="price"]');
const ratingRadios = document.querySelectorAll('input[name="rating"]');
const clearFiltersBtn = document.getElementById('clearFilters');
const productModal = document.getElementById('productModal');
const closeModal = document.getElementById('closeModal');
const modalBody = document.getElementById('modalBody');
const checkoutPage = document.getElementById('checkoutPage');
const backToShop = document.getElementById('backToShop');
const checkoutBtn = document.getElementById('checkoutBtn');
const orderSummaryDiv = document.getElementById('orderSummary');
const toast = document.getElementById('toast');

// ---------- HELPER FUNCTIONS ----------
function showToast(msg, duration = 2500) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

function saveCart() {
  localStorage.setItem('shopx_cart', JSON.stringify(cart));
  updateCartCounter();
  renderCartDrawer();
}

function updateCartCounter() {
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  cartCountSpan.textContent = totalItems;
}

// ---------- RENDER PRODUCT GRID (with filters & sort) ----------
function filterAndSortProducts() {
  let filtered = [...products];

  // category
  if (activeCategory) {
    filtered = filtered.filter(p => p.category === activeCategory);
  }

  // price
  if (priceFilter !== 'all') {
    if (priceFilter === '0-25') filtered = filtered.filter(p => p.price < 25);
    else if (priceFilter === '25-50') filtered = filtered.filter(p => p.price >= 25 && p.price <= 50);
    else if (priceFilter === '50-100') filtered = filtered.filter(p => p.price >= 50 && p.price <= 100);
    else if (priceFilter === '100+') filtered = filtered.filter(p => p.price > 100);
  }

  // rating
  if (ratingFilter !== 'all') {
    const minRating = parseInt(ratingFilter);
    filtered = filtered.filter(p => p.rating >= minRating);
  }

  // search
  if (searchTerm.trim()) {
    filtered = filtered.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }

  // sort
  if (sortBy === 'lowToHigh') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === 'highToLow') {
    filtered.sort((a, b) => b.price - a.price);
  }

  currentProducts = filtered;
  renderProducts();
}

function renderProducts() {
  productsGrid.innerHTML = '';
  if (currentProducts.length === 0) {
    productsGrid.innerHTML = '<p style="grid-column:1/-1; text-align:center;">No products found.</p>';
    return;
  }
  currentProducts.forEach(prod => {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.dataset.id = prod.id;
    card.innerHTML = `
      <img src="${prod.image}" alt="${prod.name}" class="product-image" loading="lazy">
      <div class="product-title">${prod.name}</div>
      <div class="product-price">$${prod.price.toFixed(2)}</div>
      <div class="rating">${'★'.repeat(Math.floor(prod.rating))}${prod.rating%1 ? '½' : ''} (${prod.rating})</div>
      <button class="add-to-cart-btn" data-id="${prod.id}" data-name="${prod.name}" data-price="${prod.price}" data-image="${prod.image}">Add to cart</button>
    `;
    // open modal on card click (except button)
    card.addEventListener('click', (e) => {
      if (!e.target.classList.contains('add-to-cart-btn')) openModal(prod);
    });
    productsGrid.appendChild(card);
  });
}

// ---------- MODAL (product detail + gallery) ----------
function openModal(product) {
  modalBody.innerHTML = ''; // clear
  const galleryCol = document.createElement('div');
  galleryCol.className = 'gallery-col';
  const mainImg = document.createElement('img');
  mainImg.src = product.image;
  mainImg.className = 'main-image';
  mainImg.id = 'modalMainImage';
  const thumbContainer = document.createElement('div');
  thumbContainer.className = 'thumbnails';
  // use product.images or fallback
  const imgs = product.images || [product.image];
  imgs.forEach((src, idx) => {
    const thumb = document.createElement('img');
    thumb.src = src;
    thumb.className = `thumb ${idx === 0 ? 'active' : ''}`;
    thumb.addEventListener('click', () => {
      document.getElementById('modalMainImage').src = src;
      document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
    });
    thumbContainer.appendChild(thumb);
  });
  galleryCol.appendChild(mainImg);
  galleryCol.appendChild(thumbContainer);

  const infoCol = document.createElement('div');
  infoCol.className = 'info-col';
  infoCol.innerHTML = `
    <h2>${product.name}</h2>
    <div class="rating">${'★'.repeat(Math.floor(product.rating))}${product.rating%1 ? '½' : ''} (${product.rating})</div>
    <div class="price">$${product.price.toFixed(2)}</div>
    <p><strong>Category:</strong> ${product.category}</p>
    <button class="modal-add-btn" id="modalAddToCart">Add to cart</button>
  `;
  modalBody.appendChild(galleryCol);
  modalBody.appendChild(infoCol);

  document.getElementById('modalAddToCart').addEventListener('click', () => {
    addToCart(product.id, product.name, product.price, product.image);
    showToast(`${product.name} added to cart`);
  });

  productModal.classList.add('show');
}

closeModal.addEventListener('click', () => productModal.classList.remove('show'));
window.addEventListener('click', (e) => {
  if (e.target === productModal) productModal.classList.remove('show');
});

// ---------- CART FUNCTIONS ----------
function addToCart(id, name, price, image) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id, name, price, image, quantity: 1 });
  }
  saveCart();
  renderCartDrawer();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  showToast('Item removed');
}

function updateQuantity(id, delta) {
  const item = cart.find(i => i.id === id);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      removeFromCart(id);
    } else {
      saveCart();
    }
  }
}

function renderCartDrawer() {
  if (!cartItemsDiv) return;
  cartItemsDiv.innerHTML = '';
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.quantity;
    const div = document.createElement('div');
    div.className = 'cart-item';
    div.innerHTML = `
      <img src="${item.image}" class="cart-item-image">
      <div class="cart-item-details">
        <div class="cart-item-title">${item.name}</div>
        <div class="cart-item-price">$${item.price.toFixed(2)}</div>
        <div class="quantity-control">
          <button class="qty-decr" data-id="${item.id}">−</button>
          <span>${item.quantity}</span>
          <button class="qty-incr" data-id="${item.id}">+</button>
          <button class="remove-item" data-id="${item.id}">Remove</button>
        </div>
      </div>
    `;
    cartItemsDiv.appendChild(div);
  });
  cartTotalSpan.textContent = `Total: $${total.toFixed(2)}`;

  // attach event listeners after render
  document.querySelectorAll('.qty-incr').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      updateQuantity(btn.dataset.id, 1);
    });
  });
  document.querySelectorAll('.qty-decr').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      updateQuantity(btn.dataset.id, -1);
    });
  });
  document.querySelectorAll('.remove-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeFromCart(parseInt(btn.dataset.id));
    });
  });
}

// ---------- CART DRAWER TOGGLE ----------
cartIcon.addEventListener('click', () => {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('active');
});
closeCart.addEventListener('click', () => {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('active');
});
cartOverlay.addEventListener('click', () => {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('active');
});

// ---------- CHECKOUT FLOW ----------
checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    showToast('Your cart is empty');
    return;
  }
  // hide main app, show checkout page
  document.querySelector('.app-container').style.display = 'none';
  checkoutPage.style.display = 'block';
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('active');
  renderOrderSummary();
});

backToShop.addEventListener('click', () => {
  checkoutPage.style.display = 'none';
  document.querySelector('.app-container').style.display = 'flex';
});

function renderOrderSummary() {
  let html = '<h3>Order summary</h3>';
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.quantity;
    html += `<div class="order-item"><span>${item.name} x${item.quantity}</span><span>$${(item.price * item.quantity).toFixed(2)}</span></div>`;
  });
  html += `<div class="order-item" style="font-weight:bold;"><span>Total</span><span>$${total.toFixed(2)}</span></div>`;
  orderSummaryDiv.innerHTML = html;
}

// ---------- SIDEBAR CATEGORIES ----------
function buildCategoryList() {
  const cats = [...new Set(products.map(p => p.category))];
  categoryList.innerHTML = '<li class="active" data-category="all"><i class="fas fa-tag"></i> All</li>';
  cats.forEach(cat => {
    const li = document.createElement('li');
    li.dataset.category = cat;
    li.innerHTML = `<i class="fas fa-folder"></i> ${cat}`;
    categoryList.appendChild(li);
  });

  categoryList.querySelectorAll('li').forEach(li => {
    li.addEventListener('click', () => {
      categoryList.querySelectorAll('li').forEach(l => l.classList.remove('active'));
      li.classList.add('active');
      activeCategory = li.dataset.category === 'all' ? null : li.dataset.category;
      filterAndSortProducts();
    });
  });
}

// ---------- FILTER EVENT LISTENERS ----------
priceRadios.forEach(radio => {
  radio.addEventListener('change', (e) => {
    priceFilter = e.target.value;
    filterAndSortProducts();
  });
});
ratingRadios.forEach(radio => {
  radio.addEventListener('change', (e) => {
    ratingFilter = e.target.value;
    filterAndSortProducts();
  });
});
clearFiltersBtn.addEventListener('click', () => {
  activeCategory = null;
  priceFilter = 'all';
  ratingFilter = 'all';
  searchTerm = '';
  sortBy = 'default';
  searchInput.value = '';
  sortSelect.value = 'default';
  document.querySelectorAll('input[name="price"]').forEach(r => r.checked = false);
  document.getElementById('priceFilter').querySelector('input[value="all"]').checked = true;
  document.querySelectorAll('input[name="rating"]').forEach(r => r.checked = false);
  document.getElementById('ratingFilter').querySelector('input[value="all"]').checked = true;
  categoryList.querySelectorAll('li').forEach(l => l.classList.remove('active'));
  categoryList.querySelector('li[data-category="all"]').classList.add('active');
  filterAndSortProducts();
});

// ---------- SEARCH & SORT ----------
searchBtn.addEventListener('click', () => {
  searchTerm = searchInput.value;
  filterAndSortProducts();
});
searchInput.addEventListener('keyup', (e) => {
  if (e.key === 'Enter') searchBtn.click();
});
sortSelect.addEventListener('change', (e) => {
  sortBy = e.target.value;
  filterAndSortProducts();
});

// ---------- INITIAL RENDER & EVENT DELEGATION FOR ADD TO CART (global) ----------
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('add-to-cart-btn')) {
    e.stopPropagation();
    const id = parseInt(e.target.dataset.id);
    const name = e.target.dataset.name;
    const price = parseFloat(e.target.dataset.price);
    const image = e.target.dataset.image;
    addToCart(id, name, price, image);
    showToast(`${name} added to cart`);
  }
});

// ---------- START ----------
function init() {
  buildCategoryList();
  filterAndSortProducts();
  renderCartDrawer();
  updateCartCounter();
}
init();