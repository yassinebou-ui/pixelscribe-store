import { useEffect, useMemo, useState, useCallback, FormEvent, ChangeEvent } from 'react';
import Header, { AppView, Lang } from './components/Header';
import PayPalCheckoutButton, { PayPalOrderDetails } from './components/PayPalCheckoutButton';
// @ts-expect-error MockupGenerator is a JSX component
import MockupGenerator from './components/MockupGenerator';
import Watermark from './components/Watermark';
import { CartLine, Design, SITE_URL } from './types';
import {
  ownerService,
  OwnerOrderSummary,
  OwnerReviewItem,
} from './services/ownerService';
import { recordPayPalOrder, listLocalOrders } from './services/ordersService';
import {
  Search,
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Upload,
  Star,
  X,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';

const STORAGE_KEY = 'nahtas_cart_v1';
const LANG_KEY = 'nahtas_lang_v1';
const DIGITAL_TYPES_KEY = 'nahtas_digital_types_v4';
const SUBCATEGORIES_KEY = 'nahtas_subcategories_v4';
const ITEMS_PER_PAGE = 8;

type CategoryTab = 'all' | 'bestsellers' | 'bundles';
type DashboardTab = 'products' | 'reviews';
type GenderFilter = 'all' | 'women' | 'men' | 'unisex';
type AgeFilter = 'all' | 'kids_teens' | 'young_adults' | 'adults' | 'seniors';
type AudienceKey = Exclude<GenderFilter, 'all'>;

type SectionItem = {
  id: string;
  en: string;
  ar: string;
};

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

type CheckoutTranslation = {
  successTitle: string;
  orderRef: string;
  errorPrefix: string;
  syncNote: string;
  loading: string;
  capturing: string;
  captureFailed: string;
  sdkLoadFailed: string;
  missingClientId: string;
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
  allFilter: string;
  filtersTitle: string;
  resetFilters: string;
  itemFilterLabel: string;
  genderFilterLabel: string;
  ageFilterLabel: string;
  sectionFilterLabel: string;
  sectionTitlesByCategory: Record<string, string>;
  genderOptions: Record<GenderFilter, string>;
  ageOptions: Record<AgeFilter, string>;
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
  checkout: CheckoutTranslation;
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
  subcategories: Record<string, string>;
};

const DESIGNS_SECTIONS_20: readonly SectionItem[] = [
  { id: 'valentines-day', en: 'Valentines Day', ar: 'عيد الحب' },
  { id: 'fall-winter-season', en: 'Fall & Winter Season', ar: 'الخريف والشتاء' },
  { id: 'teachers-school', en: 'Teachers & School', ar: 'المعلمون والمدرسة' },
  { id: 'healthcare-nurses', en: 'Healthcare & Nurses', ar: 'الصحة والتمريض' },
  { id: 'work-career', en: 'Work & Career', ar: 'العمل والمهن' },
  { id: 'animals-pets', en: 'Animals & Pets', ar: 'الحيوانات والأليفة' },
  { id: 'coffee-cozy', en: 'Coffee & Cozy', ar: 'القهوة والأجواء الدافئة' },
  { id: 'reading-book-lovers', en: 'Reading & Book Lovers', ar: 'القراءة ومحبو الكتب' },
  { id: 'western-cowgirl', en: 'Western & Cowgirl', ar: 'النمط الغربي والكاوغيرل' },
  { id: 'family-friendship', en: 'Family & Friendship', ar: 'العائلة والصداقة' },
  { id: 'love-couples', en: 'Love & Couples', ar: 'الحب والأزواج' },
  { id: 'funny-quotes', en: 'Funny & Quotes', ar: 'طرائف واقتباسات' },
  { id: 'sports-outdoor-life', en: 'Sports & Outdoor Life', ar: 'الرياضة والأنشطة الخارجية' },
  { id: 'home-everyday-life', en: 'Home & Everyday Life', ar: 'المنزل والحياة اليومية' },
  { id: 'mindset-discipline', en: 'Mindset & Discipline', ar: 'العقلية والانضباط' },
  { id: 'travel-nature', en: 'Travel & Nature', ar: 'السفر والطبيعة' },
  { id: 'hobby-craft', en: 'Hobby & Craft', ar: 'الهوايات والأشغال' },
  { id: 'retro-art', en: 'Retro Art', ar: 'فن الريترو' },
  { id: 'typography-art', en: 'Typography Art', ar: 'فن الخطوط' },
  { id: 'floral-botanical-art', en: 'Floral & Botanical Art', ar: 'الورود والنباتات' },
];

const PLANNERS_SECTIONS: readonly SectionItem[] = [
  { id: 'daily-weekly-monthly', en: 'Daily, Weekly & Monthly', ar: 'يومي وأسبوعي وشهري' },
  { id: 'habit-wellness', en: 'Habit & Wellness', ar: 'العادات والعافية' },
  { id: 'budget-finance', en: 'Budget & Finance', ar: 'الميزانية والمالية' },
  { id: 'study-school', en: 'Study & School', ar: 'الدراسة والمدرسة' },
  { id: 'work-productivity', en: 'Work & Productivity', ar: 'العمل والإنتاجية' },
  { id: 'fitness-meal', en: 'Fitness & Meal', ar: 'اللياقة والوجبات' },
  { id: 'minimalist-aesthetic', en: 'Minimalist & Aesthetic', ar: 'بسيط وجمالي' },
  { id: 'holiday-seasonal', en: 'Holiday & Seasonal', ar: 'المواسم والأعياد' },
];

const WALL_ART_SECTIONS: readonly SectionItem[] = [
  { id: 'botanical-floral', en: 'Botanical & Floral', ar: 'نباتي وزهري' },
  { id: 'minimalist-line-art', en: 'Minimalist & Line Art', ar: 'بسيط وخطوط' },
  { id: 'abstract-modern', en: 'Abstract & Modern', ar: 'تجريدي وعصري' },
  { id: 'typography-quotes', en: 'Typography & Quotes', ar: 'خطوط واقتباسات' },
  { id: 'vintage-retro', en: 'Vintage & Retro', ar: 'كلاسيكي وريترو' },
  { id: 'kids-nursery', en: 'Kids & Nursery', ar: 'غرف الأطفال' },
  { id: 'japandi-boho', en: 'Japandi & Boho', ar: 'يابندي وبوهو' },
  { id: 'architecture-travel', en: 'Architecture & Travel', ar: 'معمار وسفر' },
];

const EBOOKS_SECTIONS: readonly SectionItem[] = [
  { id: 'self-improvement-mindset', en: 'Self-Improvement & Mindset', ar: 'تطوير الذات والعقلية' },
  { id: 'guides-tutorials', en: 'Guides & Tutorials', ar: 'أدلة وشروحات' },
  { id: 'workbooks-journals', en: 'Workbooks & Journals', ar: 'دفاتر عمل ومذكرات' },
  { id: 'business-marketing', en: 'Business & Marketing', ar: 'الأعمال والتسويق' },
  { id: 'health-lifestyle', en: 'Health & Lifestyle', ar: 'الصحة ونمط الحياة' },
  { id: 'bundles-collections', en: 'Bundles & Collections', ar: 'حزم ومجموعات' },
];

const STORIES_SECTIONS: readonly SectionItem[] = [
  { id: 'bedtime-kids', en: 'Bedtime & Kids Stories', ar: 'قصص الأطفال والنوم' },
  { id: 'fantasy-adventure', en: 'Fantasy & Adventure', ar: 'فانتازيا ومغامرات' },
  { id: 'animal-fables', en: 'Animal Fables', ar: 'حكايات الحيوانات' },
  { id: 'moral-lessons', en: 'Moral & Values', ar: 'قصص تربوية وقيم' },
  { id: 'short-fiction', en: 'Short Fiction', ar: 'قصص قصيرة' },
  { id: 'series-bundles', en: 'Story Bundles', ar: 'سلاسل وحزم قصصية' },
];

const SECTIONS_BY_TYPE: Record<string, readonly SectionItem[]> = {
  Designs: DESIGNS_SECTIONS_20,
  Planners: PLANNERS_SECTIONS,
  'Wall Art': WALL_ART_SECTIONS,
  eBooks: EBOOKS_SECTIONS,
  Stories: STORIES_SECTIONS,
};

const SECTIONS_BY_AUDIENCE: Record<AudienceKey, readonly SectionItem[]> = {
  women: [...DESIGNS_SECTIONS_20],
  men: [
    'Streetwear & Urban Culture',
    'Gym, Lifting & Fitness',
    'Gaming & Esports',
    'Automotive, Cars & Moto',
    'Sports & Outdoor Life',
    'Work, Trades & Mechanics',
    'Tactical, Military & Survival',
    'Tech, Coding & Sci-Fi',
    'Music, Rock & Hip-Hop',
    'Beard, Barber & Grooming',
    'Funny, Sarcasm & Quotes',
    'Mindset, Hustle & Discipline',
    'Travel, Camping & Fishing',
    'Retro & Vintage Graphics',
    'Typography & Bold Statements',
    'BBQ, Grill & Coffee',
    'Animals & Brotherhood',
    'Fatherhood & Dad Life',
    'Fall & Winter Season',
    'Holidays & Gift Drops',
  ].map((label, i) => ({ id: `men-${i}`, en: label, ar: label })),
  unisex: [
    'Fall & Winter Season',
    'Mindset & Discipline',
    'Funny & Quotes',
    'Sports & Outdoor Life',
    'Travel & Nature',
    'Retro Art',
    'Typography Art',
    'Animals & Pets',
    'Coffee & Cozy',
    'Holidays & Gift Drops',
  ].map((label, i) => ({ id: `unisex-${i}`, en: label, ar: label })),
};

const SENIOR_SECTIONS: readonly SectionItem[] = [
  'Retirement & Golden Years',
  'Grandparents & Family Legacy',
  'Gardening & Yard Life',
  'Classic Cars & Nostalgia',
  'Faith, Gratitude & Peace',
  'Health, Walking & Active Aging',
  'Fishing, Lake & Quiet Nature',
  'Reading, Puzzles & Crosswords',
  'Coffee, Tea & Morning Routine',
  'Pets & Companionship',
  'Travel & Scenic Getaways',
  'Humor & Lighthearted Quotes',
  'Retro & Heritage Art',
  'Typography (Clear & Bold)',
  'Floral & Botanical',
  'Fall & Winter Comfort',
  'Holidays & Memorial Keepsakes',
  'Woodworking & DIY Crafts',
  'Cooking & Baking Classics',
  'Community & Clubs',
].map((label, i) => ({ id: `senior-${i}`, en: label, ar: label }));

const GARMENT_SECTION_BOOST: Record<string, readonly string[]> = {
  'T-Shirts': ['Typography Art', 'Retro Art', 'Funny & Quotes', 'Streetwear & Urban Culture'],
  Hoodies: ['Fall & Winter Season', 'Coffee & Cozy', 'Mindset & Discipline', 'Fall & Winter Comfort'],
  Caps: ['Western & Cowgirl', 'Sports & Outdoor Life', 'Automotive, Cars & Moto', 'Fishing, Lake & Quiet Nature'],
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
    'NAHTAS specializes in high-resolution transparent PNG files (5000x5500 px, 300 DPI), planners, wall art, eBooks, and stories with watermarked previews.',
  searchPlaceholder: 'Search digital products (e.g., T-Shirts, Hoodies, Caps, Wall Art, Stories...)',
  searchBtn: 'Search',
  browseTitle: 'Browse by Digital Product Type',
  noProducts: 'No matching products found yet.',
  backHome: 'Back to Home',
  allFilter: 'All',
  filtersTitle: 'Filters',
  resetFilters: 'Reset',
  itemFilterLabel: 'Item Type',
  genderFilterLabel: 'Gender',
  ageFilterLabel: 'Age Group',
  sectionFilterLabel: 'Sections',
  sectionTitlesByCategory: {
    Designs: 'Design Sections',
    Planners: 'Planner Sections',
    'Wall Art': 'Wall Art Sections',
    eBooks: 'eBook Sections',
    Stories: 'Story Sections',
  },
  genderOptions: {
    all: 'All',
    women: 'Girls & Women',
    men: 'Guys & Men',
    unisex: 'Unisex',
  },
  ageOptions: {
    all: 'All Ages',
    kids_teens: 'Kids & Teens',
    young_adults: 'Young Adults',
    adults: 'Mature Adults',
    seniors: 'Seniors',
  },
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
  checkout: {
    successTitle: 'Payment confirmed via PayPal.',
    orderRef: 'Order ID',
    errorPrefix: 'Checkout error',
    syncNote: 'Saved locally (Supabase sync pending).',
    loading: 'Loading PayPal...',
    capturing: 'Confirming payment...',
    captureFailed: 'Unable to complete PayPal checkout.',
    sdkLoadFailed: 'Failed to load PayPal SDK.',
    missingClientId: 'Add VITE_PAYPAL_CLIENT_ID to your environment to enable PayPal.',
  },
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
    Designs: { label: 'Designs', subtitle: 'T-Shirts, Hoodies & Caps PNG artwork' },
    Planners: { label: 'Planners', subtitle: 'Printable planners' },
    'Wall Art': { label: 'Wall Art', subtitle: 'Printable wall art & posters' },
    eBooks: { label: 'eBooks', subtitle: 'Guides, workbooks & digital books' },
    Stories: { label: 'Stories', subtitle: 'Illustrated stories & short fiction' },
  },
  subcategories: {
    'T-Shirts': 'T-Shirts',
    Hoodies: 'Hoodies',
    Caps: 'Caps',
    'Bedtime Stories': 'Bedtime Stories',
    'Illustrated Tales': 'Illustrated Tales',
    'Short Stories': 'Short Stories',
    Guides: 'Guides',
    Workbooks: 'Workbooks',
    Journals: 'Journals',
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
      'متجر NAHTAS متخصص في تصاميم PNG شفافة عالية الدقة (5000x5500 بكسل، 300 DPI) مع بلانرز، Wall Art، كتب إلكترونية، وقصص مستقلة، وجميع المعاينات محمية بعلامة مائية.',
    searchPlaceholder: 'ابحث عن منتج رقمي (T-Shirts, Hoodies, Caps, Wall Art, Stories...)',
    searchBtn: 'بحث',
    browseTitle: 'تصفح حسب نوع المنتج الرقمي',
    noProducts: 'لا توجد منتجات مطابقة حالياً.',
    backHome: 'العودة إلى الصفحة الرئيسية',
    allFilter: 'الكل',
    filtersTitle: 'الفلاتر',
    resetFilters: 'إعادة ضبط',
    itemFilterLabel: 'نوع القطعة',
    genderFilterLabel: 'الجنس',
    ageFilterLabel: 'الفئة العمرية',
    sectionFilterLabel: 'الأقسام',
    sectionTitlesByCategory: {
      Designs: 'أقسام التصاميم',
      Planners: 'أقسام البلانرز',
      'Wall Art': 'أقسام لوحات الحائط',
      eBooks: 'أقسام الكتب الإلكترونية',
      Stories: 'أقسام القصص',
    },
    genderOptions: {
      all: 'الكل',
      women: 'الفتيات والنساء',
      men: 'الشباب والرجال',
      unisex: 'للجنسين',
    },
    ageOptions: {
      all: 'كل الأعمار',
      kids_teens: 'أطفال ومراهقون',
      young_adults: 'الشباب',
      adults: 'الناضجون',
      seniors: 'كبار السن',
    },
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
    checkout: {
      successTitle: 'تم تأكيد الدفع عبر PayPal.',
      orderRef: 'رقم الطلب',
      errorPrefix: 'خطأ في الدفع',
      syncNote: 'تم الحفظ محلياً (بانتظار مزامنة Supabase).',
      loading: 'جاري تحميل PayPal...',
      capturing: 'جاري تأكيد الدفع...',
      captureFailed: 'تعذر إتمام الدفع عبر PayPal.',
      sdkLoadFailed: 'فشل تحميل سكربت PayPal.',
      missingClientId: 'أضف VITE_PAYPAL_CLIENT_ID في ملف البيئة لتفعيل زر PayPal.',
    },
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
      Designs: { label: 'Designs', subtitle: 'تصاميم القميص والهودي والكاب (PNG)' },
      Planners: { label: 'Planners', subtitle: 'Printable planners' },
      'Wall Art': { label: 'Wall Art', subtitle: 'Printable wall art & posters' },
      eBooks: { label: 'eBooks', subtitle: 'أدلة ودفاتر عمل وكتب رقمية' },
      Stories: { label: 'Stories', subtitle: 'القصص المصورة والروايات القصيرة' },
    },
    subcategories: {
      'T-Shirts': 'تصاميم القميص (T-Shirts)',
      Hoodies: 'تصاميم الهودي (Hoodies)',
      Caps: 'تصاميم الكاب (Caps)',
      'Bedtime Stories': 'قصص ما قبل النوم',
      'Illustrated Tales': 'حكايات مصورة',
      'Short Stories': 'قصص قصيرة',
      Guides: 'أدلة',
      Workbooks: 'دفاتر عمل',
      Journals: 'مذكرات',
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
    allFilter: 'Tout',
    filtersTitle: 'Filtres',
    resetFilters: 'Réinitialiser',
    itemFilterLabel: 'Pièce',
    genderFilterLabel: 'Genre',
    ageFilterLabel: 'Âge',
    sectionFilterLabel: 'Sections',
    addToCart: 'Ajouter au panier',
    yourCart: 'Votre panier',
    close: 'Fermer',
    emptyCart: 'Votre panier est vide.',
    total: 'Total',
    checkout: {
      successTitle: 'Paiement confirmé via PayPal.',
      orderRef: 'Référence',
      errorPrefix: 'Erreur de paiement',
      syncNote: 'Enregistré localement (synchronisation Supabase en attente).',
      loading: 'Chargement de PayPal...',
      capturing: 'Confirmation du paiement...',
      captureFailed: 'Impossible de finaliser le paiement PayPal.',
      sdkLoadFailed: 'Échec du chargement du SDK PayPal.',
      missingClientId: 'Ajoutez VITE_PAYPAL_CLIENT_ID dans votre environnement pour activer PayPal.',
    },
  },
  de: {
    ...BASE_TRANSLATION,
    homeNav: 'Startseite',
    orders: 'Bestellungen',
    upload: 'Hochladen',
    dashboard: 'Dashboard',
    lock: 'Sperren',
    cart: 'Warenkorb',
    allFilter: 'Alle',
    filtersTitle: 'Filter',
    resetFilters: 'Zurücksetzen',
    itemFilterLabel: 'Artikel',
    genderFilterLabel: 'Geschlecht',
    ageFilterLabel: 'Altersgruppe',
    sectionFilterLabel: 'Rubriken',
    addToCart: 'In den Warenkorb',
    yourCart: 'Ihr Warenkorb',
    close: 'Schließen',
    emptyCart: 'Ihr Warenkorb ist leer.',
    total: 'Gesamt',
    checkout: {
      successTitle: 'Zahlung über PayPal bestätigt.',
      orderRef: 'Bestell-ID',
      errorPrefix: 'Zahlungsfehler',
      syncNote: 'Lokal gespeichert (Supabase-Sync ausstehend).',
      loading: 'PayPal wird geladen...',
      capturing: 'Zahlung wird bestätigt...',
      captureFailed: 'PayPal-Zahlung konnte nicht abgeschlossen werden.',
      sdkLoadFailed: 'PayPal-SDK konnte nicht geladen werden.',
      missingClientId: 'Fügen Sie VITE_PAYPAL_CLIENT_ID in Ihrer Umgebung hinzu, um PayPal zu aktivieren.',
    },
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
    id: 'Wall Art',
    label: 'Wall Art',
    color: 'bg-[#9B7EDE]',
    image: '/cat-wall-art.jpeg',
    hasSubcategory: true,
    measureMode: 'design',
  },
  {
    id: 'eBooks',
    label: 'eBooks',
    color: 'bg-[#F0544F]',
    image: '/ebooks.jpeg',
    hasSubcategory: true,
    measureMode: 'paper',
  },
  {
    id: 'Stories',
    label: 'Stories',
    color: 'bg-[#E59866]',
    image: '/Stories.jpeg',
    hasSubcategory: true,
    measureMode: 'paper',
  },
];

