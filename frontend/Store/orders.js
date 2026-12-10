import { supabase, supabaseConfigurationError } from '../scripts/supabase-client.js';

const statusElement = document.getElementById('ordersStatus');
const ordersList = document.getElementById('ordersList');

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
    ? amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '—';
}

function paymentTermLabel(term) {
  if (term === 'COD') return 'Cash on delivery';
  return `Invoice · ${term === '30D' ? '30' : '45'} days`;
}

function paymentStatusLabel(status) {
  if (status === 'awaiting_payment') return 'Awaiting payment';
  if (status === 'partially_paid') return 'Partially paid';
  if (status === 'paid') return 'Paid';
  if (status === 'unpaid') return 'Unpaid';
  return status || '—';
}

function showStatus(message, state = 'info') {
  statusElement.dataset.state = state;
  statusElement.textContent = message;
}

function orderHistoryErrorMessage(error) {
  const message = String(error?.message || '');
  if (error?.code === 'PGRST205'
    || /could not find the table ['"]?public\.store_orders['"]? in the schema cache/i.test(message)) {
    return 'Order history is temporarily unavailable. Please try again later or contact Spotibai support.';
  }
  return message || 'We could not load your order history. Please refresh the page and try again.';
}

function redirectToStoreSignIn() {
  const storeUrl = new URL('./Store.html?auth=required&returnTo=orders#catalog', window.location.href);
  window.location.replace(storeUrl.href);
}

async function loadOrders() {
  if (!supabase || supabaseConfigurationError) {
    showStatus('Order history is temporarily unavailable. Please try again later.', 'error');
    return;
  }

  try {
    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) throw sessionError;
    if (!sessionData.session) {
      redirectToStoreSignIn();
      return;
    }

    const user = sessionData.session.user;
    if (!user.email_confirmed_at) {
      await supabase.auth.signOut({ scope: 'local' });
      redirectToStoreSignIn();
      return;
    }

    const { data: profile, error: profileError } = await supabase.from('profiles')
      .select('id,account_status')
      .eq('id', user.id)
      .maybeSingle();
    if (profileError) throw profileError;
    if (!profile || profile.account_status !== 'active') {
      redirectToStoreSignIn();
      return;
    }

    const { data: orders, error: ordersError } = await supabase.from('store_orders')
      .select('transno,created_at,order_status,payment_term,payment_method,payment_status,total_quantity,order_total')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (ordersError) throw ordersError;

    statusElement.hidden = true;
    ordersList.hidden = false;
    if (!orders.length) {
      ordersList.innerHTML = `<section class="orders-empty">
        <h2>No orders yet</h2>
        <p>When you place an order, its status and receipt will appear here.</p>
        <a class="store-primary-button" href="./Store.html#catalog">Browse catalog</a>
      </section>`;
      return;
    }

    ordersList.innerHTML = orders.map(order => {
      const method = paymentTermLabel(order.payment_term);
      const status = order.order_status === 'cancelled' ? 'Cancelled' : 'Confirmed';
      return `<article class="order-history-card">
        <div class="order-history-main">
          <div class="order-history-heading">
            <div><p class="store-eyebrow">ORDER REFERENCE</p><h2>${escapeHtml(order.transno)}</h2></div>
            <span class="order-status-badge">${escapeHtml(status)}</span>
          </div>
          <dl class="order-history-facts">
            <div><dt>Order date</dt><dd>${escapeHtml(new Date(order.created_at).toLocaleDateString())}</dd></div>
            <div><dt>Total quantity</dt><dd>${escapeHtml(order.total_quantity)}</dd></div>
            <div><dt>Payment terms</dt><dd>${escapeHtml(method)}</dd></div>
            <div><dt>Payment status</dt><dd>${escapeHtml(paymentStatusLabel(order.payment_status))}</dd></div>
          </dl>
        </div>
        <div class="order-history-total">
          <span>Order total</span><strong>${formatAmount(order.order_total)}</strong>
          <a class="store-primary-button" href="./checkout.html?order=${encodeURIComponent(order.transno)}">View receipt</a>
        </div>
      </article>`;
    }).join('');
  } catch (error) {
    console.error('Unable to load Spotibai order history.', error);
    showStatus(orderHistoryErrorMessage(error), 'error');
  }
}

loadOrders();
