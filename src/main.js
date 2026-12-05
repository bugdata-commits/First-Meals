const WHATSAPP_ORDER_NUMBER = '263717726210';

const menuItems = [
  { id: 'quick-burger', name: 'Burger', category: 'burgers', tag: 'Burgers', description: 'A classic burger with fresh toppings, pictured as served.', image: 'burger-classic.webp', imageAlt: 'Beef burger with lettuce, tomato and onion', price: null },
  { id: 'burger-combo', name: 'Burger & Chips', category: 'burgers', tag: 'Burgers', description: 'A burger with a side of golden chips.', image: 'burger-and-chips.webp', imageAlt: 'Burger served with golden chips', price: null },
  { id: 'beef-stew-rice', name: 'Beef Stew & Rice', category: 'plates', tag: 'Plates', description: 'A homestyle bowl of stew and rice.', image: 'beef-stew-rice.webp', imageAlt: 'Bowl of beef stew with rice', price: null },
  { id: 'chicken-rice', name: 'Chicken & Rice', category: 'plates', tag: 'Plates', description: 'A hearty chicken-and-rice plate.', image: 'chicken-rice.webp', imageAlt: 'Chicken served with rice and greens', price: null },
  { id: 'home-plate', name: 'Home-style Plate', category: 'plates', tag: 'Plates', description: 'A generous plate of rice, chicken and greens.', image: 'home-style-plate.webp', imageAlt: 'Home-style plate with chicken, rice and greens', price: null },
  { id: 'rice-and-stew', name: 'Rice & Stew Plate', category: 'plates', tag: 'Plates', description: 'Rice served with a savoury stew and greens.', image: 'rice-and-stew.webp', imageAlt: 'Rice with a savoury stew and greens', price: null },
  { id: 'firstmeals-hot-dog', name: 'FirstMeals Hot Dog', category: 'burgers', tag: 'Quick bites', description: 'A hot dog topped with sauce and served in a soft roll.', image: 'hot-dog.webp', imageAlt: 'Hot dog with sauce in a soft roll', price: null },
  { id: 'sausages-chips', name: 'Sausages & Chips', category: 'sides', tag: 'Sides', description: 'Sausages served with a generous portion of chips.', image: 'sausages-and-chips.webp', imageAlt: 'Sausages and golden chips on a plate', price: null },
  { id: 'soft-drinks', name: 'Soft Drinks', category: 'drinks', tag: 'Drinks', description: 'Ask the team which cold drinks are available today.', image: 'soft-drinks.webp', imageAlt: 'Assorted bottled soft drinks', price: null },
  { id: 'bottled-drinks', name: 'Bottled Drinks', category: 'drinks', tag: 'Drinks', description: 'A selection of chilled bottled drinks.', image: 'bottled-drinks.webp', imageAlt: 'Colourful bottled drinks in a fridge', price: null },
  { id: 'orange-juice', name: 'Orange Juice', category: 'drinks', tag: 'Drinks', description: 'Orange juice in a carton.', image: 'orange-juice.webp', imageAlt: 'Carton of orange juice', price: null },
  { id: 'tropical-juice', name: 'Tropical Fruit Juice', category: 'drinks', tag: 'Drinks', description: 'Tropical fruit juice in a carton.', image: 'tropical-juice.webp', imageAlt: 'Carton of tropical fruit juice', price: null },
];

const productImageRoot = import.meta.env?.PROD ? './products/' : './public/products/';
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
      <img class="menu-product-image" src="${productImageRoot}${item.image}" alt="${item.imageAlt}" width="320" height="260" loading="lazy" />
      <div class="menu-item-main"><span class="menu-tag">${item.tag}</span><h3>${item.name}</h3><p>${item.description}</p></div>
      <div class="menu-card-action"><strong>${priceLabel(item)}</strong><button class="add-order" type="button" data-add-item="${item.id}" aria-label="Add ${item.name} to your order">Add <span aria-hidden="true">+</span></button></div>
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
  const message = [`Hello FirstMeals, I'd like to place an order.`, `Name: ${customerName}`, '', ...lines, notes ? `\nNotes: ${notes}` : '', '', 'Please confirm availability, total and pickup or delivery details.'].filter(Boolean).join('\n');
  window.open(`https://wa.me/${WHATSAPP_ORDER_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});

document.querySelector('[data-year]')?.replaceChildren(String(new Date().getFullYear()));
renderMenu();
updateCart();
