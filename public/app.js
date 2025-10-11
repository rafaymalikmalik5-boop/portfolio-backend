const productsEl = document.getElementById('products');
const searchEl = document.getElementById('search');
const cartButton = document.getElementById('cart-button');
const modal = document.getElementById('cart-modal');
const closeModal = document.getElementById('close-modal');
const cartItemsEl = document.getElementById('cart-items');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout');
const emailEl = document.getElementById('email');
const cartCountEl = document.getElementById('cart-count');

document.getElementById('year').textContent = new Date().getFullYear();

let allProducts = [];
let cart = [];

function formatPrice(cents) {
  return `$${(cents / 100).toFixed(2)}`;
}

function renderProducts(list) {
  productsEl.innerHTML = list
    .map(
      (p) => `
      <article class="card">
        <img src="${p.imageUrl}" alt="${p.title}" />
        <h3>${p.title}</h3>
        <p>${p.description}</p>
        <div class="price">${formatPrice(p.priceCents)}</div>
        <button data-id="${p._id}">Add to cart</button>
      </article>
    `
    )
    .join('');
}

async function loadProducts(q = '') {
  const url = q ? `/api/products?q=${encodeURIComponent(q)}` : '/api/products';
  const res = await fetch(url);
  allProducts = await res.json();
  renderProducts(allProducts);
}

searchEl.addEventListener('input', (e) => {
  const q = e.target.value.trim();
  loadProducts(q);
});

productsEl.addEventListener('click', (e) => {
  if (e.target.matches('button[data-id]')) {
    const id = e.target.getAttribute('data-id');
    const product = allProducts.find((p) => p._id === id);
    if (!product) return;
    const existing = cart.find((i) => i.productId === id);
    if (existing) existing.quantity += 1;
    else cart.push({ productId: id, quantity: 1, title: product.title, priceCents: product.priceCents, imageUrl: product.imageUrl });
    updateCartUI();
  }
});

function updateCartUI() {
  cartCountEl.textContent = cart.reduce((sum, i) => sum + i.quantity, 0);
  cartItemsEl.innerHTML = cart
    .map(
      (i) => `
      <li>
        <img src="${i.imageUrl}" alt="${i.title}" />
        <div>
          <div>${i.title}</div>
          <div>
            <button class="dec" data-id="${i.productId}">-</button>
            <span>${i.quantity}</span>
            <button class="inc" data-id="${i.productId}">+</button>
            <button class="rm" data-id="${i.productId}">Remove</button>
          </div>
        </div>
        <div>${formatPrice(i.priceCents * i.quantity)}</div>
      </li>
    `
    )
    .join('');
  const total = cart.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
  cartTotalEl.textContent = formatPrice(total);
}

cartItemsEl.addEventListener('click', (e) => {
  const id = e.target.getAttribute('data-id');
  if (!id) return;
  const item = cart.find((i) => i.productId === id);
  if (!item) return;
  if (e.target.classList.contains('inc')) item.quantity += 1;
  if (e.target.classList.contains('dec')) item.quantity = Math.max(1, item.quantity - 1);
  if (e.target.classList.contains('rm')) cart = cart.filter((i) => i.productId !== id);
  updateCartUI();
});

cartButton.addEventListener('click', () => modal.classList.remove('hidden'));
closeModal.addEventListener('click', () => modal.classList.add('hidden'));

checkoutBtn.addEventListener('click', async () => {
  if (cart.length === 0) return alert('Your cart is empty.');
  if (!emailEl.value.includes('@')) return alert('Enter a valid email.');
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: cart, email: emailEl.value })
  });
  if (!res.ok) {
    const { error } = await res.json();
    alert(error || 'Checkout failed');
    return;
  }
  const order = await res.json();
  alert(`Thanks! Order ${order._id} placed.`);
  cart = [];
  updateCartUI();
  modal.classList.add('hidden');
});

loadProducts();
