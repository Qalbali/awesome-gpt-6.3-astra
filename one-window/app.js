const products = [
  { id: "copy-paper", name: "A4 copy paper", category: "Office", unit: "500 sheets · example listing", price: "Price on request", emoji: "📄", tone: "paper" },
  { id: "notebook", name: "Business notebook", category: "Office", unit: "A5 · ruled · example listing", price: "Price on request", emoji: "📒", tone: "notebook" },
  { id: "tea", name: "Black tea", category: "Grocery", unit: "Pack size to be confirmed", price: "Price on request", emoji: "🍵", tone: "tea" },
  { id: "sugar", name: "White sugar", category: "Grocery", unit: "Pack size to be confirmed", price: "Price on request", emoji: "🧂", tone: "sugar" },
  { id: "tissue", name: "Facial tissues", category: "Hygiene", unit: "Box · example listing", price: "Price on request", emoji: "🧻", tone: "tissue" },
  { id: "cleaner", name: "Surface cleaner", category: "Hygiene", unit: "Specifications to be confirmed", price: "Price on request", emoji: "🧴", tone: "cleaner" },
  { id: "pen", name: "Ballpoint pens", category: "Office", unit: "Pack · example listing", price: "Price on request", emoji: "🖊️", tone: "pen" },
  { id: "water", name: "Bottled water", category: "Grocery", unit: "Volume and case size to confirm", price: "Price on request", emoji: "💧", tone: "water" }
];

const state = { filter: "All", query: "", cart: new Map(), toastTimer: null };
const productGrid = document.querySelector("#product-grid");
const cartModal = document.querySelector("#cart-modal");
const requestModal = document.querySelector("#request-modal");
const requestForm = document.querySelector("#request-form");
const requestTypeInput = document.querySelector("#request-type");
const requestTitle = document.querySelector("#request-title");
const requestIntro = document.querySelector("#request-intro");
const requestInterest = document.querySelector("#request-interest");
const requestDetails = document.querySelector("#request-details");
const formFeedback = document.querySelector("#form-feedback");
const toast = document.querySelector("#toast");

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);

