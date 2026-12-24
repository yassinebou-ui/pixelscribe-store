import { useEffect, useMemo, useState } from 'react';
import { CartLine, Design } from '@/types';
import { supabase } from '@/lib/supabase';
import Header from '@/components/Header';
import SearchBar from '@/components/SearchBar';
import NicheFilter from '@/components/NicheFilter';
import DesignCard from '@/components/DesignCard';
import DesignModal from '@/components/DesignModal';
import CartDrawer from '@/components/CartDrawer';
import OrdersView from '@/views/OrdersView';
import AdminView from '@/views/AdminView';
import { Loader2, PackageSearch, Sparkles, Flame } from 'lucide-react';

type View = 'shop' | 'orders' | 'admin';

export default function App() {
  const [view, setView] = useState<View>('shop');
  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [search, setSearch] = useState('');
  const [niche, setNiche] = useState('All');
  const [modalDesign, setModalDesign] = useState<Design | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  const loadDesigns = async () => {
    setLoading(true);
    setLoadError(false);
    const { data, error } = await supabase.from('designs').select('*').order('created_at', { ascending: false });
    if (error) {
      setLoadError(true);
      setDesigns([]);
    } else {
      setDesigns((data as Design[]) ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadDesigns();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const niches = useMemo(
    () => Array.from(new Set(designs.map((d) => d.niche))).sort(),
    [designs]
  );

  const counts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of designs) map[d.niche] = (map[d.niche] ?? 0) + 1;
    return map;
  }, [designs]);

  const bestsellers = useMemo(() => {
    return [...designs]
      .sort((a, b) => {
        const salesDiff = ((b as Design & { sales_count?: number }).sales_count ?? 0) -
          ((a as Design & { sales_count?: number }).sales_count ?? 0);
        if (salesDiff !== 0) return salesDiff;
        return ((b as Design & { rating_avg?: number }).rating_avg ?? 0) -
          ((a as Design & { rating_avg?: number }).rating_avg ?? 0);
      })
      .slice(0, 4);
  }, [designs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return designs.filter((d) => {
      if (niche !== 'All' && d.niche !== niche) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        d.niche.toLowerCase().includes(q) ||
        d.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [designs, search, niche]);

  const addToCart = (design: Design) => {
    setCart((prev) => {
      const existing = prev.find((l) => l.design.id === design.id);
      if (existing) {
        return prev.map((l) =>
          l.design.id === design.id ? { ...l, qty: l.qty + 1 } : l
        );
      }
      return [...prev, { design, qty: 1 }];
    });
    setToast(`Added "${design.title}" to cart`);
    setModalDesign(null);
  };

  const changeQty = (designId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((l) =>
          l.design.id === designId ? { ...l, qty: l.qty + delta } : l
        )
        .filter((l) => l.qty > 0)
    );
  };

  const removeFromCart = (designId: string) => {
    setCart((prev) => prev.filter((l) => l.design.id !== designId));
  };

  const checkout = async (name: string, email: string) => {
    const total = cart.reduce((s, l) => s + l.qty * l.design.price_cents, 0);
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        buyer_name: name,
        buyer_email: email,
        total_cents: total,
        status: 'paid',
        payment_ref: `PP-DEMO-${Date.now()}`,
      })
      .select()
      .single();

    if (orderError || !order) throw new Error('Order insert failed');

    const { error: itemsError } = await supabase.from('order_items').insert(
      cart.map((l) => ({
        order_id: order.id,
        design_id: l.design.id,
        title: l.design.title,
        price_cents: l.design.price_cents,
        image_url: l.design.image_url,
        file_name: l.design.file_name,
      }))
    );

    if (itemsError) throw new Error('Order items insert failed');

    setCart([]);
    setCartOpen(false);
    window.localStorage.setItem('pngstore:email', email);
    setToast('Order placed! Your downloads are ready.');
    setView('orders');
  };

  const showBestsellers = !loading && !loadError && !search.trim() && niche === 'All' && bestsellers.length > 0;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <Header
        view={view}
        onNavigate={setView}
        cart={cart}
        onOpenCart={() => setCartOpen(true)}
      />

      {view === 'shop' && (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <section className="rounded-3xl bg-stone-900 px-6 py-10 text-center sm:px-10 sm:py-14">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> Premium PNG Designs
            </span>
            <h1 className="mx-auto mt-4 max-w-2xl text-3xl font-extrabold leading-tight text-white sm:text-4xl">
              Ready-to-use PNG designs for every niche
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-stone-300 sm:text-base">
              Dentistry, medical, fitness, real estate and more. Instant downloads,
              commercial license included. Previews are watermarked — purchased files ship clean.
            </p>
          </section>

          {showBestsellers && (
            <section className="mt-8">
              <div className="mb-4 flex items-center gap-2">
                <Flame className="h-5 w-5 text-amber-500" />
                <h2 className="text-lg font-extrabold text-stone-900">Bestsellers</h2>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {bestsellers.map((d) => (
                  <DesignCard
                    key={d.id}
                    design={d}
                    onOpen={setModalDesign}
                    onAdd={addToCart}
                  />
                ))}
              </div>
            </section>
          )}

          <section className="mt-8 flex flex-col gap-4">
            <SearchBar value={search} onChange={setSearch} />
            <NicheFilter
              niches={niches}
              active={niche}
              counts={counts}
              onChange={setNiche}
            />
          </section>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-24 text-stone-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-sm">Loading the catalog…</span>
            </div>
          ) : loadError ? (
            <div className="py-24 text-center">
              <p className="text-sm font-medium text-stone-600">
                We couldn't load the catalog right now.
              </p>
              <button
                onClick={loadDesigns}
                className="mt-3 rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white hover:bg-stone-700"
              >
                Try again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-24 text-center">
              <PackageSearch className="h-8 w-8 text-stone-300" />
              <p className="text-sm font-medium text-stone-600">
                No designs match your search.
              </p>
              <button
                onClick={() => {
                  setSearch('');
                  setNiche('All');
                }}
                className="text-sm font-semibold text-amber-600 underline underline-offset-2 hover:text-amber-700"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((d) => (
                <DesignCard
                  key={d.id}
                  design={d}
                  onOpen={setModalDesign}
                  onAdd={addToCart}
                />
              ))}
            </div>
          )}
        </main>
      )}

      {view === 'orders' && <OrdersView />}
      {view === 'admin' && <AdminView onDesignCreated={loadDesigns} />}

      {modalDesign && (
        <DesignModal
          design={modalDesign}
          inCart={cart.some((l) => l.design.id === modalDesign.id)}
          onClose={() => setModalDesign(null)}
          onAdd={addToCart}
        />
      )}

      <CartDrawer
        open={cartOpen}
        cart={cart}
        onClose={() => setCartOpen(false)}
        onQty={changeQty}
        onRemove={removeFromCart}
        onCheckout={checkout}
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      <footer className="border-t border-stone-200 bg-white py-8 text-center text-xs text-stone-400">
        PixelScribe — digital PNG design store. All previews are watermarked; purchased files are delivered clean.
      </footer>
    </div>
  );
}