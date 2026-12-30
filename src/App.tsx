import { useMemo, useState } from "react";

type CategoryKey = "books" | "wallart" | "planners";
type TabKey = "all" | CategoryKey;

interface SectionItem {
  en: string;
  ar: string;
}

interface CategoryGroup {
  label: string;
  badgeClass: string;
  items: SectionItem[];
}

const CATEGORIES: Record<CategoryKey, CategoryGroup> = {
  books: {
    label: "Books",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    items: [
      { en: "Mindset & Self-Improvement", ar: "تطوير الذات والعقلية" },
      { en: "Productivity & Time Management", ar: "الإنتاجية وإدارة الوقت" },
      { en: "Business, Finance & Side Hustles", ar: "الأعمال، المال، والمشاريع الجانبية" },
      { en: "Psychology & Relationships", ar: "علم النفس والعلاقات" },
      { en: "Health, Fitness & Nutrition", ar: "الصحة، اللياقة، والتغذية" },
      { en: "Mental Health & Stress Relief", ar: "الصحة النفسية وتخفيف التوتر" },
      { en: "Parenting & Family Life", ar: "التربية والحياة الأسرية" },
      { en: "Kids Picture Books & Bedtime Stories", ar: "قصص أطفال مصورة وما قبل النوم" },
      { en: "Educational & Early Learning Books", ar: "كتب تعليمية وتأسيس مبكر" },
      { en: "Activity, Puzzle & Brain Games", ar: "كتب أنشطة وألغاز وتنشيط الذهن" },
      { en: "Coloring Books (Adults & Teens)", ar: "كتب تلوين للكبار واليافعين" },
      { en: "Cooking, Recipes & Meal Prep", ar: "الطبخ، الوصفات، وتحضير الوجبات" },
      { en: "Travel Guides & Solo Adventures", ar: "أدلة السفر والرحلات الفردية" },
      { en: "History, Biographies & True Stories", ar: "التاريخ، السير، والقصص الواقعية" },
      { en: "Fiction: Romance & Contemporary", ar: "روايات رومانسية ومعاصرة" },
      { en: "Fiction: Mystery, Thriller & Crime", ar: "غموض، إثارة، وجريمة" },
      { en: "Fiction: Fantasy & Sci-Fi", ar: "فانتازيا وخيال علمي" },
      { en: "Poetry & Short Reflections", ar: "شعر وخواطر قصيرة" },
      { en: "Faith, Spirituality & Gratitude", ar: "الروحانيات والامتنان" },
      { en: "Hobbies, Crafts & Home DIY", ar: "هوايات، حرف يدوية، وأعمال منزلية" },
    ],
  },
  wallart: {
    label: "Wall Art",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    items: [
      { en: "Minimalist & Line Art", ar: "بساطة وخطوط فنية" },
      { en: "Abstract & Modern Geometry", ar: "تجريدي وهندسة حديثة" },
      { en: "Botanical, Floral & Herbs", ar: "نباتات، أزهار، وأعشاب" },
      { en: "Landscape, Nature & Mountains", ar: "مناظر طبيعية وجبال" },
      { en: "Coastal, Ocean & Beach Vibes", ar: "سواحل، محيط، وأجواء بحرية" },
      { en: "Retro & Vintage Posters", ar: "ملصقات ريترو وفينتاج" },
      { en: "Typography & Motivational Quotes", ar: "تايبوجرافي واقتباسات تحفيزية" },
      { en: "Kitchen, Coffee & Dining Art", ar: "مطبخ، قهوة، وغرف الطعام" },
      { en: "Nursery & Kids Room Prints", ar: "غرف الأطفال والرضع" },
      { en: "Animals, Wildlife & Pets", ar: "حيوانات، حياة برية، وحيوانات أليفة" },
      { en: "Architecture, Cities & Maps", ar: "عمارة، مدن، وخرائط" },
      { en: "Japandi, Boho & Earth Tones", ar: "جابندي، بوهو، وألوان ترابية" },
      { en: "Space, Astronomy & Celestial", ar: "فضاء، فلك، ورموز سماوية" },
      { en: "Music, Vinyl & Pop Culture Aesthetic", ar: "موسيقى وجماليات ثقافة بصرية عامة" },
      { en: "Sports, Fitness & Outdoor Gear", ar: "رياضة، لياقة، ومعدات خارجية" },
      { en: "Fashion, Beauty & Editorial", ar: "أزياء، جمال، وإخراج تحريري" },
      { en: "Dark Academia & Moody Art", ar: "دارك أكاديميا ولوحات داكنة" },
      { en: "Gallery Wall Sets & Bundles", ar: "أطقم جدارية متناسقة" },
      { en: "Seasonal & Holiday Decor", ar: "ديكور المواسم والأعياد" },
      { en: "Black & White Photography", ar: "تصوير أبيض وأسود" },
    ],
  },
  planners: {
    label: "Planners",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    items: [
      { en: "Daily Planners & Time Blocking", ar: "مخططات يومية وتقسيم الوقت" },
      { en: "Weekly & Monthly Calendars", ar: "تقويمات أسبوعية وشهرية" },
      { en: "Undated Perpetual Planners", ar: "مخططات غير مؤرخة قابلة للبدء في أي وقت" },
      { en: "Goal Setting, Habit & Routine Trackers", ar: "الأهداف، العادات، والروتين" },
      { en: "Business, CEO & Project Planners", ar: "مخططات الأعمال وإدارة المشاريع" },
      { en: "Content Creator & Social Media Planners", ar: "مخططات صناع المحتوى" },
      { en: "Budget, Expense & Debt Trackers", ar: "الميزانية، المصاريف، وسداد الديون" },
      { en: "Student, Study & Exam Planners", ar: "مخططات الطلاب والمذاكرة والامتحانات" },
      { en: "Teacher & Lesson Planners", ar: "مخططات المعلمين والحصص" },
      { en: "Fitness, Workout & Macro Logs", ar: "سجلات التمارين واللياقة" },
      { en: "Meal Prep, Grocery & Recipe Planners", ar: "تحضير الوجبات وقوائم التسوق" },
      { en: "Wellness, Mood & Sleep Journals", ar: "مذكرات الصحة النفسية والمزاج والنوم" },
      { en: "ADHD-Friendly & Low-Overwhelm Planners", ar: "مخططات مبسطة لتقليل التشتت" },
      { en: "Wedding, Event & Party Planners", ar: "تنظيم الأعراس والفعاليات" },
      { en: "Travel & Vacation Itineraries", ar: "خطط السفر والرحلات" },
      { en: "Home Management & Cleaning Schedules", ar: "إدارة المنزل وجداول التنظيف" },
      { en: "Pregnancy, Baby & Family Organizers", ar: "منظمات الحمل والطفل والأسرة" },
      { en: "Pet Care & Vet Trackers", ar: "رعاية الحيوانات الأليفة والمواعيد" },
      { en: "Reading Logs & Book Journals", ar: "سجلات القراءة ومذكرات الكتب" },
      { en: "Gift, Holiday & Wishlist Planners", ar: "تخطيط الهدايا والمواسم" },
    ],
  },
};

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const keys: CategoryKey[] =
      activeTab === "all" ? ["books", "wallart", "planners"] : [activeTab];

    return keys.flatMap((key) => {
      const cat = CATEGORIES[key];
      return cat.items
        .map((item, idx) => ({
          ...item,
          index: idx + 1,
          label: cat.label,
          badgeClass: cat.badgeClass,
        }))
        .filter(
          (item) =>
            !q ||
            item.en.toLowerCase().includes(q) ||
            item.ar.toLowerCase().includes(q)
        );
    });
  }, [activeTab, searchQuery]);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setToast(`تم نسخ: ${text}`);
      window.setTimeout(() => setToast(null), 1800);
    });
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: "all", label: "الكل (60)" },
    { key: "books", label: "Books (20)" },
    { key: "wallart", label: "Wall Art (20)" },
    { key: "planners", label: "Planners (20)" },
  ];

  return (
    <div dir="rtl" className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">
              دليل أقسام المتجر (60 قسماً)
            </h1>
            <p className="text-sm text-slate-500">
              Books • Wall Art • Planners
            </p>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث عن قسم (عربي أو إنجليزي)..."
            className="w-full md:w-80 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition"
          />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="mb-4 text-sm text-slate-600 flex items-center justify-between">
          <span>
            عدد الأقسام المعروضة:{" "}
            <strong className="text-slate-900">{filteredItems.length}</strong>
          </span>
          <span className="text-xs text-slate-400">
            اضغط على أي بطاقة لنسخ الاسم الإنجليزي
          </span>
        </div>

        {filteredItems.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
            <p className="text-slate-500 font-semibold">
              لا توجد أقسام مطابقة لبحثك.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map((item) => (
              <button
                key={`${item.label}-${item.index}`}
                type="button"
                onClick={() => handleCopy(item.en)}
                className="text-right bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-400 hover:shadow-md transition flex flex-col justify-between gap-3 group"
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${item.badgeClass}`}
                  >
                    {item.label}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">
                    #{item.index}
                  </span>
                </div>
                <div>
                  <h2
                    className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-700 transition"
                    dir="ltr"
                  >
                    {item.en}
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">{item.ar}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </main>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-sm px-4 py-2.5 rounded-xl shadow-lg z-50">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;