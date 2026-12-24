import { CartLine } from '@/types';
import { formatPrice } from '@/lib/format';
import Watermark from '@/components/Watermark';
import { X, Trash2, CreditCard, Lock, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

interface CartDrawerProps {
  open: boolean;
  cart: CartLine[];
  onClose: () => void;
  onQty: (designId: string, delta: number) => void;
  onRemove: (designId: string) => void;
  onCheckout: (name: string, email: string) => Promise<void>;
}

export default function CartDrawer({
  open,
  cart,
  onClose,
  onQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const total = cart.reduce((s, l) => s + l.qty * l.design.price_cents, 0);

  const handlePay = async () => {
    setError(null);
    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and email to continue.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setPlacing(true);
    try {
      await onCheckout(name.trim(), email.trim().toLowerCase());
    } catch {
      setError('Something went wrong placing your order. Please try again.');
      setPlacing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="text-lg font-bold text-stone-900">Your Cart</h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-stone-100">
              <CreditCard className="h-6 w-6 text-stone-400" />
            </div>
            <p className="text-sm font-medium text-stone-600">Your cart is empty.</p>
            <button
              onClick={onClose}
              className="rounded-full bg-stone-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-stone-700"
            >
              Browse designs
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 divide-y divide-stone-100 overflow-y-auto px-5">
              {cart.map(({ design, qty }) => (
                <div key={design.id} className="flex gap-3 py-4">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                    <img src={design.image_url} alt={design.title} className="h-full w-full object-cover" />
                    <Watermark dense />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <p className="text-sm font-semibold leading-snug text-stone-900">{design.title}</p>
                    <p className="text-xs text-stone-500">{formatPrice(design.price_cents)} each</p>
                    <div className="mt-1 flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-stone-300">
                        <button
                          onClick={() => onQty(design.id, -1)}
                          className="px-2.5 py-0.5 text-stone-600 hover:text-stone-900"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="min-w-6 text-center text-sm font-semibold">{qty}</span>
                        <button
                          onClick={() => onQty(design.id, 1)}
                          className="px-2.5 py-0.5 text-stone-600 hover:text-stone-900"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => onRemove(design.id)}
                        className="flex items-center gap-1 text-xs text-stone-400 transition hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-stone-900">
                    {formatPrice(design.price_cents * qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-stone-200 px-5 py-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-600">Subtotal</span>
                <span className="font-bold text-stone-900">{formatPrice(total)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email for downloads"
                  className="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">{error}</p>
              )}

              <button
                onClick={handlePay}
                disabled={placing}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ffc439] py-3 text-sm font-extrabold text-[#003087] shadow-sm transition hover:bg-[#f0b429] disabled:opacity-60"
              >
                {placing ? (
                  'Processing…'
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    PayPal Checkout — {formatPrice(total)}
                  </>
                )}
              </button>
              <p className="flex items-center justify-center gap-1.5 text-[11px] text-stone-400">
                <Lock className="h-3 w-3" />
                PayPal checkout requires live verification before unlocking PNG files
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}