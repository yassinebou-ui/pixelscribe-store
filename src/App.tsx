import { useEffect, useMemo, useState, FormEvent, ChangeEvent } from 'react';
import Header, { AppView, Lang } from './components/Header';
import { CartLine, Design, SITE_URL } from './types';
import {
  ownerService,
  OwnerOrderSummary,
  OwnerReviewItem,
} from './services/ownerService';
import {
  Search,
  ArrowLeft,
  Flame,
  Package,
  Plus,
  Minus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Upload,
  Star,
  Eye,
  EyeOff,
  PackageCheck,
  FileText,
  Download,
  X,
  Pencil,
  Check,
} from 'lucide-react';

const STORAGE_KEY = 'nahtas_cart_v1';
const LANG_KEY = 'nahtas_lang_v1';
const DIGITAL_TYPES_KEY = 'nahtas_digital_types_v1';
const SUBCATEGORIES_KEY = 'nahtas_subcategories_v1';
const ITEMS_PER_PAGE = 4;

type CategoryTab = 'all' | 'bestsellers' | 'bundles';
type DashboardTab = 'products' | 'reviews';

type OwnerOrderDetailed = OwnerOrderSummary & {
  product_id?: string;
  product_title: string;
  quantity: number;
};

type DigitalTypeOption = {
  id: string;
  label: string;
  color: string;
  image: string;
  hasSubcategory: boolean;
  measureMode: 'design' | 'paper';
};

type ProductDisclosureAnswers = {
  whoMadeIt: string;
  whatIsIt: string;
  howCreated: string;
};

type Translation = {
  banner: string;
  homeNav: string;
  orders: string;
  upload: string;
  dashboard: string;
  lock: string;
  cart: string;
  ownerStudio: string;
  tagline: string;
  aboutBadge: string;
  heroTitle: string;
  aboutText: string;
  searchPlaceholder: string;
  searchBtn: string;
  browseTitle: string;
  noProducts: string;
  backHome: string;
  allTab: string;
  bestsellers: string;
  bundlesSection: string;
  addToCart: string;
  yourCart: string;
  close: string;
  emptyCart: string;
  qty: string;
  total: string;
  prevPage: string;
  nextPage: string;
  ownerLogin: {
    title: string;
    subtitle: string;
    emailPlaceholder: string;
    passwordPlaceholder: string;
    error: string;
    submit: string;
    submitting: string;
  };
  ownerNotices: {
    productCreated: string;
    mediaUpdated: string;
    productDeleted: string;
  };
  dashboardView: {
    title: string;
    productsTab: string;
    ordersPageBtn: string;
    reviewsTab: string;
    totalPaidSales: string;
    activeProducts: string;
    avgRating: string;
    changeMedia: string;
    deleteBtn: string;
    saveBtn: string;
    hideBtn: string;
    showBtn: string;
  };
  uploadView: {
    title: string;
    mockupLabel: string;
    digitalTypeLabel: string;
    subcategoryLabel: string;
    addPlaceholder: string;
    renamePlaceholder: string;
    addBtn: string;
    renameBtn: string;
    removeBtn: string;
    hasSubcategoryLabel: string;
    titlePlaceholder: string;
    descriptionPlaceholder: string;
    tagsPlaceholder: string;
    fileLabel: string;
    dimensionsLabel: string;
    widthPlaceholder: string;
    heightPlaceholder: string;
    priceLabel: string;
    stockQtyLabel: string;
    questionsTitle: string;
    q1Label: string;
    q2Label: string;
    q3Label: string;
    selectOptionPlaceholder: string;
    submit: string;
  };
  ordersView: {
    title: string;
    totalPaidSales: string;
    totalUnitsSold: string;
  };
  categories: Record<string, { label: string; subtitle: string }>;
};

const BASE_TRANSLATION: Translation = {
  banner: 'NAHTAS Digital Store • Watermarked Previews Protected',
  homeNav: 'Home',
  orders: 'Orders',
  upload: 'Upload',
  dashboard: 'Dashboard',
  lock: 'Lock',
  cart: 'Cart',
  ownerStudio: 'Owner Studio',
  tagline: 'We Are The Design',
  aboutBadge: 'About NAHTAS',
  heroTitle: 'NAHTAS Digital Studio',
  aboutText:
    'NAHTAS specializes in high-resolution transparent PNG files (5000x5500 px, 300 DPI), planners, and crochet patterns with watermarked previews.',
  searchPlaceholder: 'Search digital products (e.g., Planners, Dentistry, Crochet...)',
  searchBtn: 'Search',
  browseTitle: 'Browse by Digital Product Type',
  noProducts: 'No matching products found yet.',
  backHome: 'Back to Home',
  allTab: 'ALL PRODUCTS',
  bestsellers: 'BESTSELLERS',
  bundlesSection: 'BUNDLES',
  addToCart: 'Add to Cart',
  yourCart: 'Your Cart',
  close: 'Close',
  emptyCart: 'Your cart is empty.',
  qty: 'Qty',
  total: 'Total',
  prevPage: 'Prev',
  nextPage: 'Next',
  ownerLogin: {
    title: 'NAHTAS Owner Access',
    subtitle: 'Enter your email and password to open the dashboard',
    emailPlaceholder: 'owner@nahtas.store',
    passwordPlaceholder: 'Password',
    error: 'Invalid email or password.',
    submit: 'Owner Sign In',
    submitting: 'Verifying...',
  },
  ownerNotices: {
    productCreated: 'Product published.',
    mediaUpdated: 'Preview updated.',
    productDeleted: 'Product deleted.',
  },
  dashboardView: {
    title: 'Dashboard',
    productsTab: 'Products',
    ordersPageBtn: 'Orders Page',
    reviewsTab: 'Reviews',
    totalPaidSales: 'Total Paid Sales',
    activeProducts: 'Active Products',
    avgRating: 'Average Rating',
    changeMedia: 'Change Image / File',
    deleteBtn: 'Delete',
    saveBtn: 'Save',
    hideBtn: 'Hide',
    showBtn: 'Show',
  },
  uploadView: {
    title: 'Upload New Product',
    mockupLabel: 'Mockup Images',
    digitalTypeLabel: 'Digital Product Type',
    subcategoryLabel: 'Product Subcategory',
    addPlaceholder: 'New option name...',
    renamePlaceholder: 'Rename selected option...',
    addBtn: 'Add',
    renameBtn: 'Rename',
    removeBtn: 'Remove',
    hasSubcategoryLabel: 'Has subcategory',
    titlePlaceholder: 'Product title',
    descriptionPlaceholder: 'Product description',
    tagsPlaceholder: 'Tags (comma separated)',
    fileLabel: 'Product File',
    dimensionsLabel: 'Product Dimensions',
    widthPlaceholder: 'Width',
    heightPlaceholder: 'Height',
    priceLabel: 'Price (USD)',
    stockQtyLabel: 'Quantity',
    questionsTitle: 'Required Product Questions',
    q1Label: 'Who made it?',
    q2Label: 'What is it?',
    q3Label: 'How is this digital content created?',
    selectOptionPlaceholder: 'Choose an option...',
    submit: 'Publish Product',
  },
  ordersView: {
    title: 'Sales & Orders Log',
    totalPaidSales: 'Total Paid Sales',
    totalUnitsSold: 'Total Units Sold',
  },
  categories: {
    Designs: { label: 'Designs', subtitle: 'Digital PNG artwork files' },
    Planners: { label: 'Planners', subtitle: 'Printable planners' },
    Crochet: { label: 'Crochet', subtitle: 'Crochet patterns' },
    'Cooking & Recipes': { label: 'Cooking & Recipes', subtitle: 'Recipe books & cards' },
  },
};

