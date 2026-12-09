import { supabase, supabaseConfigurationError } from '../scripts/supabase-client.js';

const productGrid = document.getElementById('productGrid');
const catalogStatus = document.getElementById('catalogStatus');
const catalogCount = document.getElementById('catalogCount');
const catalogSearch = document.getElementById('catalogSearch');
const catalogSort = document.getElementById('catalogSort');
const productDialog = document.getElementById('productDialog');
const cartDialog = document.getElementById('cartDialog');
const accountDialog = document.getElementById('accountDialog');
const storeToast = document.getElementById('storeToast');
const cartStorageKey = 'spotibai-store-cart';
const rememberMeStorageKey = 'spotibai-remember-me';
const rememberedEmailStorageKey = 'spotibai-remembered-email';
const maxCartQuantity = 99;

let products = [];
let catalogReady = false;
let cart = [];
let selectedProductCode = null;
let currentAccount = null;
let toastTimer = 0;
let authSyncVersion = 0;

class CatalogResponseError extends Error {
  constructor(message) {
    super(message);
    this.name = 'CatalogResponseError';
  }
}

const cartButton = document.getElementById('cartButton');
const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartFeedback = document.getElementById('cartFeedback');
const cartNotice = document.getElementById('cartNotice');
const clearCartButton = document.getElementById('clearCartButton');
const continueShoppingButton = document.getElementById('continueShoppingButton');
const accountButton = document.getElementById('accountButton');
const accountDialogTitle = document.getElementById('accountDialogTitle');
const loginPanel = document.getElementById('storeLoginPanel');
const registerPanel = document.getElementById('storeRegisterPanel');
const profilePanel = document.getElementById('storeProfilePanel');
const loginForm = document.getElementById('storeLoginForm');
const registerForm = document.getElementById('storeRegisterForm');
const profileForm = document.getElementById('storeProfileForm');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function showToast(message) {
  storeToast.textContent = message;
  storeToast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    storeToast.hidden = true;
  }, 4200);
}

function setCatalogStatus(message, state, errorKind = '') {
  catalogStatus.dataset.state = state;
  if (errorKind) catalogStatus.dataset.errorKind = errorKind;
  else delete catalogStatus.dataset.errorKind;
  catalogStatus.replaceChildren();

  if (state === 'loading') {
    const indicator = document.createElement('span');
    indicator.className = 'loading-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    catalogStatus.append(indicator);
  }

  const text = document.createElement('span');
  text.textContent = message;
  catalogStatus.append(text);

  if (state === 'error') {
    const retry = document.createElement('button');
    retry.className = 'catalog-retry';
    retry.type = 'button';
    retry.textContent = 'Try again';
    retry.addEventListener('click', loadCatalog);
    catalogStatus.append(retry);
  }
}

function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new CatalogResponseError('The store catalog returned an invalid product price.');
  }
  return amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatSubtotal(value) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('The store cart total is invalid.');
  }
  return value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function normalizeProducts(rows) {
  if (!Array.isArray(rows)) {
    throw new CatalogResponseError('The store catalog response was not a product list.');
  }

  const codes = new Set();
  return rows.map(row => {
    if (!row || typeof row !== 'object' || typeof row.prodcode !== 'string' || !row.prodcode.trim()) {
      throw new CatalogResponseError('The store catalog returned an invalid product record.');
    }

    const code = row.prodcode.trim();
    if (codes.has(code)) {
      throw new CatalogResponseError('The store catalog returned a duplicate product code.');
    }
    codes.add(code);

    return {
      code,
      description: typeof row.description === 'string' && row.description.trim()
        ? row.description.trim()
        : 'Description unavailable',
      unit: typeof row.unit === 'string' && row.unit.trim()
        ? row.unit.trim()
        : 'Unit not specified',
      price: formatPrice(row.unitprice),
      numericPrice: Number(row.unitprice)
    };
  });
}

