import { supabase, supabaseConfigurationError } from '../scripts/supabase-client.js';

const cartStorageKey = 'spotibai-store-cart';
const checkoutCartStorageKey = 'spotibai-checkout-cart';
const statusElement = document.getElementById('checkoutStatus');
const contentElement = document.getElementById('checkoutContent');
const form = document.getElementById('checkoutForm');
const errorElement = document.getElementById('checkoutError');
const submitButton = document.getElementById('placeOrderButton');
const receiptPanel = document.getElementById('receiptPanel');
const paymentOptionsElement = document.getElementById('paymentOptions');
const cart = readCart();
let account = null;
let catalog = new Map();
let isSubmitting = false;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function formatAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) && amount >= 0
    ? '$' + amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '—';
}

function readCart() {
  try {
    const checkoutCart = window.sessionStorage.getItem(checkoutCartStorageKey);
    if (checkoutCart !== null) window.sessionStorage.removeItem(checkoutCartStorageKey);
    const stored = JSON.parse(
      checkoutCart || window.sessionStorage.getItem(cartStorageKey) || '[]'
    );
    if (!Array.isArray(stored)) return [];
    return stored.filter(item => item && typeof item.productCode === 'string'
      && item.productCode.trim() && Number.isSafeInteger(item.quantity)
      && item.quantity >= 1 && item.quantity <= 99)
      .map(item => ({ productCode: item.productCode.trim(), quantity: item.quantity }));
  } catch (error) {
    console.error('Unable to read the saved Spotibai cart.', error);
    return [];
  }
}

function setStatus(message, state = 'info') {
  statusElement.dataset.state = state;
  statusElement.replaceChildren();
  statusElement.textContent = message;
}

function failPage(message) {
  contentElement.hidden = true;
  setStatus(message, 'error');
}

function checkoutLoadErrorMessage(error) {
  const message = String(error?.message || '');
  if (/not linked to an active ERP customer|needs an administrator link/i.test(message)) {
    return 'Complete Store enrollment with your existing Spotibai account before checkout. If your account has multiple possible ERP customer records, Spotibai support will help verify the correct one.';
  }
  if (/complete Store registration/i.test(message)) {
    return 'Complete Store registration before continuing to checkout.';
  }
  return message || 'We could not load checkout. Please refresh the page and try again.';
}

function redirectToStoreSignIn({ enrollmentRequired = false } = {}) {
  try {
    window.sessionStorage.setItem(checkoutCartStorageKey, JSON.stringify(cart));
  } catch (error) {
    console.error('Unable to preserve the Spotibai cart before returning to sign-in.', error);
    failPage('We could not preserve your cart. Return to the Store and try checkout again.');
    return;
  }
  const storeUrl = new URL('./Store.html', window.location.href);
  storeUrl.searchParams.set('auth', 'required');
  storeUrl.searchParams.set('returnTo', 'checkout');
  if (enrollmentRequired) storeUrl.searchParams.set('enroll', '1');
  storeUrl.hash = 'catalog';
  window.location.replace(storeUrl.href);
}

