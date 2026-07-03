// ---------- PRODUCT DATA ----------
const PRODUCTS = [
    { id: 1, title: "Wireless Bluetooth Headphones, Over-Ear, 40H Battery", cat: "electronics", icon: "🎧", price: 1799, mrp: 3499, rating: 4.3, reviews: 2140, badge: "Best Seller" },
    { id: 2, title: "Smart Watch with Heart Rate & SpO2 Monitor", cat: "electronics", icon: "⌚", price: 2299, mrp: 4999, rating: 4.1, reviews: 986, badge: "Deal of the Day" },
    { id: 3, title: "27-inch 2K QHD Monitor, 75Hz IPS Display", cat: "electronics", icon: "🖥️", price: 13999, mrp: 18999, rating: 4.5, reviews: 512 },
    { id: 4, title: "Portable Bluetooth Speaker, Deep Bass, Waterproof", cat: "electronics", icon: "🔊", price: 1299, mrp: 2199, rating: 4.2, reviews: 3021 },
    { id: 5, title: "Men's Slim Fit Cotton Casual Shirt", cat: "fashion", icon: "👔", price: 599, mrp: 1299, rating: 4.0, reviews: 745 },
    { id: 6, title: "Women's Running Shoes, Lightweight Mesh", cat: "fashion", icon: "👟", price: 1349, mrp: 2499, rating: 4.4, reviews: 1890, badge: "Best Seller" },
    { id: 7, title: "Classic Leather Analog Wrist Watch", cat: "fashion", icon: "⌚", price: 899, mrp: 1999, rating: 4.1, reviews: 402 },
    { id: 8, title: "Unisex Backpack, 30L Water Resistant", cat: "fashion", icon: "🎒", price: 799, mrp: 1599, rating: 4.3, reviews: 1120 },
    { id: 9, title: "Non-Stick Cookware Set, 5 Pieces", cat: "home", icon: "🍳", price: 1899, mrp: 3299, rating: 4.2, reviews: 654 },
    { id: 10, title: "Memory Foam Pillow, Orthopedic Support", cat: "home", icon: "🛏️", price: 549, mrp: 999, rating: 4.0, reviews: 2210, badge: "Deal of the Day" },
    { id: 11, title: "LED Desk Lamp with Touch Control, 3 Modes", cat: "home", icon: "💡", price: 449, mrp: 899, rating: 4.3, reviews: 318 },
    { id: 12, title: "Stainless Steel Water Bottle, 1L Insulated", cat: "home", icon: "🍶", price: 349, mrp: 699, rating: 4.5, reviews: 4102 },
    { id: 13, title: "Atomic Habits — Paperback", cat: "books", icon: "📘", price: 299, mrp: 499, rating: 4.7, reviews: 8990, badge: "Best Seller" },
    { id: 14, title: "The Psychology of Money — Paperback", cat: "books", icon: "📗", price: 279, mrp: 450, rating: 4.6, reviews: 6210 },
    { id: 15, title: "Clean Code: A Handbook of Agile Craftsmanship", cat: "books", icon: "📙", price: 599, mrp: 899, rating: 4.5, reviews: 1340 },
    { id: 16, title: "Rich Dad Poor Dad — Paperback", cat: "books", icon: "📕", price: 249, mrp: 399, rating: 4.4, reviews: 5023 },
];

// ---------- STATE ----------
let cart = {};              // { productId: qty }
let currentFilter = "all";
let currentSearch = "";

// ---------- DOM REFS ----------
const productGrid = document.getElementById("productGrid");
const sectionTitle = document.getElementById("sectionTitle");
const resultsCount = document.getElementById("resultsCount");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const categorySelect = document.getElementById("categorySelect");
const cartCountEl = document.getElementById("cartCount");
const cartBtn = document.getElementById("cartBtn");
const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");
const closeCartBtn = document.getElementById("closeCart");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const checkoutBtn = document.getElementById("checkoutBtn");
const toastEl = document.getElementById("toast");
const backToTopBtn = document.getElementById("backToTop");

const fmt = n => "₹" + n.toLocaleString("en-IN");