const TRANSLATIONS: Record<Lang, Translation> = {
  en: BASE_TRANSLATION,
  ar: {
    ...BASE_TRANSLATION,
    homeNav: 'الصفحة الرئيسية',
    orders: 'الطلبات',
    upload: 'رفع',
    dashboard: 'لوحة التحكم',
    lock: 'قفل',
    cart: 'السلة',
    ownerStudio: 'استوديو المالك',
    aboutBadge: 'نبذة عن NAHTAS',
    aboutText:
      'متجر NAHTAS متخصص في تصاميم PNG شفافة عالية الدقة (5000x5500 بكسل، 300 DPI) مع بلانرز وأنماط كروشيه، وجميع المعاينات محمية بعلامة مائية.',
    searchPlaceholder: 'ابحث عن منتج رقمي (Planners, Dentistry, Crochet...)',
    searchBtn: 'بحث',
    browseTitle: 'تصفح حسب نوع المنتج الرقمي',
    noProducts: 'لا توجد منتجات مطابقة حالياً.',
    backHome: 'العودة إلى الصفحة الرئيسية',
    allTab: 'كل المنتجات',
    bestsellers: 'الأكثر مبيعاً',
    bundlesSection: 'الباندلز',
    addToCart: 'أضف إلى السلة',
    yourCart: 'سلة المشتريات',
    close: 'إغلاق',
    emptyCart: 'سلتك فارغة حالياً.',
    qty: 'الكمية',
    total: 'المجموع',
    prevPage: 'السابق',
    nextPage: 'التالي',
    ownerLogin: {
      ...BASE_TRANSLATION.ownerLogin,
      subtitle: 'أدخل البريد وكلمة السر لفتح لوحة التحكم',
      passwordPlaceholder: 'كلمة السر',
      error: 'البريد الإلكتروني أو كلمة السر غير صحيحة.',
      submit: 'دخول المالك',
      submitting: 'جاري التحقق...',
    },
    ownerNotices: {
      productCreated: 'تم نشر المنتج.',
      mediaUpdated: 'تم تحديث المعاينة.',
      productDeleted: 'تم حذف المنتج.',
    },
    dashboardView: {
      ...BASE_TRANSLATION.dashboardView,
      productsTab: 'المنتجات',
      ordersPageBtn: 'صفحة المبيعات',
      reviewsTab: 'التقييمات',
      totalPaidSales: 'إجمالي المبيعات المدفوعة',
      activeProducts: 'عدد المنتجات النشطة',
      avgRating: 'متوسط التقييم',
      changeMedia: 'تغيير الصورة / الملف',
      deleteBtn: 'حذف',
      saveBtn: 'حفظ',
      hideBtn: 'إخفاء',
      showBtn: 'إظهار',
    },
    uploadView: {
      ...BASE_TRANSLATION.uploadView,
      title: 'رفع منتج جديد',
      mockupLabel: 'صور الموكاب (Mockups)',
      digitalTypeLabel: 'نوع المنتج الرقمي',
      subcategoryLabel: 'صنف المنتج',
      addPlaceholder: 'اسم خيار جديد...',
      renamePlaceholder: 'تغيير اسم الخيار المحدد...',
      addBtn: 'إضافة',
      renameBtn: 'تغيير الاسم',
      removeBtn: 'إزالة',
      hasSubcategoryLabel: 'له صنف فرعي',
      titlePlaceholder: 'عنوان المنتج',
      descriptionPlaceholder: 'وصف المنتج',
      tagsPlaceholder: 'الوسوم (مفصولة بفاصلة)',
      fileLabel: 'ملف المنتج',
      dimensionsLabel: 'قياس المنتج',
      widthPlaceholder: 'العرض',
      heightPlaceholder: 'الارتفاع',
      priceLabel: 'الثمن (USD)',
      stockQtyLabel: 'الكمية',
      questionsTitle: 'الأسئلة الثلاثة الإجبارية للمنتج',
      q1Label: 'Who made it?',
      q2Label: 'What is it?',
      q3Label: 'How is this digital content created?',
      selectOptionPlaceholder: 'Choose an option...',
      submit: 'نشر المنتج',
    },
    ordersView: {
      ...BASE_TRANSLATION.ordersView,
      title: 'سجل المبيعات والطلبات',
      totalPaidSales: 'إجمالي المبيعات المدفوعة',
      totalUnitsSold: 'إجمالي الوحدات المباعة',
    },
    categories: {
      Designs: { label: 'Designs', subtitle: 'Digital PNG artwork files' },
      Planners: { label: 'Planners', subtitle: 'Printable planners' },
      Crochet: { label: 'Crochet', subtitle: 'Crochet patterns' },
      'Cooking & Recipes': { label: 'Cooking & Recipes', subtitle: 'Recipe books & cards' },
    },
  },
  fr: {
    ...BASE_TRANSLATION,
    homeNav: 'Accueil',
    orders: 'Commandes',
    upload: 'Téléverser',
    dashboard: 'Tableau de bord',
    lock: 'Verrouiller',
    cart: 'Panier',
    addToCart: 'Ajouter au panier',
    yourCart: 'Votre panier',
    close: 'Fermer',
    emptyCart: 'Votre panier est vide.',
    total: 'Total',
  },
  de: {
    ...BASE_TRANSLATION,
    homeNav: 'Startseite',
    orders: 'Bestellungen',
    upload: 'Hochladen',
    dashboard: 'Dashboard',
    lock: 'Sperren',
    cart: 'Warenkorb',
    addToCart: 'In den Warenkorb',
    yourCart: 'Ihr Warenkorb',
    close: 'Schließen',
    emptyCart: 'Ihr Warenkorb ist leer.',
    total: 'Gesamt',
  },
};

const WHO_MADE_IT_OPTIONS = [
  'I did',
  'A member of my shop',
  'Another company or person',
] as const;

const WHAT_IS_IT_OPTIONS = [
  'A finished product',
  'A supply or tool to make things',
] as const;

const HOW_CREATED_OPTIONS = [
  'Created by me',
  'With an AI generator',
] as const;

const DEFAULT_DIGITAL_TYPES: DigitalTypeOption[] = [
  {
    id: 'Designs',
    label: 'Designs',
    color: 'bg-[#F6C33B]',
    image: '/apparel.jpg',
    hasSubcategory: true,
    measureMode: 'design',
  },
  {
    id: 'Planners',
    label: 'Planners',
    color: 'bg-[#89C997]',
    image: '/planners.jpeg',
    hasSubcategory: true,
    measureMode: 'paper',
  },
  {
    id: 'Crochet',
    label: 'Crochet',
    color: 'bg-[#9B7EDE]',
    image: '/crochet.jpeg',
    hasSubcategory: true,
    measureMode: 'paper',
  },
  {
    id: 'Cooking & Recipes',
    label: 'Cooking & Recipes',
    color: 'bg-[#F0544F]',
    image: '/cooking-recipes.jpeg',
    hasSubcategory: false,
    measureMode: 'paper',
  },
];

