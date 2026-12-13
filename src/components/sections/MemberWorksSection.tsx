"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, MapPin, Play, Sparkles, Trophy, User, X } from "lucide-react";
import { GlowCard, ScrollReveal } from "@/components/ui/MotionPrimitives";
import { getSupabaseClient, type PublicMemberWorkRow } from "@/lib/supabase";
import { WORK_CATEGORIES } from "@/lib/constants";

const filterCategories = ["الكل", ...WORK_CATEGORIES];

export function MemberWorksSection() {
  const [works, setWorks] = useState<PublicMemberWorkRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("الكل");
  const [selected, setSelected] = useState<PublicMemberWorkRow | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoaded(true);
      return;
    }

    supabase
      .from("public_member_works")
      .select("id,thumbnail_url,category,is_featured,creator_name,creator_wilaya,title,competition_title,description,media_url,created_at")
      .eq("status", "approved")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) {
          setWorks(data as PublicMemberWorkRow[]);
        }
        setLoaded(true);
      });
  }, []);

  const filtered =
    activeCategory === "الكل"
      ? works
      : works.filter((work) => work.category === activeCategory);

  return (
    <section id="member-works" className="relative scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal>
          <p className="mb-3 text-sm font-bold tracking-[0.2em] text-[#10B981]">إبداعات الأعضاء</p>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold text-[#F8FAFC] sm:text-5xl">معرض أعمال أعضاء النادي</h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
                أعمال ومشاريع مختارة ومعتمدة من إدارة النادي يقدمها الأعضاء المبدعون من تلمسان ومختلف ولايات الوطن.
              </p>
            </div>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/35 px-4 py-2.5 text-sm font-bold text-[#F3D06B] transition-all duration-300 hover:border-[#F3D06B]/60 hover:bg-[#D4AF37]/10"
            >
              شارك عملك من حسابك
            </Link>
          </div>
        </ScrollReveal>

        <div className="mt-9 inline-flex max-w-full flex-wrap justify-center gap-1.5 rounded-2xl border border-[#D4AF37]/15 bg-[#0D1B30]/55 p-2 shadow-[0_10px_30px_rgba(2,8,23,0.22)] backdrop-blur-xl sm:justify-start">
          {filterCategories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setActiveCategory(category)}
              className={`relative shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60 ${
                activeCategory === category
                  ? "text-[#071120]"
                  : "text-slate-300 hover:bg-white/5 hover:text-[#F3D06B]"
              }`}
            >
              {activeCategory === category ? (
                <motion.span
                  layoutId="member-works-active-pill"
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#F3D06B] to-[#D4AF37]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : null}
              <span className="relative z-10">{category}</span>
            </button>
          ))}
        </div>

        {loaded && filtered.length > 0 ? (
          <motion.div layout className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((work) => (
                <motion.div
                  layout
                  key={work.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35 }}
                >
                  <GlowCard className="flex h-full flex-col">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-t-3xl">
                      {work.thumbnail_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={work.thumbnail_url}
                          alt={`معاينة عمل ${work.title}`}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="grid h-full place-items-center bg-gradient-to-br from-[#0D1B30] to-[#071120]">
                          <Play className="text-[#D4AF37]/70" size={34} />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#071120]/80 via-transparent to-transparent" />
                      <span className="absolute right-4 top-4 rounded-full border border-[#F3D06B]/30 bg-[#071120]/80 px-3 py-1.5 text-xs font-bold text-[#F3D06B] backdrop-blur-xl">
                        {work.category}
                      </span>
                      {work.is_featured ? (
                        <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full border border-[#10B981]/35 bg-[#10B981]/20 px-3 py-1.5 text-xs font-bold text-emerald-200 backdrop-blur-xl">
                          <Sparkles size={12} />
                          عمل مميز
                        </span>
                      ) : null}
                    </div>
                    <div className="relative z-10 flex flex-1 flex-col p-6">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#10B981]">
                          <User size={13} />
                          {work.creator_name}
                        </span>
                        {work.creator_wilaya ? (
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <MapPin size={12} />
                            {work.creator_wilaya}
                          </span>
                        ) : null}
                      </div>
                      <h3 className="mt-2 text-xl font-extrabold text-[#F8FAFC]">{work.title}</h3>
                      {work.competition_title ? (
                        <p className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#D4AF37]/20 bg-[#071120]/60 px-2.5 py-1 text-xs font-semibold text-[#F3D06B]">
                          <Trophy size={12} />
                          {work.competition_title}
                        </p>
                      ) : null}
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">{work.description}</p>
                      <button
                        type="button"
                        onClick={() => setSelected(work)}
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
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-[#D4AF37]/25 bg-[#0D1B30]/40 px-6 py-14 text-center">
            <p className="text-base font-bold text-slate-200">
              {works.length === 0
                ? "سيتم عرض أعمال الأعضاء المعتمدة هنا فور مراجعتها من طرف إدارة النادي."
                : "لا توجد أعمال معتمدة في هذا التصنيف حالياً."}
            </p>
            <Link
              href="/login"
              className="gold-btn mt-5 inline-flex rounded-xl px-5 py-2.5 text-sm"
            >
              دخول الأعضاء لرفع عمل جديد
            </Link>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSelected(null);
            }}
            className="fixed inset-0 z-[70] grid place-items-center bg-[#020617]/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97 }}
              className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#D4AF37]/25 bg-[#0D1B30] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="إغلاق المعاينة"
                className="absolute left-4 top-4 z-10 grid size-10 place-items-center rounded-full border border-white/10 bg-[#071120]/85 text-white"
              >
                <X size={18} />
              </button>
              {selected.thumbnail_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selected.thumbnail_url}
                  alt={`معاينة عمل ${selected.title}`}
                  className="aspect-video w-full object-cover"
                />
              ) : null}
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="font-bold text-[#10B981]">{selected.category}</span>
                  <span className="text-slate-400">•</span>
                  <span className="text-slate-200">{selected.creator_name}</span>
                  {selected.creator_wilaya ? (
                    <span className="text-slate-400">({selected.creator_wilaya})</span>
                  ) : null}
                </div>
                <h3 className="mt-2 text-2xl font-extrabold text-[#F8FAFC]">{selected.title}</h3>
                {selected.competition_title ? (
                  <p className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/25 bg-[#071120]/60 px-3 py-1.5 text-xs font-bold text-[#F3D06B]">
                    <Trophy size={13} />
                    مشارك في منافسة: {selected.competition_title}
                  </p>
                ) : null}
                <p className="mt-4 leading-relaxed text-slate-300">{selected.description}</p>
                <a
                  href={selected.media_url}
                  target="_blank"
                  rel="noreferrer"
                  className="gold-btn mt-6 gap-2 rounded-xl px-5 py-3 text-sm"
                >
                  فتح العمل
                  <ExternalLink size={16} />
                </a>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