const DESIGN_SUBCATEGORIES = ['T-Shirts', 'Hoodies', 'Caps'] as const;

const DEFAULT_SUBCATEGORIES_BY_TYPE: Record<string, string[]> = {
  Designs: [...DESIGN_SUBCATEGORIES],
  Planners: ['Daily Planner', 'Habit Tracker', 'Meal Planner', 'Finance Planner'],
  'Wall Art': ['Minimalist', 'Botanical', 'Typography', 'Abstract'],
  eBooks: ['Guides', 'Workbooks', 'Journals'],
  Stories: ['Bedtime Stories', 'Illustrated Tales', 'Short Stories'],
};

type StoreDesign = Design & {
  category: string;
  subcategory?: string;
  gender?: AudienceKey;
  ageGroup?: Exclude<AgeFilter, 'all'>;
  section?: string;
  preview_url: string;
  mockup_urls?: string[];
  file_size_bytes?: number;
  stock_quantity?: number;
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
    title: 'Clinical T-Shirt PNG Graphic',
    description: 'Transparent PNG artwork tailored for T-Shirts',
    category: 'Designs',
    subcategory: 'T-Shirts',
    gender: 'women',
    ageGroup: 'young_adults',
    section: 'Healthcare & Nurses',
    niche: 'T-Shirts',
    price_cents: 699,
    preview_url: '/apparel.jpg',
    mockup_urls: ['/apparel.jpg'],
    image_url: '/apparel.jpg',
    file_name: 'demo-tshirt.png',
    file_size_bytes: 4_850_000,
    stock_quantity: 99,
    dimensions: { mode: 'design', unit: 'in', width: '16.6', height: '18.3' },
    disclosure: { whoMadeIt: 'I did', whatIsIt: 'A finished product', howCreated: 'Created by me' },
    delivery_key: 'private/designs/t-shirts/demo-tshirt.png',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['t-shirts', 'png', 'apparel'],
  },
  {
    id: 'demo-hoodie',
    title: 'Cozy Back-Print Hoodie PNG Graphic',
    description: 'Transparent PNG artwork tailored for Hoodies',
    category: 'Designs',
    subcategory: 'Hoodies',
    gender: 'unisex',
    ageGroup: 'young_adults',
    section: 'Fall & Winter Season',
    niche: 'Hoodies',
    price_cents: 799,
    preview_url: '/apparel.jpg',
    mockup_urls: ['/apparel.jpg'],
    image_url: '/apparel.jpg',
    file_name: 'demo-hoodie.png',
    file_size_bytes: 5_100_000,
    stock_quantity: 99,
    dimensions: { mode: 'design', unit: 'in', width: '15.0', height: '17.5' },
    disclosure: { whoMadeIt: 'I did', whatIsIt: 'A finished product', howCreated: 'Created by me' },
    delivery_key: 'private/designs/hoodies/demo-hoodie.png',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['hoodies', 'png', 'apparel'],
  },
  {
    id: 'demo-cap',
    title: 'Structured Front Cap PNG Graphic',
    description: 'Compact transparent PNG artwork tailored for Caps',
    category: 'Designs',
    subcategory: 'Caps',
    gender: 'men',
    ageGroup: 'adults',
    section: 'Streetwear & Urban Culture',
    niche: 'Caps',
    price_cents: 599,
    preview_url: '/apparel.jpg',
    mockup_urls: ['/apparel.jpg'],
    image_url: '/apparel.jpg',
    file_name: 'demo-cap.png',
    file_size_bytes: 2_400_000,
    stock_quantity: 99,
    dimensions: { mode: 'design', unit: 'in', width: '5.5', height: '2.5' },
    disclosure: { whoMadeIt: 'I did', whatIsIt: 'A finished product', howCreated: 'Created by me' },
    delivery_key: 'private/designs/caps/demo-cap.png',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['caps', 'png', 'apparel'],
  },
  {
    id: 'demo-1b',
    title: 'Retro Teacher PNG Graphic',
    description: 'Transparent PNG artwork for classroom tees',
    category: 'Designs',
    subcategory: 'T-Shirts',
    gender: 'women',
    ageGroup: 'adults',
    section: 'Teachers & School',
    niche: 'T-Shirts',
    price_cents: 699,
    preview_url: '/apparel.jpg',
    mockup_urls: ['/apparel.jpg'],
    image_url: '/apparel.jpg',
    file_name: 'demo-teacher.png',
    file_size_bytes: 4_120_000,
    stock_quantity: 99,
    dimensions: { mode: 'design', unit: 'in', width: '16.0', height: '18.0' },
    disclosure: { whoMadeIt: 'I did', whatIsIt: 'A finished product', howCreated: 'Created by me' },
    delivery_key: 'private/designs/t-shirts/demo-teacher.png',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['teachers', 'png', 't-shirts'],
  },
  {
    id: 'demo-2',
    title: 'Daily Wellness & Habit Planner',
    description: 'Daily Wellness & Habit Planner',
    category: 'Planners',
    subcategory: 'Habit Tracker',
    gender: 'unisex',
    ageGroup: 'adults',
    section: 'Habit & Wellness',
    niche: 'Habit Tracker',
    price_cents: 899,
    preview_url: '/planners.jpeg',
    mockup_urls: ['/planners.jpeg'],
    image_url: '/planners.jpeg',
    file_name: 'demo-2.pdf',
    file_size_bytes: 3_120_000,
    stock_quantity: 99,
    dimensions: { mode: 'paper', unit: 'A4' },
    disclosure: { whoMadeIt: 'I did', whatIsIt: 'A finished product', howCreated: 'Created by me' },
    delivery_key: 'private/planners/demo-2.pdf',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['planner', 'printable', 'habits'],
  },
  {
    id: 'demo-3',
    title: 'Terracotta Botanical Wall Art Print',
    description: 'High-resolution printable wall art for modern interiors',
    category: 'Wall Art',
    subcategory: 'Botanical',
    gender: 'women',
    ageGroup: 'seniors',
    section: 'Botanical & Floral',
    niche: 'Botanical',
    price_cents: 799,
    preview_url: '/cat-wall-art.jpeg',
    mockup_urls: ['/cat-wall-art.jpeg'],
    image_url: '/cat-wall-art.jpeg',
    file_name: 'demo-3.pdf',
    file_size_bytes: 5_200_000,
    stock_quantity: 99,
    dimensions: { mode: 'design', unit: 'in', width: '18', height: '24' },
    disclosure: { whoMadeIt: 'I did', whatIsIt: 'A finished product', howCreated: 'Created by me' },
    delivery_key: 'private/wall-art/demo-3.pdf',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['wall art', 'poster', 'botanical'],
  },
  {
    id: 'demo-4',
    title: 'Creator Launch Workbook eBook',
    description: 'Digital workbook and guide for creators',
    category: 'eBooks',
    subcategory: 'Workbooks',
    gender: 'unisex',
    ageGroup: 'adults',
    section: 'Workbooks & Journals',
    niche: 'Workbooks',
    price_cents: 999,
    preview_url: '/ebooks.jpeg',
    mockup_urls: ['/ebooks.jpeg'],
    image_url: '/ebooks.jpeg',
    file_name: 'demo-4.epub',
    file_size_bytes: 6_400_000,
    stock_quantity: 99,
    dimensions: { mode: 'paper', unit: 'US Letter' },
    disclosure: { whoMadeIt: 'I did', whatIsIt: 'A finished product', howCreated: 'Created by me' },
    delivery_key: 'private/ebooks/demo-4.epub',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['ebooks', 'workbooks', 'digital book'],
  },
  {
    id: 'demo-story',
    title: 'Starlit Bedtime Stories',
    description: 'Illustrated digital bedtime story collection',
    category: 'Stories',
    subcategory: 'Bedtime Stories',
    gender: 'unisex',
    ageGroup: 'kids_teens',
    section: 'Bedtime & Kids Stories',
    niche: 'Bedtime Stories',
    price_cents: 799,
    preview_url: '/Stories.jpeg',
    mockup_urls: ['/Stories.jpeg'],
    image_url: '/Stories.jpeg',
    file_name: 'demo-story.pdf',
    file_size_bytes: 4_600_000,
    stock_quantity: 99,
    dimensions: { mode: 'paper', unit: 'US Letter' },
    disclosure: { whoMadeIt: 'I did', whatIsIt: 'A finished product', howCreated: 'Created by me' },
    delivery_key: 'private/stories/demo-story.pdf',
    created_at: '2026-01-01T00:00:00.000Z',
    tags: ['stories', 'bedtime', 'kids'],
  },
];