function catalogFailure(error) {
  if (error?.code === 'PGRST202') {
    return {
      kind: 'rpc-not-discovered',
      message: 'The product catalog service is not available yet. Please try again later.'
    };
  }
  if (error?.code === '42501' || error?.code === 'PGRST301'
    || Number(error?.status) === 401 || Number(error?.status) === 403) {
    return {
      kind: 'permission',
      message: 'We could not access the product catalog. Please try again later.'
    };
  }
  if (error instanceof TypeError || error?.name === 'AbortError'
    || /failed to fetch|network|fetch failed|load failed/i.test(error?.message || '')
    || navigator.onLine === false) {
    return {
      kind: 'network',
      message: 'We could not connect to the product catalog. Check your connection and try again.'
    };
  }
  if (error instanceof CatalogResponseError) {
    return {
      kind: 'invalid-response',
      message: 'The product catalog returned data we could not read. Please try again later.'
    };
  }
  return {
    kind: 'unknown',
    message: 'We could not load the catalog. Please try again later.'
  };
}

function productIllustration(index) {
  const illustrations = [
    '<path d="m16 5 5 3v8l-9 5-9-5V8l5-3"></path><path d="m3 8 9 5 9-5M12 13v8M8 3l4 2 4-2"></path>',
    '<rect x="4" y="5" width="16" height="14" rx="2"></rect><path d="M8 9h8M8 13h5M7 2v3m10-3v3"></path>',
    '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"></path><path d="m4 7.5 8 4.5 8-4.5M12 12v9"></path>',
    '<rect x="5" y="4" width="14" height="16" rx="3"></rect><path d="M9 8h6M9 12h6M9 16h3"></path>'
  ];
  return illustrations[index % illustrations.length];
}