function renderProducts() {
  const query = state.query.trim().toLowerCase();
  const filtered = products.filter((product) => {
    const matchesCategory = state.filter === "All" || product.category === state.filter;
    const matchesSearch = !query || `${product.name} ${product.category} ${product.unit}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  if (!filtered.length) {
    productGrid.innerHTML = '<p class="empty-results">No matching examples. Try another search or send us a sourcing request.</p>';
    return;
  }

  productGrid.innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-image tone-${product.tone}">
        <span class="product-label">Example listing</span>
        <span class="product-emoji" aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-body">
        <p class="product-category">${escapeHTML(product.category)} essentials</p>
        <h3>${escapeHTML(product.name)}</h3>
        <p class="product-unit">${escapeHTML(product.unit)}</p>
        <div class="product-actions">
          <span class="product-price">${escapeHTML(product.price)}</span>
          <button class="add-button" type="button" data-add-product="${escapeHTML(product.id)}" aria-label="Add ${escapeHTML(product.name)} to request basket">+</button>
        </div>
      </div>
    </article>
  `).join("");
}

function updateCartCount() {
  const count = [...state.cart.values()].reduce((total, quantity) => total + quantity, 0);
  document.querySelector("[data-cart-count]").textContent = String(count);
  document.querySelector("[data-cart-count]").setAttribute("aria-label", `${count} items`);
}

function renderCart() {
  const lines = [...state.cart.entries()];
  const empty = document.querySelector("#cart-empty");
  const items = document.querySelector("#cart-items");
  empty.hidden = lines.length > 0;
  items.innerHTML = lines.map(([id, quantity]) => {
    const product = products.find((entry) => entry.id === id);
    if (!product) return "";
    return `<div class="cart-line">
      <div><strong>${escapeHTML(product.name)}</strong><small>${escapeHTML(product.category)} · example listing</small></div>
      <div class="quantity-control" aria-label="Quantity for ${escapeHTML(product.name)}">
        <button type="button" data-quantity="${escapeHTML(id)}" data-change="-1" aria-label="Remove one ${escapeHTML(product.name)}">−</button>
        <span>${quantity}</span>
        <button type="button" data-quantity="${escapeHTML(id)}" data-change="1" aria-label="Add one ${escapeHTML(product.name)}">+</button>
      </div>
      <button class="cart-remove" type="button" data-remove="${escapeHTML(id)}" aria-label="Remove ${escapeHTML(product.name)} from basket">×</button>
    </div>`;
  }).join("");
  updateCartCount();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function openRequest(type = "quote", basketItems = []) {
  const labels = {
    quote: ["Request a quote.", "Tell us a little about your business and what you need."],
    service: ["Request a service.", "Tell us about your site and the support you’re looking for."],
    supplier: ["Partner with us.", "Share your business details and the products or services you provide."]
  };
  const [title, intro] = labels[type] || labels.quote;
  requestTypeInput.value = type;
  requestTitle.textContent = title;
  requestIntro.textContent = intro;
  formFeedback.textContent = "";
  requestForm.reset();
  requestTypeInput.value = type;
  if (type === "supplier") requestInterest.value = "Supplier partnership";
  if (type === "service") requestInterest.value = "Facility maintenance";
  if (basketItems.length) {
    requestDetails.value = `Items of interest: ${basketItems.map(({ product, quantity }) => `${product.name} × ${quantity}`).join(", ")}. Please confirm specifications, availability and pricing.`;
    requestInterest.value = "Other requirement";
  }
  if (!requestModal.open) requestModal.showModal();
  requestModal.querySelector("input[name='name']").focus();
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("button, a");
  if (!target) return;

  if (target.matches("[data-add-product]")) {
    const id = target.dataset.addProduct;
    state.cart.set(id, (state.cart.get(id) || 0) + 1);
    renderCart();
    const product = products.find((entry) => entry.id === id);
    showToast(`${product.name} added to your request basket`);
  }

  if (target.matches("[data-open-cart]")) {
    renderCart();
    cartModal.showModal();
  }

  if (target.matches("[data-open-request]")) {
    openRequest(target.dataset.openRequest);
  }

  if (target.matches("[data-close-dialog]")) {
    target.closest("dialog").close();
  }

  if (target.matches("[data-close-and-shop]")) {
    cartModal.close();
    document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
  }

  if (target.matches("[data-cart-request]")) {
    if (!state.cart.size) {
      showToast("Add an example listing first, or request a custom quote.");
      return;
    }
    const basketItems = [...state.cart.entries()].map(([id, quantity]) => ({
      product: products.find((entry) => entry.id === id),
      quantity
    })).filter((item) => item.product);
    cartModal.close();
    openRequest("quote", basketItems);
  }

  if (target.matches("[data-quantity]")) {
    const id = target.dataset.quantity;
    const next = (state.cart.get(id) || 0) + Number(target.dataset.change);
    if (next <= 0) state.cart.delete(id);
    else state.cart.set(id, next);
    renderCart();
  }

  if (target.matches("[data-remove]")) {
    state.cart.delete(target.dataset.remove);
    renderCart();
  }

  if (target.matches("[data-filter]")) {
    state.filter = target.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach((button) => {
      const active = button === target;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    renderProducts();
  }

  if (target.matches("[data-category-link]")) {
    state.filter = target.dataset.categoryLink;
    document.querySelectorAll("[data-filter]").forEach((button) => {
      const active = button.dataset.filter === state.filter;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    renderProducts();
  }

  if (target.matches(".menu-toggle")) {
    const open = target.getAttribute("aria-expanded") !== "true";
    target.setAttribute("aria-expanded", String(open));
    target.querySelector(".sr-only").textContent = open ? "Close navigation" : "Open navigation";
    document.querySelector("#primary-nav").classList.toggle("open", open);
  }

  if (target.matches(".primary-nav a")) {
    document.querySelector("#primary-nav").classList.remove("open");
    document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
  }
});

document.querySelector("#product-search").addEventListener("input", (event) => {
  state.query = event.target.value;
  renderProducts();
});

requestForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!requestForm.reportValidity()) return;
  const reference = `OW-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const type = requestTypeInput.value;
  const confirmation = {
    quote: "Your enquiry preview is ready.",
    service: "Your service request preview is ready.",
    supplier: "Your supplier application preview is ready."
  }[type] || "Your enquiry preview is ready.";
  formFeedback.textContent = `${confirmation} Reference: ${reference}. Nothing has been sent or saved. Connect a secure backend and approved contact workflow before accepting real enquiries.`;
  if (type === "quote" && state.cart.size) {
    state.cart.clear();
    renderCart();
  }
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

document.querySelector("#current-year").textContent = String(new Date().getFullYear());
renderProducts();
renderCart();
