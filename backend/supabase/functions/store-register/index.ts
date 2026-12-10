import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const headersFor = (origin: string | null) => {
  const allowedOrigins = (Deno.env.get('ALLOWED_ORIGINS') || 'http://127.0.0.1:5173,http://localhost:5173')
    .split(',')
    .map(value => value.trim())
    .filter(Boolean);

  if (!origin || !allowedOrigins.includes(origin)) return null;
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin'
  };
};

const jsonResponse = (status: number, body: Record<string, unknown>, headers: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' }
  });

const fingerprintFor = async (secret: string, value: string) => {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const digest = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
};

Deno.serve(async request => {
  const corsHeaders = headersFor(request.headers.get('Origin'));
  if (!corsHeaders) return new Response('Origin is not allowed.', { status: 403 });
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse(405, { error: 'Method not allowed.' }, corsHeaders);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Store registration server configuration is incomplete.');
    return jsonResponse(500, { error: 'Store registration is unavailable.' }, corsHeaders);
  }

  let payload: {
    email?: unknown;
    first_name?: unknown;
    last_name?: unknown;
    password?: unknown;
  };
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return jsonResponse(400, { error: 'The request body must be a JSON object.' }, corsHeaders);
    }
    payload = body as typeof payload;
  } catch {
    return jsonResponse(400, { error: 'The request body must be valid JSON.' }, corsHeaders);
  }

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const firstName = typeof payload.first_name === 'string' ? payload.first_name.trim() : '';
  const lastName = typeof payload.last_name === 'string' ? payload.last_name.trim() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';
  if (email.length > 254
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || !firstName
    || firstName.length > 80
    || !lastName
    || lastName.length > 80) {
    return jsonResponse(400, { error: 'Provide a valid email address and first and last names no longer than 80 characters.' }, corsHeaders);
  }
  if (password.length < 8
    || password.length > 128
    || !/[a-z]/.test(password)
    || !/[A-Z]/.test(password)
    || !/[\d\W_]/.test(password)) {
    return jsonResponse(400, { error: 'Use a password of 8 to 128 characters with upper- and lowercase letters and a number or symbol.' }, corsHeaders);
  }

  const remoteAddress = request.headers.get('cf-connecting-ip')
    || request.headers.get('x-real-ip')
    || request.headers.get('x-forwarded-for')?.split(',').pop()?.trim();
  if (!remoteAddress) {
    return jsonResponse(503, { error: 'Store registration is temporarily unavailable. Please try again later.' }, corsHeaders);
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  const fingerprint = await fingerprintFor(serviceRoleKey, remoteAddress);
  const { data: registrationAllowed, error: rateLimitError } = await adminClient.rpc(
    'consume_store_registration_rate_limit',
    { p_fingerprint: fingerprint }
  );
  if (rateLimitError) {
    console.error('Unable to verify Store registration rate limit.', rateLimitError.code);
    return jsonResponse(503, { error: 'Store registration is temporarily unavailable. Please try again later.' }, corsHeaders);
  }
  if (!registrationAllowed) {
    return jsonResponse(429, { error: 'Too many registration attempts. Please wait 15 minutes and try again.' }, corsHeaders);
  }

  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { first_name: firstName, last_name: lastName },
    app_metadata: { spotibai_store_customer: true }
  });
  if (error || !data.user) {
    if (error?.code === 'email_exists'
      || error?.code === 'user_already_exists'
      || /already registered|already exists/i.test(error?.message || '')) {
      return jsonResponse(409, {
        code: 'user_already_exists',
        error: 'This email already has a Spotibai account. Sign in with that account instead.'
      }, corsHeaders);
    }
    console.error('Unable to create Store account.', error?.code || 'unknown');
    return jsonResponse(400, { error: 'Unable to create your Store account. Please try again.' }, corsHeaders);
  }

  return jsonResponse(201, { created: true }, corsHeaders);
});