const DEFAULT_SUBCATEGORIES_BY_TYPE: Record<string, string[]> = {
  Designs: ['Dentistry', 'Fitness', 'Nursing', 'Pharmacy', 'Teachers'],
  Planners: ['Daily Planner', 'Habit Tracker', 'Meal Planner', 'Finance Planner'],
  Crochet: ['Animals', 'Humans', 'Home Decor', 'Accessories'],
  'Cooking & Recipes': [],
};

const DESIGN_UNITS = ['in', 'cm', 'px', 'mm'] as const;
const PAPER_SIZES = ['A4', 'US Letter', 'A5', 'Legal', 'A3'] as const;

type StoreDesign = Design & {
  category: string;
  subcategory?: string;
  preview_url: string;
  mockup_urls?: string[];
  file_size_bytes?: number;
  stock_quantity?: number;
  hidden?: boolean;
  dimensions?: {
    mode: 'design' | 'paper';
    unit: string;
    width?: string;
    height?: string;
  };
  disclosure?: ProductDisclosureAnswers;
  bestseller?: boolean;
  isBundle?: boolean;
  delivery_key?: string;
};

const INITIAL_DESIGNS: StoreDesign[] = [
  {
    id: 'demo-1',
    title: 'Dentistry Studio PNG Graphic',
    description: 'Dentistry Studio PNG Graphic',
    category: 'Designs',
    subcategory: 'Dentistry',
    niche: 'Dentistry',
    price_cents: 699,
    preview_url: '/apparel.jpg',
    mockup_urls: ['/apparel.jpg'],
    image_url: '/apparel.jpg',
    file_name: 'demo-1.png',
    file_size_bytes: 4_850_000,
    stock_quantity: 99,
    hidden: false,
    dimensions: { mode: 'design', unit: 'in', width: '16.6', height: '18.3' },
    disclosure: {
      whoMadeIt: 'I did',
      whatIsIt: 'A finished product',
      howCreated: 'Created by me',
    },
    delivery_key: 'private/designs/demo-1.png',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['dental', 'png', 'studio'],
  },
  {
    id: 'demo-2',
    title: 'Daily Wellness & Habit Planner',
    description: 'Daily Wellness & Habit Planner',
    category: 'Planners',
    subcategory: 'Habit Tracker',
    niche: 'Habit Tracker',
    price_cents: 899,
    preview_url: '/planners.jpeg',
    mockup_urls: ['/planners.jpeg'],
    image_url: '/planners.jpeg',
    file_name: 'demo-2.pdf',
    file_size_bytes: 3_120_000,
    stock_quantity: 99,
    hidden: false,
    dimensions: { mode: 'paper', unit: 'A4' },
    disclosure: {
      whoMadeIt: 'I did',
      whatIsIt: 'A finished product',
      howCreated: 'Created by me',
    },
    delivery_key: 'private/planners/demo-2.pdf',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['planner', 'printable', 'habits'],
  },
  {
    id: 'demo-4',
    title: 'Mediterranean Kitchen Recipe Book',
    description: 'Mediterranean Kitchen Recipe Book',
    category: 'Cooking & Recipes',
    niche: 'Cooking & Recipes',
    price_cents: 599,
    preview_url: '/cooking-recipes.jpeg',
    mockup_urls: ['/cooking-recipes.jpeg'],
    image_url: '/cooking-recipes.jpeg',
    file_name: 'demo-4.pdf',
    file_size_bytes: 6_400_000,
    stock_quantity: 99,
    hidden: false,
    dimensions: { mode: 'paper', unit: 'US Letter' },
    disclosure: {
      whoMadeIt: 'I did',
      whatIsIt: 'A finished product',
      howCreated: 'Created by me',
    },
    delivery_key: 'private/recipes/demo-4.pdf',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['recipes', 'kitchen', 'book'],
  },
  {
    id: 'demo-5',
    title: 'Cozy Crochet Pattern Guide',
    description: 'Cozy Crochet Pattern Guide',
    category: 'Crochet',
    subcategory: 'Home Decor',
    niche: 'Home Decor',
    price_cents: 799,
    preview_url: '/crochet.jpeg',
    mockup_urls: ['/crochet.jpeg'],
    image_url: '/crochet.jpeg',
    file_name: 'demo-5.pdf',
    file_size_bytes: 2_750_000,
    stock_quantity: 99,
    hidden: false,
    dimensions: { mode: 'paper', unit: 'A4' },
    disclosure: {
      whoMadeIt: 'I did',
      whatIsIt: 'A supply or tool to make things',
      howCreated: 'Created by me',
    },
    delivery_key: 'private/crochet/demo-5.pdf',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['crochet', 'yarn', 'guide'],
  },
];

const INITIAL_ORDERS: OwnerOrderDetailed[] = [
  {
    id: 'ORD-101',
    product_id: 'demo-1',
    customer_email: 'buyer1@example.com',
    product_title: 'Dentistry Studio PNG Graphic',
    quantity: 3,
    total_cents: 2097,
    status: 'paid',
    created_at: '2026-12-20T14:20:00.000Z',
    items_count: 3,
  },
];

const INITIAL_REVIEWS: OwnerReviewItem[] = [
  {
    id: 'rev-1',
    design_id: 'demo-1',
    author_name: 'Dr. Sarah',
    rating: 5,
    comment: 'Clean transparent PNG and crisp print quality.',
    created_at: '2026-12-21T10:00:00.000Z',
  },
];

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 kb';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} kb`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatMoney(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

function normalizeDigitalTypes(raw: DigitalTypeOption[]): DigitalTypeOption[] {
  const mapped = raw.map((item) => {
    if (item.id === 'Apparel PNG') {
      return { ...item, id: 'Designs', label: 'Designs' };
    }
    return item;
  });
  const deduped: DigitalTypeOption[] = [];
  const seen = new Set<string>();
  for (const item of mapped) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    deduped.push(item);
  }
  return deduped.length > 0 ? deduped : DEFAULT_DIGITAL_TYPES;
}