function getVisibleProducts() {
  const query = catalogSearch.value.trim().toLocaleLowerCase();
  const matches = products.filter(product =>
    `${product.code} ${product.description} ${product.unit}`.toLocaleLowerCase().includes(query)
  );
  const sortBy = catalogSort.value;

  if (sortBy === 'price-low') matches.sort((a, b) => a.numericPrice - b.numericPrice);
  else if (sortBy === 'price-high') matches.sort((a, b) => b.numericPrice - a.numericPrice);
  else matches.sort((a, b) => a.description.localeCompare(b.description) || a.code.localeCompare(b.code));

  return matches;
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();
  catalogCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? 'product' : 'products'}`;
  productGrid.setAttribute('aria-busy', 'false');

  if (visibleProducts.length === 0) {
    productGrid.replaceChildren();
    setCatalogStatus(products.length ? 'No products match your search.' : 'The catalog has no products to display.', 'empty');
    return;
  }

  catalogStatus.replaceChildren();
  catalogStatus.dataset.state = 'ready';
  delete catalogStatus.dataset.errorKind;
  productGrid.innerHTML = visibleProducts.map(product => {
    const productIndex = products.indexOf(product);
    const escapedCode = escapeHtml(product.code);
    return `
      <article class="product-card">
        <a class="product-card-main" href="#product-details" data-open-product="${escapedCode}" aria-haspopup="dialog" aria-label="View details for ${escapeHtml(product.description)}">
          <div class="product-art" data-variant="${productIndex % 4}" aria-hidden="true">
            <span class="product-art-code">${escapedCode}</span>
            <svg viewBox="0 0 24 24">${productIllustration(productIndex)}</svg>
          </div>
          <div class="product-copy">
            <div class="product-meta">
              <span class="product-unit">${escapeHtml(product.unit)}</span>
              <span class="product-code">${escapedCode}</span>
            </div>
            <h3>${escapeHtml(product.description)}</h3>
            <div class="product-price">
              <span class="product-price-label">Current unit price</span>
              <strong>${escapeHtml(product.price)}</strong>
            </div>
          </div>
        </a>
        <div class="product-card-actions">
          <button class="store-primary-button" type="button" data-add-product="${escapedCode}" aria-label="Add ${escapeHtml(product.description)} to cart">Add to cart</button>
        </div>
      </article>
    `;
  }).join('');
}

function parseCart(rawValue) {
  if (!rawValue) return { items: [], changed: false };

  let storedValue;
  try {
    storedValue = JSON.parse(rawValue);
  } catch (error) {
    console.warn('The saved Spotibai cart could not be parsed.', error);
    return { items: [], changed: true };
  }

  if (!Array.isArray(storedValue)) {
    console.warn('The saved Spotibai cart was not a list.');
    return { items: [], changed: true };
  }

  const quantities = new Map();
  let changed = false;
  for (const item of storedValue) {
    if (!item || typeof item.productCode !== 'string' || !item.productCode.trim()
      || !Number.isSafeInteger(item.quantity) || item.quantity < 1) {
      changed = true;
      continue;
    }

    const productCode = item.productCode.trim();
    const previousQuantity = quantities.get(productCode) || 0;
    const nextQuantity = previousQuantity + item.quantity;
    if (previousQuantity > 0) changed = true;
    if (nextQuantity > maxCartQuantity || Object.keys(item).some(key => !['productCode', 'quantity'].includes(key))) {
      changed = true;
    }
    quantities.set(productCode, Math.min(nextQuantity, maxCartQuantity));
  }

  return {
    items: [...quantities.entries()].map(([productCode, quantity]) => ({ productCode, quantity })),
    changed
  };
}

function saveCart() {
  try {
    window.localStorage.setItem(cartStorageKey, JSON.stringify(
      cart.map(item => ({ productCode: item.productCode, quantity: item.quantity }))
    ));
  } catch (error) {
    console.error('Unable to persist the Spotibai cart in this browser.', error);
    showToast('Your cart changed, but this browser could not save it.');
  }
}

function cartQuantity() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartProduct(code) {
  return products.find(product => product.code === code);
}

function renderCart() {
  const itemCount = cartQuantity();
  cartCount.textContent = String(itemCount);
  cartButton.setAttribute('aria-label', `Cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`);
  clearCartButton.disabled = itemCount === 0;

  if (!catalogReady) {
    cartItems.innerHTML = '<div class="cart-empty-state"><h3>Prices need refreshing</h3><p>Refresh the catalog to verify product availability and current prices before viewing your cart total.</p></div>';
    cartSubtotal.textContent = '—';
    cartNotice.textContent = 'Cart prices are not available until the latest catalog has loaded. No order has been placed.';
    cartFeedback.textContent = '';
    return;
  }

  cartNotice.textContent = 'Checkout is not available yet. This cart is saved on this browser and does not place an order.';
  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="cart-empty-state">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 1.9-1.4L22 9H6"></path><circle cx="10" cy="20" r="1"></circle><circle cx="18" cy="20" r="1"></circle></svg>
        <h3>Your cart is empty</h3>
        <p>Explore the catalog and add products to keep them here.</p>
      </div>
    `;
    cartSubtotal.textContent = '0.00';
    cartFeedback.textContent = '';
    return;
  }

  const subtotal = cart.reduce((total, item) => {
    const product = getCartProduct(item.productCode);
    return total + product.numericPrice * item.quantity;
  }, 0);

  cartItems.innerHTML = cart.map(item => {
    const product = getCartProduct(item.productCode);
    const escapedCode = escapeHtml(product.code);
    return `
      <article class="cart-item">
        <div class="cart-item-info">
          <h3>${escapeHtml(product.description)}</h3>
          <p class="cart-item-code">${escapedCode} · ${escapeHtml(product.unit)}</p>
          <p class="cart-item-price">${escapeHtml(product.price)} per unit</p>
        </div>
        <strong class="cart-item-total">${formatSubtotal(product.numericPrice * item.quantity)}</strong>
        <div class="cart-item-controls">
          <div class="quantity-controls" aria-label="Quantity for ${escapeHtml(product.description)}">
            <button type="button" data-cart-action="decrease" data-product-code="${escapedCode}" aria-label="Decrease quantity" ${item.quantity <= 1 ? 'disabled' : ''}>−</button>
            <span class="quantity-value">${item.quantity}</span>
            <button type="button" data-cart-action="increase" data-product-code="${escapedCode}" aria-label="Increase quantity" ${item.quantity >= maxCartQuantity ? 'disabled' : ''}>+</button>
          </div>
          <button class="cart-remove-button" type="button" data-cart-action="remove" data-product-code="${escapedCode}">Remove</button>
        </div>
      </article>
    `;
  }).join('');
  cartSubtotal.textContent = formatSubtotal(subtotal);
}

