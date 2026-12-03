import './styles.css';

const menuItems = [
  { id: 'quick-burger', number: '01', name: 'The Quick Mart Burger', category: 'burgers', tag: 'City favourite', description: 'A proper hand-held with crisp edges, soft bread and the kind of sauce you come back for.', price: null },
  { id: 'burger-combo', number: '02', name: 'Burger, Chips & Coke', category: 'burgers', tag: 'The classic', description: 'The classic combo — simple, satisfying and already part of the Quick Mart story.', price: null },
  { id: 'market-bowl', number: '03', name: 'The Market Bowl', category: 'plates', tag: 'Fresh pick', description: 'Colour, crunch and a warm centre, built around what sounds good today.', price: null },
  { id: 'home-plate', number: '04', name: 'Home-style Plate', category: 'plates', tag: 'Comfort food', description: 'A generous plate for slow lunches, quick breaks and everything in between.', price: null },
  { id: 'chicken-chips', number: '05', name: 'Chicken & Chips', category: 'plates', tag: 'Made to order', description: 'Tender, golden and ready for a proper Bulawayo appetite.', price: null },
  { id: 'extra-chips', number: '06', name: 'Golden Chips', category: 'sides', tag: 'Add on', description: 'Crisp, warm and made for sharing — or not sharing.', price: null },
  { id: 'fresh-salad', number: '07', name: 'Fresh Side Salad', category: 'sides', tag: 'Fresh pick', description: 'A bright, crunchy side to balance the plate.', price: null },
  { id: 'coke', number: '08', name: 'Coke', category: 'drinks', tag: 'Classic', description: 'The cool finish to a very good meal.', price: null },
  { id: 'fresh-juice', number: '09', name: 'Fresh Juice', category: 'drinks', tag: 'Chilled', description: 'A bright, refreshing pour for the table.', price: null },
];

const cart = new Map();
const menuList = document.querySelector('[data-menu-list]');
const cartCount = document.querySelector('[data-cart-count]');
const orderDrawer = document.querySelector('[data-order-drawer]');
const orderLines = document.querySelector('[data-order-lines]');

const menuToggle = document.querySelector('[data-menu-toggle]');
const nav = document.querySelector('[data-nav]');
menuToggle?.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  nav.classList.remove('is-open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

const priceLabel = (item) => item.price ? `$${item.price.toFixed(2)}` : 'Price on request';

function renderMenu(filter = 'all') {
  if (!menuList) return;
  const visibleItems = menuItems.filter((item) => filter === 'all' || item.category === filter);
  menuList.innerHTML = visibleItems.map((item) => `
    <article class="menu-item menu-card" data-category="${item.category}">
      <div class="menu-number">${item.number}</div>
      <div class="menu-item-main"><h3>${item.name}</h3><p>${item.description}</p><span class="menu-tag">${item.tag}</span></div>
      <div class="menu-card-action"><strong>${priceLabel(item)}</strong><button class="add-order" type="button" data-add-item="${item.id}">Add <span aria-hidden="true">+</span></button></div>
    </article>
  `).join('');
  menuList.querySelectorAll('[data-add-item]').forEach((button) => button.addEventListener('click', () => addToCart(button.dataset.addItem)));
}

document.querySelectorAll('.menu-tab').forEach((tab) => tab.addEventListener('click', () => {
  const filter = tab.dataset.filter;
  document.querySelectorAll('.menu-tab').forEach((item) => {
    const selected = item === tab;
    item.classList.toggle('is-active', selected);
    item.setAttribute('aria-selected', String(selected));
  });
  renderMenu(filter);
}));

function addToCart(id) {
  cart.set(id, (cart.get(id) || 0) + 1);
  updateCart();
  openCart();
}

function updateCart() {
  const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
  if (cartCount) cartCount.textContent = String(count);
  if (!orderLines) return;
  if (!count) {
    orderLines.innerHTML = '<p class="empty-order">Your order is empty. Add a favourite from the menu to get started.</p>';
    return;
  }
  orderLines.innerHTML = [...cart.entries()].map(([id, quantity]) => {
    const item = menuItems.find((menuItem) => menuItem.id === id);
    return `<div class="order-line"><div><strong>${item.name}</strong><small>${priceLabel(item)}</small></div><div class="quantity-control"><button type="button" data-decrease="${id}" aria-label="Remove one ${item.name}">−</button><span>${quantity}</span><button type="button" data-increase="${id}" aria-label="Add one ${item.name}">+</button></div></div>`;
  }).join('');
  orderLines.querySelectorAll('[data-increase]').forEach((button) => button.addEventListener('click', () => addToCart(button.dataset.increase)));
  orderLines.querySelectorAll('[data-decrease]').forEach((button) => button.addEventListener('click', () => {
    const id = button.dataset.decrease;
    const next = (cart.get(id) || 1) - 1;
    if (next <= 0) cart.delete(id); else cart.set(id, next);
    updateCart();
  }));
}

function openCart() {
  orderDrawer?.classList.add('is-open');
  orderDrawer?.setAttribute('aria-hidden', 'false');
  document.body.classList.add('drawer-open');
}
function closeCart() {
  orderDrawer?.classList.remove('is-open');
  orderDrawer?.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('drawer-open');
}
document.querySelector('[data-open-cart]')?.addEventListener('click', openCart);
document.querySelectorAll('[data-close-cart]').forEach((button) => button.addEventListener('click', closeCart));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeCart(); });

document.querySelector('[data-send-order]')?.addEventListener('click', () => {
  if (!cart.size) {
    openCart();
    return;
  }
  const customerName = document.querySelector('#customer-name')?.value.trim() || 'Customer';
  const notes = document.querySelector('#order-notes')?.value.trim();
  const lines = [...cart.entries()].map(([id, quantity]) => {
    const item = menuItems.find((menuItem) => menuItem.id === id);
    return `${quantity} × ${item.name}`;
  });
  const message = [`Hello Quick Mart, I'd like to place an order.`, `Name: ${customerName}`, '', ...lines, notes ? `\nNotes: ${notes}` : '', '', 'Please confirm availability, total and pickup or delivery details.'].filter(Boolean).join('\n');
  window.open(`https://wa.me/263714771107?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});

document.querySelector('[data-year]')?.replaceChildren(String(new Date().getFullYear()));
renderMenu();
updateCart();
