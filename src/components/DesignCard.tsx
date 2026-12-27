import { Design } from '@/types';
import { formatPrice } from '@/lib/format';
import Watermark from '@/components/Watermark';
import { Eye, Star, Flame } from 'lucide-react';

interface DesignCardProps {
  design: Design;
  onOpen: (d: Design) => void;
  onAdd: (d: Design) => void;
}

export default function DesignCard({ design, onOpen, onAdd }: DesignCardProps) {
  const salesCount = design.sales_count ?? 0;
  const ratingAvg = design.rating_avg ?? 0;
  const ratingCount = design.rating_count ?? 0;
  const isBestseller = salesCount >= 10;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-lg">
      <div className="relative">
        <button
          onClick={() => onOpen(design)}
          className="relative block aspect-square w-full overflow-hidden bg-stone-100"
          aria-label={`View ${design.title}`}
        >
          <img
            src={design.image_url}
            alt={design.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          <Watermark dense />
          <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
            <Eye className="h-3 w-3" /> Quick view
          </span>
        </button>

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-stone-900/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300 backdrop-blur">
            {design.niche}
          </span>
          {isBestseller && (
            <span className="flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-stone-900 shadow-sm">
              <Flame className="h-3 w-3" /> Bestseller
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-sm font-bold leading-snug text-stone-900">{design.title}</h3>
        <p className="line-clamp-2 flex-1 text-xs leading-relaxed text-stone-500">
          {design.description}
        </p>

        <div className="flex items-center justify-between text-xs text-stone-500">
          <span className="flex items-center gap-1 font-semibold text-stone-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {ratingCount > 0 ? ratingAvg.toFixed(1) : 'New'}
            {ratingCount > 0 && <span className="text-stone-400">({ratingCount})</span>}
          </span>
          <span>{salesCount > 0 ? `${salesCount} sold` : 'PNG Digital'}</span>
        </div>

        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="text-base font-extrabold text-stone-900">
            {formatPrice(design.price_cents)}
          </span>
          <button
            onClick={() => onAdd(design)}
            className="rounded-full bg-amber-400 px-4 py-1.5 text-xs font-bold text-stone-900 transition hover:bg-amber-300 active:scale-95"
          >
            Add to cart
          </button>
        </div>
      </div>
    </article>
  );
}