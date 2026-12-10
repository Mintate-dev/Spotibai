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
const checkoutCartStorageKey = 'spotibai-checkout-cart';
const rememberMeStorageKey = 'spotibai-remember-me';
const rememberedEmailStorageKey = 'spotibai-remembered-email';
const maxCartQuantity = 99;

let products = [];
let catalogReady = false;
let cart = [];
let cartAccountId = null;
let cartPersistenceReady = true;
let cartLoadVersion = 0;
let cartSaveQueue = Promise.resolve();
let selectedProductCode = null;
let currentAccount = null;
let toastTimer = 0;
let authSyncVersion = 0;
let passwordSignInInProgress = false;
let returnToOrdersAfterSignIn = false;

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
const cartCheckoutButton = document.getElementById('cartCheckoutButton');
const accountButton = document.getElementById('accountButton');
const accountDialogTitle = document.getElementById('accountDialogTitle');
const loginPanel = document.getElementById('storeLoginPanel');
const registerPanel = document.getElementById('storeRegisterPanel');
const enrollmentTypePanel = document.getElementById('storeEnrollmentTypePanel');
const enrollmentPanel = document.getElementById('storeEnrollmentPanel');
const profilePanel = document.getElementById('storeProfilePanel');
const loginForm = document.getElementById('storeLoginForm');
const registerForm = document.getElementById('storeRegisterForm');
const enrollmentForm = document.getElementById('storeEnrollmentForm');
const enrollmentPaymentTermDropdown = document.getElementById('enrollmentPaymentTermDropdown');
const enrollmentPaymentTermSelect = document.getElementById('enrollmentPaymentTerm');
const enrollmentPaymentTermTrigger = document.getElementById('enrollmentPaymentTermTrigger');
const enrollmentPaymentTermMenu = document.getElementById('enrollmentPaymentTermMenu');
const enrollmentPaymentTermValue = document.getElementById('enrollmentPaymentTermValue');
const profileForm = document.getElementById('storeProfileForm');
const passwordForm = document.getElementById('storePasswordForm');
const accountOrdersStatus = document.getElementById('accountOrdersStatus');
const accountOrdersList = document.getElementById('accountOrdersList');
const profileAvatarInput = document.getElementById('profileAvatarInput');
const removeProfilePhotoButton = document.getElementById('removeProfilePhotoButton');
let avatarRequestVersion = 0;
let accountDataRequestVersion = 0;
let returnToCheckoutAfterSignIn = false;
let selectedStoreAccountType = null;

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

