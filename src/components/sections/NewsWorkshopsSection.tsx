"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, GraduationCap, Newspaper } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { GlowCard, ScrollReveal } from "@/components/ui/MotionPrimitives";

 type NewsItem = {
  id: string | number;
  title: string;
  type?: string;
  category?: string;
  date?: string;
  published_at?: string;
  summary?: string;
  description?: string;
};

const filters = ["الكل", "أخبار وفعاليات", "ورشات تكوينية"];

const fallbackNews: NewsItem[] = [
  {
    id: "workshop",
    title: "ورشة صناعة المحتوى المسؤول داخل دار الشباب العقيد لطفي",
    type: "ورشات تكوينية",
    date: "2026-12-18",
    summary:
      "ورشة تطبيقية تجمع الشباب حول كتابة السيناريو، التصوير بالهاتف، الأخلاقيات الرقمية، وإنتاج قصة مؤثرة مرتبطة بواقع تلمسان.",
  },
  {
    id: "event",
    title: "لقاء تشبيك المبدعين في تلمسان - قباسة",
    type: "أخبار وفعاليات",
    date: "2026-12-24",
    summary:
      "فعالية تعارف وتبادل مشاريع تجمع مبدعي دار الشباب العقيد لطفي وتتجه نحو بناء شبكات تعاون جديدة عبر ولايات الوطن.",
  },
];

function formatDate(value?: string) {
  if (!value) return "قريباً";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-DZ", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

export function NewsWorkshopsSection() {
  const [items, setItems] = useState<NewsItem[]>(fallbackNews);
  const [activeFilter, setActiveFilter] = useState("الكل");

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) return;

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    supabase
      .from("news_workshops")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) setItems(data as NewsItem[]);
      });
  }, []);

  const filtered = activeFilter === "الكل"
    ? items
    : items.filter((item) => (item.type || item.category) === activeFilter);

  return (
    <section id="news" className="relative scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal>
          <p className="mb-3 text-sm font-bold tracking-[0.2em] text-[#10B981]">تابع مسار النادي</p>
          <h2 className="text-3xl font-extrabold text-[#F8FAFC] sm:text-5xl">أخبار وورشات النادي</h2>
        </ScrollReveal>

        <div className="mt-9 inline-flex max-w-full flex-wrap justify-center gap-1.5 rounded-2xl border border-[#D4AF37]/15 bg-[#0D1B30]/55 p-2 shadow-[0_10px_30px_rgba(2,8,23,0.22)] backdrop-blur-xl sm:justify-start">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className="relative shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-300 hover:bg-white/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60"
            >
              {activeFilter === filter ? (
                <motion.span
                  layoutId="news-active-pill"
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#F3D06B] to-[#D4AF37]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : null}
              <span className={`relative z-10 ${activeFilter === filter ? "text-[#071120]" : "text-slate-300"}`}>
                {filter}
              </span>
            </button>
          ))}
        </div>

        <motion.div layout className="mt-8 grid gap-5 md:grid-cols-2">
          {filtered.map((item) => {
            const type = item.type || item.category || "أخبار وفعاليات";
            const isWorkshop = type.includes("ورشة");
            const Icon = isWorkshop ? GraduationCap : Newspaper;
            const date = item.date || item.published_at;

            return (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
              >
                <GlowCard className="h-full p-6 sm:p-8">
                  <div className="relative z-10 flex h-full flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <span className="grid size-12 shrink-0 place-items-center rounded-2xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 text-[#F3D06B]">
                        <Icon size={22} />
                      </span>
                      <div className="flex items-center gap-2 rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
                        <CalendarDays size={14} />
                        {formatDate(date)}
                      </div>
                    </div>
                    <span className="mt-6 text-xs font-bold text-[#10B981]">{type}</span>
                    <h3 className="mt-2 text-xl font-extrabold leading-8 text-[#F8FAFC] sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-4 leading-relaxed text-slate-300">
                      {item.summary || item.description || "تفاصيل إضافية عن هذه الفعالية ستعلن قريباً عبر صفحات نادي صنّاع المحتوى بتلمسان."}
                    </p>
                  </div>
                </GlowCard>
              </motion.div>
            );
          })}
        </motion.div>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[#D4AF37]/20 py-16 text-center text-slate-400">
            لا توجد عناصر في هذا التصنيف حالياً.
          </div>
        ) : null}
      </div>
    </section>
  );
}
