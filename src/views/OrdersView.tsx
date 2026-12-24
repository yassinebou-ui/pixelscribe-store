import { useEffect, useState } from 'react';
import { Order, OrderItem } from '@/types';
import { supabase } from '@/lib/supabase';
import { formatDate, formatPrice } from '@/lib/format';
import { Search, Download, PackageOpen, FileImage, Loader2 } from 'lucide-react';

export default function OrdersView() {
  const [email, setEmail] = useState('');
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [items, setItems] = useState<Record<string, OrderItem[]>>({});
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem('pngstore:email');
    if (saved) {
      setEmail(saved);
      setSubmittedEmail(saved);
    }
  }, []);

  useEffect(() => {
    if (!submittedEmail) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data: orderData, error } = await supabase
        .from('orders')
        .select('*')
        .eq('buyer_email', submittedEmail)
        .order('created_at', { ascending: false });

      if (cancelled) return;
      setLoading(false);
      if (error || !orderData) {
        setOrders([]);
        setLoaded(true);
        return;
      }
      setOrders(orderData);

      if (orderData.length > 0) {
        const { data: itemData } = await supabase
          .from('order_items')
          .select('*')
          .in(
            'order_id',
            orderData.map((o: Order) => o.id)
          );
        if (!cancelled && itemData) {
          const grouped: Record<string, OrderItem[]> = {};
          for (const item of itemData as OrderItem[]) {
            (grouped[item.order_id] ||= []).push(item);
          }
          setItems(grouped);
        }
      }
      setLoaded(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [submittedEmail]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalized)) return;
    window.localStorage.setItem('pngstore:email', normalized);
    setSubmittedEmail(normalized);
  };

  const handleDownload = async (item: OrderItem) => {
    const link = document.createElement('a');
    link.href = item.image_url;
    link.download = item.file_name || `${item.title}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-stone-900">My Orders &amp; Downloads</h1>
      <p className="mt-2 text-sm text-stone-500">
        Enter the email you used at checkout to retrieve your purchases and download your PNG files.
      </p>

      <form onSubmit={handleLookup} className="mt-6 flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-full border border-stone-300 bg-white py-2.5 pl-11 pr-4 text-sm focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          />
        </div>
        <button
          type="submit"
          className="rounded-full bg-stone-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-700"
        >
          Find orders
        </button>
      </form>

      {loading && (
        <div className="mt-10 flex items-center justify-center gap-2 text-stone-500">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading your orders…</span>
        </div>
      )}

      {!loading && loaded && submittedEmail && orders.length === 0 && (
        <div className="mt-10 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-10 text-center">
          <PackageOpen className="h-8 w-8 text-stone-400" />
          <p className="text-sm font-medium text-stone-600">
            No orders found for <span className="font-bold">{submittedEmail}</span>.
          </p>
          <p className="text-xs text-stone-400">
            Complete a checkout and your downloads will appear here instantly.
          </p>
        </div>
      )}

      <div className="mt-8 space-y-6">
        {orders.map((order) => {
          const isPaid = order.status === 'paid';
          return (
            <section key={order.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
              <header className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 bg-stone-50 px-5 py-3">
                <div>
                  <p className="text-sm font-bold text-stone-900">Order #{order.id.slice(0, 8)}</p>
                  <p className="text-xs text-stone-500">{formatDate(order.created_at)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${
                      isPaid
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-sm font-extrabold text-stone-900">
                    {formatPrice(order.total_cents)}
                  </span>
                </div>
              </header>

              <div className="divide-y divide-stone-100">
                {(items[order.id] ?? []).map((item) => (
                  <div key={item.id} className="flex items-center gap-4 px-5 py-4">
                    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                      <img src={item.image_url} alt={item.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-stone-900">{item.title}</p>
                      <p className="flex items-center gap-1 text-xs text-stone-500">
                        <FileImage className="h-3 w-3" /> {item.file_name} · {formatPrice(item.price_cents)}
                      </p>
                    </div>
                    {isPaid && (
                      <button
                        onClick={() => handleDownload(item)}
                        className="flex items-center gap-2 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-stone-900 transition hover:bg-amber-300 active:scale-95"
                      >
                        <Download className="h-3.5 w-3.5" /> Download
                      </button>
                    )}
                  </div>
                ))}
                {(items[order.id] ?? []).length === 0 && (
                  <p className="px-5 py-4 text-sm text-stone-400">Loading items…</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}