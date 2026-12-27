import { useCallback, useEffect, useState } from 'react';
import { Design } from '@/types';
import { supabase } from '@/lib/supabase';
import { formatPrice } from '@/lib/format';
import Watermark from '@/components/Watermark';
import { Upload, Loader2, Trash2, CheckCircle2, ImagePlus, Lock, LogOut } from 'lucide-react';

export type AdminLang = 'en' | 'ar';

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

const COPY = {
  en: {
    incorrectPassword: 'Incorrect admin password.',
    chooseImage: 'Please choose an image file.',
    readError: 'Could not read that file.',
    titleRequired: 'Please give the design a title.',
    nicheRequired: 'Please choose or enter a niche.',
    priceRequired: 'Please enter a valid price.',
    previewRequired: 'Please upload a preview image (PNG).',
    saveError: 'Could not save the design. Please try again.',
    adminAccess: 'Admin Access',
    adminAccessSub: 'Enter your password to manage PNG designs.',
    passwordPlaceholder: 'Admin password',
    unlockAdmin: 'Unlock Admin',
    adminUploads: 'Admin Uploads',
    adminUploadsSub: 'Add new PNG designs to the store catalog.',
    lockAdmin: 'Lock Admin',
    designTitle: 'Design title',
    designTitlePlaceholder: 'e.g. Tooth Fairy Dental Badge',
    description: 'Description',
    descriptionPlaceholder: 'What is this design for?',
    niche: 'Niche / category',
    otherNiche: 'Other (enter below)…',
    customNichePlaceholder: 'Custom niche name',
    priceUsd: 'Price (USD)',
    tags: 'Tags (comma separated)',
    tagsPlaceholder: 'dental, tooth, badge',
    previewImage: 'Preview image (PNG)',
    imageReady: 'Image ready — click to replace',
    choosePng: 'Click to choose a PNG file',
    published: 'Design published to the store.',
    publishing: 'Publishing…',
    publishDesign: 'Publish design',
    catalog: 'Catalog',
    loading: 'Loading…',
    deleteLabel: (title: string) => `Delete ${title}`,
  },
  ar: {
    incorrectPassword: 'كلمة مرور الإدارة غير صحيحة.',
    chooseImage: 'يرجى اختيار ملف صورة.',
    readError: 'تعذرت قراءة هذا الملف.',
    titleRequired: 'يرجى إدخال عنوان للتصميم.',
    nicheRequired: 'يرجى اختيار أو إدخال مجال للتصميم.',
    priceRequired: 'يرجى إدخال سعر صحيح.',
    previewRequired: 'يرجى رفع صورة معاينة (PNG).',
    saveError: 'تعذر حفظ التصميم. يرجى المحاولة مرة أخرى.',
    adminAccess: 'دخول الإدارة',
    adminAccessSub: 'أدخل كلمة المرور لإدارة تصاميم PNG.',
    passwordPlaceholder: 'كلمة مرور الإدارة',
    unlockAdmin: 'فتح الإدارة',
    adminUploads: 'رفع التصاميم',
    adminUploadsSub: 'إضافة تصاميم PNG جديدة إلى كتالوج المتجر.',
    lockAdmin: 'قفل الإدارة',
    designTitle: 'عنوان التصميم',
    designTitlePlaceholder: 'مثال: شارة طب أسنان',
    description: 'الوصف',
    descriptionPlaceholder: 'ما الغرض من هذا التصميم؟',
    niche: 'المجال / التصنيف',
    otherNiche: 'أخرى (أدخل بالأسفل)…',
    customNichePlaceholder: 'اسم مجال مخصص',
    priceUsd: 'السعر (بالدولار)',
    tags: 'الوسوم (مفصولة بفاصلة)',
    tagsPlaceholder: 'dental, tooth, badge',
    previewImage: 'صورة المعاينة (PNG)',
    imageReady: 'الصورة جاهزة — اضغط للتغيير',
    choosePng: 'اضغط لاختيار ملف PNG',
    published: 'تم نشر التصميم في المتجر.',
    publishing: 'جاري النشر…',
    publishDesign: 'نشر التصميم',
    catalog: 'الكتالوج',
    loading: 'جاري التحميل…',
    deleteLabel: (title: string) => `حذف ${title}`,
  },
} as const;

const ADMIN_PASSCODE =
  (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined) || 'pngstore-admin';
const SESSION_KEY = 'pngstore:admin_unlocked';