const INITIAL_ORDERS: OwnerOrderDetailed[] = [
  {
    id: 'ORD-101',
    product_id: 'demo-1',
    customer_email: 'buyer1@example.com',
    product_title: 'Clinical T-Shirt PNG Graphic',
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

function getSectionsForType(
  category: string | null,
  gender: GenderFilter,
  age: AgeFilter,
  subcategory?: string | null
): SectionItem[] {
  if (category && category !== 'Designs') {
    return [...(SECTIONS_BY_TYPE[category] ?? [])];
  }

  let base: SectionItem[];
  if (age === 'seniors') {
    base = [...SENIOR_SECTIONS];
  } else if (gender === 'women' || gender === 'men' || gender === 'unisex') {
    base = [...SECTIONS_BY_AUDIENCE[gender]];
  } else {
    base = [...DESIGNS_SECTIONS_20];
  }

  if (subcategory && GARMENT_SECTION_BOOST[subcategory]) {
    const boostedSet = new Set(GARMENT_SECTION_BOOST[subcategory]);
    const boosted = base.filter((sec) => boostedSet.has(sec.en));
    const rest = base.filter((sec) => !boostedSet.has(sec.en));
    return [...boosted, ...rest];
  }
  return base;
}

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0 kb';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} kb`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function normalizeDigitalTypes(raw: DigitalTypeOption[]): DigitalTypeOption[] {
  const removedIds = new Set(['Crochet', 'Cooking & Recipes', 'Recipes']);
  const mapped = raw
    .filter((item) => !removedIds.has(item.id))
    .map((item) => {
      if (item.id === 'Apparel PNG') return { ...item, id: 'Designs', label: 'Designs' };
      if (item.id === 'Wall Art') return { ...item, image: '/cat-wall-art.jpeg', hasSubcategory: true };
      if (item.id === 'eBooks') return { ...item, image: '/ebooks.jpeg', hasSubcategory: true };
      if (item.id === 'Stories') return { ...item, image: '/Stories.jpeg', hasSubcategory: true };
      return item;
    });

  const hasStories = mapped.some((item) => item.id === 'Stories');
  const withStories = hasStories
    ? mapped
    : [
        ...mapped,
        {
          id: 'Stories',
          label: 'Stories',
          color: 'bg-[#E59866]',
          image: '/Stories.jpeg',
          hasSubcategory: true,
          measureMode: 'paper' as const,
        },
      ];

  const deduped: DigitalTypeOption[] = [];
  const seen = new Set<string>();
  for (const item of withStories) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    deduped.push(item);
  }
  return deduped.length > 0 ? deduped : DEFAULT_DIGITAL_TYPES;
}

