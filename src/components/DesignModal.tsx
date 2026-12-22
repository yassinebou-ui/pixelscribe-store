import { Design } from '@/types';
import { formatPrice } from '@/lib/format';
import Watermark from '@/components/Watermark';
import { X, ShoppingCart, Download, ShieldCheck } from 'lucide-react';

interface DesignModalProps {
  design: Design;
  inCart: boolean;
  onClose: () => void;
  onAdd: (d: Design) => void;
}

export default function DesignModal({ design, inCart, onClose, onAdd }: DesignModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-stone-600 shadow transition hover:bg-white hover:text-stone-900"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid md:grid-cols-2">
          <div className="relative aspect-square bg-stone-100 md:rounded-l-3xl md:rounded-r-none">
            <img
              src={design.image_url}
              alt={design.title}
              className="h-full w-full object-cover md:rounded-l-3xl"
            />
            <Watermark />
            <span className="absolute bottom-3 left-3 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-stone-900">
              Watermarked preview — files ship clean
            </span>
          </div>

          <div className="flex flex-col gap-4 p-6 md:p-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                {design.niche}
              </span>
              <h2 className="mt-1 text-2xl font-extrabold leading-tight text-stone-900">
                {design.title}
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-stone-600">{design.description}</p>

            <div className="flex flex-wrap gap-2">
              {design.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-600"
                >
                  #{tag}
                </span>
              ))}
            </div>

            <ul className="space-y-2 text-sm text-stone-600">
              <li className="flex items-center gap-2">
                <Download className="h-4 w-4 text-stone-400" />
                Instant digital download — 300 DPI PNG
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-stone-400" />
                Commercial license included
              </li>
            </ul>

            <div className="mt-auto flex items-center justify-between gap-4 border-t border-stone-200 pt-4">
              <span className="text-3xl font-extrabold text-stone-900">
                {formatPrice(design.price_cents)}
              </span>
              <button
                onClick={() => onAdd(design)}
                disabled={inCart}
                className={`flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition active:scale-95 ${
                  inCart
                    ? 'cursor-default bg-stone-100 text-stone-400'
                    : 'bg-stone-900 text-white hover:bg-stone-700'
                }`}
              >
                <ShoppingCart className="h-4 w-4" />
                {inCart ? 'In cart' : 'Add to cart'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
