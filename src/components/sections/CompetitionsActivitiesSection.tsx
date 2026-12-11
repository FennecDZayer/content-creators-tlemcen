"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Award, CalendarDays, ExternalLink, Info, MapPin, Sparkles, Trophy, X } from "lucide-react";
import { GlowCard, ScrollReveal } from "@/components/ui/MotionPrimitives";
import { getSupabaseClient, type ActivityCompetitionRow } from "@/lib/supabase";
import { COMPETITION_KIND_LABELS, COMPETITION_STATUS_LABELS } from "@/lib/constants";

const tabs = [
  { id: "all", label: "الكل" },
  { id: "competition", label: "المنافسات عبر الإنترنت" },
  { id: "activity", label: "النشاطات والإعلانات" },
] as const;

function formatDateRange(start?: string | null, end?: string | null) {
  const format = (val?: string | null) => {
    if (!val) return null;
    const parsed = new Date(val);
    if (Number.isNaN(parsed.getTime())) return val;
    return new Intl.DateTimeFormat("ar-DZ", { day: "numeric", month: "short", year: "numeric" }).format(parsed);
  };
  const s = format(start);
  const e = format(end);
  if (s && e) return `${s} — ${e}`;
  return s || e || "يُعلن قريباً";
}

const statusBadgeStyle: Record<ActivityCompetitionRow["status"], string> = {
  open: "border-[#10B981]/35 bg-[#10B981]/15 text-emerald-200",
  ongoing: "border-[#F3D06B]/40 bg-[#D4AF37]/15 text-[#F3D06B]",
  soon: "border-sky-400/35 bg-sky-400/15 text-sky-200",
  closed: "border-slate-500/35 bg-slate-500/15 text-slate-300",
};

