export type OrderStatus = 'paid' | 'pending' | 'failed';

export type CreateOrderInput = {
  paypalOrderId: string;
  customerEmail?: string;
  itemsSummary: string;
  totalCents: number;
  currency?: string;
  lang?: 'ar' | 'en' | 'fr' | 'de';
};

export type StoredOrderRecord = {
  id: string;
  paypal_order_id: string;
  customer_email: string | null;
  items_summary: string;
  total_cents: number;
  currency: string;
  status: OrderStatus;
  lang: 'ar' | 'en' | 'fr' | 'de';
  created_at: string;
};

const LOCAL_ORDERS_KEY = 'nahtas_orders_v1';

function readLocalOrders(): StoredOrderRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredOrderRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalOrders(orders: StoredOrderRecord[]): void {
  try {
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders));
  } catch {
    // ignore storage errors
  }
}

export async function recordPayPalOrder(
  input: CreateOrderInput
): Promise<{ ok: boolean; syncedToSupabase: boolean; order: StoredOrderRecord }> {
  const order: StoredOrderRecord = {
    id: `ORD-${Date.now()}`,
    paypal_order_id: input.paypalOrderId,
    customer_email: input.customerEmail?.trim() || null,
    items_summary: input.itemsSummary,
    total_cents: Math.max(0, Math.round(input.totalCents)),
    currency: input.currency ?? 'USD',
    status: 'paid',
    lang: input.lang ?? 'en',
    created_at: new Date().toISOString(),
  };

  const current = readLocalOrders();
  const deduped = current.filter((item) => item.paypal_order_id !== order.paypal_order_id);
  writeLocalOrders([order, ...deduped]);

  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

  if (!supabaseUrl || !anonKey) {
    return { ok: true, syncedToSupabase: false, order };
  }

  try {
    const response = await fetch(`${supabaseUrl}/rest/v1/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({
        paypal_order_id: order.paypal_order_id,
        customer_email: order.customer_email,
        items_summary: order.items_summary,
        total_cents: order.total_cents,
        currency: order.currency,
        status: order.status,
        lang: order.lang,
      }),
    });

    return {
      ok: response.ok,
      syncedToSupabase: response.ok,
      order,
    };
  } catch {
    return { ok: true, syncedToSupabase: false, order };
  }
}

export function listLocalOrders(): StoredOrderRecord[] {
  return readLocalOrders();
}