function normalizeSubcategories(raw: Record<string, string[]>): Record<string, string[]> {
  const next: Record<string, string[]> = { ...DEFAULT_SUBCATEGORIES_BY_TYPE };
  for (const [key, value] of Object.entries(raw)) {
    const targetKey = key === 'Apparel PNG' ? 'Designs' : key;
    next[targetKey] = [...new Set([...(next[targetKey] ?? []), ...value])];
  }
  return next;
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY) as Lang | null;
      if (saved === 'ar' || saved === 'en' || saved === 'fr' || saved === 'de') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'en';
  });

  const t = TRANSLATIONS[lang];
  const isRtl = lang === 'ar';

  const [digitalTypes, setDigitalTypes] = useState<DigitalTypeOption[]>(() => {
    try {
      const raw = localStorage.getItem(DIGITAL_TYPES_KEY);
      if (!raw) return DEFAULT_DIGITAL_TYPES;
      const parsed = JSON.parse(raw) as DigitalTypeOption[];
      return Array.isArray(parsed) && parsed.length > 0
        ? normalizeDigitalTypes(parsed)
        : DEFAULT_DIGITAL_TYPES;
    } catch {
      return DEFAULT_DIGITAL_TYPES;
    }
  });

  const [subcategoriesByType, setSubcategoriesByType] = useState<Record<string, string[]>>(() => {
    try {
      const raw = localStorage.getItem(SUBCATEGORIES_KEY);
      if (!raw) return DEFAULT_SUBCATEGORIES_BY_TYPE;
      return normalizeSubcategories(JSON.parse(raw) as Record<string, string[]>);
    } catch {
      return DEFAULT_SUBCATEGORIES_BY_TYPE;
    }
  });

  const [designs, setDesigns] = useState<StoreDesign[]>(INITIAL_DESIGNS);
  const [orders] = useState<OwnerOrderDetailed[]>(INITIAL_ORDERS);
  const [reviews] = useState<OwnerReviewItem[]>(INITIAL_REVIEWS);

  const [view, setView] = useState<AppView>('home');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('products');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<CategoryTab>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [cart, setCart] = useState<CartLine[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartLine[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  const [ownerUnlocked, setOwnerUnlocked] = useState<boolean>(
    () => ownerService.getSession().unlocked
  );
  const [ownerEmail, setOwnerEmail] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [mockupFiles, setMockupFiles] = useState<File[]>([]);
  const [mockupUrls, setMockupUrls] = useState<string[]>([]);
  const [newDigitalType, setNewDigitalType] = useState('Designs');
  const [newSubcategory, setNewSubcategory] = useState('Dentistry');

  const [typeManagerOpen, setTypeManagerOpen] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeHasSub, setNewTypeHasSub] = useState(true);
  const [newTypeMeasure, setNewTypeMeasure] = useState<'design' | 'paper'>('design');
  const [renameTypeName, setRenameTypeName] = useState('Designs');

  const [subManagerOpen, setSubManagerOpen] = useState(false);
  const [newSubName, setNewSubName] = useState('');
  const [renameSubName, setRenameSubName] = useState('Dentistry');

  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTags, setNewTags] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null);

  const [measureWidth, setMeasureWidth] = useState('');
  const [measureHeight, setMeasureHeight] = useState('');
  const [measureUnit, setMeasureUnit] = useState<string>(DESIGN_UNITS[0]);
  const [paperSize, setPaperSize] = useState<string>(PAPER_SIZES[0]);

  const [newPrice, setNewPrice] = useState('6.99');
  const [newStockQty, setNewStockQty] = useState('1');

  const [whoMadeIt, setWhoMadeIt] = useState('');
  const [whatIsIt, setWhatIsIt] = useState('');
  const [howCreated, setHowCreated] = useState('');

  const [ownerNotice, setOwnerNotice] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPreviewUrl, setEditPreviewUrl] = useState('');
  const [editFileName, setEditFileName] = useState('');
  const [editDeliveryKey, setEditDeliveryKey] = useState('');

  const activeTypeConfig = useMemo(
    () => digitalTypes.find((d) => d.id === newDigitalType) ?? digitalTypes[0],
    [digitalTypes, newDigitalType]
  );

  const availableSubcategories = useMemo(
    () => subcategoriesByType[newDigitalType] ?? [],
    [subcategoriesByType, newDigitalType]
  );

  useEffect(() => {
    setRenameTypeName(activeTypeConfig?.label ?? '');
  }, [activeTypeConfig]);

  useEffect(() => {
    setRenameSubName(newSubcategory);
  }, [newSubcategory]);

  const isOwnerLink = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('owner') === '1';
  }, []);

  const showOwnerLogin = isOwnerLink && !ownerUnlocked;

  const soldUnitsByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const order of orders) {
      if (order.status !== 'paid') continue;
      const key = order.product_id || order.product_title;
      map.set(key, (map.get(key) ?? 0) + order.quantity);
    }
    return map;
  }, [orders]);

  const enrichedDesigns = useMemo<StoreDesign[]>(() => {
    return designs.map((item) => {
      const sold =
        (soldUnitsByProduct.get(item.id) ?? 0) +
        (soldUnitsByProduct.get(item.title) ?? 0);
      return {
        ...item,
        bestseller: sold > 0,
      };
    });
  }, [designs, soldUnitsByProduct]);

  useEffect(() => {
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang, isRtl]);

  useEffect(() => {
    try {
      localStorage.setItem(DIGITAL_TYPES_KEY, JSON.stringify(digitalTypes));
    } catch {
      // ignore
    }
  }, [digitalTypes]);

  useEffect(() => {
    try {
      localStorage.setItem(SUBCATEGORIES_KEY, JSON.stringify(subcategoriesByType));
    } catch {
      // ignore
    }
  }, [subcategoriesByType]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    if (!ownerUnlocked && (view === 'orders' || view === 'upload' || view === 'dashboard')) {
      setView('home');
    }
  }, [ownerUnlocked, view]);

  useEffect(() => {
    return () => {
      mockupUrls.forEach((url) => {
        if (url.startsWith('blob:')) URL.revokeObjectURL(url);
      });
    };
  }, [mockupUrls]);

  useEffect(() => {
    return () => {
      if (uploadedFileUrl && uploadedFileUrl.startsWith('blob:')) {
        URL.revokeObjectURL(uploadedFileUrl);
      }
    };
  }, [uploadedFileUrl]);

  const handleNavigate = (target: AppView) => {
    if (target === 'home') {
      setSelectedCategory(null);
      setActiveTab('all');
      setCurrentPage(1);
      setActiveQuery('');
      setSearchInput('');
    }
    if (target === 'dashboard') {
      setDashboardTab('products');
    }
    setOwnerNotice('');
    setView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCategory = (category: string, tab: CategoryTab = 'all') => {
    setSelectedCategory(category);
    setActiveTab(tab);
    setCurrentPage(1);
    setActiveQuery('');
    setSearchInput('');
    setView('category');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) return;
    setActiveQuery(q);
    setSelectedCategory(null);
    setActiveTab('all');
    setCurrentPage(1);
    setView('category');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUnlockOwner = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setPasswordError('');
    try {
      const session = await ownerService.loginOwner(ownerEmail, passwordInput);
      setOwnerUnlocked(session.unlocked);
      setOwnerEmail('');
      setPasswordInput('');
      setDashboardTab('products');
      setView('dashboard');
    } catch {
      setPasswordError(t.ownerLogin.error);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLockOwner = () => {
    ownerService.logoutOwner();
    setOwnerUnlocked(false);
    setView('home');
  };

  const handleMockupFilesChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    mockupUrls.forEach((url) => {
      if (url.startsWith('blob:')) URL.revokeObjectURL(url);
    });
    setMockupFiles(files);
    setMockupUrls(files.map((f) => URL.createObjectURL(f)));
  };

  const handleProductFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (uploadedFileUrl && uploadedFileUrl.startsWith('blob:')) {
      URL.revokeObjectURL(uploadedFileUrl);
    }
    setUploadedFile(file);
    setUploadedFileUrl(file ? URL.createObjectURL(file) : null);
  };

  const handleRemoveUploadedFile = () => {
    if (uploadedFileUrl && uploadedFileUrl.startsWith('blob:')) {
      URL.revokeObjectURL(uploadedFileUrl);
    }
    setUploadedFile(null);
    setUploadedFileUrl(null);
  };

  const handleAddDigitalType = () => {
    const trimmed = newTypeName.trim();
    if (!trimmed) return;
    const exists = digitalTypes.some(
      (d) =>
        d.id.toLowerCase() === trimmed.toLowerCase() ||
        d.label.toLowerCase() === trimmed.toLowerCase()
    );
    if (!exists) {
      const created: DigitalTypeOption = {
        id: trimmed,
        label: trimmed,
        color: 'bg-[#F6C33B]',
        image: '/apparel.jpg',
        hasSubcategory: newTypeHasSub,
        measureMode: newTypeMeasure,
      };
      setDigitalTypes((prev) => [...prev, created]);
      setSubcategoriesByType((prev) => ({
        ...prev,
        [trimmed]: prev[trimmed] ?? [],
      }));
    }
    setNewDigitalType(trimmed);
    setNewSubcategory('');
    setNewTypeName('');
  };

  const handleRenameDigitalType = () => {
    const trimmed = renameTypeName.trim();
    if (!trimmed || !activeTypeConfig) return;
    const oldId = activeTypeConfig.id;

    setDigitalTypes((prev) =>
      prev.map((d) => (d.id === oldId ? { ...d, id: trimmed, label: trimmed } : d))
    );

    setSubcategoriesByType((prev) => {
      const next = { ...prev };
      const subs = next[oldId] ?? [];
      delete next[oldId];
      next[trimmed] = [...new Set([...(next[trimmed] ?? []), ...subs])];
      return next;
    });

    setDesigns((prev) =>
      prev.map((item) => (item.category === oldId ? { ...item, category: trimmed } : item))
    );

    setNewDigitalType(trimmed);
  };

  const handleRemoveDigitalType = () => {
    if (digitalTypes.length <= 1 || !activeTypeConfig) return;
    const targetId = activeTypeConfig.id;
    const remaining = digitalTypes.filter((d) => d.id !== targetId);
    setDigitalTypes(remaining);

    setSubcategoriesByType((prev) => {
      const next = { ...prev };
      delete next[targetId];
      return next;
    });

    const fallback = remaining[0];
    setNewDigitalType(fallback.id);
    setNewSubcategory((subcategoriesByType[fallback.id] ?? [])[0] ?? '');
  };

  const handleAddSubcategory = () => {
    const trimmed = newSubName.trim();
    if (!trimmed || !activeTypeConfig) return;
    setSubcategoriesByType((prev) => {
      const current = prev[activeTypeConfig.id] ?? [];
      if (current.includes(trimmed)) return prev;
      return {
        ...prev,
        [activeTypeConfig.id]: [...current, trimmed],
      };
    });
    setNewSubcategory(trimmed);
    setNewSubName('');
  };

  const handleRenameSubcategory = () => {
    const trimmed = renameSubName.trim();
    if (!trimmed || !newSubcategory || !activeTypeConfig) return;
    const oldSub = newSubcategory;

    setSubcategoriesByType((prev) => {
      const current = prev[activeTypeConfig.id] ?? [];
      const updated = current.map((s) => (s === oldSub ? trimmed : s));
      return {
        ...prev,
        [activeTypeConfig.id]: [...new Set(updated)],
      };
    });

    setDesigns((prev) =>
      prev.map((item) =>
        item.category === activeTypeConfig.id && item.subcategory === oldSub
          ? { ...item, subcategory: trimmed, niche: trimmed }
          : item
      )
    );

    setNewSubcategory(trimmed);
  };

  const handleRemoveSubcategory = () => {
    if (!newSubcategory || !activeTypeConfig) return;
    const targetSub = newSubcategory;
    const current = subcategoriesByType[activeTypeConfig.id] ?? [];
    const remaining = current.filter((s) => s !== targetSub);

    setSubcategoriesByType((prev) => ({
      ...prev,
      [activeTypeConfig.id]: remaining,
    }));

    setNewSubcategory(remaining[0] ?? '');
  };

  const handleCreateProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTitle.trim() || !uploadedFile || !whoMadeIt || !whatIsIt || !howCreated) return;

    const primaryPreview = mockupUrls[0] || activeTypeConfig?.image || '/apparel.jpg';
    const priceCents = Math.max(1, Math.round(Number(newPrice || 0) * 100));
    const parsedTags = newTags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
    const chosenSubcategory = activeTypeConfig?.hasSubcategory ? newSubcategory : '';
    const deliveryKey = `private/${newDigitalType.toLowerCase().replace(/\s+/g, '-')}/${uploadedFile.name}`;

    const dimensions =
      activeTypeConfig?.measureMode === 'design'
        ? {
            mode: 'design' as const,
            unit: measureUnit,
            width: measureWidth.trim() || undefined,
            height: measureHeight.trim() || undefined,
          }
        : {
            mode: 'paper' as const,
            unit: paperSize,
          };

    const createdBase: Omit<Design, 'id' | 'created_at'> = {
      title: newTitle.trim(),
      description: newDescription.trim() || newTitle.trim(),
      niche: chosenSubcategory || newDigitalType,
      price_cents: priceCents,
      image_url: primaryPreview,
      file_name: uploadedFile.name,
      tags: parsedTags.length ? parsedTags : [newDigitalType.toLowerCase()],
    };

    const nextList = await ownerService.createDesign(designs, createdBase);
    const enriched: StoreDesign[] = nextList.map((item, idx) =>
      idx === 0
        ? {
            ...item,
            category: newDigitalType,
            subcategory: chosenSubcategory,
            preview_url: primaryPreview,
            mockup_urls: mockupUrls.length ? mockupUrls : [primaryPreview],
            file_size_bytes: uploadedFile.size,
            stock_quantity: Math.max(1, Number(newStockQty) || 1),
            hidden: false,
            dimensions,
            disclosure: { whoMadeIt, whatIsIt, howCreated },
            delivery_key: deliveryKey,
          }
        : (item as StoreDesign)
    );

    setDesigns(enriched);
    setNewTitle('');
    setNewDescription('');
    setNewTags('');
    setMockupFiles([]);
    setMockupUrls([]);
    handleRemoveUploadedFile();
    setMeasureWidth('');
    setMeasureHeight('');
    setNewPrice('6.99');
    setNewStockQty('1');
    setWhoMadeIt('');
    setWhatIsIt('');
    setHowCreated('');
    setOwnerNotice(t.ownerNotices.productCreated);
    setDashboardTab('products');
    setView('dashboard');
  };

  const handleAddToCart = (design: Design) => {
    setCart((prev) => {
      const existing = prev.find((line) => line.design.id === design.id);
      if (existing) {
        return prev.map((line) =>
          line.design.id === design.id ? { ...line, qty: line.qty + 1 } : line
        );
      }
      return [...prev, { design, qty: 1 }];
    });
    setCartOpen(true);
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((line) => (line.design.id === id ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0)
    );
  };

  const handleRemoveFromCart = (id: string) => {
    setCart((prev) => prev.filter((line) => line.design.id !== id));
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, line) => sum + line.qty, 0),
    [cart]
  );

  const cartTotalCents = useMemo(
    () => cart.reduce((sum, line) => sum + line.design.price_cents * line.qty, 0),
    [cart]
  );

  const visibleDesigns = useMemo(
    () => enrichedDesigns.filter((item) => !item.hidden),
    [enrichedDesigns]
  );

  const filteredDesigns = useMemo(() => {
    return visibleDesigns.filter((item) => {
      if (selectedCategory && item.category !== selectedCategory) return false;
      if (activeTab === 'bestsellers' && !item.bestseller) return false;
      if (activeTab === 'bundles' && !item.isBundle) return false;
      if (activeQuery) {
        const q = activeQuery.toLowerCase();
        const hay = `${item.title} ${item.description} ${item.category} ${item.subcategory ?? ''} ${item.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visibleDesigns, selectedCategory, activeTab, activeQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredDesigns.length / ITEMS_PER_PAGE));
  const paginatedDesigns = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredDesigns.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredDesigns, currentPage]);

  const totalPaidSalesCents = useMemo(
    () => orders.filter((o) => o.status === 'paid').reduce((sum, o) => sum + o.total_cents, 0),
    [orders]
  );

  const totalUnitsSold = useMemo(
    () => orders.filter((o) => o.status === 'paid').reduce((sum, o) => sum + o.quantity, 0),
    [orders]
  );

  const avgRating = useMemo(() => {
    if (!reviews.length) return '0.0';
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    return avg.toFixed(1);
  }, [reviews]);

  const startEditMedia = (item: StoreDesign) => {
    setEditingId(item.id);
    setEditPreviewUrl(item.preview_url || item.image_url);
    setEditFileName(item.file_name);
    setEditDeliveryKey(item.delivery_key || '');
  };

  const saveEditMedia = (id: string) => {
    setDesigns((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              preview_url: editPreviewUrl || item.preview_url,
              image_url: editPreviewUrl || item.image_url,
              file_name: editFileName || item.file_name,
              delivery_key: editDeliveryKey || item.delivery_key,
            }
          : item
      )
    );
    setEditingId(null);
    setOwnerNotice(t.ownerNotices.mediaUpdated);
  };

  const toggleHideProduct = (id: string) => {
    setDesigns((prev) =>
      prev.map((item) => (item.id === id ? { ...item, hidden: !item.hidden } : item))
    );
  };

  const deleteProduct = (id: string) => {
    setDesigns((prev) => prev.filter((item) => item.id !== id));
    setOwnerNotice(t.ownerNotices.productDeleted);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900">
      <div className="bg-amber-400 px-4 py-2 text-center text-xs font-bold tracking-wide text-stone-950">
        {t.banner}
      </div>

      <Header
        view={view}
        lang={lang}
        onLangChange={setLang}
        onNavigate={handleNavigate}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        ownerUnlocked={ownerUnlocked}
        onLockOwner={handleLockOwner}
        labels={{
          home: t.homeNav,
          orders: t.orders,
          upload: t.upload,
          dashboard: t.dashboard,
          lock: t.lock,
          cart: t.cart,
        }}
      />

      {showOwnerLogin ? (
        <main className="mx-auto max-w-md px-4 py-16">
          <form
            onSubmit={handleUnlockOwner}
            className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm"
          >
            <h1 className="text-2xl font-black text-stone-900">{t.ownerLogin.title}</h1>
            <p className="mt-2 text-sm text-stone-600">{t.ownerLogin.subtitle}</p>
            <div className="mt-6 space-y-4">
              <input
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder={t.ownerLogin.emailPlaceholder}
                required
                className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm"
              />
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={t.ownerLogin.passwordPlaceholder}
                required
                className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm"
              />
              {passwordError && (
                <p className="text-sm font-medium text-red-600">{passwordError}</p>
              )}
              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full rounded-xl bg-stone-900 px-4 py-3 text-sm font-bold text-white hover:bg-stone-800 disabled:opacity-60"
              >
                {isLoggingIn ? t.ownerLogin.submitting : t.ownerLogin.submit}
              </button>
            </div>
          </form>
        </main>
      ) : (
        <main className="mx-auto max-w-6xl px-4 py-10">
          {ownerNotice && (
            <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
              {ownerNotice}
            </div>
          )}

          {view === 'home' && (
            <>
              <section className="rounded-3xl border border-stone-200 bg-white p-8 shadow-sm md:p-12">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                  <span className="rounded-full bg-amber-100 px-3 py-1">{t.aboutBadge}</span>
                  <span className="rounded-full bg-stone-100 px-3 py-1 text-stone-700">
                    {t.tagline}
                  </span>
                </div>
                <h1 className="mt-4 text-3xl font-black tracking-tight text-stone-950 md:text-5xl">
                  {t.heroTitle}
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-600">
                  {t.aboutText}
                </p>

                <form
                  onSubmit={handleSearchSubmit}
                  className="mt-6 flex flex-col gap-3 sm:flex-row"
                >
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-stone-400" />
                    <input
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full rounded-xl border border-stone-300 py-3 pr-4 pl-11 text-sm focus:border-stone-900 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-stone-900 px-6 py-3 text-sm font-bold text-white hover:bg-stone-800"
                  >
                    {t.searchBtn}
                  </button>
                </form>
              </section>

              <section className="mt-12">
                <h2 className="text-2xl font-black text-stone-900">{t.browseTitle}</h2>
                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {digitalTypes.map((type) => {
                    const meta = t.categories[type.id];
                    return (
                      <button
                        key={type.id}
                        type="button"
                        onClick={() => openCategory(type.id)}
                        className="group overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                      >
                        <div className={`h-40 w-full overflow-hidden ${type.color}`}>
                          <img
                            src={type.image}
                            alt={meta?.label ?? type.label}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-4">
                          <h3 className="text-lg font-extrabold text-stone-900">
                            {meta?.label ?? type.label}
                          </h3>
                          <p className="mt-1 text-xs text-stone-600">
                            {meta?.subtitle ?? ''}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="mt-12">
                <div className="flex items-center gap-2">
                  <Flame className="h-5 w-5 text-amber-500" />
                  <h2 className="text-2xl font-black text-stone-900">{t.bestsellers}</h2>
                </div>
                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {visibleDesigns.slice(0, 4).map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
                    >
                      <img
                        src={item.preview_url || item.image_url}
                        alt={item.title}
                        className="h-48 w-full object-cover"
                      />
                      <div className="flex flex-1 flex-col p-4">
                        <span className="text-xs font-bold uppercase text-amber-700">
                          {item.category}
                        </span>
                        <h3 className="mt-1 text-sm font-extrabold text-stone-900">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs text-stone-500">
                          {formatFileSize(item.file_size_bytes)} • {item.file_name}
                        </p>
                        <div className="mt-auto flex items-center justify-between pt-4">
                          <span className="text-base font-black text-stone-950">
                            {formatMoney(item.price_cents)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddToCart(item)}
                            className="rounded-lg bg-stone-900 px-3 py-2 text-xs font-bold text-white hover:bg-stone-800"
                          >
                            {t.addToCart}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </>
          )}

          {view === 'category' && (
            <section>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() => handleNavigate('home')}
                    className="inline-flex items-center gap-2 text-sm font-bold text-stone-700 hover:text-stone-950"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    {t.backHome}
                  </button>
                  <h1 className="mt-2 text-3xl font-black text-stone-950">
                    {activeQuery ? `"${activeQuery}"` : selectedCategory ?? t.allTab}
                  </h1>
                </div>

                <div className="flex items-center gap-2">
                  {(['all', 'bestsellers', 'bundles'] as CategoryTab[]).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab);
                        setCurrentPage(1);
                      }}
                      className={`rounded-xl px-4 py-2 text-xs font-bold ${
                        activeTab === tab
                          ? 'bg-stone-900 text-white'
                          : 'border border-stone-300 bg-white text-stone-700'
                      }`}
                    >
                      {tab === 'all'
                        ? t.allTab
                        : tab === 'bestsellers'
                        ? t.bestsellers
                        : t.bundlesSection}
                    </button>
                  ))}
                </div>
              </div>

              {paginatedDesigns.length === 0 ? (
                <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-12 text-center text-sm text-stone-600">
                  {t.noProducts}
                </div>
              ) : (
                <>
                  <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {paginatedDesigns.map((item) => (
                      <article
                        key={item.id}
                        className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
                      >
                        <img
                          src={item.preview_url || item.image_url}
                          alt={item.title}
                          className="h-48 w-full object-cover"
                        />
                        <div className="flex flex-1 flex-col p-4">
                          <h3 className="text-sm font-extrabold text-stone-900">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-xs text-stone-500">
                            {item.category} {item.subcategory ? `• ${item.subcategory}` : ''}
                          </p>
                          <div className="mt-auto flex items-center justify-between pt-4">
                            <span className="text-base font-black text-stone-950">
                              {formatMoney(item.price_cents)}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleAddToCart(item)}
                              className="rounded-lg bg-stone-900 px-3 py-2 text-xs font-bold text-white hover:bg-stone-800"
                            >
                              {t.addToCart}
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  <div className="mt-8 flex items-center justify-center gap-4">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-bold disabled:opacity-40"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      {t.prevPage}
                    </button>
                    <span className="text-sm font-bold text-stone-700">
                      {currentPage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                      className="inline-flex items-center gap-1 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-bold disabled:opacity-40"
                    >
                      {t.nextPage}
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </>
              )}
            </section>
          )}

          {view === 'dashboard' && ownerUnlocked && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="text-3xl font-black text-stone-950">
                  {t.ownerStudio} — {t.dashboardView.title}
                </h1>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setDashboardTab('products')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${
                      dashboardTab === 'products'
                        ? 'bg-stone-900 text-white'
                        : 'border border-stone-300 bg-white text-stone-800'
                    }`}
                  >
                    <LayoutGrid className="h-4 w-4" />
                    {t.dashboardView.productsTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDashboardTab('reviews')}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold ${
                      dashboardTab === 'reviews'
                        ? 'bg-stone-900 text-white'
                        : 'border border-stone-300 bg-white text-stone-800'
                    }`}
                  >
                    <Star className="h-4 w-4" />
                    {t.dashboardView.reviewsTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('orders')}
                    className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-800"
                  >
                    <PackageCheck className="h-4 w-4" />
                    {t.dashboardView.ordersPageBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('upload')}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-stone-950"
                  >
                    <Upload className="h-4 w-4" />
                    {t.upload}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-bold text-stone-500">
                    {t.dashboardView.totalPaidSales}
                  </p>
                  <p className="mt-2 text-2xl font-black text-stone-950">
                    {formatMoney(totalPaidSalesCents)}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-bold text-stone-500">
                    {t.dashboardView.activeProducts}
                  </p>
                  <p className="mt-2 text-2xl font-black text-stone-950">
                    {visibleDesigns.length}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-bold text-stone-500">
                    {t.dashboardView.avgRating}
                  </p>
                  <p className="mt-2 text-2xl font-black text-stone-950">{avgRating}</p>
                </div>
              </div>

              {dashboardTab === 'products' ? (
                <div className="space-y-4">
                  {designs.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                          <img
                            src={item.preview_url || item.image_url}
                            alt={item.title}
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                          <div>
                            <h3 className="font-extrabold text-stone-900">{item.title}</h3>
                            <p className="text-xs text-stone-500">
                              {item.category} • {formatMoney(item.price_cents)} • {item.file_name}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => startEditMedia(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-bold"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            {t.dashboardView.changeMedia}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleHideProduct(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-bold"
                          >
                            {item.hidden ? (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                {t.dashboardView.showBtn}
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                {t.dashboardView.hideBtn}
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(item.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {t.dashboardView.deleteBtn}
                          </button>
                        </div>
                      </div>

                      {editingId === item.id && (
                        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-stone-100 pt-4 sm:grid-cols-3">
                          <input
                            type="text"
                            value={editPreviewUrl}
                            onChange={(e) => setEditPreviewUrl(e.target.value)}
                            placeholder="Preview URL"
                            className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                          />
                          <input
                            type="text"
                            value={editFileName}
                            onChange={(e) => setEditFileName(e.target.value)}
                            placeholder="File name"
                            className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={editDeliveryKey}
                              onChange={(e) => setEditDeliveryKey(e.target.value)}
                              placeholder="Delivery key"
                              className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => saveEditMedia(item.id)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white"
                            >
                              <Check className="h-3.5 w-3.5" />
                              {t.dashboardView.saveBtn}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-stone-200 bg-white p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">{rev.author_name}</span>
                        <span className="text-xs font-bold text-amber-600">
                          {rev.rating} / 5
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-stone-600">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {view === 'upload' && ownerUnlocked && (
            <form
              onSubmit={handleCreateProduct}
              className="space-y-6 rounded-3xl border border-stone-200 bg-white p-8 shadow-sm"
            >
              <h1 className="text-2xl font-black text-stone-950">{t.uploadView.title}</h1>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-stone-700">
                    {t.uploadView.mockupLabel}
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleMockupFilesChange}
                    className="mt-2 block w-full text-xs"
                  />
                  {mockupFiles.length > 0 && (
                    <p className="mt-1 text-xs text-stone-500">
                      {mockupFiles.map((f) => f.name).join(', ')}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700">
                    {t.uploadView.fileLabel}
                  </label>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="file"
                      onChange={handleProductFileChange}
                      className="block w-full text-xs"
                      required
                    />
                    {uploadedFile && (
                      <button
                        type="button"
                        onClick={handleRemoveUploadedFile}
                        className="rounded-lg border border-stone-300 p-1.5"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-stone-700">
                      {t.uploadView.digitalTypeLabel}
                    </label>
                    <button
                      type="button"
                      onClick={() => setTypeManagerOpen((v) => !v)}
                      className="text-xs font-bold text-amber-700"
                    >
                      Manage
                    </button>
                  </div>
                  <select
                    value={newDigitalType}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setNewDigitalType(nextType);
                      setNewSubcategory((subcategoriesByType[nextType] ?? [])[0] ?? '');
                    }}
                    className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                  >
                    {digitalTypes.map((dt) => (
                      <option key={dt.id} value={dt.id}>
                        {dt.label}
                      </option>
                    ))}
                  </select>

                  {typeManagerOpen && (
                    <div className="mt-3 space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={newTypeName}
                          onChange={(e) => setNewTypeName(e.target.value)}
                          placeholder={t.uploadView.addPlaceholder}
                          className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={handleAddDigitalType}
                          className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-bold text-white"
                        >
                          {t.uploadView.addBtn}
                        </button>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <label className="flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={newTypeHasSub}
                            onChange={(e) => setNewTypeHasSub(e.target.checked)}
                          />
                          {t.uploadView.hasSubcategoryLabel}
                        </label>
                        <select
                          value={newTypeMeasure}
                          onChange={(e) =>
                            setNewTypeMeasure(e.target.value as 'design' | 'paper')
                          }
                          className="rounded border border-stone-300 bg-white px-2 py-1"
                        >
                          <option value="design">design</option>
                          <option value="paper">paper</option>
                        </select>
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={renameTypeName}
                          onChange={(e) => setRenameTypeName(e.target.value)}
                          placeholder={t.uploadView.renamePlaceholder}
                          className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={handleRenameDigitalType}
                          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                        >
                          {t.uploadView.renameBtn}
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveDigitalType}
                          className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white"
                        >
                          {t.uploadView.removeBtn}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {activeTypeConfig?.hasSubcategory && (
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-stone-700">
                        {t.uploadView.subcategoryLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() => setSubManagerOpen((v) => !v)}
                        className="text-xs font-bold text-amber-700"
                      >
                        Manage
                      </button>
                    </div>
                    <select
                      value={newSubcategory}
                      onChange={(e) => setNewSubcategory(e.target.value)}
                      className="mt-2 w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                    >
                      {availableSubcategories.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>

                    {subManagerOpen && (
                      <div className="mt-3 space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newSubName}
                            onChange={(e) => setNewSubName(e.target.value)}
                            placeholder={t.uploadView.addPlaceholder}
                            className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={handleAddSubcategory}
                            className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-bold text-white"
                          >
                            {t.uploadView.addBtn}
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={renameSubName}
                            onChange={(e) => setRenameSubName(e.target.value)}
                            placeholder={t.uploadView.renamePlaceholder}
                            className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={handleRenameSubcategory}
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                          >
                            {t.uploadView.renameBtn}
                          </button>
                          <button
                            type="button"
                            onClick={handleRemoveSubcategory}
                            className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white"
                          >
                            {t.uploadView.removeBtn}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={t.uploadView.titlePlaceholder}
                  required
                  className="rounded-xl border border-stone-300 px-4 py-3 text-sm"
                />
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  placeholder={t.uploadView.tagsPlaceholder}
                  className="rounded-xl border border-stone-300 px-4 py-3 text-sm"
                />
              </div>

              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder={t.uploadView.descriptionPlaceholder}
                rows={3}
                className="w-full rounded-xl border border-stone-300 px-4 py-3 text-sm"
              />

              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                {activeTypeConfig?.measureMode === 'design' ? (
                  <>
                    <input
                      type="text"
                      value={measureWidth}
                      onChange={(e) => setMeasureWidth(e.target.value)}
                      placeholder={t.uploadView.widthPlaceholder}
                      className="rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                    />
                    <input
                      type="text"
                      value={measureHeight}
                      onChange={(e) => setMeasureHeight(e.target.value)}
                      placeholder={t.uploadView.heightPlaceholder}
                      className="rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                    />
                    <select
                      value={measureUnit}
                      onChange={(e) => setMeasureUnit(e.target.value)}
                      className="rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                    >
                      {DESIGN_UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </>
                ) : (
                  <select
                    value={paperSize}
                    onChange={(e) => setPaperSize(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2.5 text-sm md:col-span-2"
                  >
                    {PAPER_SIZES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                )}

                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder={t.uploadView.priceLabel}
                  className="rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                />
                <input
                  type="number"
                  min="1"
                  value={newStockQty}
                  onChange={(e) => setNewStockQty(e.target.value)}
                  placeholder={t.uploadView.stockQtyLabel}
                  className="rounded-xl border border-stone-300 px-3 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-3 rounded-2xl border border-stone-200 bg-stone-50 p-4">
                <h2 className="text-sm font-extrabold text-stone-900">
                  {t.uploadView.questionsTitle}
                </h2>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <select
                    value={whoMadeIt}
                    onChange={(e) => setWhoMadeIt(e.target.value)}
                    required
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="">{t.uploadView.selectOptionPlaceholder}</option>
                    {WHO_MADE_IT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <select
                    value={whatIsIt}
                    onChange={(e) => setWhatIsIt(e.target.value)}
                    required
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="">{t.uploadView.selectOptionPlaceholder}</option>
                    {WHAT_IS_IT_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  <select
                    value={howCreated}
                    onChange={(e) => setHowCreated(e.target.value)}
                    required
                    className="rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm"
                  >
                    <option value="">{t.uploadView.selectOptionPlaceholder}</option>
                    {HOW_CREATED_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-stone-900 px-6 py-3 text-sm font-bold text-white hover:bg-stone-800"
              >
                {t.uploadView.submit}
              </button>
            </form>
          )}

          {view === 'orders' && ownerUnlocked && (
            <section className="space-y-6">
              <h1 className="text-3xl font-black text-stone-950">{t.ordersView.title}</h1>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-bold text-stone-500">
                    {t.ordersView.totalPaidSales}
                  </p>
                  <p className="mt-2 text-2xl font-black text-stone-950">
                    {formatMoney(totalPaidSalesCents)}
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-5">
                  <p className="text-xs font-bold text-stone-500">
                    {t.ordersView.totalUnitsSold}
                  </p>
                  <p className="mt-2 text-2xl font-black text-stone-950">{totalUnitsSold}</p>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                <table className="w-full text-left text-sm">
                  <thead className="bg-stone-100 text-xs font-bold text-stone-600">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Product</th>
                      <th className="px-4 py-3">Customer</th>
                      <th className="px-4 py-3">Qty</th>
                      <th className="px-4 py-3">Total</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id} className="border-t border-stone-100">
                        <td className="px-4 py-3 font-bold">{order.id}</td>
                        <td className="px-4 py-3">{order.product_title}</td>
                        <td className="px-4 py-3">{order.customer_email}</td>
                        <td className="px-4 py-3">{order.quantity}</td>
                        <td className="px-4 py-3 font-bold">
                          {formatMoney(order.total_cents)}
                        </td>
                        <td className="px-4 py-3">{order.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
          <div className="flex h-full w-full max-w-md flex-col bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 className="text-lg font-black text-stone-950">{t.yourCart}</h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-bold"
              >
                {t.close}
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto py-4">
              {cart.length === 0 ? (
                <p className="text-sm text-stone-500">{t.emptyCart}</p>
              ) : (
                cart.map((line) => (
                  <div
                    key={line.design.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 p-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-stone-900">{line.design.title}</p>
                      <p className="text-xs text-stone-500">
                        {formatMoney(line.design.price_cents)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(line.design.id, -1)}
                        className="rounded border border-stone-300 p-1"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-xs font-bold">{line.qty}</span>
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(line.design.id, 1)}
                        className="rounded border border-stone-300 p-1"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFromCart(line.design.id)}
                        className="rounded border border-red-200 p-1 text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-stone-200 pt-4">
              <div className="flex items-center justify-between text-base font-black">
                <span>{t.total}</span>
                <span>{formatMoney(cartTotalCents)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-16 border-t border-stone-200 bg-white px-4 py-8 text-center text-xs text-stone-500">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="inline-flex items-center gap-1.5 font-bold text-stone-800">
            <Package className="h-4 w-4" />
            {t.heroTitle}
          </span>
          <a href={SITE_URL} className="hover:underline">
            {SITE_URL}
          </a>
          <span className="inline-flex items-center gap-3">
            <FileText className="h-4 w-4" />
            <Download className="h-4 w-4" />
          </span>
        </div>
      </footer>
    </div>
  );
}