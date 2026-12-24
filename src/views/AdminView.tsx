import { useCallback, useEffect, useState } from 'react';
import { Design } from '@/types';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/format';
import Watermark from '@/components/Watermark';
import { Upload, Loader2, Trash2, CheckCircle2, ImagePlus, Lock } from 'lucide-react';

const ADMIN_PASSWORD = '199696';

const NICHE_OPTIONS = [
  'Dentistry',
  'Medical',
  'Fitness',
  'Real Estate',
  'Food & Drink',
  'Barber Shop',
  'Photography',
  'Veterinary',
];

export default function AdminView({ onDesignCreated }: { onDesignCreated: () => void }) {
  const [unlocked, setUnlocked] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState(false);

  const [designs, setDesigns] = useState<Design[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [niche, setNiche] = useState(NICHE_OPTIONS[0]);
  const [customNiche, setCustomNiche] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [tags, setTags] = useState('');
  const [salesCount, setSalesCount] = useState('0');
  const [ratingAvg, setRatingAvg] = useState('5.0');
  const [ratingCount, setRatingCount] = useState('0');

  const loadDesigns = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase.from('designs').select('*').order('created_at', { ascending: false });
    setDesigns((data as Design[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (unlocked) {
      loadDesigns();
    }
  }, [unlocked, loadDesigns]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === ADMIN_PASSWORD) {
      setUnlocked(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 py-12">
        <form onSubmit={handleUnlock} className="w-full space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-stone-900 text-amber-400">
              <Lock className="h-6 w-6" />
            </span>
            <h1 className="mt-3 text-xl font-extrabold text-stone-900">صفحة الإدارة محمية</h1>
            <p className="mt-1 text-sm text-stone-500">أدخل كلمة المرور للوصول إلى لوحة رفع التصاميم.</p>
          </div>
          <input
            type="password"
            value={passwordInput}
            onChange={(e) => setPasswordInput(e.target.value)}
            placeholder="كلمة المرور"
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-center text-sm focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10"
          />
          {authError && (
            <p className="text-center text-sm font-medium text-rose-600">كلمة المرور غير صحيحة.</p>
          )}
          <button
            type="submit"
            className="w-full rounded-full bg-stone-900 py-2.5 text-sm font-bold text-white transition hover:bg-stone-700"
          >
            دخول
          </button>
        </form>
      </div>
    );
  }

  const effectiveNiche = niche === '__custom__' ? customNiche.trim() : niche;

  const handleUpload = async (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageUrl(reader.result as string);
    reader.onerror = () => setError('Could not read that file.');
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const priceNumber = Math.round(parseFloat(price) * 100);
    if (!title.trim()) return setError('Please give the design a title.');
    if (!effectiveNiche) return setError('Please choose or enter a niche.');
    if (!price.trim() || Number.isNaN(priceNumber) || priceNumber <= 0)
      return setError('Please enter a valid price.');
    if (!imageUrl) return setError('Please upload a preview image (PNG).');

    setSaving(true);
    const { error: insertError } = await supabase.from('designs').insert({
      title: title.trim(),
      description: description.trim(),
      niche: effectiveNiche,
      price_cents: priceNumber,
      image_url: imageUrl,
      tags: tags
        .split(',')
        .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
        .filter(Boolean),
      file_name: `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`,
      sales_count: parseInt(salesCount, 10) || 0,
      rating_avg: parseFloat(ratingAvg) || 5.0,
      rating_count: parseInt(ratingCount, 10) || 0,
    });
    setSaving(false);

    if (insertError) {
      setError('Could not save the design. Please try again.');
      return;
    }

    setSuccess(true);
    setTitle('');
    setDescription('');
    setPrice('');
    setImageUrl('');
    setTags('');
    setCustomNiche('');
    setSalesCount('0');
    setRatingAvg('5.0');
    setRatingCount('0');
    loadDesigns();
    onDesignCreated();
  };

  const handleDelete = async (id: string) => {
    await supabase.from('designs').delete().eq('id', id);
    setDesigns((prev) => prev.filter((d) => d.id !== id));
    onDesignCreated();
  };

  const inputCls =
    'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/10';

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-amber-400">
          <Upload className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">Admin Uploads</h1>
          <p className="text-sm text-stone-500">Add new PNG designs to the store catalog.</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
              Design title
            </label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder="e.g. Tooth Fairy Dental Badge" />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
              Description
            </label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className={inputCls} placeholder="What is this design for?" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
                Niche / category
              </label>
              <select value={niche} onChange={(e) => setNiche(e.target.value)} className={inputCls}>
                {NICHE_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
                <option value="__custom__">Other (enter below)…</option>
              </select>
              {niche === '__custom__' && (
                <input value={customNiche} onChange={(e) => setCustomNiche(e.target.value)} className={`${inputCls} mt-2`} placeholder="Custom niche name" />
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
                Price (USD)
              </label>
              <input value={price} onChange={(e) => setPrice(e.target.value)} className={inputCls} placeholder="6.99" inputMode="decimal" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
                Sales count
              </label>
              <input value={salesCount} onChange={(e) => setSalesCount(e.target.value)} className={inputCls} type="number" min="0" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
                Rating (1-5)
              </label>
              <input value={ratingAvg} onChange={(e) => setRatingAvg(e.target.value)} className={inputCls} type="number" min="1" max="5" step="0.1" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
                Reviews count
              </label>
              <input value={ratingCount} onChange={(e) => setRatingCount(e.target.value)} className={inputCls} type="number" min="0" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
              Tags (comma separated)
            </label>
            <input value={tags} onChange={(e) => setTags(e.target.value)} className={inputCls} placeholder="dental, tooth, badge" />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
              Preview image (PNG)
            </label>
            <label
              htmlFor="admin-upload"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 px-4 py-8 text-center transition hover:border-stone-900 hover:bg-stone-100"
            >
              <ImagePlus className="h-6 w-6 text-stone-400" />
              <span className="text-sm font-medium text-stone-600">
                {imageUrl ? 'Image ready — click to replace' : 'Click to choose a PNG file'}
              </span>
              <input
                id="admin-upload"
                type="file"
                accept="image/png,image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUpload(file);
                }}
              />
            </label>
          </div>

          {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{error}</p>}
          {success && (
            <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Design published to the store.
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 py-3 text-sm font-bold text-white transition hover:bg-stone-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {saving ? 'Publishing…' : 'Publish design'}
          </button>
        </form>

        <aside className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">
            Catalog ({designs.length})
          </h2>
          {loading ? (
            <div className="flex items-center gap-2 p-6 text-stone-500">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading…
            </div>
          ) : (
            <div className="max-h-[600px] space-y-2 overflow-y-auto pr-1">
              {designs.map((d) => (
                <div key={d.id} className="flex items-center gap-3 rounded-xl border border-stone-200 bg-white p-2.5 shadow-sm">
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                    <img src={d.image_url} alt={d.title} className="h-full w-full object-cover" />
                    <Watermark dense />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-stone-900">{d.title}</p>
                    <p className="text-xs text-stone-500">
                      {d.niche} · {formatPrice(d.price_cents)}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDelete(d.id)}
                    className="rounded-full p-2 text-stone-300 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${d.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}