// ---------- RENDER PRODUCTS ----------
function renderProducts() {
    let list = PRODUCTS.filter(p => currentFilter === "all" || p.cat === currentFilter);
    if (currentSearch.trim()) {
        const q = currentSearch.toLowerCase();
        list = list.filter(p => p.title.toLowerCase().includes(q));
    }

    sectionTitle.textContent = currentSearch.trim()
        ? `Results for "${currentSearch}"`
        : currentFilter === "all" ? "Recommended for you" : capitalize(currentFilter);
    resultsCount.textContent = `${list.length} result${list.length !== 1 ? "s" : ""}`;

    productGrid.innerHTML = "";

    if (list.length === 0) {
        productGrid.innerHTML = `<div class="no-results">No products found. Try a different search or category.</div>`;
        return;
    }

    list.forEach(p => {
        const card = document.createElement("div");
        card.className = "product-card";
        const discount = Math.round(100 - (p.price / p.mrp) * 100);
        card.innerHTML = `
      <div class="product-image">${p.icon}</div>
      ${p.badge ? `<div class="product-badge">${p.badge}</div>` : ""}
      <div class="product-title">${p.title}</div>
      <div class="product-rating"><span class="stars">${"★".repeat(Math.round(p.rating))}${"☆".repeat(5 - Math.round(p.rating))}</span> ${p.rating} (${p.reviews.toLocaleString("en-IN")})</div>
      <div class="product-price">${fmt(p.price)}<span class="mrp">${fmt(p.mrp)}</span></div>
      <div class="product-badge" style="color:#565959;font-weight:400;">${discount}% off</div>
      <button class="add-to-cart-btn" data-id="${p.id}">Add to Cart</button>
    `;
        productGrid.appendChild(card);
    });
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ---------- CART LOGIC ----------
function addToCart(id, btnEl) {
    cart[id] = (cart[id] || 0) + 1;
    updateCartUI();
    showToast("Added to cart");
    if (btnEl) {
        btnEl.textContent = "✓ Added";
        btnEl.classList.add("added");
        setTimeout(() => {
            btnEl.textContent = "Add to Cart";
            btnEl.classList.remove("added");
        }, 1200);
    }
}

function changeQty(id, delta) {
    if (!cart[id]) return;
    cart[id] += delta;
    if (cart[id] <= 0) delete cart[id];
    updateCartUI();
}

function removeFromCart(id) {
    delete cart[id];
    updateCartUI();
}

function updateCartUI() {
    const ids = Object.keys(cart);
    const totalQty = ids.reduce((sum, id) => sum + cart[id], 0);
    cartCountEl.textContent = totalQty;

    if (ids.length === 0) {
        cartItemsEl.innerHTML = `<div class="cart-empty">Your cart is empty.<br>Start adding items you love!</div>`;
        cartTotalEl.textContent = fmt(0);
        return;
    }

    let total = 0;
    cartItemsEl.innerHTML = ids.map(id => {
        const p = PRODUCTS.find(pr => pr.id == id);
        const lineTotal = p.price * cart[id];
        total += lineTotal;
        return `
      <div class="cart-line" data-id="${p.id}">
        <div class="ci-icon">${p.icon}</div>
        <div class="ci-info">
          <div class="ci-title">${p.title}</div>
          <div class="ci-price">${fmt(p.price)}</div>
          <div class="qty-controls">
            <button class="qty-minus" data-id="${p.id}">−</button>
            <span>${cart[id]}</span>
            <button class="qty-plus" data-id="${p.id}">+</button>
          </div>
          <span class="remove-line" data-id="${p.id}">Remove</span>
        </div>
      </div>
    `;
    }).join("");

    cartTotalEl.textContent = fmt(total);
}

// ---------- TOAST ----------
let toastTimer;
function showToast(msg) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

// ---------- EVENTS ----------
productGrid.addEventListener("click", e => {
    const btn = e.target.closest(".add-to-cart-btn");
    if (btn) addToCart(Number(btn.dataset.id), btn);
});

cartItemsEl.addEventListener("click", e => {
    const id = Number(e.target.dataset.id);
    if (!id) return;
    if (e.target.classList.contains("qty-plus")) changeQty(id, 1);
    else if (e.target.classList.contains("qty-minus")) changeQty(id, -1);
    else if (e.target.classList.contains("remove-line")) removeFromCart(id);
});

searchBtn.addEventListener("click", () => {
    currentSearch = searchInput.value;
    renderProducts();
});
searchInput.addEventListener("keydown", e => {
    if (e.key === "Enter") {
        currentSearch = searchInput.value;
        renderProducts();
    }
});
categorySelect.addEventListener("change", () => {
    currentFilter = categorySelect.value;
    renderProducts();
});

document.querySelectorAll(".sub-nav a").forEach(link => {
    link.addEventListener("click", e => {
        e.preventDefault();
        currentFilter = link.dataset.filter;
        categorySelect.value = currentFilter;
        currentSearch = "";
        searchInput.value = "";
        renderProducts();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
});

function openCart() {
    cartDrawer.classList.add("open");
    cartOverlay.classList.add("open");
}
function closeCartFn() {
    cartDrawer.classList.remove("open");
    cartOverlay.classList.remove("open");
}
cartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCartFn);
cartOverlay.addEventListener("click", closeCartFn);

checkoutBtn.addEventListener("click", () => {
    if (Object.keys(cart).length === 0) {
        showToast("Your cart is empty");
        return;
    }
    showToast("Order placed! (demo only)");
    cart = {};
    updateCartUI();
    closeCartFn();
});

backToTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// ---------- INIT ----------
renderProducts();
updateCartUI();