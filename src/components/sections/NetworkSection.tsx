"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { GlowCard, ScrollReveal } from "@/components/ui/MotionPrimitives";

 type Creator = {
  id: string | number;
  name?: string;
  full_name?: string;
  wilaya?: string;
  specialty?: string;
  specialization?: string;
  notes?: string;
  portfolio_url?: string;
  contact?: string;
};

const wilayas = [
  "01 - أدرار", "02 - الشلف", "03 - الأغواط", "04 - أم البواقي", "05 - باتنة", "06 - بجاية", "07 - بسكرة", "08 - بشار", "09 - البليدة", "10 - البويرة",
  "11 - تامنغست", "12 - تبسة", "13 - تلمسان", "14 - تيارت", "15 - تيزي وزو", "16 - الجزائر", "17 - الجلفة", "18 - جيجل", "19 - سطيف", "20 - سعيدة",
  "21 - سكيكدة", "22 - سيدي بلعباس", "23 - عنابة", "24 - قالمة", "25 - قسنطينة", "26 - المدية", "27 - مستغانم", "28 - المسيلة", "29 - معسكر", "30 - ورقلة",
  "31 - وهران", "32 - البيض", "33 - إليزي", "34 - برج بوعريريج", "35 - بومرداس", "36 - الطارف", "37 - تندوف", "38 - تيسمسيلت", "39 - الوادي", "40 - خنشلة",
  "41 - سوق أهراس", "42 - تيبازة", "43 - ميلة", "44 - عين الدفلى", "45 - النعامة", "46 - عين تموشنت", "47 - غرداية", "48 - غليزان", "49 - تيميمون",
  "50 - برج باجي مختار", "51 - أولاد جلال", "52 - بني عباس", "53 - إن صالح", "54 - إن قزام", "55 - تقرت", "56 - جانت", "57 - المغير", "58 - المنيعة",
  "59 - آفلو", "60 - بريكة", "61 - القنطرة", "62 - بير العاتر", "63 - العريشة", "64 - قصر الشلالة", "65 - عين وسارة", "66 - مسعد", "67 - قصر البخاري", "68 - بوسعادة", "69 - الأبيض سيدي الشيخ",
];

const placeholders: Creator[] = [
  { id: "p1", name: "أمينة بن يوسف", wilaya: "13 - تلمسان", specialty: "صناعة فيديو وتوثيق", notes: "أبدع في التوثيق البصري للفعاليات الثقافية وصناعة قصص مجتمع إبداعي قريب من الشباب." },
  { id: "p2", name: "يوسف قادري", wilaya: "31 - وهران", specialty: "مونتاج وصوتيات", notes: "مصمم ومحرر صوتي متخصص في البودكاست والمحتوى القصير الهادف والجذاب." },
  { id: "p3", name: "لينا سعدي", wilaya: "16 - الجزائر", specialty: "تصميم هوية ومحتوى", notes: "تصنع هويات بصرية عربية معاصرة وتحول الأفكار إلى حملات رقمية واضحة ومؤثرة." },
];

export function NetworkSection() {
  const [creators, setCreators] = useState<Creator[]>(placeholders);
  const [search, setSearch] = useState("");
  const [wilaya, setWilaya] = useState("الكل");

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) return;

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    supabase
      .from("submissions")
      .select("*")
      .eq("status", "approved")
      .eq("request_type", "national_network")
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) setCreators(data as Creator[]);
      });
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return creators.filter((creator) => {
      const name = (creator.name || creator.full_name || "").toLowerCase();
      const specialty = (creator.specialty || creator.specialization || "").toLowerCase();
      const matchesSearch = !query || name.includes(query) || specialty.includes(query);
      const matchesWilaya = wilaya === "الكل" || creator.wilaya?.includes(wilaya.split(" - ")[0]);
      return matchesSearch && matchesWilaya;
    });
  }, [creators, search, wilaya]);

  return (
    <section id="network" className="relative scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal>
          <p className="mb-3 text-sm font-bold tracking-[0.2em] text-[#10B981]">المبدعون في كل مكان</p>
          <h2 className="text-3xl font-extrabold text-[#F8FAFC] sm:text-5xl">شبكة صنّاع المحتوى عبر الجزائر</h2>
          <p className="mt-5 max-w-3xl leading-8 text-slate-300">
            من تلمسان ننسج شبكة تعاون تشارك المواهب، والخبرات، والأفكار عبر جميع ولايات الجزائر الـ69.
          </p>
        </ScrollReveal>

        <div className="mt-9 grid gap-3 rounded-3xl border border-[#D4AF37]/15 bg-[#0D1B30]/45 p-3 backdrop-blur-xl sm:grid-cols-[1fr_280px]">
          <label className="relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-[#F3D06B]/65" size={18} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث بالاسم أو الاختصاص"
              className="h-12 w-full rounded-2xl border border-transparent bg-[#071120]/60 pr-12 pl-4 text-sm text-[#F8FAFC] outline-none transition placeholder:text-slate-500 focus:border-[#D4AF37]/35"
            />
          </label>
          <select
            value={wilaya}
            onChange={(event) => setWilaya(event.target.value)}
            className="h-12 rounded-2xl border border-transparent bg-[#071120]/60 px-4 text-sm text-[#F8FAFC] outline-none transition focus:border-[#D4AF37]/35"
          >
            <option value="الكل">كل الولايات الـ69</option>
            {wilayas.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </div>

        <ScrollReveal className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((creator) => {
            const name = creator.name || creator.full_name || "مبدع وطني";
            const specialty = creator.specialty || creator.specialization || "محتوى إبداعي";
            const href = creator.portfolio_url || (creator.contact ? `mailto:${creator.contact}` : "#portfolio");
            return (
              <GlowCard key={creator.id} className="h-full p-6">
                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3">
                    <div className="grid size-14 place-items-center rounded-2xl border border-[#D4AF37]/25 bg-gradient-to-br from-[#D4AF37]/20 to-[#10B981]/10 text-lg font-extrabold text-[#F3D06B]">
                      {name.trim().charAt(0)}
                    </div>
                    <span className="rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-3 py-1.5 text-xs font-bold text-emerald-300">
                      {creator.wilaya || "تلمسان"}
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-extrabold text-[#F8FAFC]">{name}</h3>
                  <p className="mt-2 text-sm font-semibold text-[#F3D06B]/85">{specialty}</p>
                  <p className="mt-4 min-h-24 text-sm leading-relaxed text-slate-300">
                    {creator.notes || "مبدع شغوف يشارك في بناء شبكة وطنية للمحتوى المسؤول والأثر الإيجابي."}
                  </p>
                  <a
                    href={href}
                    target={creator.portfolio_url ? "_blank" : undefined}
                    rel={creator.portfolio_url ? "noreferrer" : undefined}
                    className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/25 px-4 py-3 text-sm font-bold text-[#F3D06B] transition-all duration-300 hover:border-[#F3D06B]/60 hover:bg-[#D4AF37]/10 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60"
                  >
                    تواصل / تصفح الأعمال
                    <ExternalLink size={15} />
                  </a>
                </div>
              </GlowCard>
            );
          })}
        </ScrollReveal>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[#D4AF37]/20 py-16 text-center text-slate-400">
            لا توجد نتائج مطابقة لبحثك.
          </div>
        ) : null}
      </div>
    </section>
  );
}