function normalizeSubcategories(raw: Record<string, string[]>): Record<string, string[]> {
  const removedKeys = new Set(['Crochet', 'Cooking & Recipes', 'Recipes']);
  const next: Record<string, string[]> = {
    ...DEFAULT_SUBCATEGORIES_BY_TYPE,
    Designs: [...DESIGN_SUBCATEGORIES],
  };
  for (const [key, value] of Object.entries(raw)) {
    if (removedKeys.has(key)) continue;
    const targetKey = key === 'Apparel PNG' ? 'Designs' : key;
    if (targetKey === 'Designs') {
      next.Designs = [...DESIGN_SUBCATEGORIES];
      continue;
    }
    next[targetKey] = [...new Set([...(next[targetKey] ?? []), ...value])];
  }
  next.Stories = [...new Set([...DEFAULT_SUBCATEGORIES_BY_TYPE.Stories, ...(next.Stories ?? [])])];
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

  const digitalTypes = useMemo<DigitalTypeOption[]>(() => {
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
  }, []);

  const subcategoriesByType = useMemo<Record<string, string[]>>(() => {
    try {
      const raw = localStorage.getItem(SUBCATEGORIES_KEY);
      if (!raw) return DEFAULT_SUBCATEGORIES_BY_TYPE;
      return normalizeSubcategories(JSON.parse(raw) as Record<string, string[]>);
    } catch {
      return DEFAULT_SUBCATEGORIES_BY_TYPE;
    }
  }, []);

  const [designs, setDesigns] = useState<StoreDesign[]>(INITIAL_DESIGNS);
  const [orders, setOrders] = useState<OwnerOrderDetailed[]>(() => {
    const local = listLocalOrders().map((o) => ({
      id: o.id,
      customer_email: o.customer_email ?? 'paypal-buyer@nahtas.store',
      product_title: o.items_summary,
      quantity: 1,
      total_cents: o.total_cents,
      status: o.status,
      created_at: o.created_at,
      items_count: 1,
    }));
    return [...local, ...INITIAL_ORDERS];
  });
  const [reviews] = useState<OwnerReviewItem[]>(INITIAL_REVIEWS);

  const [view, setView] = useState<AppView>('home');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('products');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategoryFilter, setSelectedSubcategoryFilter] = useState<string | null>(null);
  const [selectedGenderFilter, setSelectedGenderFilter] = useState<GenderFilter>('all');
  const [selectedAgeFilter, setSelectedAgeFilter] = useState<AgeFilter>('all');
  const [selectedSectionFilter, setSelectedSectionFilter] = useState<string | null>(null);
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
  const [checkoutNotice, setCheckoutNotice] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  const [ownerUnlocked, setOwnerUnlocked] = useState<boolean>(
    () => ownerService.getSession().unlocked
  );
  const [ownerEmail, setOwnerEmail] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [mockupUrls, setMockupUrls] = useState<string[]>([]);
  const [newDigitalType, setNewDigitalType] = useState('Designs');
  const [newSubcategory, setNewSubcategory] = useState<string>(DESIGN_SUBCATEGORIES[0]);
  const [newGender, setNewGender] = useState<AudienceKey>('women');
  const [newAgeGroup, setNewAgeGroup] = useState<Exclude<AgeFilter, 'all'>>('young_adults');
  const [newSection, setNewSection] = useState<string>(DESIGNS_SECTIONS_20[0].en);

  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTags, setNewTags] = useState('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null);

  const [measureWidth, setMeasureWidth] = useState('');
  const [measureHeight, setMeasureHeight] = useState('');
  const measureUnit = 'in';
  const paperSize = 'A4';

  const [newPrice, setNewPrice] = useState('6.99');
  const [newStockQty, setNewStockQty] = useState('1');

  const [whoMadeIt, setWhoMadeIt] = useState('');
  const [whatIsIt, setWhatIsIt] = useState('');
  const [howCreated, setHowCreated] = useState('');

  const [ownerNotice, setOwnerNotice] = useState('');
  const [uploadMode, setUploadMode] = useState<'product' | 'mockup'>('product');

  const cartTotalCents = useMemo(
    () => cart.reduce((sum, l) => sum + l.qty * l.design.price_cents, 0),
    [cart]
  );

  const handlePayPalSuccess = useCallback(
    async (details: PayPalOrderDetails) => {
      setCheckoutError('');
      const summary = cart.map((line) => `${line.design.title} x${line.qty}`).join(', ');

      const result = await recordPayPalOrder({
        paypalOrderId: details.paypalOrderId,
        customerEmail: details.payerEmail,
        itemsSummary: summary || 'NAHTAS Digital Order',
        totalCents: cartTotalCents,
        currency: 'USD',
        lang,
      });

      setOrders((prev) => [
        {
          id: result.order.id,
          customer_email: result.order.customer_email ?? 'paypal-buyer@nahtas.store',
          product_title: result.order.items_summary,
          quantity: cart.reduce((acc, l) => acc + l.qty, 0) || 1,
          total_cents: result.order.total_cents,
          status: 'paid',
          created_at: result.order.created_at,
          items_count: cart.reduce((acc, l) => acc + l.qty, 0) || 1,
        },
        ...prev,
      ]);

      setCart([]);
      const syncSuffix = result.syncedToSupabase ? '' : ` (${t.checkout.syncNote})`;
      setCheckoutNotice(
        `${t.checkout.successTitle} ${t.checkout.orderRef}: ${details.paypalOrderId}${syncSuffix}`
      );
    },
    [cart, cartTotalCents, lang, t.checkout.orderRef, t.checkout.successTitle, t.checkout.syncNote]
  );

  const handlePayPalError = useCallback(
    (message: string) => {
      setCheckoutError(`${t.checkout.errorPrefix}: ${message}`);
    },
    [t.checkout.errorPrefix]
  );

  const activeTypeConfig = useMemo(
    () => digitalTypes.find((d) => d.id === newDigitalType) ?? digitalTypes[0],
    [digitalTypes, newDigitalType]
  );

  const availableSubcategories = useMemo(
    () => subcategoriesByType[newDigitalType] ?? [],
    [subcategoriesByType, newDigitalType]
  );

  const uploadSections = useMemo(
    () => getSectionsForType(newDigitalType, newGender, newAgeGroup, newSubcategory),
    [newDigitalType, newGender, newAgeGroup, newSubcategory]
  );

  const availableSections = useMemo(
    () =>
      getSectionsForType(
        selectedCategory,
        selectedGenderFilter,
        selectedAgeFilter,
        selectedSubcategoryFilter
      ),
    [selectedCategory, selectedGenderFilter, selectedAgeFilter, selectedSubcategoryFilter]
  );

  const sectionHeading = useMemo(() => {
    if (!selectedCategory) return t.sectionFilterLabel;
    return (
      t.sectionTitlesByCategory[selectedCategory] ?? `${selectedCategory} ${t.sectionFilterLabel}`
    );
  }, [selectedCategory, t.sectionFilterLabel, t.sectionTitlesByCategory]);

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
        (soldUnitsByProduct.get(item.id) ?? 0) + (soldUnitsByProduct.get(item.title) ?? 0);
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
      setSelectedSubcategoryFilter(null);
      setSelectedGenderFilter('all');
      setSelectedAgeFilter('all');
      setSelectedSectionFilter(null);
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
    setSelectedSubcategoryFilter(null);
    setSelectedGenderFilter('all');
    setSelectedAgeFilter('all');
    setSelectedSectionFilter(null);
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
    setSelectedSubcategoryFilter(null);
    setSelectedGenderFilter('all');
    setSelectedAgeFilter('all');
    setSelectedSectionFilter(null);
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

  const handleCreateProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTitle.trim() || !uploadedFile || !whoMadeIt || !whatIsIt || !howCreated) return;

    const primaryPreview = mockupUrls[0] || activeTypeConfig?.image || '/cat-wall-art.jpeg';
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
            gender: newGender,
            ageGroup: newAgeGroup,
            section: newSection,
            preview_url: primaryPreview,
            mockup_urls: mockupUrls.length ? mockupUrls : [primaryPreview],
            file_size_bytes: uploadedFile.size,
            stock_quantity: Math.max(1, Number(newStockQty || 1)),
            dimensions,
            disclosure: { whoMadeIt, whatIsIt, howCreated },
            delivery_key: deliveryKey,
          }
        : (item as StoreDesign)
    );

    setDesigns(enriched);
    setOwnerNotice(t.ownerNotices.productCreated);
    setNewTitle('');
    setNewDescription('');
    setNewTags('');
    setMockupUrls([]);
    handleRemoveUploadedFile();
    setMeasureWidth('');
    setMeasureHeight('');
    setWhoMadeIt('');
    setWhatIsIt('');
    setHowCreated('');
    setDashboardTab('products');
    setView('dashboard');
  };

  const categorySubcategories = selectedCategory ? subcategoriesByType[selectedCategory] ?? [] : [];

  const filteredDesigns = useMemo(() => {
    return enrichedDesigns.filter((item) => {
      const matchesCategory = selectedCategory ? item.category === selectedCategory : true;
      const matchesSubcategory = selectedSubcategoryFilter
        ? item.subcategory === selectedSubcategoryFilter
        : true;
      const matchesGender =
        selectedGenderFilter === 'all'
          ? true
          : item.gender === selectedGenderFilter || item.gender === 'unisex';
      const matchesAge = selectedAgeFilter === 'all' ? true : item.ageGroup === selectedAgeFilter;
      const matchesSection = selectedSectionFilter ? item.section === selectedSectionFilter : true;
      const q = activeQuery.trim().toLowerCase();
      const matchesQuery = q
        ? [
            item.title,
            item.description,
            item.category,
            item.subcategory ?? '',
            item.section ?? '',
            ...(item.tags ?? []),
          ]
            .join(' ')
            .toLowerCase()
            .includes(q)
        : true;
      const matchesTab =
        activeTab === 'bestsellers'
          ? Boolean(item.bestseller)
          : activeTab === 'bundles'
            ? Boolean(item.isBundle)
            : true;
      return (
        matchesCategory &&
        matchesSubcategory &&
        matchesGender &&
        matchesAge &&
        matchesSection &&
        matchesQuery &&
        matchesTab
      );
    });
  }, [
    enrichedDesigns,
    selectedCategory,
    selectedSubcategoryFilter,
    selectedGenderFilter,
    selectedAgeFilter,
    selectedSectionFilter,
    activeQuery,
    activeTab,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredDesigns.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = filteredDesigns.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-[#FAF5EB] text-[#2D241E]">
      <div className="border-b-2 border-[#2D241E] bg-[#2D241E] px-4 py-1.5 text-center text-[11px] font-extrabold text-[#FAF5EB]">
        {t.banner} • {SITE_URL}
      </div>

      <Header
        view={view}
        onNavigate={handleNavigate}
        cart={cart}
        onOpenCart={() => setCartOpen(true)}
        isOwner={ownerUnlocked}
        ownerUnlocked={ownerUnlocked}
        onLockOwner={handleLockOwner}
        lang={lang}
        onChangeLang={setLang}
        labels={{
          homeNav: t.homeNav,
          orders: t.orders,
          upload: t.upload,
          dashboard: t.dashboard,
          lock: t.lock,
          cart: t.cart,
          ownerStudio: t.ownerStudio,
          tagline: t.tagline,
        }}
      />

      <main className="mx-auto max-w-[1600px] px-3 py-5 sm:px-5">
        {ownerNotice && (
          <div className="mb-4 rounded-2xl border-2 border-[#2D241E] bg-[#CE9E6E]/35 px-4 py-2 text-xs font-extrabold text-[#2D241E]">
            {ownerNotice}
          </div>
        )}

        {showOwnerLogin ? (
          <section className="mx-auto max-w-md rounded-3xl border-2 border-[#2D241E] bg-white p-6 shadow-[6px_6px_0px_#2D241E]">
            <h1 className="text-2xl font-black">{t.ownerLogin.title}</h1>
            <p className="mt-1 text-sm text-[#2D241E]/75">{t.ownerLogin.subtitle}</p>
            <form onSubmit={handleUnlockOwner} className="mt-5 space-y-4">
              <input
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder={t.ownerLogin.emailPlaceholder}
                className="w-full rounded-xl border-2 border-[#2D241E] px-4 py-2.5 text-sm font-bold"
                required
              />
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={t.ownerLogin.passwordPlaceholder}
                className="w-full rounded-xl border-2 border-[#2D241E] px-4 py-2.5 text-sm font-bold"
                required
              />
              {passwordError && (
                <p className="text-sm font-extrabold text-[#C6613A]">{passwordError}</p>
              )}
              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full rounded-full border-2 border-[#2D241E] bg-[#C6613A] px-5 py-2.5 text-sm font-black text-[#FAF5EB]"
              >
                {isLoggingIn ? t.ownerLogin.submitting : t.ownerLogin.submit}
              </button>
            </form>
          </section>
        ) : view === 'home' ? (
          <div className="space-y-8">
            <section className="rounded-3xl border-2 border-[#2D241E] bg-white p-6 shadow-[6px_6px_0px_#2D241E] sm:p-8">
              <span className="inline-block rounded-full border-2 border-[#2D241E] bg-[#CE9E6E]/35 px-3 py-1 text-xs font-black">
                {t.aboutBadge}
              </span>
              <h1 className="mt-4 text-3xl font-black sm:text-4xl">{t.heroTitle}</h1>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#2D241E]/80">
                {t.aboutText}
              </p>

              <form onSubmit={handleSearchSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-[#2D241E]/60 ltr:left-4 rtl:right-4" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full rounded-full border-2 border-[#2D241E] bg-[#FAF5EB] py-2.5 text-sm font-bold ltr:pl-11 ltr:pr-4 rtl:pr-11 rtl:pl-4"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full border-2 border-[#2D241E] bg-[#C6613A] px-6 py-2.5 text-sm font-black text-[#FAF5EB]"
                >
                  {t.searchBtn}
                </button>
              </form>
            </section>

            <section>
              <div className="mb-5 flex items-center gap-2">
                <LayoutGrid className="h-5 w-5 text-[#C6613A]" />
                <h2 className="text-2xl font-black">{t.browseTitle}</h2>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {digitalTypes.map((type) => {
                  const meta = t.categories[type.id] ?? {
                    label: type.label,
                    subtitle: 'Digital downloads',
                  };
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => openCategory(type.id, 'all')}
                      className="group overflow-hidden rounded-3xl border-2 border-[#2D241E] bg-white text-start shadow-[5px_5px_0px_#2D241E] transition hover:-translate-y-0.5"
                    >
                      <div className={`aspect-square w-full overflow-hidden ${type.color}`}>
                        <img
                          src={type.image}
                          alt={meta.label}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="p-4">
                        <p className="text-lg font-black">{meta.label}</p>
                        <p className="mt-1 text-xs font-bold text-[#2D241E]/70">{meta.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        ) : view === 'category' ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleNavigate('home')}
                className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2D241E] bg-white px-3.5 py-1.5 text-xs font-black"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> {t.backHome}
              </button>
              <h1 className="text-xl font-black">
                {activeQuery
                  ? `"${activeQuery}"`
                  : t.categories[selectedCategory ?? '']?.label ?? selectedCategory}
                {selectedSubcategoryFilter
                  ? ` • ${t.subcategories[selectedSubcategoryFilter] ?? selectedSubcategoryFilter}`
                  : ''}
                {selectedSectionFilter ? ` • ${selectedSectionFilter}` : ''}
              </h1>
            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[205px_minmax(0,1fr)_225px]">
              <aside className="h-fit space-y-3.5 rounded-2xl border-2 border-[#2D241E] bg-white p-3.5 shadow-[4px_4px_0px_#2D241E]">
                <div className="flex items-center justify-between border-b-2 border-[#2D241E] pb-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black">
                    <SlidersHorizontal className="h-3.5 w-3.5 text-[#C6613A]" />
                    {t.filtersTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSubcategoryFilter(null);
                      setSelectedGenderFilter('all');
                      setSelectedAgeFilter('all');
                      setSelectedSectionFilter(null);
                      setCurrentPage(1);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#2D241E] bg-[#FAF5EB] px-2 py-0.5 text-[10px] font-extrabold"
                  >
                    <RotateCcw className="h-2.5 w-2.5" /> {t.resetFilters}
                  </button>
                </div>

                {categorySubcategories.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-black text-[#C6613A]">{t.itemFilterLabel}</p>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSubcategoryFilter(null);
                          setSelectedSectionFilter(null);
                          setCurrentPage(1);
                        }}
                        className={`rounded-full border border-[#2D241E] px-2.5 py-0.5 text-[11px] font-extrabold ${
                          selectedSubcategoryFilter === null
                            ? 'bg-[#2D241E] text-[#FAF5EB]'
                            : 'bg-[#FAF5EB] text-[#2D241E]'
                        }`}
                      >
                        {t.allFilter}
                      </button>
                      {categorySubcategories.map((sub) => (
                        <button
                          key={sub}
                          type="button"
                          onClick={() => {
                            setSelectedSubcategoryFilter(sub);
                            setSelectedSectionFilter(null);
                            setCurrentPage(1);
                          }}
                          className={`rounded-full border border-[#2D241E] px-2.5 py-0.5 text-[11px] font-extrabold ${
                            selectedSubcategoryFilter === sub
                              ? 'bg-[#C6613A] text-[#FAF5EB]'
                              : 'bg-[#FAF5EB] text-[#2D241E]'
                          }`}
                        >
                          {t.subcategories[sub] ?? sub}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <p className="text-[11px] font-black text-[#C6613A]">{t.genderFilterLabel}</p>
                  <div className="grid grid-cols-1 gap-1">
                    {(Object.keys(t.genderOptions) as GenderFilter[]).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => {
                          setSelectedGenderFilter(g);
                          setSelectedSectionFilter(null);
                          setCurrentPage(1);
                        }}
                        className={`rounded-lg border border-[#2D241E] px-2.5 py-1 text-start text-[11px] font-extrabold ${
                          selectedGenderFilter === g
                            ? 'bg-[#2D241E] text-[#FAF5EB]'
                            : 'bg-[#FAF5EB] text-[#2D241E]'
                        }`}
                      >
                        {t.genderOptions[g]}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[11px] font-black text-[#C6613A]">{t.ageFilterLabel}</p>
                  <div className="grid grid-cols-1 gap-1">
                    {(Object.keys(t.ageOptions) as AgeFilter[]).map((age) => (
                      <button
                        key={age}
                        type="button"
                        onClick={() => {
                          setSelectedAgeFilter(age);
                          setSelectedSectionFilter(null);
                          setCurrentPage(1);
                        }}
                        className={`rounded-lg border border-[#2D241E] px-2.5 py-1 text-start text-[11px] font-extrabold ${
                          selectedAgeFilter === age
                            ? 'bg-[#C6613A] text-[#FAF5EB]'
                            : 'bg-[#FAF5EB] text-[#2D241E]'
                        }`}
                      >
                        {t.ageOptions[age]}
                      </button>
                    ))}
                  </div>
                </div>
              </aside>

              <div className="min-w-0 space-y-4">
                {pageItems.length === 0 ? (
                  <div className="rounded-2xl border-2 border-[#2D241E] bg-white p-8 text-center text-sm font-bold">
                    {t.noProducts}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {pageItems.map((item) => (
                        <article
                          key={item.id}
                          className="flex flex-col justify-between rounded-2xl border-2 border-[#2D241E] bg-white p-3 shadow-[3px_3px_0px_#2D241E]"
                        >
                          <div>
                            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#2D241E] bg-[#FAF5EB]">
                              <img
                                src={item.preview_url || item.image_url}
                                alt={item.title}
                                draggable={false}
                                onContextMenu={(e) => e.preventDefault()}
                                className="h-full w-full object-cover"
                              />
                              <Watermark />
                            </div>
                            <p className="mt-2 truncate text-[10px] font-extrabold text-[#C6613A]">
                              {item.category}
                              {item.subcategory
                                ? ` • ${t.subcategories[item.subcategory] ?? item.subcategory}`
                                : ''}
                            </p>
                            <h2 className="mt-0.5 line-clamp-1 text-sm font-black">{item.title}</h2>
                            <p className="mt-0.5 line-clamp-1 text-[10px] font-bold text-[#2D241E]/70">
                              {item.gender ? t.genderOptions[item.gender] : ''}
                              {item.section ? ` • ${item.section}` : ''}
                            </p>
                            <p className="mt-0.5 text-[10px] text-[#2D241E]/70">
                              {formatFileSize(item.file_size_bytes)}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between gap-1.5">
                            <span className="text-xs font-black">
                              ${(item.price_cents / 100).toFixed(2)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setCheckoutNotice('');
                                setCheckoutError('');
                                setCart((prev) => {
                                  const existing = prev.find((l) => l.design.id === item.id);
                                  if (existing) {
                                    return prev.map((l) =>
                                      l.design.id === item.id ? { ...l, qty: l.qty + 1 } : l
                                    );
                                  }
                                  return [...prev, { design: item, qty: 1 }];
                                });
                                setCartOpen(true);
                              }}
                              className="rounded-full border border-[#2D241E] bg-[#C6613A] px-2.5 py-1 text-[11px] font-black text-[#FAF5EB]"
                            >
                              {t.addToCart}
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-3 pt-2">
                        <button
                          type="button"
                          disabled={safePage <= 1}
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          className="inline-flex items-center gap-1 rounded-full border-2 border-[#2D241E] bg-white px-3.5 py-1 text-xs font-black disabled:opacity-40"
                        >
                          <ChevronLeft className="h-3.5 w-3.5" /> {t.prevPage}
                        </button>
                        <span className="text-xs font-black">
                          {safePage} / {totalPages}
                        </span>
                        <button
                          type="button"
                          disabled={safePage >= totalPages}
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          className="inline-flex items-center gap-1 rounded-full border-2 border-[#2D241E] bg-white px-3.5 py-1 text-xs font-black disabled:opacity-40"
                        >
                          {t.nextPage} <ChevronRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              <aside className="h-fit rounded-2xl border-2 border-[#2D241E] bg-white p-3.5 shadow-[4px_4px_0px_#2D241E]">
                <div className="mb-2.5 flex items-center justify-between border-b-2 border-[#2D241E] pb-2">
                  <h2 className="text-xs font-black text-[#C6613A]">{sectionHeading}</h2>
                  <span className="rounded-full border border-[#2D241E] bg-[#FAF5EB] px-2 py-0.5 text-[10px] font-black">
                    {availableSections.length}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSectionFilter(null);
                      setCurrentPage(1);
                    }}
                    className={`rounded-full border border-[#2D241E] px-2.5 py-0.5 text-[11px] font-extrabold ${
                      selectedSectionFilter === null
                        ? 'bg-[#2D241E] text-[#FAF5EB]'
                        : 'bg-[#FAF5EB] text-[#2D241E]'
                    }`}
                  >
                    {t.allFilter}
                  </button>
                  {availableSections.map((sec) => {
                    const label = lang === 'ar' ? sec.ar : sec.en;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => {
                          setSelectedSectionFilter((prev) => (prev === sec.en ? null : sec.en));
                          setCurrentPage(1);
                        }}
                        className={`rounded-full border border-[#2D241E] px-2.5 py-0.5 text-[11px] font-bold transition ${
                          selectedSectionFilter === sec.en
                            ? 'bg-[#C6613A] text-[#FAF5EB]'
                            : 'bg-[#FAF5EB] text-[#2D241E] hover:bg-[#CE9E6E]/35'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </aside>
            </div>
          </section>
        ) : view === 'upload' && ownerUnlocked ? (
          <section className="mx-auto max-w-6xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#2D241E] bg-white px-6 py-4 shadow-[6px_6px_0px_#2D241E]">
              <div className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-[#C6613A]" />
                <h1 className="text-2xl font-black">
                  {uploadMode === 'mockup' ? 'NAHTAS Mockup Studio' : t.uploadView.title}
                </h1>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setUploadMode('product')}
                  className={`rounded-full border-2 border-[#2D241E] px-4 py-1.5 text-xs font-black ${
                    uploadMode === 'product'
                      ? 'bg-[#2D241E] text-[#FAF5EB]'
                      : 'bg-[#FAF5EB] text-[#2D241E]'
                  }`}
                >
                  {t.uploadView.title}
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode('mockup')}
                  className={`rounded-full border-2 border-[#2D241E] px-4 py-1.5 text-xs font-black ${
                    uploadMode === 'mockup'
                      ? 'bg-[#C6613A] text-[#FAF5EB]'
                      : 'bg-[#FAF5EB] text-[#2D241E]'
                  }`}
                >
                  NAHTAS Mockup Studio
                </button>
              </div>
            </div>

            {uploadMode === 'mockup' ? (
              <div className="overflow-hidden rounded-3xl border-2 border-[#2D241E] bg-slate-950 shadow-[6px_6px_0px_#2D241E]">
                <MockupGenerator />
              </div>
            ) : (
              <div className="mx-auto max-w-3xl rounded-3xl border-2 border-[#2D241E] bg-white p-6 shadow-[6px_6px_0px_#2D241E]">
                <form onSubmit={handleCreateProduct} className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-black">
                        {t.uploadView.digitalTypeLabel}
                      </label>
                      <select
                        value={newDigitalType}
                        onChange={(e) => {
                          const nextType = e.target.value;
                          const nextSub = (subcategoriesByType[nextType] ?? [])[0] ?? '';
                          setNewDigitalType(nextType);
                          setNewSubcategory(nextSub);
                          const nextSecs = getSectionsForType(
                            nextType,
                            newGender,
                            newAgeGroup,
                            nextSub
                          );
                          setNewSection(nextSecs[0]?.en ?? '');
                        }}
                        className="w-full rounded-xl border-2 border-[#2D241E] bg-[#FAF5EB] px-3 py-2 text-sm font-bold"
                      >
                        {digitalTypes.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {activeTypeConfig?.hasSubcategory && (
                      <div>
                        <label className="mb-1 block text-xs font-black">
                          {t.uploadView.subcategoryLabel}
                        </label>
                        <select
                          value={newSubcategory}
                          onChange={(e) => {
                            const nextSub = e.target.value;
                            setNewSubcategory(nextSub);
                            const nextSecs = getSectionsForType(
                              newDigitalType,
                              newGender,
                              newAgeGroup,
                              nextSub
                            );
                            setNewSection(nextSecs[0]?.en ?? '');
                          }}
                          className="w-full rounded-xl border-2 border-[#2D241E] bg-[#FAF5EB] px-3 py-2 text-sm font-bold"
                        >
                          {availableSubcategories.map((sub) => (
                            <option key={sub} value={sub}>
                              {t.subcategories[sub] ?? sub}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-black">{t.genderFilterLabel}</label>
                      <select
                        value={newGender}
                        onChange={(e) => {
                          const nextGender = e.target.value as AudienceKey;
                          setNewGender(nextGender);
                          const nextSecs = getSectionsForType(
                            newDigitalType,
                            nextGender,
                            newAgeGroup,
                            newSubcategory
                          );
                          setNewSection(nextSecs[0]?.en ?? '');
                        }}
                        className="w-full rounded-xl border-2 border-[#2D241E] bg-[#FAF5EB] px-3 py-2 text-sm font-bold"
                      >
                        <option value="women">{t.genderOptions.women}</option>
                        <option value="men">{t.genderOptions.men}</option>
                        <option value="unisex">{t.genderOptions.unisex}</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-black">{t.ageFilterLabel}</label>
                      <select
                        value={newAgeGroup}
                        onChange={(e) => {
                          const nextAge = e.target.value as Exclude<AgeFilter, 'all'>;
                          setNewAgeGroup(nextAge);
                          const nextSecs = getSectionsForType(
                            newDigitalType,
                            newGender,
                            nextAge,
                            newSubcategory
                          );
                          setNewSection(nextSecs[0]?.en ?? '');
                        }}
                        className="w-full rounded-xl border-2 border-[#2D241E] bg-[#FAF5EB] px-3 py-2 text-sm font-bold"
                      >
                        <option value="kids_teens">{t.ageOptions.kids_teens}</option>
                        <option value="young_adults">{t.ageOptions.young_adults}</option>
                        <option value="adults">{t.ageOptions.adults}</option>
                        <option value="seniors">{t.ageOptions.seniors}</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-black">
                        {t.sectionFilterLabel}
                      </label>
                      <select
                        value={newSection}
                        onChange={(e) => setNewSection(e.target.value)}
                        className="w-full rounded-xl border-2 border-[#2D241E] bg-[#FAF5EB] px-3 py-2 text-sm font-bold"
                      >
                        {uploadSections.map((sec) => (
                          <option key={sec.id} value={sec.en}>
                            {lang === 'ar' ? sec.ar : sec.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder={t.uploadView.titlePlaceholder}
                    className="w-full rounded-xl border-2 border-[#2D241E] px-4 py-2 text-sm font-bold"
                    required
                  />

                  <textarea
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    placeholder={t.uploadView.descriptionPlaceholder}
                    className="w-full rounded-xl border-2 border-[#2D241E] px-4 py-2 text-sm font-bold"
                    rows={3}
                  />

                  <input
                    type="text"
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
                    placeholder={t.uploadView.tagsPlaceholder}
                    className="w-full rounded-xl border-2 border-[#2D241E] px-4 py-2 text-sm font-bold"
                  />

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-black">
                        {t.uploadView.mockupLabel}
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleMockupFilesChange}
                        className="w-full text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-black">
                        {t.uploadView.fileLabel}
                      </label>
                      <input
                        type="file"
                        onChange={handleProductFileChange}
                        className="w-full text-xs font-bold"
                        required
                      />
                    </div>
                  </div>

                  {activeTypeConfig?.measureMode === 'design' && (
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        value={measureWidth}
                        onChange={(e) => setMeasureWidth(e.target.value)}
                        placeholder={t.uploadView.widthPlaceholder}
                        className="rounded-xl border-2 border-[#2D241E] px-4 py-2 text-sm font-bold"
                      />
                      <input
                        type="text"
                        value={measureHeight}
                        onChange={(e) => setMeasureHeight(e.target.value)}
                        placeholder={t.uploadView.heightPlaceholder}
                        className="rounded-xl border-2 border-[#2D241E] px-4 py-2 text-sm font-bold"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <select
                      value={whoMadeIt}
                      onChange={(e) => setWhoMadeIt(e.target.value)}
                      className="rounded-xl border-2 border-[#2D241E] bg-[#FAF5EB] px-3 py-2 text-xs font-bold"
                      required
                    >
                      <option value="">{t.uploadView.q1Label}</option>
                      {WHO_MADE_IT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <select
                      value={whatIsIt}
                      onChange={(e) => setWhatIsIt(e.target.value)}
                      className="rounded-xl border-2 border-[#2D241E] bg-[#FAF5EB] px-3 py-2 text-xs font-bold"
                      required
                    >
                      <option value="">{t.uploadView.q2Label}</option>
                      {WHAT_IS_IT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                    <select
                      value={howCreated}
                      onChange={(e) => setHowCreated(e.target.value)}
                      className="rounded-xl border-2 border-[#2D241E] bg-[#FAF5EB] px-3 py-2 text-xs font-bold"
                      required
                    >
                      <option value="">{t.uploadView.q3Label}</option>
                      {HOW_CREATED_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      placeholder={t.uploadView.priceLabel}
                      className="rounded-xl border-2 border-[#2D241E] px-4 py-2 text-sm font-bold"
                    />
                    <input
                      type="number"
                      min="1"
                      value={newStockQty}
                      onChange={(e) => setNewStockQty(e.target.value)}
                      placeholder={t.uploadView.stockQtyLabel}
                      className="rounded-xl border-2 border-[#2D241E] px-4 py-2 text-sm font-bold"
                    />
                  </div>

                  <button
                    type="submit"
                    className="rounded-full border-2 border-[#2D241E] bg-[#C6613A] px-6 py-2.5 text-sm font-black text-[#FAF5EB]"
                  >
                    {t.uploadView.submit}
                  </button>
                </form>
              </div>
            )}
          </section>
        ) : view === 'dashboard' ? (
          <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-black">{t.dashboardView.title}</h1>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDashboardTab('products')}
                  className={`rounded-full border-2 border-[#2D241E] px-4 py-1.5 text-xs font-black ${
                    dashboardTab === 'products' ? 'bg-[#CE9E6E]' : 'bg-white'
                  }`}
                >
                  {t.dashboardView.productsTab}
                </button>
                <button
                  type="button"
                  onClick={() => setDashboardTab('reviews')}
                  className={`rounded-full border-2 border-[#2D241E] px-4 py-1.5 text-xs font-black ${
                    dashboardTab === 'reviews' ? 'bg-[#CE9E6E]' : 'bg-white'
                  }`}
                >
                  {t.dashboardView.reviewsTab}
                </button>
              </div>
            </div>

            {dashboardTab === 'products' ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {designs.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border-2 border-[#2D241E] bg-white p-4"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.preview_url || item.image_url}
                        alt={item.title}
                        className="h-16 w-16 rounded-xl border border-[#2D241E] object-cover"
                      />
                      <div>
                        <p className="text-sm font-black">{item.title}</p>
                        <p className="text-xs font-bold text-[#2D241E]/70">
                          {item.category}
                          {item.subcategory ? ` / ${item.subcategory}` : ''}
                          {item.section ? ` • ${item.section}` : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDesigns((prev) => prev.filter((d) => d.id !== item.id));
                        setOwnerNotice(t.ownerNotices.productDeleted);
                      }}
                      className="rounded-full border-2 border-[#2D241E] bg-[#C6613A] px-3 py-1 text-xs font-black text-[#FAF5EB]"
                    >
                      {t.dashboardView.deleteBtn}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border-2 border-[#2D241E] bg-white p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-black">{rev.author_name}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-black">
                        <Star className="h-3.5 w-3.5 fill-[#C6613A] text-[#C6613A]" />
                        {rev.rating}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#2D241E]/80">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : (
          <section className="space-y-4">
            <h1 className="text-2xl font-black">{t.ordersView.title}</h1>
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="flex items-center justify-between rounded-2xl border-2 border-[#2D241E] bg-white p-4 text-sm font-bold"
              >
                <div>
                  <p className="font-black">
                    {ord.id} — {ord.product_title}
                  </p>
                  <p className="text-xs text-[#2D241E]/70">{ord.customer_email}</p>
                </div>
                <span>${(ord.total_cents / 100).toFixed(2)}</span>
              </div>
            ))}
          </section>
        )}
      </main>

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="flex h-full w-full max-w-md flex-col justify-between border-s-2 border-[#2D241E] bg-[#FAF5EB] p-6">
            <div>
              <div className="flex items-center justify-between border-b-2 border-[#2D241E] pb-3">
                <h2 className="text-lg font-black">{t.yourCart}</h2>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="rounded-full border-2 border-[#2D241E] bg-white p-1.5"
                  aria-label={t.close}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {cart.length === 0 ? (
                  <p className="text-sm font-bold text-[#2D241E]/70">{t.emptyCart}</p>
                ) : (
                  cart.map((line) => (
                    <div
                      key={line.design.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#2D241E] bg-white p-3"
                    >
                      <div>
                        <p className="text-sm font-black">{line.design.title}</p>
                        <p className="text-xs font-bold text-[#2D241E]/70">
                          {t.qty}: {line.qty}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) =>
                              prev
                                .map((l) =>
                                  l.design.id === line.design.id ? { ...l, qty: l.qty - 1 } : l
                                )
                                .filter((l) => l.qty > 0)
                            )
                          }
                          className="rounded-full border border-[#2D241E] p-1"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) =>
                              prev.map((l) =>
                                l.design.id === line.design.id ? { ...l, qty: l.qty + 1 } : l
                              )
                            )
                          }
                          className="rounded-full border border-[#2D241E] p-1"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setCart((prev) => prev.filter((l) => l.design.id !== line.design.id))
                          }
                          className="rounded-full border border-[#2D241E] p-1 text-[#C6613A]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-3 border-t-2 border-[#2D241E] pt-4">
              <div className="flex items-center justify-between text-base font-black">
                <span>{t.total}</span>
                <span>${(cartTotalCents / 100).toFixed(2)}</span>
              </div>

              {checkoutNotice && (
                <p className="rounded-xl border border-[#2D241E] bg-[#CE9E6E]/35 p-2.5 text-xs font-extrabold">
                  {checkoutNotice}
                </p>
              )}

              {checkoutError && (
                <p className="rounded-xl border border-[#C6613A] bg-white p-2.5 text-xs font-extrabold text-[#C6613A]">
                  {checkoutError}
                </p>
              )}

              {cart.length > 0 && (
                <PayPalCheckoutButton
                  totalCents={cartTotalCents}
                  onSuccess={handlePayPalSuccess}
                  onError={handlePayPalError}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}