function navigateToCheckout() {
  try {
    window.sessionStorage.setItem(checkoutCartStorageKey, JSON.stringify(
      cart.map(item => ({ productCode: item.productCode, quantity: item.quantity }))
    ));
  } catch (error) {
    console.error('Unable to prepare the Spotibai cart for checkout.', error);
    showToast('We could not prepare your cart for checkout. Please try again.');
    return;
  }
  window.location.assign('./checkout.html');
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
  return '$' + amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatSubtotal(value) {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error('The store cart total is invalid.');
  }
  return '$' + value.toLocaleString(undefined, {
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

function mergeCartItems(savedItems, guestItems) {
  const quantities = new Map(savedItems.map(item => [item.productCode, item.quantity]));
  for (const item of guestItems) {
    quantities.set(
      item.productCode,
      Math.min(maxCartQuantity, (quantities.get(item.productCode) || 0) + item.quantity)
    );
  }
  return [...quantities.entries()].map(([productCode, quantity]) => ({ productCode, quantity }));
}

function saveCart() {
  const items = cart.map(item => ({ productCode: item.productCode, quantity: item.quantity }));
  if (cartAccountId && cartPersistenceReady) {
    const accountId = cartAccountId;
    const saveRequest = cartSaveQueue.catch(() => {}).then(async () => {
      const { error } = await supabase.from('store_carts').upsert(
        { user_id: accountId, items },
        { onConflict: 'user_id' }
      );
      if (error) throw error;
    });
    cartSaveQueue = saveRequest;
    saveRequest.catch(error => {
      console.error('Unable to save the Spotibai account cart.', error);
      showToast('Your cart changed, but the account cart could not be saved.');
    });
    return saveRequest;
  }

  try {
    window.sessionStorage.setItem(cartStorageKey, JSON.stringify(
      items
    ));
  } catch (error) {
    console.error('Unable to persist the Spotibai cart in this browser.', error);
    showToast('Your cart changed, but this browser could not save it.');
  }
  return Promise.resolve();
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
  cartCheckoutButton.disabled = itemCount === 0 || !catalogReady || !cartPersistenceReady;

  if (!catalogReady) {
    cartItems.innerHTML = '<div class="cart-empty-state"><h3>Prices need refreshing</h3><p>Refresh the catalog to verify product availability and current prices before viewing your cart total.</p></div>';
    cartSubtotal.textContent = '—';
    cartNotice.textContent = 'Current prices must be available before you can continue to checkout.';
    cartFeedback.textContent = '';
    return;
  }

  cartNotice.textContent = 'Your order will be reviewed before it is submitted. No online payment is collected.';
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

function syncEnrollmentPaymentTerm() {
  const selectedTerm = enrollmentPaymentTermSelect.value;
  const selectedOption = enrollmentPaymentTermSelect.selectedOptions[0];
  enrollmentPaymentTermValue.textContent = selectedTerm
    ? selectedOption.textContent
    : 'Select payment terms';
  enrollmentPaymentTermMenu.querySelectorAll('[role="option"]').forEach(option => {
    const isSelected = option.dataset.paymentTerm
      ? option.dataset.paymentTerm === selectedTerm
      : !selectedTerm;
    option.setAttribute('aria-selected', String(isSelected));
  });
}

function closeEnrollmentPaymentTermMenu(restoreFocus = false) {
  enrollmentPaymentTermMenu.hidden = true;
  enrollmentPaymentTermMenu.style.removeProperty('left');
  enrollmentPaymentTermMenu.style.removeProperty('top');
  enrollmentPaymentTermMenu.style.removeProperty('width');
  enrollmentPaymentTermMenu.style.removeProperty('max-height');
  enrollmentPaymentTermTrigger.setAttribute('aria-expanded', 'false');
  if (restoreFocus) enrollmentPaymentTermTrigger.focus();
}

function openEnrollmentPaymentTermMenu(focusLast = false) {
  enrollmentPaymentTermMenu.hidden = false;
  enrollmentPaymentTermTrigger.setAttribute('aria-expanded', 'true');
  const triggerRect = enrollmentPaymentTermTrigger.getBoundingClientRect();
  const viewportPadding = 8;
  const gap = 8;
  const spaceBelow = Math.max(
    0,
    window.innerHeight - triggerRect.bottom - gap - viewportPadding
  );
  const spaceAbove = Math.max(0, triggerRect.top - gap - viewportPadding);
  const naturalHeight = Math.min(enrollmentPaymentTermMenu.scrollHeight, 240);
  const opensUp = spaceBelow < naturalHeight && spaceAbove > spaceBelow;
  const availableHeight = opensUp ? spaceAbove : spaceBelow;
  const maxHeight = Math.min(240, availableHeight);
  const menuHeight = Math.min(enrollmentPaymentTermMenu.scrollHeight, maxHeight);
  const menuWidth = Math.min(
    triggerRect.width,
    window.innerWidth - viewportPadding * 2
  );
  const left = Math.max(
    viewportPadding,
    Math.min(triggerRect.left, window.innerWidth - menuWidth - viewportPadding)
  );
  const top = opensUp
    ? triggerRect.top - gap - menuHeight
    : triggerRect.bottom + gap;

  enrollmentPaymentTermMenu.style.left = `${left}px`;
  enrollmentPaymentTermMenu.style.top = `${top}px`;
  enrollmentPaymentTermMenu.style.width = `${menuWidth}px`;
  enrollmentPaymentTermMenu.style.maxHeight = `${maxHeight}px`;
  const options = [...enrollmentPaymentTermMenu.querySelectorAll('[data-payment-term]')];
  const selectedOption = options.find(option => option.dataset.paymentTerm === enrollmentPaymentTermSelect.value);
  (focusLast ? options[options.length - 1] : selectedOption || options[0])?.focus();
}

function moveEnrollmentPaymentTermFocus(event) {
  const options = [...enrollmentPaymentTermMenu.querySelectorAll('[data-payment-term]')];
  const activeIndex = options.indexOf(document.activeElement);
  let nextIndex;
  if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = options.length - 1;
  else if (event.key === 'ArrowDown') nextIndex = (activeIndex + 1) % options.length;
  else if (event.key === 'ArrowUp') nextIndex = (activeIndex - 1 + options.length) % options.length;
  else return false;

  event.preventDefault();
  options[nextIndex]?.focus();
  return true;
}

function setAuthMode(mode) {
  closeEnrollmentPaymentTermMenu();
  const showProfile = mode === 'profile' && Boolean(currentAccount);
  const showRegister = mode === 'register' && !showProfile;
  const canEnroll = Boolean(currentAccount)
    && !currentAccount.storeCustomer?.enrolled
    && !currentAccount.storeCustomer?.needs_review;
  const showEnrollmentType = mode === 'enroll' && canEnroll;
  const showEnrollment = mode === 'enroll-form'
    && canEnroll
    && ['organization', 'self'].includes(selectedStoreAccountType);
  if (mode === 'enroll-form' && canEnroll && !showEnrollment) {
    setAuthMode('enroll');
    return;
  }
  if (!showRegister) {
    document.querySelectorAll('[data-password-toggle]').forEach(button => {
      setPasswordVisibility(button, false);
    });
  }
  loginPanel.hidden = showProfile || showRegister || showEnrollmentType || showEnrollment;
  registerPanel.hidden = !showRegister;
  enrollmentTypePanel.hidden = !showEnrollmentType;
  enrollmentPanel.hidden = !showEnrollment;
  profilePanel.hidden = !showProfile;
  accountDialog.classList.toggle('account-profile-open', showProfile || showEnrollmentType || showEnrollment);
  accountDialogTitle.textContent = showProfile
    ? 'Your account'
    : showRegister
      ? 'Create your account'
      : showEnrollmentType
        ? 'Set up your Store account'
        : showEnrollment ? 'Customer details' : 'Sign in to your account';
  if (showEnrollment) {
    const isOrganization = selectedStoreAccountType === 'organization';
    document.getElementById('enrollmentOrganizationFields').hidden = !isOrganization;
    document.getElementById('enrollmentSelfFields').hidden = isOrganization;
  }
  if (showProfile) setAccountView('profile');
}

function setAccountView(view) {
  document.querySelectorAll('[data-account-view]').forEach(button => {
    if (button.dataset.accountView === view) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-account-panel]').forEach(panel => {
    panel.hidden = panel.dataset.accountPanel !== view;
  });
  if (view === 'orders') loadAccountOrders();
}

function renderSignedOut() {
  const preserveCheckoutCart = returnToCheckoutAfterSignIn;
  cartLoadVersion += 1;
  cartAccountId = null;
  cartPersistenceReady = true;
  if (!preserveCheckoutCart) {
    cart = [];
    try {
      window.sessionStorage.removeItem(cartStorageKey);
    } catch (error) {
      console.error('Unable to clear the signed-out Spotibai cart.', error);
      showToast('The signed-out cart could not be cleared from this browser.');
    }
  }
  renderCart();
  currentAccount = null;
  selectedStoreAccountType = null;
  document.querySelectorAll('input[name="storeAccountType"]').forEach(input => {
    input.checked = false;
  });
  accountDataRequestVersion += 1;
  avatarRequestVersion += 1;
  document.getElementById('profileDeliveryAddress').value = '';
  document.getElementById('storeEnrollmentNotice').hidden = true;
  if (!accountButton.hasAttribute('data-auth-pending')) {
    accountButton.textContent = 'Sign in';
    accountButton.setAttribute('aria-label', 'Sign in to your Spotibai account');
  }
  setAuthMode('login');
}

function finishAuthInitialization() {
  accountButton.textContent = currentAccount ? 'Account' : 'Sign in';
  accountButton.setAttribute(
    'aria-label',
    currentAccount ? 'Open your Spotibai account' : 'Sign in to your Spotibai account'
  );
  accountButton.removeAttribute('data-auth-pending');
  accountButton.removeAttribute('aria-busy');
  accountButton.disabled = false;
}

function renderAccountProfile(profile, user, storeCustomer = currentAccount?.storeCustomer) {
  const sameAccount = currentAccount?.id === user.id;
  const userMetadata = {
    ...(sameAccount ? currentAccount.userMetadata : {}),
    ...(user.user_metadata ?? {})
  };
  currentAccount = { id: user.id, profile, storeCustomer, userMetadata };
  accountButton.textContent = 'Account';
  accountButton.setAttribute('aria-label', 'Open your Spotibai account');
  const firstName = storeCustomer?.first_name || profile.first_name || '';
  const lastName = storeCustomer?.last_name || profile.last_name || '';
  const phone = storeCustomer?.phone || '';
  const deliveryAddress = storeCustomer?.delivery_address || '';
  document.getElementById('accountName').textContent =
    storeCustomer?.customer_name || storeCustomer?.organization_name
    || `${firstName} ${lastName}`.trim() || 'Spotibai customer';
  document.getElementById('accountEmail').textContent = profile.email || user.email || '';
  document.getElementById('accountAvatar').textContent =
    (firstName || profile.email || 'S').trim().charAt(0).toUpperCase();
  document.getElementById('profileFirstName').value = firstName;
  document.getElementById('profileLastName').value = lastName;
  document.getElementById('profilePhone').value = phone;
  document.getElementById('profileDeliveryAddress').value = deliveryAddress;
  document.getElementById('savedAccountEmail').textContent = profile.email || user.email || '—';
  document.getElementById('savedAccountPhone').textContent = phone || 'Not provided';
  const enrollmentNotice = document.getElementById('storeEnrollmentNotice');
  const enrollmentNoticeText = document.getElementById('storeEnrollmentNoticeText');
  const beginEnrollmentButton = document.getElementById('beginStoreEnrollmentButton');
  enrollmentNotice.hidden = Boolean(storeCustomer?.enrolled && storeCustomer?.eligible);
  if (storeCustomer?.needs_review || (storeCustomer?.enrolled && !storeCustomer.eligible)) {
    enrollmentNoticeText.textContent = 'Your Store customer record needs review before you can place an order. Please contact Spotibai support.';
    beginEnrollmentButton.hidden = true;
  } else {
    enrollmentNoticeText.textContent = 'Complete Store setup to prepare your account for checkout.';
    beginEnrollmentButton.hidden = false;
  }
  if (!storeCustomer?.enrolled) {
    document.getElementById('enrollmentFirstName').value = firstName;
    document.getElementById('enrollmentLastName').value = lastName;
    document.getElementById('enrollmentPhone').value = phone;
    document.getElementById('enrollmentAddress').value = deliveryAddress.slice(0, 50);
  }
  loadProfileAvatar(profile, user.id);
  if (!sameAccount) setAuthMode('profile');
  if (returnToCheckoutAfterSignIn && !storeCustomer?.enrolled) {
    setAuthMode(storeCustomer?.needs_review ? 'profile' : 'enroll');
    if (!accountDialog.open) accountDialog.showModal();
  }
}

async function loadProfileAvatar(profile, accountId) {
  const image = document.getElementById('accountAvatarImage');
  const frame = image.closest('.account-avatar-frame');
  const requestVersion = ++avatarRequestVersion;
  image.hidden = true;
  image.removeAttribute('src');
  removeProfilePhotoButton.hidden = true;
  frame.classList.remove('has-profile-photo');
  if (!profile.avatar_path) return;
  if (!profile.avatar_path.startsWith(`${accountId}/`)) {
    console.error('The Spotibai Store profile photo path is outside the account folder.');
    return;
  }

  try {
    const { data, error } = await supabase.storage.from('avatars')
      .createSignedUrl(profile.avatar_path, 3600);
    if (error) throw error;
    if (requestVersion !== avatarRequestVersion || currentAccount?.id !== accountId) return;
    image.alt = `${document.getElementById('accountName').textContent}'s profile photo`;
    image.onerror = () => {
      image.hidden = true;
      image.removeAttribute('src');
      setAccountStatus('storeProfileStatus', 'Your profile photo could not be displayed. You can upload another image.', 'error');
    };
    image.src = data.signedUrl;
    image.hidden = false;
    removeProfilePhotoButton.hidden = false;
    frame.classList.add('has-profile-photo');
  } catch (error) {
    console.error('Unable to load the Spotibai Store profile photo.', error);
    if (requestVersion === avatarRequestVersion) {
      setAccountStatus('storeProfileStatus', errorMessage(error, 'Your profile photo could not be loaded.'), 'error');
    }
  }
}

async function handleProfilePhotoRemove() {
  if (!currentAccount || !supabase) {
    setAccountStatus('storeProfileStatus', 'Sign in with an active account before removing your photo.', 'error');
    return;
  }

  const accountId = currentAccount.id;
  const oldPath = currentAccount.profile.avatar_path;
  if (!oldPath) return;
  if (!oldPath.startsWith(`${accountId}/`)) {
    console.error('The Spotibai Store profile photo path is outside the account folder.');
    setAccountStatus('storeProfileStatus', 'This photo cannot be removed from your account.', 'error');
    return;
  }

  removeProfilePhotoButton.disabled = true;
  profileAvatarInput.disabled = true;
  setAccountStatus('storeProfileStatus', 'Removing your profile photo…');
  try {
    const { data, error } = await supabase.from('profiles')
      .update({ avatar_path: null })
      .eq('id', accountId)
      .select('email,first_name,last_name,phone,avatar_path,account_status')
      .maybeSingle();
    if (error) throw error;
    if (!data || data.account_status !== 'active') {
      throw new Error('Your profile photo could not be removed. Confirm that your account is active and try again.');
    }

    renderAccountProfile(data, {
      id: accountId,
      email: data.email,
      user_metadata: currentAccount.userMetadata
    });

    const { error: removeError } = await supabase.storage.from('avatars').remove([oldPath]);
    if (removeError) {
      console.error('The Spotibai profile photo reference was removed, but its storage file could not be deleted.', removeError);
      setAccountStatus(
        'storeProfileStatus',
        'Your default avatar is restored, but the previous photo could not be deleted.',
        'error'
      );
      return;
    }
    setAccountStatus('storeProfileStatus', 'Profile photo removed.', 'success');
  } catch (error) {
    console.error('Spotibai Store profile photo removal failed.', error);
    setAccountStatus('storeProfileStatus', errorMessage(error, 'Unable to remove your profile photo. Please try again.'), 'error');
  } finally {
    removeProfilePhotoButton.disabled = false;
    profileAvatarInput.disabled = false;
  }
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

  if (!session.user.email_confirmed_at) {
    renderSignedOut();
    setAccountStatus(
      'storeLoginStatus',
      'This account has not been confirmed. Complete email confirmation through the Spotibai Homepage, then sign in again.',
      'error'
    );
    if (showBlocked && !accountDialog.open) accountDialog.showModal();
    return null;
  }

  const { data: profile, error } = await supabase.from('profiles')
    .select('email,first_name,last_name,phone,avatar_path,account_status')
    .eq('id', session.user.id)
    .maybeSingle();
  if (error) throw error;
  if (requestVersion !== authSyncVersion) return null;

  if (!profile || profile.account_status !== 'active') {
    const message = accountStatusMessage(profile?.account_status);
    renderSignedOut();
    setAccountStatus('storeLoginStatus', message, 'error');
    if (showBlocked && !accountDialog.open) accountDialog.showModal();
    const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
    if (signOutError) throw signOutError;
    return null;
  }

  const { data: linkedCustomer, error: linkedCustomerError } = await supabase.rpc('get_store_customer_profile');
  if (linkedCustomerError) throw linkedCustomerError;
  const isStoreOnlyAccount = session.user.app_metadata?.spotibai_store_customer === true;
  const storeCustomer = { ...linkedCustomer, store_only: isStoreOnlyAccount };
  if (requestVersion !== authSyncVersion) return null;

  try {
    await loadAccountCart(session.user.id);
  } catch (cartError) {
    if (requestVersion !== authSyncVersion) return null;
    console.error('Unable to load the Spotibai account cart.', cartError);
    cartAccountId = null;
    cartPersistenceReady = true;
    saveCart();
    renderCart();
  }
  if (requestVersion !== authSyncVersion) return null;

  renderAccountProfile(profile, session.user, storeCustomer);
  return profile;
}

function accountStatusMessage(status) {
  if (status === 'pending') return 'Your account is pending administrator approval.';
  if (status === 'blocked') return 'Your account is blocked. Contact an administrator.';
  if (status === 'disapproved') return 'Your registration was not approved.';
  return 'We could not verify your account approval. Please contact an administrator.';
}

function errorMessage(error, fallback) {
  if (error?.code === 'PGRST202' && /get_store_customer_profile/i.test(error.message || '')) {
    return 'Store account setup is incomplete in Supabase. Apply the Store customer enrollment migration and refresh the schema cache, then try again.';
  }
  if (error?.message === 'Failed to fetch') {
    return 'Could not reach Supabase. Check that the project is available and the configured URL and publishable key belong to the same project.';
  }
  return error?.message || fallback;
}

function formatAccountAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0
    ? `$${amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : '—';
}

function accountPaymentStatus(status) {
  if (status === 'awaiting_payment') return 'Awaiting payment';
  if (status === 'partially_paid') return 'Partially paid';
  if (status === 'paid') return 'Paid';
  if (status === 'unpaid') return 'Unpaid';
  return '—';
}

function accountOrdersErrorMessage(error) {
  const message = String(error?.message || '');
  if (error?.code === 'PGRST205'
    || /could not find the table ['"]?public\.store_orders['"]? in the schema cache/i.test(message)) {
    return 'Your order history is temporarily unavailable. Please try again later.';
  }
  return message || 'Your orders could not be loaded. Please try again.';
}

async function loadAccountOrders() {
  if (!currentAccount || !supabase) return;
  const accountId = currentAccount.id;
  const requestVersion = ++accountDataRequestVersion;
  accountOrdersStatus.hidden = false;
  accountOrdersStatus.dataset.tone = '';
  accountOrdersStatus.textContent = 'Loading your orders…';
  accountOrdersList.hidden = true;
  accountOrdersList.replaceChildren();

  try {
    const { data: orders, error } = await supabase.from('store_orders')
      .select('transno,created_at,order_status,payment_status,order_total')
      .eq('user_id', accountId)
      .order('created_at', { ascending: false })
      .limit(4);
    if (error) throw error;
    if (requestVersion !== accountDataRequestVersion || currentAccount?.id !== accountId) return;

    if (!orders?.length) {
      accountOrdersStatus.textContent = 'No orders yet. Orders you place will appear here.';
      return;
    }

    accountOrdersList.innerHTML = orders.map(order => {
      const status = order.order_status === 'cancelled' ? 'Cancelled' : 'Confirmed';
      const date = new Date(order.created_at);
      const dateLabel = Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString();
      const receiptUrl = `./checkout.html?order=${encodeURIComponent(order.transno)}`;
      return `<article class="account-order-card">
        <div>
          <h4>${escapeHtml(order.transno)} <span>· ${escapeHtml(status)}</span></h4>
          <p>${escapeHtml(dateLabel)} · ${escapeHtml(accountPaymentStatus(order.payment_status))}</p>
        </div>
        <strong>${escapeHtml(formatAccountAmount(order.order_total))}</strong>
        <a href="${escapeHtml(receiptUrl)}">View receipt</a>
      </article>`;
    }).join('');
    accountOrdersList.hidden = false;
    accountOrdersStatus.hidden = true;
  } catch (error) {
    console.error('Unable to load Spotibai Store account orders.', error);
    if (requestVersion === accountDataRequestVersion) {
      accountOrdersStatus.textContent = accountOrdersErrorMessage(error);
      accountOrdersStatus.dataset.tone = 'error';
    }
  }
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

async function registrationFailureDetails(error) {
  const response = error?.context;
  if (response && typeof response.clone === 'function') {
    try {
      const body = await response.clone().json();
      return {
        code: body?.code,
        message: typeof body?.error === 'string' ? body.error : error?.message
      };
    } catch (parseError) {
      console.warn('Unable to read the Store registration error response.', parseError);
    }
  }
  return { code: error?.code, message: error?.message };
}

function storeCustomerErrorMessage(error, fallback) {
  if (error?.code === '42501') {
    return 'We could not safely verify the customer record for this account. Please contact Spotibai support.';
  }
  if (error?.code === '22023') {
    return 'Check the information entered and try again.';
  }
  const message = String(error?.message || '');
  if (error?.code === 'PGRST202' && /enroll_store_customer/i.test(message)) {
    return 'Supabase could not find the Store enrollment RPC. Confirm 20261210070000_store_enrollment_types_and_customer_terms.sql was applied to the same project configured for this Store site, then reload the API schema cache.';
  }
  if (error?.code === 'PGRST204'
    || error?.code === 'PGRST205'
    || /column .* does not exist|relation .* does not exist/i.test(message)) {
    const code = error?.code ? ` (${error.code})` : '';
    const detail = (message || 'A required database object could not be found.').replace(/[.!?]+$/, '');
    return `Supabase reported${code}: ${detail}. Check that the migration ran in the same Supabase project configured for this Store site.`;
  }
  return errorMessage(error, fallback);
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
  passwordSignInInProgress = true;
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    const profile = await syncAuthSession(data.session, { showBlocked: true });
    if (profile) {
      if (returnToCheckoutAfterSignIn) {
        if (currentAccount?.storeCustomer?.enrolled && currentAccount.storeCustomer.eligible) {
          returnToCheckoutAfterSignIn = false;
          navigateToCheckout();
          return;
        }
        if (currentAccount?.storeCustomer?.needs_review) {
          setAuthMode('profile');
          setAccountStatus(
            'storeLoginStatus',
            'Your Store customer record needs review before checkout. Please contact Spotibai support.',
            'error'
          );
        } else {
          setAuthMode('enroll');
        }
        if (!accountDialog.open) accountDialog.showModal();
        return;
      }
      if (returnToOrdersAfterSignIn) {
        returnToOrdersAfterSignIn = false;
        window.location.assign('./orders.html');
        return;
      }
      if (!currentAccount?.storeCustomer?.enrolled) {
        setAuthMode(currentAccount?.storeCustomer?.needs_review ? 'profile' : 'enroll');
        if (!accountDialog.open) accountDialog.showModal();
        return;
      }
      accountDialog.close();
      showToast('You are signed in.');
    }
  } catch (error) {
    console.error('Spotibai Store sign-in failed.', error);
    setAccountStatus('storeLoginStatus', errorMessage(error, 'Unable to sign in. Please try again.'), 'error');
  } finally {
    passwordSignInInProgress = false;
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
    const { data: registration, error: registrationError } = await supabase.functions.invoke(
      'store-register',
      { body: { email, password, first_name: firstName, last_name: lastName } }
    );
    if (registrationError) throw registrationError;
    if (!registration?.created) {
      throw new Error('Your Store account could not be created. Please try again.');
    }

    passwordSignInInProgress = true;
    setAccountStatus('storeRegisterStatus', 'Account created. Signing you in…');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      throw new Error('Your Store account was created, but automatic sign-in failed. Sign in with your new credentials.');
    }
    const profile = await syncAuthSession(data.session, { showBlocked: true });
    if (!profile) return;

    registerForm.reset();
    if (returnToCheckoutAfterSignIn && currentAccount?.storeCustomer?.enrolled
      && currentAccount.storeCustomer.eligible) {
      returnToCheckoutAfterSignIn = false;
      navigateToCheckout();
      return;
    }
    if (returnToCheckoutAfterSignIn && !currentAccount?.storeCustomer?.needs_review) {
      setAuthMode('enroll');
      if (!accountDialog.open) accountDialog.showModal();
      return;
    }
    if (returnToCheckoutAfterSignIn && currentAccount?.storeCustomer?.needs_review) {
      setAuthMode('profile');
      setAccountStatus(
        'storeRegisterStatus',
        'Your Store customer record needs review before checkout. Please contact Spotibai support.',
        'error'
      );
      if (!accountDialog.open) accountDialog.showModal();
      return;
    }
    if (!currentAccount?.storeCustomer?.enrolled
      && !currentAccount?.storeCustomer?.needs_review) {
      setAuthMode('enroll');
      if (!accountDialog.open) accountDialog.showModal();
      return;
    }
    if (currentAccount?.storeCustomer?.needs_review) {
      setAuthMode('profile');
      setAccountStatus(
        'storeRegisterStatus',
        'Your Store customer record needs review before checkout. Please contact Spotibai support.',
        'error'
      );
      if (!accountDialog.open) accountDialog.showModal();
      return;
    }
    accountDialog.close();
    showToast('Your Store account is ready.');
  } catch (error) {
    console.error('Spotibai Store registration failed.', error);
    const details = await registrationFailureDetails(error);
    if (details.code === 'user_already_exists'
      || /already registered|already exists|user_already_exists/i.test(details.message || '')) {
      setAuthMode('login');
      document.getElementById('storeLoginEmail').value = email;
      setAccountStatus(
        'storeLoginStatus',
        'This email already has a Spotibai account. Sign in with that account instead. A second account cannot be created for the same email.',
        'error'
      );
    } else {
      setAccountStatus(
        'storeRegisterStatus',
        details.message || 'Unable to create your account. Please try again.',
        'error'
      );
    }
  } finally {
    passwordSignInInProgress = false;
    submitButton.disabled = false;
  }
}

async function handleEnrollment(event) {
  event.preventDefault();
  setAccountStatus('storeEnrollmentStatus', '');
  if (!currentAccount || !supabase) {
    setAccountStatus('storeEnrollmentStatus', 'Sign in with an active account before completing Store setup.', 'error');
    return;
  }

  const accountType = selectedStoreAccountType;
  const firstName = document.getElementById('enrollmentFirstName').value.trim();
  const lastName = document.getElementById('enrollmentLastName').value.trim();
  const organizationName = document.getElementById('enrollmentOrganizationName').value.trim();
  const phone = document.getElementById('enrollmentPhone').value.trim();
  const deliveryAddress = document.getElementById('enrollmentAddress').value.trim();
  const paymentTerm = document.getElementById('enrollmentPaymentTerm').value;
  const phoneDigits = phone.replace(/\D/g, '').length;
  if (!['organization', 'self'].includes(accountType)) {
    setAccountStatus('storeEnrollmentStatus', 'Choose Organization or Self before entering your details.', 'error');
    setAuthMode('enroll');
    return;
  }
  const customerName = accountType === 'organization'
    ? organizationName
    : `${firstName} ${lastName}`.trim();
  if (accountType === 'organization' && !organizationName) {
    setAccountStatus('storeEnrollmentStatus', 'Enter your organization name.', 'error');
    return;
  }
  if (accountType === 'self' && (!firstName || !lastName)) {
    setAccountStatus('storeEnrollmentStatus', 'Enter your first and last name.', 'error');
    return;
  }
  if (customerName.length > 20) {
    setAccountStatus('storeEnrollmentStatus', 'The customer name must be 20 characters or fewer to fit the dashboard Customer list.', 'error');
    return;
  }
  if (!phone || phone.length > 40 || phoneDigits < 7 || phoneDigits > 20) {
    setAccountStatus('storeEnrollmentStatus', 'Enter a contact number with 7 to 20 digits.', 'error');
    return;
  }
  if (!deliveryAddress || deliveryAddress.length > 50) {
    setAccountStatus('storeEnrollmentStatus', 'Enter an address that is 50 characters or fewer.', 'error');
    return;
  }
  if (!['COD', '30D', '45D'].includes(paymentTerm)) {
    setAccountStatus('storeEnrollmentStatus', 'Choose COD, 30 days, or 45 days for payment terms.', 'error');
    return;
  }

  const submitButton = enrollmentForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  setAccountStatus('storeEnrollmentStatus', 'Saving your Store customer details…');
  try {
    const { data: storeCustomer, error } = await supabase.rpc('enroll_store_customer', {
      p_account_type: accountType,
      p_first_name: firstName,
      p_last_name: lastName,
      p_organization_name: organizationName,
      p_phone: phone,
      p_delivery_address: deliveryAddress,
      p_payment_term: paymentTerm
    });
    if (error) throw error;
    if (!storeCustomer?.enrolled || !storeCustomer?.eligible) {
      throw new Error('Your Store customer profile could not be verified.');
    }

    const account = currentAccount;
    renderAccountProfile(account.profile, {
      id: account.id,
      email: account.profile.email,
      user_metadata: account.userMetadata
    }, {
      ...storeCustomer,
      store_only: account.storeCustomer?.store_only || false
    });
    enrollmentForm.reset();
    selectedStoreAccountType = null;
    if (returnToCheckoutAfterSignIn) {
      returnToCheckoutAfterSignIn = false;
      navigateToCheckout();
      return;
    }
    setAuthMode('profile');
    showToast('Your Store customer profile is ready.');
  } catch (error) {
    console.error('Spotibai Store enrollment failed.', error);
    setAccountStatus(
      'storeEnrollmentStatus',
      storeCustomerErrorMessage(error, 'Unable to complete Store setup. Please try again.'),
      'error'
    );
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
  const deliveryAddress = document.getElementById('profileDeliveryAddress').value.trim();
  if (!firstName || firstName.length > 80 || !lastName || lastName.length > 80) {
    setAccountStatus('storeProfileStatus', 'Enter a first and last name, each no longer than 80 characters.', 'error');
    return;
  }
  if (deliveryAddress.length > 240) {
    setAccountStatus('storeProfileStatus', 'Keep the delivery address to 240 characters or fewer.', 'error');
    return;
  }
  const phoneDigits = phone.replace(/\D/g, '').length;
  if (phone && (phone.length > 40 || phoneDigits < 7 || phoneDigits > 20)) {
    setAccountStatus('storeProfileStatus', 'Enter a valid phone number with 7 to 20 digits, or leave it blank.', 'error');
    return;
  }

  const submitButton = document.getElementById('saveProfileButton');
  submitButton.disabled = true;
  setAccountStatus('storeProfileStatus', 'Saving your profile…');
  try {
    const { data, error } = await supabase.rpc('update_store_customer_profile', {
      p_first_name: firstName,
      p_last_name: lastName,
      p_phone: phone,
      p_delivery_address: deliveryAddress
    });
    if (error) throw error;
    if (!data?.enrolled || !data?.eligible) {
      throw new Error('Your Store customer profile could not be verified.');
    }

    const account = currentAccount;
    renderAccountProfile(account.profile, {
      id: account.id,
      email: account.profile.email,
      user_metadata: account.userMetadata
    }, data);
    setAccountStatus('storeProfileStatus', 'Profile saved.', 'success');
  } catch (error) {
    console.error('Spotibai Store profile update failed.', error);
    setAccountStatus(
      'storeProfileStatus',
      storeCustomerErrorMessage(error, 'Unable to save your Store profile. Please try again.'),
      'error'
    );
  } finally {
    submitButton.disabled = false;
  }
}

async function handleProfilePhotoUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!currentAccount || !supabase) {
    setAccountStatus('storeProfileStatus', 'Sign in with an active account before uploading a photo.', 'error');
    event.target.value = '';
    return;
  }
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
    setAccountStatus('storeProfileStatus', 'Choose a PNG, JPEG, or WebP image smaller than 5 MB.', 'error');
    event.target.value = '';
    return;
  }

  const accountId = currentAccount.id;
  const oldPath = currentAccount.profile.avatar_path;
  const extension = file.type === 'image/jpeg' ? 'jpg' : file.type.slice('image/'.length);
  const newPath = `${accountId}/${crypto.randomUUID()}.${extension}`;
  let uploaded = false;
  profileAvatarInput.disabled = true;
  setAccountStatus('storeProfileStatus', 'Uploading your profile photo…');
  try {
    const { error: uploadError } = await supabase.storage.from('avatars')
      .upload(newPath, file, { cacheControl: '3600', contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;
    uploaded = true;

    const { data, error } = await supabase.from('profiles')
      .update({ avatar_path: newPath })
      .eq('id', accountId)
      .select('email,first_name,last_name,phone,avatar_path,account_status')
      .maybeSingle();
    if (error) throw error;
    if (!data || data.account_status !== 'active') {
      throw new Error('Your photo was uploaded, but your profile could not be updated. Please try again.');
    }

    renderAccountProfile(data, {
      id: accountId,
      email: data.email,
      user_metadata: currentAccount.userMetadata
    });
    setAccountStatus('storeProfileStatus', 'Profile photo updated.', 'success');

    if (oldPath && oldPath.startsWith(`${accountId}/`)) {
      const { error: removeError } = await supabase.storage.from('avatars').remove([oldPath]);
      if (removeError) console.error('Unable to remove the previous Spotibai profile photo.', removeError);
    }
  } catch (error) {
    console.error('Spotibai Store profile photo upload failed.', error);
    if (uploaded) {
      const { error: cleanupError } = await supabase.storage.from('avatars').remove([newPath]);
      if (cleanupError) console.error('Unable to clean up the failed Spotibai profile photo upload.', cleanupError);
    }
    setAccountStatus('storeProfileStatus', errorMessage(error, 'Unable to update your profile photo. Please try again.'), 'error');
  } finally {
    profileAvatarInput.disabled = false;
    profileAvatarInput.value = '';
  }
}

async function handlePasswordChange(event) {
  event.preventDefault();
  setAccountStatus('storePasswordStatus', '');
  if (!currentAccount || !supabase) {
    setAccountStatus('storePasswordStatus', 'Sign in with an active account before changing your password.', 'error');
    return;
  }

  const currentPassword = document.getElementById('currentPassword').value;
  const newPassword = document.getElementById('newPassword').value;
  const confirmation = document.getElementById('confirmNewPassword').value;
  if (!currentPassword) {
    setAccountStatus('storePasswordStatus', 'Enter your current password.', 'error');
    return;
  }
  if (!validPassword(newPassword)) {
    setAccountStatus('storePasswordStatus', 'Use at least 8 characters, including upper- and lowercase letters and a number or symbol.', 'error');
    return;
  }
  if (newPassword !== confirmation) {
    setAccountStatus('storePasswordStatus', 'The new passwords do not match.', 'error');
    return;
  }
  if (currentPassword === newPassword) {
    setAccountStatus('storePasswordStatus', 'Choose a password different from your current password.', 'error');
    return;
  }

  const submitButton = document.getElementById('changePasswordButton');
  submitButton.disabled = true;
  setAccountStatus('storePasswordStatus', 'Verifying your current password…');
  try {
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email: currentAccount.profile.email,
      password: currentPassword
    });
    if (verifyError) throw new Error('Your current password is incorrect. Please try again.');

    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    passwordForm.reset();
    setAccountStatus('storePasswordStatus', 'Your password has been updated.', 'success');
  } catch (error) {
    console.error('Spotibai Store password update failed.', error);
    setAccountStatus('storePasswordStatus', errorMessage(error, 'Unable to update your password. Please try again.'), 'error');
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
    try {
      await cartSaveQueue;
    } catch (error) {
      console.error('Unable to save the Spotibai account cart before sign-out.', error);
      setAccountStatus(
        'storeProfileStatus',
        'Your cart could not be saved, so you were not signed out. Please try again.',
        'error'
      );
      return;
    }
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
  let hasCheckoutCart = false;
  try {
    rawCart = window.sessionStorage.getItem(checkoutCartStorageKey);
    if (rawCart !== null) {
      hasCheckoutCart = true;
      window.sessionStorage.removeItem(checkoutCartStorageKey);
    } else {
      rawCart = window.sessionStorage.getItem(cartStorageKey);
    }
  } catch (error) {
    console.error('Unable to read the Spotibai cart from this browser.', error);
    showToast('This browser could not restore your saved cart.');
    return;
  }

  const result = parseCart(rawCart);
  cart = result.items;
  if (result.changed || hasCheckoutCart) {
    saveCart();
    if (result.changed) {
      showToast('Some invalid saved cart details were removed. Product prices are always refreshed from the catalog.');
    }
  }
  renderCart();
}

async function loadAccountCart(accountId) {
  if (cartAccountId === accountId && cartPersistenceReady) return;

  if (cartAccountId && cartAccountId !== accountId) {
    cart = [];
    cartAccountId = null;
  }
  const requestVersion = ++cartLoadVersion;
  cartPersistenceReady = false;
  renderCart();

  await cartSaveQueue.catch(() => {});
  const { data, error } = await supabase.from('store_carts')
    .select('items')
    .eq('user_id', accountId)
    .maybeSingle();
  if (error) throw error;
  if (requestVersion !== cartLoadVersion) return;

  const pendingGuestItems = cartAccountId === null ? cart.slice() : [];
  const savedCart = parseCart(JSON.stringify(data?.items ?? []));
  cart = mergeCartItems(savedCart.items, pendingGuestItems);
  cartAccountId = accountId;
  cartPersistenceReady = true;
  try {
    window.sessionStorage.removeItem(cartStorageKey);
  } catch (storageError) {
    console.error('Unable to clear the guest Spotibai cart after sign-in.', storageError);
    showToast('Your saved cart loaded, but the guest cart could not be cleared from this browser.');
  }
  renderCart();

  if (savedCart.changed || pendingGuestItems.length > 0) await saveCart();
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

const storeOrdersLink = document.querySelector('.store-nav a[href="./orders.html"]');
storeOrdersLink.addEventListener('click', async event => {
  if (currentAccount) return;
  event.preventDefault();
  returnToOrdersAfterSignIn = true;
  setAuthMode('login');

  if (!accountButton.hasAttribute('data-auth-pending')) {
    setAccountStatus(
      'storeLoginStatus',
      supabaseConfigurationError
        ? errorMessage(supabaseConfigurationError, 'Authentication is not configured.')
        : 'Sign in to view your orders.'
    );
    if (!accountDialog.open) accountDialog.showModal();
    return;
  }

  try {
    if (!supabase || supabaseConfigurationError) {
      throw supabaseConfigurationError || new Error('Authentication is not configured.');
    }
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    const profile = data.session ? await syncAuthSession(data.session) : null;
    if (profile || currentAccount) {
      returnToOrdersAfterSignIn = false;
      window.location.assign(storeOrdersLink.href);
      return;
    }
    setAccountStatus('storeLoginStatus', 'Sign in to view your orders.');
  } catch (error) {
    console.error('Unable to verify the Spotibai Store order-history session.', error);
    setAccountStatus(
      'storeLoginStatus',
      errorMessage(error, 'Unable to verify your account. Please try again.'),
      'error'
    );
  }
  if (!accountDialog.open) accountDialog.showModal();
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

cartCheckoutButton.addEventListener('click', async () => {
  if (cart.length === 0) return;
  if (!cartPersistenceReady) {
    showToast('Your saved cart is still loading. Please try again in a moment.');
    return;
  }
  if (!supabase || supabaseConfigurationError) {
    showToast(errorMessage(supabaseConfigurationError, 'Sign-in is not available right now.'));
    return;
  }

  cartCheckoutButton.disabled = true;
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    const profile = data.session ? await syncAuthSession(data.session) : null;
    if (!profile) {
      cartCheckoutButton.disabled = false;
      if (!data.session) {
        setAccountStatus('storeLoginStatus', 'Sign in or create an account to continue to checkout.');
        returnToCheckoutAfterSignIn = true;
      }
      setAuthMode('login');
      if (!accountDialog.open) accountDialog.showModal();
      return;
    }
    await cartSaveQueue;
    navigateToCheckout();
  } catch (error) {
    console.error('Unable to verify the Spotibai Store checkout session.', error);
    showToast(errorMessage(error, 'We could not verify your account. Please try again.'));
    cartCheckoutButton.disabled = false;
  }
});

document.querySelectorAll('[data-close-dialog]').forEach(button => {
  button.addEventListener('click', () => button.closest('dialog').close());
});

document.querySelectorAll('[data-auth-mode]').forEach(button => {
  button.addEventListener('click', () => setAuthMode(button.dataset.authMode));
});

document.getElementById('continueStoreEnrollmentButton').addEventListener('click', () => {
  const accountType = document.querySelector('input[name="storeAccountType"]:checked')?.value;
  if (!['organization', 'self'].includes(accountType)) {
    setAccountStatus('storeEnrollmentTypeStatus', 'Choose Organization or Self to continue.', 'error');
    return;
  }
  selectedStoreAccountType = accountType;
  setAccountStatus('storeEnrollmentTypeStatus', '');
  setAccountStatus('storeEnrollmentStatus', '');
  setAuthMode('enroll-form');
});

enrollmentPaymentTermSelect.addEventListener('change', syncEnrollmentPaymentTerm);
enrollmentPaymentTermTrigger.addEventListener('click', () => {
  if (enrollmentPaymentTermMenu.hidden) openEnrollmentPaymentTermMenu();
  else closeEnrollmentPaymentTermMenu();
});
enrollmentPaymentTermTrigger.addEventListener('keydown', event => {
  if (!enrollmentPaymentTermMenu.hidden) return;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    openEnrollmentPaymentTermMenu();
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    openEnrollmentPaymentTermMenu(true);
  }
});
enrollmentPaymentTermMenu.addEventListener('click', event => {
  if (!(event.target instanceof Element)) return;
  const option = event.target.closest('[data-payment-term]');
  if (!option || !option.dataset.paymentTerm) return;
  enrollmentPaymentTermSelect.value = option.dataset.paymentTerm;
  enrollmentPaymentTermSelect.dispatchEvent(new Event('change', { bubbles: true }));
  closeEnrollmentPaymentTermMenu(true);
});
enrollmentPaymentTermMenu.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    closeEnrollmentPaymentTermMenu(true);
    return;
  }
  moveEnrollmentPaymentTermFocus(event);
});
enrollmentPaymentTermDropdown.addEventListener('focusout', event => {
  if (!event.relatedTarget || !enrollmentPaymentTermDropdown.contains(event.relatedTarget)) {
    closeEnrollmentPaymentTermMenu();
  }
});
document.addEventListener('click', event => {
  if (!enrollmentPaymentTermDropdown.contains(event.target)) {
    closeEnrollmentPaymentTermMenu();
  }
});
accountDialog.addEventListener('scroll', () => closeEnrollmentPaymentTermMenu());
window.addEventListener('resize', () => closeEnrollmentPaymentTermMenu());
enrollmentForm.addEventListener('reset', () => {
  window.setTimeout(syncEnrollmentPaymentTerm, 0);
});
syncEnrollmentPaymentTerm();

document.getElementById('beginStoreEnrollmentButton').addEventListener('click', () => {
  setAuthMode('enroll');
});

document.querySelectorAll('[data-account-view]').forEach(button => {
  button.addEventListener('click', () => setAccountView(button.dataset.accountView));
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
enrollmentForm.addEventListener('submit', handleEnrollment);
profileForm.addEventListener('submit', handleProfileSave);
passwordForm.addEventListener('submit', handlePasswordChange);
profileAvatarInput.addEventListener('change', handleProfilePhotoUpload);
removeProfilePhotoButton.addEventListener('click', handleProfilePhotoRemove);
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
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && passwordSignInInProgress) return;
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
    if (data.session) {
      const profile = await syncAuthSession(data.session, { showBlocked: true });
      if (profile && returnToCheckoutAfterSignIn
        && currentAccount?.storeCustomer?.enrolled
        && currentAccount.storeCustomer.eligible) {
        returnToCheckoutAfterSignIn = false;
        navigateToCheckout();
      } else if (profile && returnToOrdersAfterSignIn) {
        returnToOrdersAfterSignIn = false;
        window.location.assign('./orders.html');
      }
    }
  }).catch(async error => {
    console.error('Unable to restore the Spotibai Store account session.', error);
    renderSignedOut();
    setAccountStatus('storeLoginStatus', errorMessage(error, 'Unable to restore your account session.'), 'error');
    const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' });
    if (signOutError) console.error('Unable to clear an unverified Store session.', signOutError);
  }).finally(finishAuthInitialization);
} else {
  renderSignedOut();
  finishAuthInitialization();
}

const storeAuthAction = new URLSearchParams(window.location.search).get('auth');
if (storeAuthAction === 'confirmed') {
  showToast('Email confirmed. Sign in with your Spotibai account to continue.');
  setAuthMode('login');
  accountDialog.showModal();
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.hash}`);
} else if (storeAuthAction === 'required') {
  setAccountStatus('storeLoginStatus', 'Sign in or create an account to continue to checkout.');
  const searchParams = new URLSearchParams(window.location.search);
  const returnTo = searchParams.get('returnTo');
  returnToCheckoutAfterSignIn = returnTo === 'checkout';
  returnToOrdersAfterSignIn = returnTo === 'orders';
  const enrollmentRequested = searchParams.get('enroll') === '1';
  setAuthMode(enrollmentRequested && currentAccount ? 'enroll' : 'login');
  accountDialog.showModal();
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