function reconcileCart() {
  const visibleCodes = new Set(products.map(product => product.code));
  const previousLength = cart.length;
  cart = cart.filter(item => visibleCodes.has(item.productCode));
  const removedCount = previousLength - cart.length;

  if (removedCount > 0) {
    saveCart();
    const message = `${removedCount} item${removedCount === 1 ? ' was' : 's were'} removed because no longer available in the catalog.`;
    cartFeedback.textContent = message;
    showToast(message);
  }
}

function updateCart(items, feedback = '') {
  cart = items;
  saveCart();
  renderCart();
  if (feedback) {
    cartFeedback.textContent = feedback;
    showToast(feedback);
  }
}

function addToCart(productCode) {
  if (!catalogReady) {
    showToast('Wait for the latest catalog to load before adding products.');
    return false;
  }
  const product = getCartProduct(productCode);
  if (!product) {
    showToast('This product is no longer available. Refresh the catalog and try again.');
    return false;
  }

  const existing = cart.find(item => item.productCode === product.code);
  if (existing && existing.quantity >= maxCartQuantity) {
    showToast(`You can add up to ${maxCartQuantity} of this product.`);
    return false;
  }

  const nextCart = existing
    ? cart.map(item => item.productCode === product.code ? { ...item, quantity: item.quantity + 1 } : item)
    : [...cart, { productCode: product.code, quantity: 1 }];
  updateCart(nextCart, `${product.description} added to your cart.`);
  return true;
}

function openProductDetails(productCode) {
  const product = getCartProduct(productCode);
  if (!product || !catalogReady) return;

  selectedProductCode = product.code;
  const productIndex = products.indexOf(product);
  document.getElementById('productDetailTitle').textContent = product.description;
  document.getElementById('productDetailCode').textContent = product.code;
  document.getElementById('productDetailDescription').textContent = product.description;
  document.getElementById('productDetailUnit').textContent = product.unit;
  document.getElementById('productDetailPrice').textContent = product.price;
  const artwork = document.getElementById('productDetailArtwork');
  artwork.dataset.variant = String(productIndex % 4);
  artwork.innerHTML = `<svg viewBox="0 0 24 24">${productIllustration(productIndex)}</svg>`;
  productDialog.showModal();
}

function setAccountStatus(target, message, tone = '') {
  const status = document.getElementById(target);
  status.textContent = message;
  if (tone) status.dataset.tone = tone;
  else delete status.dataset.tone;
}

function setAuthMode(mode) {
  const showProfile = mode === 'profile' && Boolean(currentAccount);
  const showRegister = mode === 'register' && !showProfile;
  if (!showRegister) {
    document.querySelectorAll('[data-password-toggle]').forEach(button => {
      setPasswordVisibility(button, false);
    });
  }
  loginPanel.hidden = showProfile || showRegister;
  registerPanel.hidden = !showRegister;
  profilePanel.hidden = !showProfile;
  accountDialogTitle.textContent = showProfile
    ? 'Your account'
    : showRegister ? 'Create your account' : 'Sign in to your account';
}

function renderSignedOut() {
  currentAccount = null;
  accountButton.textContent = 'Sign in';
  accountButton.setAttribute('aria-label', 'Sign in to your Spotibai account');
  setAuthMode('login');
}

