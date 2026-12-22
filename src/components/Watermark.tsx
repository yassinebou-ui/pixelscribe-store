interface WatermarkProps {
  className?: string;
  dense?: boolean;
}

export default function Watermark({ className = '', dense = false }: WatermarkProps) {
  const text = 'PREVIEW • PNGSTORE • PREVIEW • PNGSTORE •';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <div
        className="flex flex-col justify-center gap-6 -rotate-12 -inset-8 absolute"
        style={{ opacity: dense ? 0.28 : 0.22 }}
      >
        {[0, 1, 2, 3, 4].map((row) => (
          <div
            key={row}
            className="whitespace-nowrap font-bold tracking-widest text-white"
            style={{
              fontSize: dense ? '11px' : '14px',
              textShadow: '0 1px 3px rgba(0,0,0,0.65)',
              marginLeft: row % 2 === 0 ? 0 : '-90px',
            }}
          >
            {text.repeat(3)}
          </div>
        ))}
      </div>
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className="rotate-[-18deg] rounded-md border-2 border-white/70 bg-black/35 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.25em] text-white backdrop-blur-[2px]"
          style={{ textShadow: '0 1px 4px rgba(0,0,0,0.7)' }}
        >
          Preview
        </span>
      </div>
    </div>
  );
}
