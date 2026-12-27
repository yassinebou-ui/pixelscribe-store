import { CartLine } from '@/types';
import { formatPrice } from '@/lib/format';
import {
  ShoppingBag,
  Store,
  ClipboardList,
  Upload,
  LayoutDashboard,
  Lock,
  Globe,
} from 'lucide-react';

export type AppView = 'home' | 'category' | 'orders' | 'upload' | 'dashboard';
export type Lang = 'ar' | 'en' | 'fr' | 'de';

interface HeaderProps {
  view: AppView;
  onNavigate: (view: AppView) => void;
  cart: CartLine[];
  onOpenCart: () => void;
  isOwner: boolean;
  ownerUnlocked: boolean;
  onLockOwner: () => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  labels: {
    homeNav: string;
    orders: string;
    upload: string;
    dashboard: string;
    lock: string;
    cart: string;
    ownerStudio: string;
    tagline: string;
  };
}

export default function Header({
  view,
  onNavigate,
  cart,
  onOpenCart,
  isOwner,
  ownerUnlocked,
  onLockOwner,
  lang,
  onChangeLang,
  labels,
}: HeaderProps) {
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const totalCents = cart.reduce((s, l) => s + l.qty * l.design.price_cents, 0);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#1C1917] bg-[#F6F1E3]/95 backdrop-blur">
      <div className="mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('home');
          }}
          className="flex items-center gap-3 text-left"
        >
          <img
            src="/nahtas-logo.png"
            alt="NAHTAS"
            className="h-14 w-auto max-w-[140px] rounded-xl border-2 border-[#1C1917] bg-[#FFFDF7] object-contain px-1.5 py-0.5"
          />
          <div>
            <p className="text-base font-black leading-none tracking-wide text-[#1C1917]">
              NAHTAS
            </p>
            <p className="mt-1 text-[10px] font-extrabold uppercase tracking-widest text-[#F0544F]">
              {labels.tagline}
            </p>
          </div>
        </a>

        <nav className="flex flex-wrap items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#1C1917] px-4 py-1.5 text-xs font-extrabold transition ${
              view === 'home'
                ? 'bg-[#F6C33B] text-[#1C1917]'
                : 'bg-[#FFFDF7] text-[#1C1917] hover:bg-[#89C997]/30'
            }`}
          >
            <Store className="h-3.5 w-3.5" /> {labels.homeNav}
          </button>

          {isOwner && (
            <>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#1C1917] px-3.5 py-1.5 text-xs font-extrabold transition ${
                  view === 'orders'
                    ? 'bg-[#F6C33B] text-[#1C1917]'
                    : 'bg-[#FFFDF7] text-[#1C1917] hover:bg-[#89C997]/30'
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" /> {labels.orders}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('upload')}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#1C1917] px-3.5 py-1.5 text-xs font-extrabold transition ${
                  view === 'upload'
                    ? 'bg-[#9B7EDE] text-white'
                    : 'bg-[#FFFDF7] text-[#1C1917] hover:bg-[#9B7EDE]/20'
                }`}
              >
                <Upload className="h-3.5 w-3.5" /> {labels.upload}
              </button>

              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 border-[#1C1917] px-3.5 py-1.5 text-xs font-extrabold transition ${
                  view === 'dashboard'
                    ? 'bg-[#9B7EDE] text-white'
                    : 'bg-[#FFFDF7] text-[#1C1917] hover:bg-[#9B7EDE]/20'
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" /> {labels.dashboard}
              </button>

              {ownerUnlocked && (
                <button
                  type="button"
                  onClick={onLockOwner}
                  className="inline-flex items-center gap-1 rounded-full border-2 border-[#1C1917] bg-[#F0544F] px-3 py-1.5 text-xs font-extrabold text-white hover:opacity-90"
                >
                  <Lock className="h-3.5 w-3.5" /> {labels.lock}
                </button>
              )}
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-full border-2 border-[#1C1917] bg-[#FFFDF7] px-2.5 py-1">
            <Globe className="h-3.5 w-3.5 text-[#1C1917]" />
            <select
              value={lang}
              onChange={(e) => onChangeLang(e.target.value as Lang)}
              aria-label="Language"
              className="cursor-pointer bg-transparent text-xs font-extrabold text-[#1C1917] outline-none"
            >
              <option value="en">EN</option>
              <option value="ar">AR</option>
              <option value="fr">FR</option>
              <option value="de">DE</option>
            </select>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-full border-2 border-[#1C1917] bg-[#1C1917] px-4 py-1.5 text-xs font-extrabold text-[#FFFDF7] transition hover:bg-[#F0544F]"
          >
            <ShoppingBag className="h-4 w-4 text-[#F6C33B]" />
            <span>{labels.cart}</span>
            <span className="rounded-full bg-[#F6C33B] px-2 py-0.5 text-[11px] font-black text-[#1C1917]">
              {count > 0 ? formatPrice(totalCents) : '$0.00'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}