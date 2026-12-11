"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Play, X } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { GlowCard, ScrollReveal } from "@/components/ui/MotionPrimitives";

 type ProjectItem = {
  id: string | number;
  title: string;
  category: string;
  creator_name?: string;
  description?: string;
  thumbnail_url?: string;
  media_url?: string;
};

const categories = ["الكل", "فيديو وتصوير", "بودكاست", "تصميم ومونتاج", "تغطيات إعلامية"];

const fallbackProjects: ProjectItem[] = [
  {
    id: "podcast",
    title: "بودكاست الشباب",
    category: "بودكاست",
    creator_name: "فريق نادي تلمسان",
    description: "حوارات ملهمة مع مواهب محلية تكشف مسارات الإبداع والعمل المسؤول.",
    thumbnail_url: "/images/showcase-creative.jpg",
  },
  {
    id: "national-days",
    title: "تغطية الأيام الوطنية",
    category: "تغطيات إعلامية",
    creator_name: "فرقة التغطية والإعلام",
    description: "تغطية احترافية للفعاليات التراثية والوطنية من قلب دار الشباب العقيد لطفي.",
    thumbnail_url: "/images/showcase-heritage.jpg",
  },
  {
    id: "awareness",
    title: "مضات توعوية",
    category: "تصميم ومونتاج",
    creator_name: "ورشة المونتاج الرقمي",
    description: "سلسلة قصيرة بصرياً وفكراً لتعزيز الوعي البيئي والمجتمعي لدى الشباب.",
    thumbnail_url: "/images/showcase-team.jpg",
  },
];

export function PortfolioSection() {
  const [projects, setProjects] = useState<ProjectItem[]>(fallbackProjects);
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) return;

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          setProjects(data as ProjectItem[]);
        }
      });
  }, []);

  const filtered = activeCategory === "الكل"
    ? projects
    : projects.filter((project) => project.category === activeCategory);

  return (
    <section id="portfolio" className="relative scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal>
          <p className="mb-3 text-sm font-bold tracking-[0.2em] text-[#10B981]">إنتاجاتنا</p>
          <h2 className="text-3xl font-extrabold text-[#F8FAFC] sm:text-5xl">معرض أعمال وإنتاجات النادي</h2>
        </ScrollReveal>

        <div className="mt-9 inline-flex max-w-full flex-wrap justify-center gap-1.5 rounded-2xl border border-[#D4AF37]/15 bg-[#0D1B30]/55 p-2 shadow-[0_10px_30px_rgba(2,8,23,0.22)] backdrop-blur-xl sm:justify-start">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`relative shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60 ${activeCategory === category ? "text-[#071120]" : "text-slate-300 hover:bg-white/5 hover:text-[#F3D06B]"}`}
            >
              {activeCategory === category ? (
                <motion.span
                  layoutId="portfolio-active-pill"
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#F3D06B] to-[#D4AF37]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : null}
              <span className="relative z-10">{category}</span>
            </button>
          ))}
        </div>

        <motion.div layout className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((project) => (
              <motion.div
                layout
                key={project.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35 }}
              >
                <GlowCard className="h-full">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-t-3xl">
                    {project.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={project.thumbnail_url} alt={`صورة توضيحية لمشروع ${project.title}`} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                    ) : (
                      <div className="grid h-full place-items-center bg-gradient-to-br from-[#0D1B30] to-[#071120]">
                        <Play className="text-[#D4AF37]/70" size={34} />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#071120]/75 via-transparent to-transparent" />
                    <span className="absolute right-4 top-4 rounded-full border border-[#F3D06B]/30 bg-[#071120]/80 px-3 py-1.5 text-xs font-bold text-[#F3D06B] backdrop-blur-xl">
                      {project.category}
                    </span>
                  </div>
                  <div className="relative z-10 p-6">
                    <p className="text-xs font-semibold text-[#10B981]">{project.creator_name || "نادي صنّاع المحتوى"}</p>
                    <h3 className="mt-2 text-xl font-extrabold text-[#F8FAFC]">{project.title}</h3>
                    <p className="mt-3 min-h-16 text-sm leading-relaxed text-slate-300">{project.description || "إنتاج إبداعي قيد المتابعة والتوثيق ضمن أنشطة النادي."}</p>
                    <button
                      type="button"
                      onClick={() => setSelected(project)}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/25 px-4 py-3 text-sm font-bold text-[#F3D06B] transition-all duration-300 hover:border-[#F3D06B]/60 hover:bg-[#D4AF37]/10 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60"
                    >
                      معاينة العمل
                      <Play size={16} />
                    </button>
                  </div>
                </GlowCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-dashed border-[#D4AF37]/20 py-16 text-center text-slate-400">لا توجد إنتاجات في هذا التصنيف حالياً.</div>
        ) : null}
      </div>

      <AnimatePresence>
        {selected ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}
            className="fixed inset-0 z-[70] grid place-items-center bg-[#020617]/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97 }}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#D4AF37]/25 bg-[#0D1B30] shadow-2xl"
            >
              <button type="button" onClick={() => setSelected(null)} aria-label="إغلاق المعاينة" className="absolute left-4 top-4 z-10 grid size-10 place-items-center rounded-full border border-white/10 bg-[#071120]/85 text-white">
                <X size={18} />
              </button>
              {selected.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={selected.thumbnail_url} alt={`معاينة مشروع ${selected.title}`} className="aspect-video w-full object-cover" />
              ) : null}
              <div className="p-6 sm:p-8">
                <span className="text-sm text-[#10B981]">{selected.category}</span>
                <h3 className="mt-2 text-2xl font-extrabold text-[#F8FAFC]">{selected.title}</h3>
                <p className="mt-4 leading-8 text-slate-300">{selected.description}</p>
                {selected.media_url ? (
                  <a href={selected.media_url} target="_blank" rel="noreferrer" className="gold-btn mt-6 rounded-xl px-5 py-3 text-sm">
                    فتح العمل <ExternalLink size={16} />
                  </a>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
