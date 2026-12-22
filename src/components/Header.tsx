import { CartLine } from '@/types';
import { formatPrice } from '@/lib/format';

interface HeaderProps {
  view: 'shop' | 'orders' | 'admin';
  onNavigate: (view: 'shop' | 'orders' | 'admin') => void;
  cart: CartLine[];
  onOpenCart: () => void;
}

export default function Header({ view, onNavigate, cart, onOpenCart }: HeaderProps) {
  const cartCount = cart.reduce((sum, l) => sum + l.qty, 0);
  const cartTotal = cart.reduce((sum, l) => sum + l.qty * l.design.price_cents, 0);

  const navBtn = (target: 'shop' | 'orders' | 'admin', label: string) => (
    <button
      key={target}
      onClick={() => onNavigate(target)}
      className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
        view === target
          ? 'bg-stone-900 text-white'
          : 'text-stone-600 hover:bg-stone-200 hover:text-stone-900'
      }`}
    >
      {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          onClick={() => onNavigate('shop')}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 font-extrabold text-stone-900 shadow-sm">
            P
          </span>
          <span className="leading-tight">
            <span className="block text-base font-bold text-stone-900">PixelScribe</span>
            <span className="block text-[11px] font-medium uppercase tracking-widest text-stone-500">
              PNG Design Store
            </span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 md:flex">
          {navBtn('shop', 'Shop')}
          {navBtn('orders', 'My Orders')}
          {navBtn('admin', 'Admin Uploads')}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onOpenCart()}
            className="relative flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-stone-700"
          >
            Cart
            <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs font-bold text-stone-900">
              {formatPrice(cartTotal)}
            </span>
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <nav className="flex items-center gap-1 border-t border-stone-200 px-3 py-1.5 md:hidden">
        {navBtn('shop', 'Shop')}
        {navBtn('orders', 'Orders')}
        {navBtn('admin', 'Admin')}
      </nav>
    </header>
  );
}