export function CompetitionsActivitiesSection() {
  const [items, setItems] = useState<ActivityCompetitionRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<"all" | "competition" | "activity">("all");
  const [selected, setSelected] = useState<ActivityCompetitionRow | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setLoaded(true);
      return;
    }

    supabase
      .from("activities_competitions")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) {
          setItems(data as ActivityCompetitionRow[]);
        }
        setLoaded(true);
      });
  }, []);

  const filtered =
    activeTab === "all" ? items : items.filter((item) => item.kind === activeTab);

  return (
    <section id="competitions" className="relative scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal>
          <p className="mb-3 text-sm font-bold tracking-[0.2em] text-[#10B981]">تحديات وفعاليات النادي</p>
          <h2 className="text-3xl font-extrabold text-[#F8FAFC] sm:text-5xl">النشاطات والمنافسات عبر الإنترنت</h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            تابع أحدث النشاطات الميدانية والإعلانات، وشارك بأعمالك في المنافسات الرقمية المفتوحة أمام أعضاء النادي والشبكة الوطنية.
          </p>
        </ScrollReveal>

        <div className="mt-9 inline-flex max-w-full flex-wrap justify-center gap-1.5 rounded-2xl border border-[#D4AF37]/15 bg-[#0D1B30]/55 p-2 shadow-[0_10px_30px_rgba(2,8,23,0.22)] backdrop-blur-xl sm:justify-start">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative shrink-0 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60 ${
                activeTab === tab.id
                  ? "text-[#071120]"
                  : "text-slate-300 hover:bg-white/5 hover:text-[#F3D06B]"
              }`}
            >
              {activeTab === tab.id ? (
                <motion.span
                  layoutId="competitions-active-pill"
                  className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#F3D06B] to-[#D4AF37]"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              ) : null}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>

        {loaded && filtered.length > 0 ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const isComp = item.kind === "competition";
              const Icon = isComp ? Trophy : Sparkles;

              return (
                <GlowCard key={item.id} className="flex h-full flex-col">
                  {item.cover_image_url ? (
                    <div className="relative aspect-[16/9] overflow-hidden rounded-t-3xl">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.cover_image_url}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#071120]/80 via-transparent to-transparent" />
                    </div>
                  ) : null}

                  <div className="relative z-10 flex flex-1 flex-col p-6">
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-bold text-[#F3D06B]">
                        <Icon size={14} />
                        {COMPETITION_KIND_LABELS[item.kind]}
                      </span>
                      <span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusBadgeStyle[item.status]}`}>
                        {COMPETITION_STATUS_LABELS[item.status]}
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-extrabold text-[#F8FAFC]">{item.title}</h3>
                    {item.theme ? (
                      <p className="mt-1.5 text-xs font-semibold text-[#10B981]">المحور: {item.theme}</p>
                    ) : null}

                    <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">
                      {item.description || "تفاصيل النشاط أو المنافسة متاحة عند فتح البطاقة."}
                    </p>

                    <div className="mt-4 space-y-2 border-t border-[#D4AF37]/10 pt-3 text-xs text-slate-300">
                      <p className="flex items-center gap-1.5">
                        <CalendarDays size={14} className="text-[#F3D06B]" />
                        {formatDateRange(item.start_date, item.end_date)}
                      </p>
                      {item.location_or_link ? (
                        <p className="flex items-center gap-1.5 truncate">
                          <MapPin size={14} className="shrink-0 text-[#10B981]" />
                          <span className="truncate">{item.location_or_link}</span>
                        </p>
                      ) : null}
                    </div>

                    {item.winner_name ? (
                      <div className="mt-3 rounded-xl border border-[#F3D06B]/30 bg-[#D4AF37]/10 px-3 py-2 text-xs text-[#F3D06B]">
                        <p className="flex items-center gap-1.5 font-bold">
                          <Award size={14} />
                          الفائز: {item.winner_name}
                        </p>
                        {item.winner_work_title ? (
                          <p className="mt-0.5 text-slate-200">العمل: {item.winner_work_title}</p>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setSelected(item)}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/25 px-3 py-2.5 text-xs font-bold text-[#F3D06B] transition-all duration-300 hover:border-[#F3D06B]/60 hover:bg-[#D4AF37]/10"
                      >
                        <Info size={14} />
                        التفاصيل والشروط
                      </button>
                      {item.status !== "closed" ? (
                        isComp ? (
                          <Link
                            href={`/forum?competition=${item.id}`}
                            className="gold-btn flex-1 gap-1.5 rounded-xl px-3 py-2.5 text-xs"
                          >
                            شارك بعملك
                          </Link>
                        ) : item.location_or_link && /^https?:\/\//i.test(item.location_or_link) ? (
                          <a
                            href={item.location_or_link}
                            target="_blank"
                            rel="noreferrer"
                            className="gold-btn flex-1 gap-1.5 rounded-xl px-3 py-2.5 text-xs"
                          >
                            رابط النشاط
                            <ExternalLink size={13} />
                          </a>
                        ) : (
                          <a
                            href="#portal"
                            className="gold-btn flex-1 gap-1.5 rounded-xl px-3 py-2.5 text-xs"
                          >
                            سجّل للمشاركة
                          </a>
                        )
                      ) : null}
                    </div>
                  </div>
                </GlowCard>
              );
            })}
          </div>
        ) : (
          <div className="mt-8 rounded-3xl border border-dashed border-[#D4AF37]/25 bg-[#0D1B30]/40 px-6 py-14 text-center">
            <p className="text-base font-bold text-slate-200">
              لا توجد نشاطات أو منافسات منشورة في هذا التصنيف حالياً. ترقّبوا الإعلانات القادمة!
            </p>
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
              className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#D4AF37]/25 bg-[#0D1B30] p-6 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="إغلاق التفاصيل"
                className="absolute left-4 top-4 grid size-10 place-items-center rounded-full border border-white/10 bg-[#071120]/85 text-white"
              >
                <X size={18} />
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs font-bold text-[#F3D06B]">
                  {COMPETITION_KIND_LABELS[selected.kind]}
                </span>
                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusBadgeStyle[selected.status]}`}>
                  {COMPETITION_STATUS_LABELS[selected.status]}
                </span>
              </div>

              <h3 className="mt-4 text-2xl font-extrabold text-[#F8FAFC]">{selected.title}</h3>
              {selected.theme ? (
                <p className="mt-1.5 text-sm font-semibold text-[#10B981]">المحور: {selected.theme}</p>
              ) : null}

              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                {selected.description}
              </p>

              {selected.rules ? (
                <div className="mt-5 rounded-2xl border border-[#D4AF37]/15 bg-[#071120]/55 p-4">
                  <p className="text-xs font-bold text-[#F3D06B]">الشروط والقواعد</p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">
                    {selected.rules}
                  </p>
                </div>
              ) : null}

              {selected.prizes ? (
                <div className="mt-4 rounded-2xl border border-[#10B981]/20 bg-[#10B981]/10 p-4">
                  <p className="text-xs font-bold text-emerald-200">الجوائز والمزايا</p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-200">
                    {selected.prizes}
                  </p>
                </div>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D4AF37]/15 pt-4 text-xs text-slate-300">
                <span>التاريخ: {formatDateRange(selected.start_date, selected.end_date)}</span>
                {selected.status !== "closed" ? (
                  selected.kind === "competition" ? (
                    <Link
                      href={`/forum?competition=${selected.id}`}
                      className="gold-btn rounded-xl px-5 py-2.5 text-sm"
                    >
                      شارك بعملك الآن
                    </Link>
                  ) : (
                    <a href="#portal" onClick={() => setSelected(null)} className="gold-btn rounded-xl px-5 py-2.5 text-sm">
                      سجّل للمشاركة
                    </a>
                  )
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