function renderAccountProfile(profile, user) {
  currentAccount = { id: user.id, profile };
  accountButton.textContent = 'Account';
  accountButton.setAttribute('aria-label', 'Open your Spotibai account');
  document.getElementById('accountName').textContent =
    `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Spotibai customer';
  document.getElementById('accountEmail').textContent = profile.email || user.email || '';
  document.getElementById('accountRole').textContent = profile.role || 'user';
  document.getElementById('accountAvatar').textContent =
    (profile.first_name || profile.email || 'S').trim().charAt(0).toUpperCase();
  document.getElementById('profileFirstName').value = profile.first_name || '';
  document.getElementById('profileLastName').value = profile.last_name || '';
  document.getElementById('profilePhone').value = profile.phone || '';
  document.getElementById('dashboardLink').hidden = !['admin', 'superadmin'].includes(profile.role);
  setAuthMode('profile');
}

function accountStatusMessage(status) {
  if (status === 'pending') return 'Your account is pending administrator approval.';
  if (status === 'blocked') return 'Your account is blocked. Contact an administrator.';
  if (status === 'disapproved') return 'Your registration was not approved.';
  return 'We could not verify your account approval. Please contact an administrator.';
}

async function syncAuthSession(session, { showBlocked = false } = {}) {
  const requestVersion = ++authSyncVersion;
  if (!session) {
    renderSignedOut();
    return null;
  }
  if (!supabase) {
    renderSignedOut();
    throw supabaseConfigurationError || new Error('Authentication is not configured.');
  }

  const { data: profile, error } = await supabase.from('profiles')
    .select('email,first_name,last_name,phone,role,account_status')
    .eq('id', session.user.id)
    .maybeSingle();
  if (error) throw error;
  if (requestVersion !== authSyncVersion) return null;

  if (!profile || profile.account_status !== 'active') {
    const message = accountStatusMessage(profile?.account_status);
    renderSignedOut();
    setAccountStatus('storeLoginStatus', message, 'error');
    if (showBlocked) {
      setAuthMode('login');
      if (!accountDialog.open) accountDialog.showModal();
    }
    const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
    if (signOutError) throw signOutError;
    return null;
  }

  renderAccountProfile(profile, session.user);
  return profile;
}

function errorMessage(error, fallback) {
  if (error?.message === 'Failed to fetch') {
    return 'Could not reach Supabase. Check that the project is available and the configured URL and publishable key belong to the same project.';
  }
  return error?.message || fallback;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validPassword(password) {
  return password.length >= 8
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /[\d\W_]/.test(password);
}

function persistRememberPreference(remember, email = '') {
  try {
    window.localStorage.setItem(rememberMeStorageKey, String(remember));
    if (remember) window.localStorage.setItem(rememberedEmailStorageKey, email);
    else window.localStorage.removeItem(rememberedEmailStorageKey);
  } catch (error) {
    console.warn('Unable to save the Remember me preference.', error);
    showToast('Your sign-in preference could not be saved in this browser.');
  }
}

async function handleLogin(event) {
  event.preventDefault();
  setAccountStatus('storeLoginStatus', '');
  const email = document.getElementById('storeLoginEmail').value.trim();
  const password = document.getElementById('storeLoginPassword').value;
  const remember = document.getElementById('storeRememberMe').checked;

  if (!validateEmail(email) || !password) {
    setAccountStatus('storeLoginStatus', 'Enter a valid email address and password.', 'error');
    return;
  }
  if (!supabase) {
    setAccountStatus('storeLoginStatus', errorMessage(supabaseConfigurationError, 'Authentication is not configured.'), 'error');
    return;
  }

  const submitButton = loginForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  setAccountStatus('storeLoginStatus', 'Signing in…');
  persistRememberPreference(remember, email);
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const profile = await syncAuthSession(data.session, { showBlocked: true });
    if (profile) {
      setAccountStatus('storeProfileStatus', 'You are signed in.', 'success');
    }
  } catch (error) {
    console.error('Spotibai Store sign-in failed.', error);
    setAccountStatus('storeLoginStatus', errorMessage(error, 'Unable to sign in. Please try again.'), 'error');
  } finally {
    submitButton.disabled = false;
  }
}

async function handleRegistration(event) {
  event.preventDefault();
  setAccountStatus('storeRegisterStatus', '');
  const firstName = document.getElementById('storeFirstName').value.trim();
  const lastName = document.getElementById('storeLastName').value.trim();
  const email = document.getElementById('storeRegisterEmail').value.trim();
  const password = document.getElementById('storeRegisterPassword').value;
  const confirmation = document.getElementById('storeConfirmPassword').value;

  if (!firstName || firstName.length > 80 || !lastName || lastName.length > 80) {
    setAccountStatus('storeRegisterStatus', 'Enter a first and last name, each no longer than 80 characters.', 'error');
    return;
  }
  if (!validateEmail(email)) {
    setAccountStatus('storeRegisterStatus', 'Enter a valid email address.', 'error');
    return;
  }
  if (!validPassword(password)) {
    setAccountStatus('storeRegisterStatus', 'Use at least 8 characters, including upper- and lowercase letters and a number or symbol.', 'error');
    return;
  }
  if (password !== confirmation) {
    setAccountStatus('storeRegisterStatus', 'The passwords do not match.', 'error');
    return;
  }
  if (!supabase) {
    setAccountStatus('storeRegisterStatus', errorMessage(supabaseConfigurationError, 'Authentication is not configured.'), 'error');
    return;
  }

  const submitButton = registerForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  setAccountStatus('storeRegisterStatus', 'Creating your account…');
  try {
    const emailRedirectTo = new URL('../Login/Login.html?mode=signin&auth=confirmed&returnTo=store', window.location.href).href;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { first_name: firstName, last_name: lastName },
        emailRedirectTo
      }
    });
    if (error) throw error;

    if (!data.session) {
      setAuthMode('login');
      document.getElementById('storeLoginEmail').value = email;
      setAccountStatus('storeLoginStatus', 'Account created. Check your email to confirm your address, then sign in. New accounts require administrator approval before account features are available.', 'success');
      registerForm.reset();
      return;
    }

    const profile = await syncAuthSession(data.session, { showBlocked: true });
    if (profile) setAccountStatus('storeProfileStatus', 'Account created and signed in.', 'success');
  } catch (error) {
    console.error('Spotibai Store registration failed.', error);
    setAccountStatus('storeRegisterStatus', errorMessage(error, 'Unable to create your account. Please try again.'), 'error');
  } finally {
    submitButton.disabled = false;
  }
}

async function handleProfileSave(event) {
  event.preventDefault();
  setAccountStatus('storeProfileStatus', '');
  if (!currentAccount || !supabase) {
    setAccountStatus('storeProfileStatus', 'Sign in with an active account before editing your profile.', 'error');
    return;
  }

  const firstName = document.getElementById('profileFirstName').value.trim();
  const lastName = document.getElementById('profileLastName').value.trim();
  const phone = document.getElementById('profilePhone').value.trim();
  if (!firstName || firstName.length > 80 || lastName.length > 80) {
    setAccountStatus('storeProfileStatus', 'Enter a first name and a last name no longer than 80 characters.', 'error');
    return;
  }

  const submitButton = document.getElementById('saveProfileButton');
  submitButton.disabled = true;
  setAccountStatus('storeProfileStatus', 'Saving your profile…');
  try {
    const { data, error } = await supabase.from('profiles')
      .update({ first_name: firstName, last_name: lastName, phone })
      .eq('id', currentAccount.id)
      .select('email,first_name,last_name,phone,role,account_status')
      .maybeSingle();
    if (error) throw error;
    if (!data || data.account_status !== 'active') {
      throw new Error('Your profile was not updated. Confirm that your account is active and try again.');
    }
    renderAccountProfile(data, { id: currentAccount.id, email: data.email });
    setAccountStatus('storeProfileStatus', 'Profile saved.', 'success');
  } catch (error) {
    console.error('Spotibai Store profile update failed.', error);
    setAccountStatus('storeProfileStatus', errorMessage(error, 'Unable to save your profile. Please try again.'), 'error');
  } finally {
    submitButton.disabled = false;
  }
}

async function handleLogout() {
  if (!supabase) return;
  const logoutButton = document.getElementById('storeLogoutButton');
  logoutButton.disabled = true;
  setAccountStatus('storeProfileStatus', 'Signing out…');
  try {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) throw error;
    renderSignedOut();
    setAccountStatus('storeLoginStatus', 'You have been signed out.', 'success');
  } catch (error) {
    console.error('Spotibai Store sign-out failed.', error);
    setAccountStatus('storeProfileStatus', errorMessage(error, 'Unable to sign out. Please try again.'), 'error');
  } finally {
    logoutButton.disabled = false;
  }
}

async function loadCatalog() {
  catalogReady = false;
  catalogSearch.disabled = true;
  catalogSort.disabled = true;
  productGrid.setAttribute('aria-busy', 'true');
  productGrid.querySelectorAll('button').forEach(button => { button.disabled = true; });
  catalogCount.textContent = 'Loading catalog…';
  setCatalogStatus('Loading the latest catalog…', 'loading');
  renderCart();

  if (supabaseConfigurationError || !supabase) {
    catalogCount.textContent = 'Catalog unavailable';
    productGrid.setAttribute('aria-busy', 'false');
    setCatalogStatus('The product catalog is not configured. Please try again later.', 'error', 'configuration');
    return;
  }

  try {
    const { data, error } = await supabase.rpc('get_store_catalog');
    if (error) throw error;
    products = normalizeProducts(data);
    catalogReady = true;
    reconcileCart();
    catalogSearch.disabled = false;
    catalogSort.disabled = false;
    renderProducts();
    renderCart();
  } catch (error) {
    const failure = catalogFailure(error);
    if (import.meta.env.DEV) {
      console.error('Unable to load the Spotibai Store catalog.', {
        kind: failure.kind,
        code: error?.code || null,
        status: error?.status || null,
        message: error?.message || String(error)
      });
    }
    catalogCount.textContent = 'Catalog unavailable';
    productGrid.setAttribute('aria-busy', 'false');
    setCatalogStatus(failure.message, 'error', failure.kind);
    renderCart();
  }
}

function initializeCart() {
  let rawCart;
  try {
    rawCart = window.localStorage.getItem(cartStorageKey);
  } catch (error) {
    console.error('Unable to read the Spotibai cart from this browser.', error);
    showToast('This browser could not restore your saved cart.');
    return;
  }

  const result = parseCart(rawCart);
  cart = result.items;
  if (result.changed) {
    saveCart();
    showToast('Some invalid saved cart details were removed. Product prices are always refreshed from the catalog.');
  }
  renderCart();
}

catalogSearch.addEventListener('input', renderProducts);
catalogSort.addEventListener('change', renderProducts);

productGrid.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const addButton = event.target.closest('[data-add-product]');
  if (addButton) {
    addToCart(addButton.dataset.addProduct);
    return;
  }
  const detailsButton = event.target.closest('[data-open-product]');
  if (detailsButton) {
    event.preventDefault();
    openProductDetails(detailsButton.dataset.openProduct);
  }
});

document.getElementById('detailAddToCart').addEventListener('click', () => {
  if (selectedProductCode) addToCart(selectedProductCode);
});

cartButton.addEventListener('click', () => {
  renderCart();
  cartDialog.showModal();
});

cartItems.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const button = event.target.closest('[data-cart-action]');
  if (!button) return;
  const { cartAction, productCode } = button.dataset;
  const item = cart.find(entry => entry.productCode === productCode);
  if (!item) return;

  if (cartAction === 'remove') {
    updateCart(cart.filter(entry => entry.productCode !== productCode), 'Product removed from your cart.');
  } else if (cartAction === 'increase' && item.quantity < maxCartQuantity) {
    updateCart(cart.map(entry => entry.productCode === productCode
      ? { ...entry, quantity: entry.quantity + 1 }
      : entry));
  } else if (cartAction === 'decrease' && item.quantity > 1) {
    updateCart(cart.map(entry => entry.productCode === productCode
      ? { ...entry, quantity: entry.quantity - 1 }
      : entry));
  }
});

clearCartButton.addEventListener('click', () => {
  if (cart.length) updateCart([], 'Your cart has been cleared.');
});

continueShoppingButton.addEventListener('click', () => cartDialog.close());

document.querySelectorAll('[data-close-dialog]').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});

document.querySelectorAll('[data-auth-mode]').forEach(button => {
  button.addEventListener('click', () => setAuthMode(button.dataset.authMode));
});

accountButton.addEventListener('click', () => {
  setAuthMode(currentAccount ? 'profile' : 'login');
  if (!currentAccount && supabaseConfigurationError) {
    setAccountStatus('storeLoginStatus', errorMessage(supabaseConfigurationError, 'Authentication is not configured.'), 'error');
  }
  accountDialog.showModal();
});

loginForm.addEventListener('submit', handleLogin);
registerForm.addEventListener('submit', handleRegistration);
profileForm.addEventListener('submit', handleProfileSave);
document.getElementById('storeLogoutButton').addEventListener('click', handleLogout);

function setPasswordVisibility(button, visible) {
  const input = document.getElementById(button.getAttribute('aria-controls'));
  input.type = visible ? 'text' : 'password';
  button.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  button.setAttribute('aria-pressed', String(visible));
  button.querySelector('[data-password-eye="closed"]').toggleAttribute('hidden', visible);
  button.querySelector('[data-password-eye="open"]').toggleAttribute('hidden', !visible);
}

document.querySelectorAll('[data-password-toggle]').forEach(button => {
  button.addEventListener('click', () => {
    const input = document.getElementById(button.getAttribute('aria-controls'));
    setPasswordVisibility(button, input.type === 'password');
  });
});

registerForm.addEventListener('reset', () => {
  document.querySelectorAll('[data-password-toggle]').forEach(button => {
    setPasswordVisibility(button, false);
  });
});

try {
  document.getElementById('storeRememberMe').checked =
    window.localStorage.getItem(rememberMeStorageKey) === 'true';
  if (document.getElementById('storeRememberMe').checked) {
    document.getElementById('storeLoginEmail').value =
      window.localStorage.getItem(rememberedEmailStorageKey) || '';
  }
} catch (error) {
  console.warn('Unable to restore the Store Remember me preference.', error);
}

if (supabase && !supabaseConfigurationError) {
  supabase.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => {
      syncAuthSession(session, { showBlocked: Boolean(session) }).catch(async error => {
        console.error('Unable to verify the Spotibai Store account session.', error);
        renderSignedOut();
        setAccountStatus('storeLoginStatus', errorMessage(error, 'Unable to verify account access.'), 'error');
        const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
        if (signOutError) console.error('Unable to clear an unverified Store session.', signOutError);
      });
    }, 0);
  });

  supabase.auth.getSession().then(async ({ data, error }) => {
    if (error) throw error;
    if (data.session) await syncAuthSession(data.session, { showBlocked: true });
  }).catch(async error => {
    console.error('Unable to restore the Spotibai Store account session.', error);
    setAccountStatus('storeLoginStatus', errorMessage(error, 'Unable to restore your account session.'), 'error');
    const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
    if (signOutError) console.error('Unable to clear an unverified Store session.', signOutError);
  });
}

if (new URLSearchParams(window.location.search).get('auth') === 'confirmed') {
  showToast('Email confirmed. Sign in with your Spotibai account to continue.');
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`);
}

document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName))) return;
  event.preventDefault();
  catalogSearch.focus();
});

initializeCart();
loadCatalog();
