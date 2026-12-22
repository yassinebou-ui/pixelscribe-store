interface NicheFilterProps {
  niches: string[];
  active: string;
  counts: Record<string, number>;
  onChange: (niche: string) => void;
}

export default function NicheFilter({ niches, active, counts, onChange }: NicheFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {['All', ...niches].map((niche) => {
        const count = niche === 'All' ? niches.reduce((s, n) => s + counts[n], 0) : counts[niche] ?? 0;
        const isActive = active === niche;
        return (
          <button
            key={niche}
            onClick={() => onChange(niche)}
            className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
              isActive
                ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                : 'border-stone-300 bg-white text-stone-700 hover:border-stone-900 hover:text-stone-900'
            }`}
          >
            {niche}
            <span
              className={`rounded-full px-1.5 text-[11px] font-semibold ${
                isActive ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
