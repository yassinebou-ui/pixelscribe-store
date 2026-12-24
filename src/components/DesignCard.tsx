import { Design } from '@/types';
import { formatPrice } from '@/lib/format';
import Watermark from '@/components/Watermark';
import { Eye, Star } from 'lucide-react';

interface DesignCardProps {
  design: Design & {
    sales_count?: number;
    rating_avg?: number;
    rating_count?: number;
  };
  onOpen: (d: Design) => void;
  onAdd: (d: Design) => void;
}

export default function DesignCard({ design, onOpen, onAdd }: DesignCardProps) {
  const ratingAvg = Number(design.rating_avg ?? 5).toFixed(1);
  const ratingCount = design.rating_count ?? 0;
  const isBestseller = (design.sales_count ?? 0) >= 10;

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
        <span className="absolute left-3 top-3 rounded-full bg-stone-900/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-300 backdrop-blur">
          {design.niche}
        </span>
        {isBestseller && (
          <span className="absolute right-3 top-3 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-stone-900 shadow-sm">
            Bestseller
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-sm font-bold leading-snug text-stone-900">{design.title}</h3>
        <p className="line-clamp-2 flex-1 text-xs leading-relaxed text-stone-500">
          {design.description}
        </p>
        <div className="flex items-center gap-1.5 text-xs text-stone-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-bold text-stone-900">{ratingAvg}</span>
          <span className="text-stone-400">({ratingCount})</span>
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