function productArtwork(code) {
  const variants = [
    '<path d="m16 5 5 3v8l-9 5-9-5V8l5-3"></path><path d="m3 8 9 5 9-5M12 13v8M8 3l4 2 4-2"></path>',
    '<rect x="4" y="5" width="16" height="14" rx="2"></rect><path d="M8 9h8M8 13h5M7 2v3m10-3v3"></path>',
    '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z"></path><path d="m4 7.5 8 4.5 8-4.5M12 12v9"></path>',
    '<rect x="5" y="4" width="14" height="16" rx="3"></rect><path d="M9 8h6M9 12h6M9 16h3"></path>'
  ];
  let index = 0;
  for (const character of code) index = (index + character.charCodeAt(0)) % variants.length;
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${variants[index]}</svg>`;
}

function allowedTerms(customerTerm) {
  const terms = [{ value: 'COD', label: 'Cash on delivery (COD)' }];
  if (customerTerm === '30D' || customerTerm === '45D') {
    terms.push({ value: '30D', label: 'Invoice — 30 days' });
  }
  if (customerTerm === '45D') terms.push({ value: '45D', label: 'Invoice — 45 days' });
  return terms;
}

function termsDescription(term) {
  if (term === 'COD') {
    return 'Payment is due to the delivery provider when your order is delivered. No payment is collected when you place this order.';
  }
  return `Payment is due within ${term === '30D' ? '30' : '45'} days of the invoice date. No payment is collected when you place this order.`;
}

function paymentTermLabel(term) {
  if (term === 'COD') return 'Cash on delivery (COD)';
  return `Invoice terms · ${term === '30D' ? '30' : '45'} days`;
}

function paymentStatusLabel(status) {
  if (status === 'awaiting_payment') return 'Awaiting payment';
  if (status === 'partially_paid') return 'Partially paid';
  if (status === 'paid') return 'Paid';
  if (status === 'unpaid') return 'Unpaid';
  return status || '—';
}

function orderStatusLabel(status) {
  if (status === 'cancelled') return 'Cancelled';
  return 'Confirmed';
}

function updateTermsDescription() {
  const term = document.querySelector('input[name="paymentTerm"]:checked')?.value || '';
  if (!term) return;
  const explanation = termsDescription(term);
  document.getElementById('paymentExplanation').textContent = explanation;
  document.getElementById('termsText').textContent =
    `Your order is subject to product availability and the prices verified when it is submitted. ${explanation} Placing an order does not constitute payment or a charge.`;
}

function renderPaymentOptions(customerTerm) {
  const availableTerms = new Set(allowedTerms(customerTerm).map(option => option.value));
  const selectedTerm = availableTerms.has(customerTerm) ? customerTerm : 'COD';
  const options = [
    { value: 'COD', title: 'Cash on delivery', detail: 'Pay when your order is delivered.' },
    { value: '30D', title: 'Invoice · 30 days', detail: 'Due within 30 days of the invoice date.' },
    { value: '45D', title: 'Invoice · 45 days', detail: 'Due within 45 days of the invoice date.' }
  ];

  paymentOptionsElement.innerHTML = options.map(option => {
    const available = availableTerms.has(option.value);
    const id = `paymentTerm-${option.value}`;
    return `
      <div class="payment-option">
        <input class="payment-option-input" id="${id}" type="radio" name="paymentTerm" value="${option.value}"
          ${available ? 'required' : 'disabled'} ${option.value === selectedTerm ? 'checked' : ''}>
        <label class="payment-option-card" for="${id}">
          <span class="payment-option-code">${option.value}</span>
          <strong>${option.title}</strong>
          <span class="payment-option-detail">${available ? option.detail : 'Not available for this account.'}</span>
        </label>
      </div>
    `;
  }).join('');
  updateTermsDescription();
}

function renderCartSummary() {
  const itemsElement = document.getElementById('checkoutItems');
  if (cart.length === 0) {
    itemsElement.innerHTML = '<p class="checkout-inline-error">Your cart is empty. Return to the catalog to add products.</p>';
    submitButton.disabled = true;
    return;
  }

  const items = cart.map(item => {
    const product = catalog.get(item.productCode);
    if (!product) {
      return `<article class="checkout-item checkout-item-unavailable">
        <div class="checkout-item-art">${productArtwork(item.productCode)}</div>
        <div class="checkout-item-copy"><strong>Product unavailable</strong><span>Code ${escapeHtml(item.productCode)}</span><span>Quantity ${item.quantity}</span></div>
        <strong class="checkout-item-total">—</strong>
      </article>`;
    }
    return `<article class="checkout-item">
      <div class="checkout-item-art">${productArtwork(item.productCode)}</div>
      <div class="checkout-item-copy">
        <strong>${escapeHtml(product.description)}</strong>
        <span>Code ${escapeHtml(item.productCode)} · ${escapeHtml(product.unit)}</span>
        <span>Quantity ${item.quantity} · ${formatAmount(product.price)} each</span>
      </div>
      <strong class="checkout-item-total">${formatAmount(product.price * item.quantity)}</strong>
    </article>`;
  });
  itemsElement.innerHTML = items.join('');
  const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);
  const pricesAvailable = cart.every(item => catalog.has(item.productCode));
  const total = pricesAvailable
    ? cart.reduce((sum, item) => sum + catalog.get(item.productCode).price * item.quantity, 0)
    : null;
  document.getElementById('summaryQuantity').textContent = String(totalQuantity);
  document.getElementById('summaryTotal').textContent = total === null ? '—' : formatAmount(total);
  submitButton.disabled = !pricesAvailable || isSubmitting;
  if (!pricesAvailable) {
    const unavailable = document.createElement('p');
    unavailable.className = 'checkout-inline-error';
    unavailable.textContent = 'One or more products are no longer available at current catalog prices. Update your cart before placing the order.';
    itemsElement.append(unavailable);
  }
}

function renderReceipt(order) {
  const lines = Array.isArray(order.items_snapshot) ? order.items_snapshot : [];
  const address = [
    order.delivery_address,
    `${order.city}, ${order.province} ${order.postal_code}`
  ].filter(Boolean).map(escapeHtml).join('<br>');
  const paymentTerm = escapeHtml(paymentTermLabel(order.payment_term));
  const paymentStatus = paymentStatusLabel(order.payment_status);
  receiptPanel.innerHTML = `
    <div class="receipt-actions no-print">
      <a class="store-text-button" href="./orders.html">View my orders</a>
      <button class="store-primary-button" id="printReceiptButton" type="button">Print receipt</button>
    </div>
    <div class="receipt-paper">
      <div class="receipt-brand">
        <span class="store-brand-mark" aria-hidden="true">S</span>
        <div><strong>Spotibai</strong><span>Order confirmation</span></div>
        <span class="receipt-confirmed">ORDER CONFIRMED</span>
      </div>
      <div class="receipt-title">
        <p class="store-eyebrow">THANK YOU FOR YOUR ORDER</p>
        <h2>Order received</h2>
        <p>${paymentStatus === 'Paid' || paymentStatus === 'Partially paid'
          ? 'Your order has been recorded. The payment status reflects entries recorded by Spotibai.'
          : 'Your order has been recorded. No payment was collected when it was placed.'}</p>
      </div>
      <dl class="receipt-meta">
        <div><dt>Order reference</dt><dd>${escapeHtml(order.transno)}</dd></div>
        <div><dt>Order date</dt><dd>${escapeHtml(new Date(order.created_at).toLocaleString())}</dd></div>
        <div><dt>Order status</dt><dd>${escapeHtml(orderStatusLabel(order.order_status))}</dd></div>
        <div><dt>Payment status</dt><dd>${escapeHtml(paymentStatus)}</dd></div>
      </dl>
      <div class="receipt-details-grid">
        <section><h3>Customer</h3><p>${escapeHtml(order.contact_name)}<br>${escapeHtml(order.contact_email)}<br>${escapeHtml(order.contact_phone)}</p></section>
        <section><h3>Delivery address</h3><p>${address}${order.delivery_instructions ? `<br><span>Instructions: ${escapeHtml(order.delivery_instructions)}</span>` : ''}</p></section>
      </div>
      <div class="receipt-table-wrap">
        <table class="receipt-table">
          <thead><tr><th>Product</th><th>Code</th><th>Qty</th><th>Unit price</th><th>Subtotal</th></tr></thead>
          <tbody>${lines.map(line => `<tr>
            <td>${escapeHtml(line.description)}</td>
            <td>${escapeHtml(line.product_code)}</td>
            <td>${escapeHtml(line.quantity)}</td>
            <td>${formatAmount(line.unit_price)}</td>
            <td>${formatAmount(line.subtotal)}</td>
          </tr>`).join('')}</tbody>
        </table>
      </div>
      <div class="receipt-totals">
        <div><span>Total quantity</span><strong>${escapeHtml(order.total_quantity)}</strong></div>
        <div><span>Payment terms</span><strong>${paymentTerm}</strong></div>
        <div><span>Payment method</span><strong>${escapeHtml(order.payment_method === 'cash_on_delivery' ? 'Cash on delivery' : 'Invoice terms')}</strong></div>
        <div><span>Payment status</span><strong>${escapeHtml(paymentStatus)}</strong></div>
        <div class="receipt-grand-total"><span>Order total</span><strong>${formatAmount(order.order_total)}</strong></div>
      </div>
      <section class="receipt-terms"><h3>Terms and conditions</h3><p>${escapeHtml(order.terms_text)}</p></section>
      <p class="receipt-footnote">This receipt confirms that the order was placed. It is not proof of payment.</p>
    </div>`;
  document.getElementById('pageTitle').textContent = 'Order confirmed';
  document.getElementById('pageIntro').textContent = `Your order reference is ${order.transno}. A copy of this receipt is available in My orders.`;
  document.getElementById('checkoutContent').hidden = true;
  receiptPanel.hidden = false;
  statusElement.hidden = true;
  document.getElementById('printReceiptButton').addEventListener('click', () => window.print());
}

async function getAccount() {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw sessionError;
  if (!sessionData.session) {
    redirectToStoreSignIn();
    return null;
  }

  if (!sessionData.session.user.email_confirmed_at) {
    await supabase.auth.signOut({ scope: 'local' });
    redirectToStoreSignIn();
    return null;
  }

  const { data: profile, error: profileError } = await supabase.from('profiles')
    .select('email,first_name,last_name,phone,account_status')
    .eq('id', sessionData.session.user.id)
    .maybeSingle();
  if (profileError) throw profileError;
  if (!profile || profile.account_status !== 'active') {
    redirectToStoreSignIn();
    return null;
  }

  const { data: storeCustomer, error: storeCustomerError } = await supabase.rpc('get_store_customer_profile');
  if (storeCustomerError) throw storeCustomerError;
  if (!storeCustomer?.enrolled) {
    redirectToStoreSignIn({ enrollmentRequired: true });
    return null;
  }
  if (!storeCustomer.eligible) {
    failPage('Your Store customer record needs review before checkout. Please contact Spotibai support.');
    return null;
  }

  return {
    id: sessionData.session.user.id,
    ...profile,
    first_name: storeCustomer.first_name || profile.first_name,
    last_name: storeCustomer.last_name || profile.last_name,
    phone: storeCustomer.phone || '',
    delivery_address: storeCustomer.delivery_address || ''
  };
}

async function loadExistingReceipt(reference) {
  const { data: order, error } = await supabase.from('store_orders')
    .select('*')
    .eq('transno', reference)
    .eq('user_id', account.id)
    .maybeSingle();
  if (error) throw error;
  if (!order) throw new Error('We could not find that order in your account.');
  renderReceipt(order);
}

async function initializeCheckout() {
  if (!supabase || supabaseConfigurationError) {
    failPage(
      supabaseConfigurationError?.message
        || 'Checkout is temporarily unavailable. Please try again later.'
    );
    return;
  }

  try {
    account = await getAccount();
    if (!account) return;

    const orderReference = new URLSearchParams(window.location.search).get('order');
    if (orderReference) {
      await loadExistingReceipt(orderReference);
      return;
    }
    if (cart.length === 0) {
      failPage('Your cart is empty. Return to the catalog to add products before checkout.');
      return;
    }

    const [
      { data: context, error: contextError },
      { data: products, error: productsError }
    ] = await Promise.all([
      supabase.rpc('get_store_checkout_context'),
      supabase.rpc('get_store_catalog')
    ]);
    if (contextError) throw contextError;
    if (productsError) throw productsError;
    if (!context || !Array.isArray(products)) throw new Error('We could not load your customer information and current prices.');

    catalog = new Map(products.map(product => [product.prodcode, {
      description: product.description || 'Product',
      unit: product.unit || '',
      price: Number(product.unitprice)
    }]).filter(([, product]) => Number.isFinite(product.price) && product.price > 0));

    const fullName = `${context.first_name || ''} ${context.last_name || ''}`.trim()
      || context.customer_name || '';
    const [fallbackFirstName = '', ...fallbackLastName] = fullName.split(/\s+/);
    document.getElementById('contactFirstName').value = context.first_name || fallbackFirstName;
    document.getElementById('contactLastName').value = context.last_name || fallbackLastName.join(' ');
    document.getElementById('contactPhone').value = context.phone || '';
    document.getElementById('summaryCustomer').textContent =
      `${context.customer_number} · ${context.customer_name}`;

    const delivery = context.delivery || {};
    document.getElementById('deliveryAddress').value = account.delivery_address || delivery.address || '';
    document.getElementById('deliveryCity').value = delivery.city || '';
    document.getElementById('deliveryProvince').value = delivery.province || '';
    document.getElementById('deliveryPostal').value = delivery.postal_code || '';
    document.getElementById('deliveryInstructions').value = delivery.instructions || '';

    renderPaymentOptions(context.payment_term);
    paymentOptionsElement.addEventListener('change', updateTermsDescription);

    renderCartSummary();
    contentElement.hidden = false;
    statusElement.hidden = true;
  } catch (error) {
    console.error('Unable to load Spotibai checkout.', error);
    failPage(checkoutLoadErrorMessage(error));
  }
}

async function placeOrder(event) {
  event.preventDefault();
  if (isSubmitting || !account) return;
  errorElement.hidden = true;

  const phone = document.getElementById('contactPhone').value.trim();
  const instructions = document.getElementById('deliveryInstructions').value.trim();
  const instructionWordCount = instructions ? instructions.split(/\s+/).length : 0;
  const digitCount = phone.replace(/\D/g, '').length;
  if (digitCount < 7 || digitCount > 20) {
    errorElement.textContent = 'Enter a valid contact number with at least 7 digits.';
    errorElement.hidden = false;
    document.getElementById('contactPhone').focus();
    return;
  }
  if (instructionWordCount > 200) {
    errorElement.textContent = 'Delivery instructions are too long. Please shorten them before continuing.';
    errorElement.hidden = false;
    document.getElementById('deliveryInstructions').focus();
    return;
  }
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }
  if (!document.getElementById('termsAccepted').checked) {
    errorElement.textContent = 'Please agree to the terms and conditions before placing your order.';
    errorElement.hidden = false;
    return;
  }
  if (cart.length === 0 || !cart.every(item => catalog.has(item.productCode))) {
    errorElement.textContent = 'Your cart contains an unavailable product. Return to the catalog and update your cart.';
    errorElement.hidden = false;
    return;
  }

  const orderPayload = {
    items: cart,
    phone,
    address: document.getElementById('deliveryAddress').value.trim(),
    city: document.getElementById('deliveryCity').value.trim(),
    province: document.getElementById('deliveryProvince').value.trim(),
    postal_code: document.getElementById('deliveryPostal').value.trim(),
    instructions,
    payment_term: document.querySelector('input[name="paymentTerm"]:checked')?.value || '',
    terms_accepted: true
  };
  const keyName = `spotibai-store-order-intent:${account.id}`;
  let idempotencyKey;
  try {
    idempotencyKey = window.localStorage.getItem(keyName);
    if (!idempotencyKey) {
      idempotencyKey = crypto.randomUUID();
      window.localStorage.setItem(keyName, idempotencyKey);
    }
  } catch (error) {
    console.error('Unable to protect the Spotibai order submission.', error);
    errorElement.textContent = 'Your browser could not safely prepare the order. Please enable local storage and try again.';
    errorElement.hidden = false;
    return;
  }

  isSubmitting = true;
  submitButton.disabled = true;
  submitButton.textContent = 'Placing order…';
  setStatus('Verifying current product availability and prices…');
  statusElement.hidden = false;

  try {
    const { data: order, error } = await supabase.rpc('place_store_order', {
      p_order: orderPayload,
      p_idempotency_key: idempotencyKey
    });
    if (error) throw error;
    if (!order || !order.transno) throw new Error('The order service did not return an order reference.');
    window.sessionStorage.removeItem(checkoutCartStorageKey);
    window.sessionStorage.removeItem(cartStorageKey);
    window.localStorage.removeItem(keyName);
    window.location.replace(`./checkout.html?order=${encodeURIComponent(order.transno)}`);
  } catch (error) {
    console.error('Spotibai order submission failed.', error);
    errorElement.textContent = error.message
      || 'We could not place your order. Please review your details and try again.';
    errorElement.hidden = false;
    statusElement.hidden = true;
    isSubmitting = false;
    submitButton.disabled = false;
    submitButton.textContent = 'Place order';
  }
}

form.addEventListener('submit', placeOrder);
initializeCheckout();