export default function AdminView({
  onDesignCreated,
  lang = 'en',
}: {
  onDesignCreated: () => void;
  lang?: AdminLang;
}) {
  const t = COPY[lang];
  const isRtl = lang === 'ar';

  const [unlocked, setUnlocked] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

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

  useEffect(() => {
    if (window.sessionStorage.getItem(SESSION_KEY) === '1') {
      setUnlocked(true);
    }
  }, []);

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
    setAuthError(null);
    if (passcode === ADMIN_PASSCODE) {
      window.sessionStorage.setItem(SESSION_KEY, '1');
      setUnlocked(true);
      setPasscode('');
    } else {
      setAuthError(t.incorrectPassword);
    }
  };

  const handleLock = () => {
    window.sessionStorage.removeItem(SESSION_KEY);
    setUnlocked(false);
  };

  const effectiveNiche = niche === '__custom__' ? customNiche.trim() : niche;

  const handleUpload = async (file: File) => {
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError(t.chooseImage);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageUrl(reader.result as string);
    reader.onerror = () => setError(t.readError);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const priceNumber = Math.round(parseFloat(price) * 100);
    if (!title.trim()) return setError(t.titleRequired);
    if (!effectiveNiche) return setError(t.nicheRequired);
    if (!price.trim() || Number.isNaN(priceNumber) || priceNumber <= 0)
      return setError(t.priceRequired);
    if (!imageUrl) return setError(t.previewRequired);

    setSaving(true);
    const { error: insertError } = await supabase.from('designs').insert({
      title: title.trim(),
      description: description.trim(),
      niche: effectiveNiche,
      price_cents: priceNumber,
      image_url: imageUrl,
      tags: tags
        .split(',')
        .map((tag) => tag.trim().toLowerCase().replace(/^#/, ''))
        .filter(Boolean),
      file_name: `${title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`,
    });
    setSaving(false);

    if (insertError) {
      setError(t.saveError);
      return;
    }

    setSuccess(true);
    setTitle('');
    setDescription('');
    setPrice('');
    setImageUrl('');
    setTags('');
    setCustomNiche('');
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

  if (!unlocked) {
    return (
      <div dir={isRtl ? 'rtl' : 'ltr'} className="mx-auto max-w-md px-4 py-16">
        <form
          onSubmit={handleUnlock}
          className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-amber-400">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-stone-900">{t.adminAccess}</h1>
              <p className="text-xs text-stone-500">{t.adminAccessSub}</p>
            </div>
          </div>

          <input
            type="password"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder={t.passwordPlaceholder}
            className={inputCls}
            autoFocus
          />

          {authError && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
              {authError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-stone-900 py-2.5 text-sm font-bold text-white transition hover:bg-stone-700"
          >
            {t.unlockAdmin}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-900 text-amber-400">
            <Upload className="h-5 w-5" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900">{t.adminUploads}</h1>
            <p className="text-sm text-stone-500">{t.adminUploadsSub}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLock}
          className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-bold text-stone-700 transition hover:bg-stone-100"
        >
          <LogOut className="h-3.5 w-3.5" /> {t.lockAdmin}
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
              {t.designTitle}
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputCls}
              placeholder={t.designTitlePlaceholder}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
              {t.description}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className={inputCls}
              placeholder={t.descriptionPlaceholder}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
                {t.niche}
              </label>
              <select value={niche} onChange={(e) => setNiche(e.target.value)} className={inputCls}>
                {NICHE_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
                <option value="__custom__">{t.otherNiche}</option>
              </select>
              {niche === '__custom__' && (
                <input
                  value={customNiche}
                  onChange={(e) => setCustomNiche(e.target.value)}
                  className={`${inputCls} mt-2`}
                  placeholder={t.customNichePlaceholder}
                />
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
                {t.priceUsd}
              </label>
              <input
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={inputCls}
                placeholder="6.99"
                inputMode="decimal"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
              {t.tags}
            </label>
            <input
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className={inputCls}
              placeholder={t.tagsPlaceholder}
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-stone-500">
              {t.previewImage}
            </label>
            <label
              htmlFor="admin-upload"
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-300 bg-stone-50 px-4 py-8 text-center transition hover:border-stone-900 hover:bg-stone-100"
            >
              <ImagePlus className="h-6 w-6 text-stone-400" />
              <span className="text-sm font-medium text-stone-600">
                {imageUrl ? t.imageReady : t.choosePng}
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
              <CheckCircle2 className="h-4 w-4" /> {t.published}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 py-3 text-sm font-bold text-white transition hover:bg-stone-700 disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {saving ? t.publishing : t.publishDesign}
          </button>
        </form>

        <aside className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">
            {t.catalog} ({designs.length})
          </h2>
          {loading ? (
            <div className="flex items-center gap-2 p-6 text-stone-500">
              <Loader2 className="h-4 w-4 animate-spin" /> {t.loading}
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
                    aria-label={t.deleteLabel(d.title)}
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