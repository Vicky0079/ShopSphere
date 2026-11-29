/* ShopSphere frontend — vanilla JS SPA with skeleton loading states (Lecture 41: full-stack integration) */
(() => {
'use strict';

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN');
const date = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const eta = (days) => { const t = new Date(); t.setDate(t.getDate() + days); return t.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); };
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);
const CATS = ['electronics', 'fashion', 'footwear', 'accessories'];
const STATUSES = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const FLOW = ['Pending', 'Confirmed', 'Shipped', 'Delivered'];
const HOME = { customer: '#shop', seller: '#seller', admin: '#admin' };

/* ================= icons ================= */
const ICONS = {
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>', plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>', alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  box: '<path d="M16.5 9.4 7.5 4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.27 6.96 12 12.01l8.73-5.05M12 22.08V12"/>',
  headphones: '<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M21 15a2 2 0 0 1-2 2h-1a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3zM3 15a2 2 0 0 0 2 2h1a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1H3z"/>',
  shirt: '<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  wallet: '<path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4"/><path d="M4 6v12c0 1.1.9 2 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
  trend: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M16 8H8M16 12H8M13 16H8"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  returns: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  headset: '<path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/>',
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>', arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>', zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>',
};
const icon = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ICONS.box}</svg>`;

/* ================= product media: real photo (shimmer while loading), generated art as fallback ================= */
const PAL = { electronics: ['#1E4FD8', '#60A5FA'], fashion: ['#0F2D6B', '#3B82F6'], footwear: ['#1D4ED8', '#38BDF8'], accessories: ['#312E81', '#6366F1'] };
const CATICON = { electronics: 'headphones', fashion: 'shirt', footwear: 'activity', accessories: 'bag' };
const genArt = (p, size = '') => {
  const c = String(p.category || '').toLowerCase();
  const [a, b] = PAL[c] || ['#1E4FD8', '#60A5FA'];
  return `<div class="art ${size}" style="--a:${a};--b:${b}">${icon(CATICON[c] || 'box', 44)}</div>`;
};
const art = (p, size = '') => {
  const src = p.images && p.images[0];
  if (!src) return genArt(p, size);
  return `<div class="ph ${size}"><span class="sk">.</span>${genArt(p, size)}<img src="${esc(src)}" alt="${esc(p.name || '')}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></div>`;
};
document.addEventListener('load', (e) => { if (e.target.tagName === 'IMG') e.target.parentElement.classList.add('ready'); }, true);
document.addEventListener('error', (e) => { if (e.target.tagName === 'IMG') e.target.parentElement.classList.add('failed'); }, true);
const unsplash = (id, w = 1000) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`;
const CATIMG = { electronics: unsplash('1606841837239-c5a1a4a07af7'), fashion: unsplash('1542272604-787c3835535d'), footwear: unsplash('1542291026-7eec264c27ff'), accessories: unsplash('1523275335684-37898b6baf30') };
const starSvg = '<svg class="ic" width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/></svg>';
const rating = (p) => (p.numReviews ? `<span class="rate" aria-label="Rated ${p.rating} out of 5">${starSvg}<b>${Number(p.rating).toFixed(1)}</b><span class="muted">(${p.numReviews.toLocaleString('en-IN')})</span></span>` : '');
const offPct = (p) => (p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0);
const priceBlock = (p, lg = false) => `<div><span class="price ${lg ? 'lg' : ''}">${money(p.price)}</span>${offPct(p) ? `<div class="sub"><s>${money(p.mrp)}</s><span class="off">${offPct(p)}% off</span></div>` : ''}</div>`;

/* ================= state ================= */
const DEF = { search: '', category: '', sort: 'newest', minPrice: '', maxPrice: '', minRating: '', deals: '', inStock: '', page: 1 };
let user = JSON.parse(localStorage.getItem('user') || 'null');
let cart = { items: [], totalAmount: 0 };
let wish = JSON.parse(localStorage.getItem('wish') || '[]');
let filters = { ...DEF };
let products = {};          // id -> product cache
let renderId = 0, gridId = 0;
let resolver = null;        // pending confirm dialog
const dash = { role: '', tab: 'overview' };
const filtersActive = () => ['search', 'category', 'minPrice', 'maxPrice', 'minRating', 'deals', 'inStock'].some((k) => filters[k]);
const routeName = () => (location.hash.slice(1) || 'shop').split('?')[0];

/* ================= API client (auto token refresh) ================= */
const saveSession = (d) => {
  if (d.user) { user = d.user; localStorage.setItem('user', JSON.stringify(user)); }
  localStorage.setItem('access', d.accessToken); localStorage.setItem('refresh', d.refreshToken);
};
const clearSession = () => { ['user', 'access', 'refresh'].forEach((k) => localStorage.removeItem(k)); user = null; cart = { items: [], totalAmount: 0 }; };

async function refreshTokens() {
  const refreshToken = localStorage.getItem('refresh');
  if (!refreshToken) return false;
  const res = await fetch('/api/users/refresh-token', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }) });
  if (!res.ok) return false;
  saveSession((await res.json()).data);
  return true;
}
async function api(path, { method = 'GET', body } = {}) {
  const send = () => fetch('/api' + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(localStorage.getItem('access') && { Authorization: 'Bearer ' + localStorage.getItem('access') }) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let res = await send();
  if (res.status === 401 && localStorage.getItem('refresh') && !path.startsWith('/users/login') && !path.startsWith('/users/register')) {
    if (await refreshTokens()) res = await send();
    else { clearSession(); renderHeader(); location.hash = '#auth'; }
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.message || 'Something went wrong. Please try again.');
  return json;
}

/* ================= UI primitives ================= */
function toast(msg, type = 'ok') {
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `${icon(type === 'error' ? 'alert' : 'check', 18)}<span>${esc(msg)}</span>`;
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), 3200);
}
function openModal(html, cls = '') {
  const o = $('#overlay');
  o.innerHTML = `<div class="scrim" data-act="close"></div><div class="dialog ${cls}" role="dialog" aria-modal="true">${html}<button class="icon-btn x" data-act="close" aria-label="Close">${icon('x')}</button></div>`;
  o.className = 'overlay open'; document.body.classList.add('lock');
  o.querySelector('input:not([type=hidden]),textarea,select')?.focus();
}
function closeOverlays() {
  const o = $('#overlay'); o.className = 'overlay'; o.innerHTML = ''; document.body.classList.remove('lock');
  if (resolver) { const r = resolver; resolver = null; r(false); }
}
const busy = async (btn, fn) => {
  if (btn) { btn.disabled = true; btn.classList.add('busy'); }
  try { return await fn(); } finally { if (btn) { btn.disabled = false; btn.classList.remove('busy'); } }
};
const emptyState = (ic, title, text, action = '') => `<div class="empty"><div class="ring">${icon(ic, 34)}</div><h2>${title}</h2><p>${text}</p>${action}</div>`;
const errorState = (msg) => emptyState('alert', 'We couldn’t load this', esc(msg), '<button class="btn btn-primary" data-act="retry">Try again</button>');
const badge = (s) => `<span class="tag" data-s="${esc(s)}">${esc(s)}</span>`;

/* ================= skeletons ================= */
const sk = (cls = '') => `<span class="sk ${cls}">.</span>`;
const skCards = (n = 8) => Array.from({ length: n }, () => `<div class="skcard"><div class="pmedia">${sk('box')}</div><div class="pbody">${sk('line w50')}${sk('title')}${sk('line w30')}<div class="pfoot">${sk('line w30')}${sk('pill')}</div></div></div>`).join('');
const skStats = (n = 4) => `<div class="stats">${Array.from({ length: n }, () => `<div class="stat">${sk('round')}<div style="flex:1">${sk('line w50')}${sk('title')}</div></div>`).join('')}</div>`;
const skPanels = () => `<div class="panel-grid"><div class="pcard2">${sk('title')}${sk('box')}<div style="height:170px"></div></div><div class="pcard2">${sk('title')}${sk('line')}${sk('line w90')}${sk('line w70')}${sk('line')}${sk('line w50')}</div></div>`;
const skTable = (n = 5) => `<div class="scroll sktable">${Array.from({ length: n }, () => `<div class="tr">${sk('line w70')}${sk('line w90')}${sk('line')}${sk('line w50')}${sk('pill')}</div>`).join('')}</div>`;
const skOrders = (n = 2) => Array.from({ length: n }, () => `<div class="order">${sk('title')}${sk('line w30')}<div style="height:18px"></div>${sk('line')}${sk('line w90')}${sk('line w70')}</div>`).join('');
const skPdp = () => `<div class="view wrap"><div style="padding:22px 0">${sk('line w30')}</div><div class="pdp"><div class="pdp-media">${sk('box')}</div><div class="pdp-info">${sk('line w30')}${sk('title')}${sk('line w50')}${sk('title')}${sk('line')}${sk('line w90')}${sk('line w70')}<div style="height:10px"></div>${sk('pill')}</div></div></div>`;

/* ================= header ================= */
const cartCount = () => cart.items.reduce((s, i) => s + i.quantity, 0);
function navLinks() {
  const r = routeName(), role = user?.role, onShop = r === 'shop';
  const b = (label, attrs, on) => `<button class="nl ${on ? 'on' : ''}" ${attrs}>${label}</button>`;
  return b('All products', 'data-act="allp"', onShop && !filtersActive())
    + CATS.map((c) => b(cap(c), `data-act="cat" data-cat="${c}"`, onShop && filters.category === c)).join('')
    + b(`${icon('zap', 15)} Today’s deals`, 'data-act="dealsnav"', onShop && filters.deals === 'true')
    + (role === 'customer' ? `<a class="nl end ${r === 'orders' ? 'on' : ''}" href="#orders">My orders</a>` : '')
    + (role === 'seller' ? `<a class="nl end ${r === 'seller' ? 'on' : ''}" href="#seller">Seller dashboard</a>` : '')
    + (role === 'admin' ? `<a class="nl end ${r === 'admin' ? 'on' : ''}" href="#admin">Admin console</a>` : '');
}
const updateNav = () => { const n = $('#navlinks'); if (n) n.innerHTML = navLinks(); };
function renderHeader() {
  const role = user?.role;
  $('#header').innerHTML = `<div class="wrap hd">
    <a class="brand" href="#shop" data-act="allp" aria-label="ShopSphere home"><span class="logo">${icon('bag', 19)}</span>ShopSphere</a>
    <form class="search" data-form="search" role="search"><input id="q" type="search" placeholder="Search earbuds, sneakers, watches…" aria-label="Search products" autocomplete="off" value="${esc(filters.search)}"><button aria-label="Search">${icon('search', 18)}</button></form>
    <nav class="actions" aria-label="Account">
      <a class="icon-btn" href="#wishlist" aria-label="Wishlist">${icon('heart', 22)}<span class="count" id="wbadge" ${wish.length ? '' : 'hidden'}>${wish.length}</span></a>
      ${!role || role === 'customer' ? `<button class="icon-btn" data-act="cart" aria-label="Open cart">${icon('cart', 22)}<span class="count" id="badge" ${cartCount() ? '' : 'hidden'}>${cartCount()}</span></button>` : ''}
      ${user ? `<div class="menu"><button class="avatar" data-act="menu" aria-label="Account menu">${esc(user.name[0].toUpperCase())}</button>
        <div class="menu-pop"><div class="who"><b>${esc(user.name)}</b><br><span class="muted sm">${esc(user.email)} · ${esc(user.role)}</span></div>
        ${role === 'customer' ? `<a href="#orders">${icon('receipt', 18)} My orders</a>` : ''}<a href="#wishlist">${icon('heart', 18)} Wishlist</a>
        <button data-act="logout">${icon('logout', 18)} Sign out</button></div></div>`
        : '<a class="btn btn-primary s" style="margin-left:8px" href="#auth">Sign in</a>'}
    </nav></div>
    <nav class="catnav" aria-label="Categories"><div class="wrap" id="navlinks">${navLinks()}</div></nav>`;
}
function updateBadge() { const b = $('#badge'); if (b) { b.textContent = cartCount(); b.hidden = !cartCount(); } const w = $('#wbadge'); if (w) { w.textContent = wish.length; w.hidden = !wish.length; } }
async function loadCart() {
  if (user?.role !== 'customer') { cart = { items: [], totalAmount: 0 }; return updateBadge(); }
  try { cart = (await api('/cart')).data; } catch (_) { /* silent */ }
  updateBadge();
}
const toggleWish = (id) => {
  wish = wish.includes(id) ? wish.filter((x) => x !== id) : [...wish, id];
  localStorage.setItem('wish', JSON.stringify(wish)); updateBadge();
  document.querySelectorAll(`[data-act="wish"][data-id="${id}"]`).forEach((b) => b.classList.toggle('on', wish.includes(id)));
  toast(wish.includes(id) ? 'Saved to your wishlist' : 'Removed from wishlist');
};

/* ================= HOME: hero carousel, trust strip, categories, deals ================= */
const SLIDES = [
  { title: 'Premium audio and wearables, up to 45% off', sub: 'Earbuds, headphones and smartwatches from trusted brands, delivered free.', cta: 'Shop electronics', cat: 'electronics', g: ['#0B1F4B', '#1E4FD8'] },
  { title: 'New-season sneakers for every pace', sub: 'Running and everyday footwear starting at just ₹2,799.', cta: 'Shop footwear', cat: 'footwear', g: ['#0F2D6B', '#2563EB'] },
  { title: 'Timeless accessories, made to carry', sub: 'Watches, backpacks and leather bags crafted to last.', cta: 'Shop accessories', cat: 'accessories', g: ['#13296B', '#3B82F6'] },
];
const heroHtml = () => `<section class="hero" aria-roledescription="carousel" aria-label="Featured offers"><div class="hero-box">
  ${SLIDES.map((s, i) => `<div class="slide ${i === 0 ? 'on' : ''}" style="--g1:${s.g[0]};--g2:${s.g[1]}" aria-hidden="${i !== 0}">
    <div><h2 class="hero-title">${s.title}</h2><p class="lead">${s.sub}</p><div class="row"><button class="btn btn-light lg" data-act="cat" data-cat="${s.cat}">${s.cta} ${icon('arrow', 18)}</button>${user ? '' : '<a class="btn btn-outline-light lg" href="#auth?mode=register">Create free account</a>'}</div></div>
    <div class="slide-media">${art({ category: s.cat, name: s.cta, images: [CATIMG[s.cat]] }, 'lg')}</div></div>`).join('')}
  <div class="hero-ctl"><div class="dots">${SLIDES.map((s, i) => `<button class="dot ${i === 0 ? 'on' : ''}" data-act="slide" data-i="${i}" aria-label="Show slide ${i + 1}"></button>`).join('')}</div></div></div></section>`;
let heroIdx = 0, heroTimer = null;
function showSlide(i) {
  heroIdx = (i + SLIDES.length) % SLIDES.length;
  document.querySelectorAll('.slide').forEach((s, k) => { s.classList.toggle('on', k === heroIdx); s.setAttribute('aria-hidden', k !== heroIdx); });
  document.querySelectorAll('.dot').forEach((d, k) => d.classList.toggle('on', k === heroIdx));
}
function stopHero() { clearInterval(heroTimer); heroTimer = null; }
function startHero() {
  stopHero();
  heroTimer = setInterval(() => { if (!$('.hero')) return stopHero(); if (!document.hidden && !$('.hero-box:hover')) showSlide(heroIdx + 1); }, 6000);
}
const trustHtml = () => `<div class="wrap"><div class="trust">${[['truck', 'Free delivery', 'On every order'], ['returns', '7-day returns', 'Hassle-free refunds'], ['shield', 'Secure payments', 'Protected checkout'], ['headset', 'Friendly support', 'We are here to help']].map(([i, t, s]) => `<div class="t"><div class="ico">${icon(i, 22)}</div><div><b>${t}</b><span class="muted sm">${s}</span></div></div>`).join('')}</div></div>`;
const catsHtml = () => `<div class="wrap"><div class="section-head"><h2>Shop by category</h2></div><div class="cats">${CATS.map((c) => `<button class="cat-card" data-act="cat" data-cat="${c}" aria-label="Shop ${c}">${art({ category: c, name: c, images: [CATIMG[c]] })}<span class="nm">${c}${icon('arrow', 18)}</span></button>`).join('')}</div></div>`;
async function loadDeals() {
  const el = $('#deals'); if (!el) return;
  try {
    const r = await api('/products?deals=true&limit=4&sort=rating');
    if (!$('#deals')) return;
    el.innerHTML = r.data.length ? `<div class="section-head"><div><h2>Today’s top deals</h2><p class="muted sm">Hand-picked savings of 30% or more</p></div><button class="link" data-act="dealsnav">View all deals ${icon('arrow', 14)}</button></div><div class="grid four">${r.data.map(card).join('')}</div>` : '';
  } catch (_) { el.innerHTML = ''; }
}

/* ================= SHOP: filters + listing ================= */
const RANGES = [['Under ₹1,000', '', '1000'], ['₹1,000 – ₹5,000', '1000', '5000'], ['₹5,000 – ₹20,000', '5000', '20000'], ['Above ₹20,000', '20000', '']];
function drawFilters() {
  const f = filters;
  $('#fpanel').innerHTML = `<div class="fhead"><h3>Filters</h3>${filtersActive() ? '<button class="link" data-act="clear">Clear all</button>' : ''}</div>
    <div class="fgroup"><h4>Category</h4>${['', ...CATS].map((c) => `<button class="fopt ${f.category === c ? 'on' : ''}" data-act="cat" data-cat="${c}" data-keep="1">${c ? cap(c) : 'All categories'}</button>`).join('')}</div>
    <div class="fgroup"><h4>Price</h4>${RANGES.map(([l, a, b]) => `<button class="fopt ${f.minPrice === a && f.maxPrice === b ? 'on' : ''}" data-act="price" data-min="${a}" data-max="${b}">${l}</button>`).join('')}
      <div class="two-col" style="margin-top:8px"><input type="number" min="0" placeholder="Min ₹" aria-label="Minimum price" data-filter="minPrice" value="${esc(f.minPrice)}"><input type="number" min="0" placeholder="Max ₹" aria-label="Maximum price" data-filter="maxPrice" value="${esc(f.maxPrice)}"></div></div>
    <div class="fgroup"><h4>Customer rating</h4>${[['', 'Any rating'], ['4', '4 stars & up'], ['3', '3 stars & up']].map(([v, l]) => `<button class="fopt ${f.minRating === v ? 'on' : ''}" data-act="rating" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="fgroup"><label class="check"><input type="checkbox" data-filter="inStock" ${f.inStock ? 'checked' : ''}> In stock only</label><label class="check"><input type="checkbox" data-filter="deals" ${f.deals ? 'checked' : ''}> Deals (30%+ off)</label></div>`;
}
function drawHead() {
  const f = filters;
  const chips = [];
  if (f.search) chips.push(['search', `“${f.search}”`]);
  if (f.category) chips.push(['category', cap(f.category)]);
  if (f.minPrice || f.maxPrice) chips.push(['price', `${f.minPrice ? money(f.minPrice) : '₹0'} – ${f.maxPrice ? money(f.maxPrice) : 'any'}`]);
  if (f.minRating) chips.push(['minRating', `${f.minRating}★ & up`]);
  if (f.deals) chips.push(['deals', 'Deals']);
  if (f.inStock) chips.push(['inStock', 'In stock']);
  const title = f.search ? `Results for “${esc(f.search)}”` : f.category ? cap(f.category) : f.deals ? 'Today’s deals' : 'All products';
  $('#listhead').innerHTML = `${filtersActive() ? `<nav class="crumbs" aria-label="Breadcrumb"><a href="#shop" data-act="allp">Home</a><span>/</span><b>${esc(f.category ? cap(f.category) : 'Search results')}</b></nav>` : ''}
    <div class="listbar"><div><h2 id="listtitle">${title}</h2><span class="muted sm" id="count">Loading…</span></div>
    <div class="row"><button class="btn btn-ghost s fbtn" data-act="togglefilters">${icon('filter', 16)} Filters</button>
    <select data-filter="sort" aria-label="Sort products">${[['newest', 'Newest first'], ['rating', 'Top rated'], ['price_asc', 'Price: low to high'], ['price_desc', 'Price: high to low']].map(([v, t]) => `<option value="${v}" ${f.sort === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
    ${chips.length ? `<div class="fchips">${chips.map(([k, l]) => `<button class="fchip" data-act="rmf" data-k="${k}">${esc(l)} ${icon('x', 14)}</button>`).join('')}</div>` : ''}`;
}
const card = (p) => {
  products[p._id] = p;
  const buy = !user || user.role === 'customer';
  return `<article class="pcard" data-act="open" data-id="${p._id}" tabindex="0" aria-label="${esc(p.name)}">
    <div class="pmedia">${art(p)}${p.stock === 0 ? '<span class="badge out">Sold out</span>' : p.stock <= 5 ? `<span class="badge low">Only ${p.stock} left</span>` : ''}
      <button class="heart ${wish.includes(p._id) ? 'on' : ''}" data-act="wish" data-id="${p._id}" aria-label="Save ${esc(p.name)} to wishlist">${icon('heart', 18)}</button></div>
    <div class="pbody">${p.brand ? `<span class="brand-line">${esc(p.brand)}</span>` : ''}<h3>${esc(p.name)}</h3>${rating(p)}
    <div class="pfoot">${priceBlock(p)}${buy && p.stock > 0 ? `<button class="btn btn-primary s" data-act="add" data-id="${p._id}" aria-label="Add ${esc(p.name)} to cart">${icon('plus', 16)} Add</button>` : ''}</div></div></article>`;
};
async function loadGrid() {
  const el = $('#results'); if (!el) return;
  const id = ++gridId;
  el.style.minHeight = el.offsetHeight + 'px';   // stop the page collapsing while loading
  el.innerHTML = `<div class="grid">${skCards(8)}</div>`;
  try {
    const q = new URLSearchParams({ limit: 12, page: filters.page });
    ['search', 'category', 'sort', 'minPrice', 'maxPrice', 'minRating', 'deals', 'inStock'].forEach((k) => filters[k] && q.set(k, filters[k]));
    const r = await api('/products?' + q);
    if (id !== gridId) return;
    const c = $('#count'); if (c) c.textContent = `${r.total} product${r.total === 1 ? '' : 's'} found`;
    el.innerHTML = r.data.length
      ? `<div class="grid">${r.data.map(card).join('')}</div>
         ${r.pages > 1 ? `<div class="pager"><button class="btn btn-ghost s" data-act="page" data-page="${r.page - 1}" ${r.page <= 1 ? 'disabled' : ''}>${icon('left', 16)} Previous</button><span class="muted">Page ${r.page} of ${r.pages}</span><button class="btn btn-ghost s" data-act="page" data-page="${r.page + 1}" ${r.page >= r.pages ? 'disabled' : ''}>Next ${icon('right', 16)}</button></div>` : ''}`
      : emptyState('search', 'No products match', 'Try a different search or clear the filters.', '<button class="btn btn-primary" data-act="clear">Clear filters</button>');
    settleResults(el);
  } catch (e) { if (id === gridId) { const c = $('#count'); if (c) c.textContent = ''; el.innerHTML = errorState(e.message); settleResults(el); } }
}
function refreshShop() {
  const home = !filtersActive();
  if (home !== !!$('.hero')) return views.shop();   // switching between home and listing layout
  drawFilters(); drawHead(); updateNav(); loadGrid();
}
const goShop = () => { if (routeName() === 'shop') refreshShop(); else location.hash = '#shop'; };

/* ================= PRODUCT PAGE ================= */
async function viewProduct(params) {
  const rid = ++renderId;
  app.innerHTML = skPdp();
  try {
    const { data: p } = await api('/products/' + params.get('id'));
    if (rid !== renderId) return;
    products[p._id] = p;
    const relRes = await api(`/products?category=${encodeURIComponent(p.category)}&limit=5`).catch(() => ({ data: [] }));
    if (rid !== renderId) return;
    const related = relRes.data.filter((x) => x._id !== p._id).slice(0, 4);
    const buy = !user || user.role === 'customer';
    app.innerHTML = `<div class="view wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#shop" data-act="allp">Home</a><span>/</span><a href="#shop" data-act="cat" data-cat="${esc(p.category)}">${esc(cap(p.category))}</a><span>/</span><b>${esc(p.name)}</b></nav>
      <div class="pdp"><div class="pdp-media">${art(p, 'lg')}
        ${p.stock === 0 ? '<span class="badge out">Sold out</span>' : p.stock <= 5 ? `<span class="badge low">Only ${p.stock} left</span>` : ''}
        <button class="heart ${wish.includes(p._id) ? 'on' : ''}" data-act="wish" data-id="${p._id}" aria-label="Save to wishlist">${icon('heart', 18)}</button></div>
      <div class="pdp-info">
        ${p.brand ? `<span class="brand-line">${esc(p.brand)}</span>` : ''}<h1>${esc(p.name)}</h1>${rating(p)}
        <div>${priceBlock(p, true)}<p class="muted sm" style="margin-top:4px">Inclusive of all taxes</p></div>
        <div class="eta">${icon('truck', 20)} Free delivery by ${eta(4)}</div>
        <p>${esc(p.description)}</p>
        <p class="sm" style="font-weight:600;color:${p.stock === 0 ? 'var(--danger)' : p.stock <= 5 ? 'var(--warn)' : 'var(--ok)'}">${p.stock === 0 ? 'Currently sold out' : p.stock <= 5 ? `Hurry, only ${p.stock} left in stock` : 'In stock'}</p>
        ${p.stock > 0 ? (buy ? `<div class="buyrow"><div class="stepper"><button data-act="mq" data-d="-1" aria-label="Decrease quantity">${icon('minus', 16)}</button><input id="mqty" type="number" min="1" max="${p.stock}" value="1" aria-label="Quantity"><button data-act="mq" data-d="1" aria-label="Increase quantity">${icon('plus', 16)}</button></div>
          <button class="btn btn-primary lg" data-act="addp" data-id="${p._id}">${icon('cart', 18)} Add to cart</button><button class="btn btn-accent lg" data-act="buynow" data-id="${p._id}">Buy now</button></div>` : '<p class="muted">Seller and admin accounts can’t place orders.</p>') : ''}
        <div class="benefits"><div>${icon('truck', 22)}Free delivery</div><div>${icon('returns', 22)}7-day returns</div><div>${icon('shield', 22)}Secure payment</div></div>
        <div class="seller-box"><div class="av">${esc((p.seller?.name || 'S')[0])}</div><div><b>${esc(p.seller?.name || 'Seller')}</b><br><span class="muted sm">Marketplace seller · ${esc(cap(p.category))}</span></div></div>
      </div></div>
      ${related.length ? `<div class="section-head"><h2>More in ${esc(cap(p.category))}</h2></div><div class="grid four">${related.map(card).join('')}</div>` : ''}</div>`;
  } catch (e) { if (rid === renderId) app.innerHTML = `<div class="view wrap">${errorState(e.message)}</div>`; }
}

/* ================= WISHLIST ================= */
async function viewWishlist() {
  const rid = ++renderId;
  app.innerHTML = `<div class="view wrap"><div class="page-head"><div><h1 style="font-size:2rem">Your wishlist</h1><p class="muted">Items you saved for later.</p></div></div><div id="wl">${wish.length ? `<div class="grid">${skCards(Math.min(wish.length, 4))}</div>` : ''}</div></div>`;
  if (!wish.length) { $('#wl').innerHTML = emptyState('heart', 'Nothing saved yet', 'Tap the heart on any product to keep it here.', '<a class="btn btn-primary" href="#shop">Browse products</a>'); return; }
  try {
    const r = await api('/products?limit=50&ids=' + wish.join(',')); if (rid !== renderId) return;
    $('#wl').innerHTML = r.data.length ? `<div class="grid">${r.data.map(card).join('')}</div>` : emptyState('heart', 'Nothing saved yet', 'The items you saved are no longer available.', '<a class="btn btn-primary" href="#shop">Browse products</a>');
  } catch (e) { if (rid === renderId) $('#wl').innerHTML = errorState(e.message); }
}

async function addToCart(id, qty = 1, btn) {
  if (!user) { closeOverlays(); location.hash = '#auth'; toast('Please sign in to start shopping', 'error'); return false; }
  if (user.role !== 'customer') { toast('Only customer accounts can buy', 'error'); return false; }
  await busy(btn, async () => { cart = (await api('/cart/items', { method: 'POST', body: { productId: id, quantity: qty } })).data; });
  updateBadge(); toast('Added to your cart'); return true;
}

/* ================= CART DRAWER ================= */
function openDrawer() {
  const o = $('#overlay');
  o.innerHTML = `<div class="scrim" data-act="close"></div><aside class="sheet" role="dialog" aria-modal="true" aria-label="Shopping cart"><header><h2>Your cart</h2><button class="icon-btn" data-act="close" aria-label="Close cart">${icon('x')}</button></header><div class="body" id="cbody"></div><footer id="cfoot"></footer></aside>`;
  o.className = 'overlay open'; document.body.classList.add('lock');
  if (!user) { $('#cbody').innerHTML = emptyState('user', 'Sign in to shop', 'Create an account to add items and check out.', '<a class="btn btn-primary" href="#auth" data-act="close">Sign in</a>'); return; }
  if (user.role !== 'customer') { $('#cbody').innerHTML = emptyState('cart', 'Customers only', 'Switch to a customer account to use the cart.'); return; }
  drawCart(true);
  loadCart().then(() => drawCart());
}
function drawCart(loading = false) {
  const b = $('#cbody'), f = $('#cfoot'); if (!b) return;
  if (loading && !cart.items.length) {
    b.innerHTML = Array.from({ length: 3 }, () => `<div class="citem">${sk('box')}<div>${sk('line w90')}${sk('line w50')}</div>${sk('pill')}</div>`).join(''); f.innerHTML = ''; return;
  }
  if (!cart.items.length) { b.innerHTML = emptyState('cart', 'Your cart is empty', 'Add something you love and it will show up here.', '<button class="btn btn-primary" data-act="close">Keep browsing</button>'); f.innerHTML = ''; return; }
  b.innerHTML = cart.items.map((i) => `<div class="citem"><div style="width:64px;height:64px">${art(i.product, 'xs')}</div>
    <div><h3>${esc(i.product.name)}</h3><span class="muted sm">${money(i.product.price)} each</span><div style="margin-top:8px" class="stepper"><button data-act="cqty" data-id="${i.product._id}" data-q="${i.quantity - 1}" aria-label="Decrease quantity">${icon('minus', 14)}</button><b>${i.quantity}</b><button data-act="cqty" data-id="${i.product._id}" data-q="${i.quantity + 1}" aria-label="Increase quantity">${icon('plus', 14)}</button></div></div>
    <div style="text-align:right"><b>${money(i.product.price * i.quantity)}</b><br><button class="icon-btn" style="margin-top:6px" data-act="crm" data-id="${i.product._id}" aria-label="Remove item">${icon('trash', 18)}</button></div></div>`).join('');
  f.innerHTML = `<div class="tot"><span class="muted">Subtotal</span><span class="price">${money(cart.totalAmount)}</span></div><button class="btn btn-primary block lg" data-act="gocheckout">Proceed to checkout</button><p class="secure">${icon('lock', 15)} Secure checkout · Free delivery</p>`;
}

/* ================= AUTH ================= */
const DEMO = { customer: ['customer@shopsphere.com', 'Customer@123'], seller: ['seller@shopsphere.com', 'Seller@123'], admin: ['admin@shopsphere.com', 'Admin@123'] };
function viewAuth(params) {
  const mode = params.get('mode') === 'register' ? 'register' : 'login';
  app.innerHTML = `<div class="view wrap"><div class="auth">
    <div class="auth-side"><span class="brand"><span class="logo" style="background:var(--accent);color:var(--on-accent)">${icon('bag', 18)}</span>ShopSphere</span>
      <h2>Your orders, your shop, one account.</h2>
      <ul><li>${icon('check', 18)} Track every order live</li><li>${icon('check', 18)} Sell with your own dashboard</li><li>${icon('check', 18)} Stock that never oversells</li></ul></div>
    <div class="auth-form"><div class="seg" role="tablist"><button class="${mode === 'login' ? 'on' : ''}" data-act="authmode" data-mode="login">Sign in</button><button class="${mode === 'register' ? 'on' : ''}" data-act="authmode" data-mode="register">Create account</button></div>
      <form data-form="${mode}" novalidate><div class="form-error" role="alert" hidden></div>
        ${mode === 'register' ? '<div class="field"><label for="name">Full name</label><input id="name" name="name" autocomplete="name" required></div>' : ''}
        <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
        <div class="field"><label for="password">Password</label><div class="pw"><input id="password" name="password" type="password" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" required minlength="6"><button type="button" class="icon-btn" data-act="eye" aria-label="Show password">${icon('eye', 18)}</button></div></div>
        ${mode === 'register' ? '<div class="field"><label for="role">I want to</label><select id="role" name="role"><option value="customer">Buy products</option><option value="seller">Sell products</option></select></div>' : ''}
        <button class="btn btn-primary block">${mode === 'login' ? 'Sign in' : 'Create account'}</button></form>
      <div class="demo"><span class="muted sm">Evaluating the project? Fill in a demo account:</span><div class="row">${Object.keys(DEMO).map((r) => `<button class="chip" data-act="demo" data-role="${r}">${r}</button>`).join('')}</div></div></div></div></div>`;
}

/* ================= CHECKOUT ================= */
function viewCheckout() {
  if (!cart.items.length) { app.innerHTML = `<div class="view wrap">${emptyState('cart', 'Nothing to check out', 'Your cart is empty.', '<a class="btn btn-primary" href="#shop">Browse products</a>')}</div>`; return; }
  app.innerHTML = `<div class="view wrap"><div class="page-head"><div><h1 style="font-size:2.2rem">Checkout</h1><p class="muted">Review your order and tell us where to send it.</p></div></div>
  <div class="checkout"><form data-form="checkout"><div class="card-box"><h3>Delivery address</h3><div class="form-error" role="alert" hidden></div>
    <div class="field"><label for="addr">Full address</label><textarea id="addr" name="shippingAddress" required minlength="5" placeholder="House no., street, city, PIN code">${esc(user.address || '')}</textarea></div></div>
    <div class="card-box"><h3>Payment</h3><div class="pay"><label><input type="radio" name="paymentMethod" value="COD" checked><span>Cash on delivery<small>Pay when it arrives</small></span></label><label><input type="radio" name="paymentMethod" value="ONLINE"><span>Online payment<small>Demo mode, no charge</small></span></label></div></div>
    <button class="btn btn-primary block" style="margin-top:18px;padding:14px">Place order · ${money(cart.totalAmount)}</button><p class="secure">${icon('lock', 15)} Your details are encrypted and secure</p></form>
  <aside class="card-box summary"><h3>Order summary</h3>${cart.items.map((i) => `<div class="oitem">${`<div style="width:48px;height:48px">${art(i.product, 'xs')}</div>`}<div class="grow"><b>${esc(i.product.name)}</b><br><span class="muted sm">Qty ${i.quantity}</span></div><b>${money(i.product.price * i.quantity)}</b></div>`).join('')}
    <div class="srow" style="margin-top:10px"><span class="muted">Subtotal</span><span>${money(cart.totalAmount)}</span></div><div class="srow"><span class="muted">Delivery</span><span>Free</span></div><div class="srow total"><span>Total</span><span>${money(cart.totalAmount)}</span></div></aside></div></div>`;
}
const viewSuccess = (r) => {
  app.innerHTML = `<div class="view wrap"><div class="success"><div class="check-ok"><svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></div>
  <h1 style="font-size:2.2rem">Order placed</h1><p class="muted">Thank you! Your order <b>${esc(r.orderId)}</b> for ${money(r.totalAmount)} is being processed.</p>
  <div class="row"><a class="btn btn-primary" href="#orders">Track my order</a><a class="btn btn-ghost" href="#shop">Continue shopping</a></div></div></div>`;
};

/* ================= ORDERS (customer) ================= */
const tracker = (s) => s === 'Cancelled'
  ? `<div class="alert" style="background:color-mix(in srgb,var(--danger) 10%,transparent);border-color:color-mix(in srgb,var(--danger) 30%,transparent)">${icon('alert')}<span>This order was cancelled.</span></div>`
  : `<ol class="track" aria-label="Order progress">${FLOW.map((x, i) => `<li class="${i <= FLOW.indexOf(s) ? 'done' : ''} ${i === FLOW.indexOf(s) ? 'now' : ''}"><span class="dot"></span>${x}</li>`).join('')}</ol>`;

async function viewOrders(keep) {
  const rid = ++renderId;
  if (keep !== true || !$('#list')) app.innerHTML = `<div class="view wrap"><div class="page-head"><div><h1 style="font-size:2.2rem">My orders</h1><p class="muted">Track, review and cancel your purchases.</p></div></div><div id="list">${skOrders(3)}</div></div>`;
  try {
    const { data } = await api('/orders/my-orders'); if (rid !== renderId) return;
    $('#list').innerHTML = data.length ? data.map((o) => `<article class="order"><div class="order-top"><div><h3>${esc(o.orderNumber)}</h3><span class="muted sm">Placed ${date(o.createdAt)} · ${o.paymentMethod}</span></div><div class="row">${badge(o.status)}<b class="price" style="font-size:1.1rem">${money(o.totalAmount)}</b></div></div>
      ${tracker(o.status)}${o.items.map((i) => `<div class="oitem"><div style="width:44px;height:44px">${art({ name: i.name, images: i.image ? [i.image] : [] }, 'xs')}</div><div class="grow"><b>${esc(i.name)}</b><br><span class="muted sm">${money(i.price)} × ${i.quantity}</span></div><b>${money(i.price * i.quantity)}</b></div>`).join('')}
      <div class="row" style="justify-content:space-between;margin-top:12px"><span class="muted sm">Ship to: ${esc(o.shippingAddress)}</span>${['Pending', 'Confirmed'].includes(o.status) ? `<button class="btn btn-danger s" data-act="cancel" data-id="${o._id}">Cancel order</button>` : ''}</div></article>`).join('')
      : emptyState('receipt', 'No orders yet', 'When you place an order it will appear here.', '<a class="btn btn-primary" href="#shop">Start shopping</a>');
  } catch (e) { if (rid === renderId) $('#list').innerHTML = errorState(e.message); }
}

/* ================= DASHBOARDS (seller + admin) ================= */
const stat = (label, value, ic) => `<div class="stat"><div class="ico">${icon(ic, 22)}</div><div><span class="muted sm">${label}</span><b>${value}</b></div></div>`;
const columns = (items) => {
  if (!items.length) return '<p class="muted">No sales yet.</p>';
  const max = Math.max(...items.map((i) => i.value), 1);
  return `<div class="cols">${items.map((i) => `<div class="col"><span class="colv">${money(i.value)}</span><div class="colbar" style="--f:${Math.max(i.value / max, 0.04)}"></div><span class="coll">${esc(i.label)}</span></div>`).join('')}</div>`;
};
const hbars = (items) => {
  if (!items.length) return '<p class="muted">No sales yet.</p>';
  const max = Math.max(...items.map((i) => i.value), 1);
  return `<ul class="hbars">${items.map((i) => `<li><div class="hb-top"><span>${esc(i.label)}</span><b>${money(i.value)}</b></div><div class="hb-track"><div class="hb-fill" style="--w:${(i.value / max) * 100}%"></div></div></li>`).join('')}</ul>`;
};
const ranking = (items) => items.length
  ? `<ul class="rank">${items.map((p) => `<li><div style="width:42px;height:42px">${art(products[p._id] || { category: '' }, 'xs')}</div><div class="grow"><b>${esc(p.name)}</b><span class="muted sm">${p.unitsSold} sold</span></div><b>${money(p.revenue)}</b></li>`).join('')}</ul>`
  : '<p class="muted">No sales yet.</p>';
const dailyCols = (daily) => columns(daily.map((d) => ({ label: d._id.slice(5), value: d.revenue })));

const ordersTable = (orders, list, sellerView) => orders.length
  ? `<div class="scroll"><table class="tbl"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th class="r">Total</th><th>Status</th></tr></thead><tbody>${orders.map((o) => {
      const total = sellerView ? o.items.reduce((s, i) => s + i.price * i.quantity, 0) : o.totalAmount;
      const final = ['Delivered', 'Cancelled'].includes(o.status);
      return `<tr><td><b>${esc(o.orderNumber)}</b><br><span class="muted sm">${date(o.createdAt)}</span></td>
        <td>${esc(o.user?.name || '—')}<br><span class="muted sm">${esc(o.user?.email || '')}</span></td>
        <td>${o.items.map((i) => `${esc(i.name)} × ${i.quantity}`).join('<br>')}</td><td class="r"><b>${money(total)}</b></td>
        <td>${badge(o.status)}${final ? '' : `<br><select data-act="status" data-id="${o._id}" aria-label="Update status">${list.map((s) => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select>`}</td></tr>`;
    }).join('')}</tbody></table></div>`
  : emptyState('receipt', 'No orders yet', 'Orders will show up here as soon as customers place them.');

const panels = {
  seller: {
    async overview() {
      const s = (await api('/seller/stats')).data;
      return `<div class="stats">${stat('Revenue', money(s.totals.revenue), 'wallet')}${stat('Units sold', s.totals.unitsSold, 'box')}${stat('Orders', s.totals.orders, 'receipt')}${stat('Products', s.productCount, 'bag')}</div>
        ${s.lowStock.length ? `<div class="alert">${icon('alert')}<span><b>Low stock:</b> ${s.lowStock.map((p) => `${esc(p.name)} (${p.stock} left)`).join(', ')}</span></div>` : ''}
        <div class="panel-grid"><section class="pcard2"><h3>Revenue, last 7 days with sales</h3>${dailyCols(s.daily)}</section><section class="pcard2"><h3>Best sellers</h3>${ranking(s.topProducts)}</section></div>`;
    },
    async products() {
      const { data } = await api('/products/seller/mine');
      data.forEach((p) => { products[p._id] = p; });
      return data.length ? `<div class="scroll"><table class="tbl"><thead><tr><th>Product</th><th>Category</th><th class="r">Price</th><th class="r">Stock</th><th></th></tr></thead><tbody>${data.map((p) => `<tr>
        <td><div class="cell">${art(p, 'xs')}<div><b>${esc(p.name)}</b></div></div></td><td style="text-transform:capitalize">${esc(p.category)}</td><td class="r">${money(p.price)}</td>
        <td class="r">${p.stock <= 5 ? `<span class="tag" data-s="Cancelled">${p.stock} left</span>` : p.stock}</td>
        <td class="r"><div class="row" style="justify-content:flex-end"><button class="btn btn-ghost s" data-act="editprod" data-id="${p._id}">${icon('edit', 15)} Edit</button><button class="btn btn-danger s" data-act="delprod" data-id="${p._id}" aria-label="Delete ${esc(p.name)}">${icon('trash', 15)}</button></div></td></tr>`).join('')}</tbody></table></div>`
        : emptyState('bag', 'Your shelf is empty', 'Add your first product and customers can start buying.', '<button class="btn btn-primary" data-act="addprod">Add a product</button>');
    },
    async orders() { return ordersTable((await api('/orders/seller/orders')).data, ['Pending', 'Confirmed', 'Shipped', 'Delivered'], true); },
  },
  admin: {
    async overview() {
      const s = (await api('/admin/stats')).data;
      const totalUsers = s.usersByRole.reduce((n, r) => n + r.count, 0);
      return `<div class="stats">${stat('Revenue', money(s.totals.revenue), 'wallet')}${stat('Orders', s.totals.orders, 'receipt')}${stat('Products', s.productCount, 'bag')}${stat('Users', totalUsers, 'users')}</div>
        <div class="panel-grid"><section class="pcard2"><h3>Daily revenue</h3>${dailyCols(s.daily)}</section><section class="pcard2"><h3>Revenue by category</h3>${hbars(s.byCategory.map((c) => ({ label: c._id, value: c.revenue })))}</section></div>
        <div class="panel-grid"><section class="pcard2"><h3>Top products</h3>${ranking(s.topProducts)}</section><section class="pcard2"><h3>Orders by status</h3><div class="row">${s.byStatus.map((b) => `${badge(b._id)}<b style="margin-right:14px">${b.count}</b>`).join('') || '<p class="muted">No orders yet.</p>'}</div>
        <h3 style="margin:22px 0 12px">Users by role</h3><div class="row">${s.usersByRole.map((r) => `<span class="tag">${r._id}</span><b style="margin-right:14px">${r.count}</b>`).join('')}</div></section></div>`;
    },
    async users() {
      const { data } = await api('/admin/users');
      return `<div class="scroll"><table class="tbl"><thead><tr><th>User</th><th>Role</th><th>Status</th><th>Joined</th><th></th></tr></thead><tbody>${data.map((u) => `<tr>
        <td><div class="cell"><span class="avatar" style="cursor:default">${esc(u.name[0].toUpperCase())}</span><div><b>${esc(u.name)}</b><br><span class="muted sm">${esc(u.email)}</span></div></div></td>
        <td><span class="tag">${u.role}</span></td><td>${badge(u.isActive ? 'active' : 'inactive')}</td><td>${date(u.createdAt)}</td>
        <td class="r">${u._id === user._id ? '<span class="muted sm">You</span>' : `<div class="row" style="justify-content:flex-end"><button class="btn btn-ghost s" data-act="toggleuser" data-id="${u._id}" data-active="${u.isActive}">${u.isActive ? 'Deactivate' : 'Activate'}</button><button class="btn btn-danger s" data-act="deluser" data-id="${u._id}" aria-label="Delete ${esc(u.name)}">${icon('trash', 15)}</button></div>`}</td></tr>`).join('')}</tbody></table></div>`;
    },
    async orders() { return ordersTable((await api('/admin/orders')).data, STATUSES, false); },
  },
};

const panelSkeleton = () => (dash.tab === 'overview' ? skStats() + skPanels() : skTable());

let panelId = 0;
async function panel() {
  const el = $('#panel'); if (!el) return;
  const pid = ++panelId, rid = renderId;
  el.style.minHeight = el.offsetHeight + 'px'; el.innerHTML = panelSkeleton();
  const live = () => pid === panelId && rid === renderId && $('#panel');
  const done = () => { const e2 = $('#panel'); if (!e2) return; e2.style.minHeight = ''; if (e2.getBoundingClientRect().bottom < hdrH() + 120) ensureVisible('.tabs'); };
  try { const html = await panels[dash.role][dash.tab](); if (live()) { $('#panel').innerHTML = html; done(); } }
  catch (e) { if (live()) { $('#panel').innerHTML = errorState(e.message); done(); } }
}
function viewDashboard(role) {
  renderId++;
  if (dash.role !== role) { dash.role = role; dash.tab = 'overview'; }
  const tabs = role === 'seller' ? [['overview', 'Overview'], ['products', 'Products'], ['orders', 'Orders']] : [['overview', 'Overview'], ['users', 'Users'], ['orders', 'Orders']];
  app.innerHTML = `<div class="view wrap"><div class="page-head"><div><h1 style="font-size:2.2rem">${role === 'seller' ? 'Seller dashboard' : 'Admin console'}</h1><p class="muted">${role === 'seller' ? `Welcome back, ${esc(user.name)}. Here is how your shop is doing.` : 'Platform-wide users, orders and sales.'}</p></div>
    ${role === 'seller' ? `<button class="btn btn-primary" data-act="addprod">${icon('plus', 18)} Add product</button>` : ''}</div>
    <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button class="tab ${k === dash.tab ? 'on' : ''}" role="tab" data-act="tab" data-tab="${k}">${l}</button>`).join('')}</div><div id="panel"></div></div>`;
  panel();
}
function productForm(p = {}) {
  openModal(`<h2 style="margin-bottom:18px">${p._id ? 'Edit product' : 'Add a product'}</h2>
    <form data-form="product"><div class="form-error" role="alert" hidden></div><input type="hidden" name="id" value="${p._id || ''}">
    <div class="field"><label for="pf-n">Product name</label><input id="pf-n" name="name" required maxlength="120" value="${esc(p.name)}"></div>
    <div class="two-col"><div class="field"><label for="pf-b">Brand</label><input id="pf-b" name="brand" maxlength="60" value="${esc(p.brand)}"></div>
    <div class="field"><label for="pf-c">Category</label><input id="pf-c" name="category" list="cats" required value="${esc(p.category)}"><datalist id="cats">${CATS.map((c) => `<option value="${c}">`).join('')}</datalist></div></div>
    <div class="two-col"><div class="field"><label for="pf-p">Selling price (₹)</label><input id="pf-p" name="price" type="number" min="1" required value="${esc(p.price)}"></div>
    <div class="field"><label for="pf-m">MRP (₹, optional)</label><input id="pf-m" name="mrp" type="number" min="0" value="${esc(p.mrp)}"></div></div>
    <div class="field"><label for="pf-s">Stock</label><input id="pf-s" name="stock" type="number" min="0" required value="${esc(p.stock)}"></div>
    <div class="field"><label for="pf-i">Image URL (optional)</label><input id="pf-i" name="image" type="url" placeholder="https://…" value="${esc(p.images && p.images[0])}"></div>
    <div class="field"><label for="pf-d">Description</label><textarea id="pf-d" name="description" required maxlength="2000">${esc(p.description)}</textarea></div>
    <button class="btn btn-primary block">${p._id ? 'Save changes' : 'Add product'}</button></form>`, 'sm-d');
}
const ask = (title, text, ok = 'Confirm') => new Promise((res) => {
  openModal(`<h2>${title}</h2><p class="muted" style="margin:10px 0 24px">${text}</p><div class="row" style="justify-content:flex-end"><button class="btn btn-ghost" data-act="no">Cancel</button><button class="btn btn-danger" data-act="yes">${ok}</button></div>`, 'sm-d');
  resolver = res;
});

/* ================= router ================= */
const views = {
  shop() {
    renderId++;
    const home = !filtersActive();
    app.innerHTML = `<div class="view">${home ? heroHtml() + trustHtml() + catsHtml() + `<div class="wrap" id="deals"><div class="section-head"><h2>Today’s top deals</h2></div><div class="grid four">${skCards(4)}</div></div>` : ''}
      <section class="wrap" id="products"><div class="shop-layout"><aside class="fpanel" id="fpanel" aria-label="Filters"></aside><div><div id="listhead"></div><div id="results"></div></div></div></section></div>`;
    drawFilters(); drawHead(); loadGrid();
    if (home) { loadDeals(); heroIdx = 0; startHero(); } else ensureVisible('#products', false);
  },
  product: viewProduct,
  wishlist: viewWishlist,
  auth: viewAuth,
  async checkout() { renderId++; app.innerHTML = `<div class="view wrap">${skOrders(1)}</div>`; await loadCart(); viewCheckout(); },
  orders: viewOrders,
  seller: () => viewDashboard('seller'),
  admin: () => viewDashboard('admin'),
};
function router() {
  closeOverlays(); stopHero(); renderHeader();
  const [name, qs] = (location.hash.slice(1) || 'shop').split('?');
  const need = { checkout: 'customer', orders: 'customer', seller: 'seller', admin: 'admin' };
  if (need[name] && user?.role !== need[name]) {
    toast(user ? 'You don’t have access to that page' : 'Please sign in first', 'error');
    location.hash = user ? HOME[user.role] : '#auth'; return;
  }
  window.scrollTo(0, 0);
  (views[name] || views.shop)(new URLSearchParams(qs || ''));
}
window.addEventListener('hashchange', router);

/* ================= scroll helpers (keep content from hiding under the sticky header) ================= */
function hdrH() { return document.querySelector('.site-header')?.offsetHeight || 150; }
function syncHdr() { document.documentElement.style.setProperty('--hdr', hdrH() + 'px'); }
// If the target has scrolled up behind the sticky header, bring it back into view.
function ensureVisible(target, smooth = true) {
  const t = typeof target === 'string' ? $(target) : target; if (!t) return;
  const top = t.getBoundingClientRect().top;
  if (top < hdrH() + 8) window.scrollTo({ top: Math.max(0, window.scrollY + top - hdrH() - 16), behavior: smooth ? 'smooth' : 'auto' });
}
function settleResults(el) { el.style.minHeight = ''; ensureVisible('#listhead'); }

/* ================= events (delegation) ================= */
const resetFilters = () => { filters = { ...DEF }; const q = $('#q'); if (q) q.value = ''; };
const toTop = () => $('#products')?.scrollIntoView({ behavior: 'smooth' });
const afterCartChange = (r) => { cart = r.data; updateBadge(); drawCart(); };
const qtyValue = () => Math.max(1, +($('#mqty') || {}).value || 1);

const actions = {
  menu: (el) => el.closest('.menu').classList.toggle('open'),
  close: () => closeOverlays(),
  yes: () => { const r = resolver; resolver = null; closeOverlays(); r?.(true); },
  no: () => closeOverlays(),
  retry: () => router(),
  allp() { resetFilters(); goShop(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
  cat(el) {
    if (!el.dataset.keep) { const s = filters.sort; filters = { ...DEF, sort: s }; const q = $('#q'); if (q) q.value = ''; }
    filters.category = el.dataset.cat; filters.page = 1;
    goShop(); setTimeout(toTop, 80);
  },
  dealsnav() { const s = filters.sort; filters = { ...DEF, sort: s, deals: 'true' }; const q = $('#q'); if (q) q.value = ''; goShop(); setTimeout(toTop, 80); },
  price(el) {
    const same = filters.minPrice === el.dataset.min && filters.maxPrice === el.dataset.max;
    filters.minPrice = same ? '' : el.dataset.min; filters.maxPrice = same ? '' : el.dataset.max; filters.page = 1; refreshShop();
  },
  rating(el) { filters.minRating = el.dataset.v; filters.page = 1; refreshShop(); },
  rmf(el) {
    const k = el.dataset.k;
    if (k === 'price') { filters.minPrice = ''; filters.maxPrice = ''; } else filters[k] = '';
    if (k === 'search') { const q = $('#q'); if (q) q.value = ''; }
    filters.page = 1; refreshShop();
  },
  clear() { resetFilters(); refreshShop(); },
  togglefilters: () => $('#fpanel')?.classList.toggle('open'),
  page(el) { filters.page = +el.dataset.page; loadGrid(); toTop(); },
  slide(el) { showSlide(+el.dataset.i); startHero(); },
  open: (el, id) => { location.hash = '#product?id=' + id; },
  wish: (el, id) => toggleWish(id),
  add: (el, id) => addToCart(id, 1, el),
  mq(el) { const i = $('#mqty'); const max = +i.max || 1; i.value = Math.min(max, Math.max(1, (+i.value || 1) + +el.dataset.d)); },
  addp: (el, id) => addToCart(id, qtyValue(), el),
  async buynow(el, id) { if (await addToCart(id, qtyValue(), el)) location.hash = '#checkout'; },
  cart: openDrawer,
  async cqty(el, id) {
    const q = +el.dataset.q;
    if (q < 1) return actions.crm(el, id);
    el.disabled = true;
    try { afterCartChange(await api(`/cart/items/${id}`, { method: 'PUT', body: { quantity: q } })); } finally { el.disabled = false; }
  },
  async crm(el, id) { afterCartChange(await api(`/cart/items/${id}`, { method: 'DELETE' })); },
  gocheckout() { closeOverlays(); if (location.hash === '#checkout') router(); else location.hash = '#checkout'; },
  async logout() { try { await api('/users/logout', { method: 'POST' }); } catch (_) { /* ignore */ } clearSession(); location.hash = '#shop'; router(); toast('Signed out'); },
  authmode: (el) => { location.hash = '#auth?mode=' + el.dataset.mode; },
  eye(el) { const i = el.closest('.pw').querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; },
  demo(el) {
    const fill = () => { const [em, pw] = DEMO[el.dataset.role]; $('#email').value = em; $('#password').value = pw; };
    if ($('[data-form=register]')) { location.hash = '#auth'; setTimeout(fill, 60); } else fill();
  },
  tab(el) { dash.tab = el.dataset.tab; document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('on', t === el)); panel(); },
  addprod: () => productForm(),
  editprod: (el, id) => productForm(products[id]),
  async delprod(el, id) { if (await ask('Delete this product?', 'It will be removed from the marketplace. Past orders keep their details.', 'Delete')) { await api('/products/' + id, { method: 'DELETE' }); toast('Product deleted'); panel(); } },
  async cancel(el, id) { if (await ask('Cancel this order?', 'Items will return to stock. This can’t be undone.', 'Cancel order')) { await api(`/orders/${id}/cancel`, { method: 'PUT' }); toast('Order cancelled'); viewOrders(true); } },
  async toggleuser(el, id) { await api(`/admin/users/${id}/status`, { method: 'PUT', body: { isActive: el.dataset.active !== 'true' } }); toast('User updated'); panel(); },
  async deluser(el, id) { if (await ask('Delete this user?', 'Their account will be permanently removed.', 'Delete')) { await api('/admin/users/' + id, { method: 'DELETE' }); toast('User deleted'); panel(); } },
  async status(el, id) { await api(`/orders/${id}/status`, { method: 'PUT', body: { status: el.value } }); toast('Order status updated'); panel(); },
};
const dispatch = async (el, e) => {
  try { await actions[el.dataset.act]?.(el, el.dataset.id, e); } catch (err) { toast(err.message, 'error'); }
};

document.addEventListener('click', (e) => {
  const menu = $('.menu.open'); if (menu && !e.target.closest('.menu')) menu.classList.remove('open');
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
  if (el.tagName === 'A' && el.dataset.act === 'close') { closeOverlays(); return; }
  if (el.tagName === 'A') e.preventDefault();
  dispatch(el, e);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeOverlays(); $('.menu.open')?.classList.remove('open'); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.pcard')) { e.preventDefault(); dispatch(e.target, e); }
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.filter) {
    const k = el.dataset.filter;
    filters[k] = el.type === 'checkbox' ? (el.checked ? 'true' : '') : el.value; filters.page = 1;
    if (k === 'sort') loadGrid(); else refreshShop();
  } else if (el.dataset.act === 'status') dispatch(el, e);
});
let searchTimer;
const applySearch = (v) => { filters.search = v.trim(); filters.page = 1; if (routeName() === 'shop') refreshShop(); else location.hash = '#shop'; };
document.addEventListener('input', (e) => {
  if (e.target.id === 'q') { clearTimeout(searchTimer); const v = e.target.value; searchTimer = setTimeout(() => applySearch(v), 350); }
});

document.addEventListener('submit', async (e) => {
  const form = e.target, f = form.dataset.form;
  if (!f) return;
  e.preventDefault();
  if (f === 'search') { clearTimeout(searchTimer); return applySearch($('#q').value); }
  if (f === 'news') { toast('Thanks for subscribing! (demo, no email is sent)'); form.reset(); return; }
  const d = Object.fromEntries(new FormData(form));
  const btn = form.querySelector('button:not([type=button]):not(.icon-btn)');
  const err = form.querySelector('.form-error');
  const fail = (m) => { if (err) { err.textContent = m; err.hidden = false; } else toast(m, 'error'); };
  if (err) err.hidden = true;
  try {
    if (f === 'login' || f === 'register') {
      if (!d.email || !d.password || (f === 'register' && !d.name)) return fail('Please fill in all the fields.');
      const r = await busy(btn, () => api(`/users/${f}`, { method: 'POST', body: d }));
      saveSession(r.data); await loadCart();
      toast(`Welcome${f === 'login' ? ' back' : ''}, ${user.name.split(' ')[0]}!`);
      location.hash = HOME[user.role];
    } else if (f === 'checkout') {
      const r = await busy(btn, () => api('/orders', { method: 'POST', body: d }));
      await loadCart(); renderHeader(); viewSuccess(r.data); window.scrollTo(0, 0);
    } else if (f === 'product') {
      const body = { name: d.name, brand: d.brand, category: d.category, description: d.description, price: +d.price, stock: +d.stock, images: d.image ? [d.image] : [] };
      if (d.mrp) body.mrp = +d.mrp;
      await busy(btn, () => api(d.id ? `/products/${d.id}` : '/products', { method: d.id ? 'PUT' : 'POST', body }));
      closeOverlays(); toast(d.id ? 'Product updated' : 'Product added'); panel();
    }
  } catch (ex) { fail(ex.message); }
});

/* ================= boot ================= */
syncHdr();
if (window.ResizeObserver) new ResizeObserver(syncHdr).observe(document.querySelector('.site-header'));
window.addEventListener('resize', syncHdr);
router();
loadCart();
})();
