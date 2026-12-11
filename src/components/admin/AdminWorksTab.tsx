"use client";

import { useMemo, useState } from "react";
import { Check, ExternalLink, Search, Sparkles, Trash2, Trophy, X } from "lucide-react";
import type { MemberWorkRow } from "@/lib/supabase";
import { WORK_STATUS_LABELS } from "@/lib/constants";

type AdminWorksTabProps = {
  works: MemberWorkRow[];
  inputClass: string;
  onUpdateWork: (
    id: string,
    patch: Partial<Pick<MemberWorkRow, "status" | "is_featured" | "admin_note">>,
  ) => Promise<void>;
  onDeleteWork: (id: string) => Promise<void>;
};

export function AdminWorksTab({
  works,
  inputClass,
  onUpdateWork,
  onDeleteWork,
}: AdminWorksTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("الكل");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return works.filter((work) => {
      const matchesQuery =
        !q ||
        work.title.toLowerCase().includes(q) ||
        work.creator_name.toLowerCase().includes(q) ||
        work.category.toLowerCase().includes(q);
      const matchesStatus = statusFilter === "الكل" || work.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [works, search, statusFilter]);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[1.5fr_1fr]">
        <label className="grid gap-1.5 text-xs text-slate-300">
          بحث في أعمال الأعضاء
          <div className="relative">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F3D06B]/65" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="عنوان العمل، اسم العضو، المجال..."
              className={`${inputClass} pr-9`}
            />
          </div>
        </label>

        <label className="grid gap-1.5 text-xs text-slate-300">
          حالة الاعتماد
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={inputClass}>
            <option value="الكل">الكل</option>
            <option value="pending">قيد المراجعة</option>
            <option value="approved">منشور على الرئيسية</option>
            <option value="rejected">مرفوض</option>
          </select>
        </label>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((work) => {
          const badgeStyle =
            work.status === "approved"
              ? "border-[#10B981]/35 bg-[#10B981]/15 text-emerald-200"
              : work.status === "rejected"
                ? "border-red-400/35 bg-red-400/15 text-red-200"
                : "border-[#F3D06B]/35 bg-[#D4AF37]/15 text-[#F3D06B]";

          return (
            <div key={work.id} className="flex flex-col rounded-2xl border border-[#D4AF37]/15 bg-[#071120]/55 p-4">
              {work.thumbnail_url ? (
                <div className="mb-3 aspect-video overflow-hidden rounded-xl border border-[#D4AF37]/15">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={work.thumbnail_url} alt={work.title} className="h-full w-full object-cover" />
                </div>
              ) : null}

              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold text-[#F8FAFC]">{work.title}</p>
                  <p className="mt-0.5 text-xs text-[#10B981]">
                    {work.creator_name} {work.creator_wilaya ? `• ${work.creator_wilaya}` : ""}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
                  {WORK_STATUS_LABELS[work.status]}
                </span>
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                <span className="rounded-md border border-[#D4AF37]/20 bg-[#0D1B30] px-2 py-0.5 text-[#F3D06B]">
                  {work.category}
                </span>
                {work.is_featured ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#F3D06B]/40 bg-[#D4AF37]/20 px-2 py-0.5 font-bold text-[#F3D06B]">
                    <Sparkles size={10} />
                    مثبّت كمميز
                  </span>
                ) : null}
                {work.competition_title ? (
                  <span className="inline-flex items-center gap-1 rounded-md border border-sky-400/25 bg-sky-400/10 px-2 py-0.5 text-sky-200">
                    <Trophy size={10} />
                    {work.competition_title}
                  </span>
                ) : null}
              </div>

              <p className="mt-2.5 flex-1 text-xs leading-relaxed text-slate-300">{work.description}</p>

              <a
                href={work.media_url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#F3D06B] hover:underline"
              >
                <ExternalLink size={13} />
                معاينة رابط العمل
              </a>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#D4AF37]/10 pt-3">
                <button
                  type="button"
                  onClick={() => void onUpdateWork(work.id, { status: "approved" })}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 px-2.5 py-2 text-xs font-bold text-emerald-200 hover:bg-[#10B981]/20"
                >
                  <Check size={13} />
                  اعتماد ونشر
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void onUpdateWork(work.id, {
                      status: "approved",
                      is_featured: !work.is_featured,
                    })
                  }
                  className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2.5 py-2 text-xs font-bold ${
                    work.is_featured
                      ? "border-[#F3D06B] bg-[#D4AF37]/25 text-[#F3D06B]"
                      : "border-[#D4AF37]/30 text-[#F3D06B] hover:bg-[#D4AF37]/10"
                  }`}
                >
                  <Sparkles size={13} />
                  {work.is_featured ? "إلغاء التمييز" : "تمييز"}
                </button>
                <button
                  type="button"
                  title="رفض / إخفاء"
                  onClick={() => void onUpdateWork(work.id, { status: "rejected", is_featured: false })}
                  className="grid size-8 place-items-center rounded-lg border border-red-400/25 text-red-300 hover:bg-red-400/10"
                >
                  <X size={14} />
                </button>
                <button
                  type="button"
                  title="حذف"
                  onClick={() => void onDeleteWork(work.id)}
                  className="grid size-8 place-items-center rounded-lg border border-slate-500/25 text-slate-300 hover:bg-slate-500/10"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 ? (
          <p className="col-span-full py-12 text-center text-slate-400">
            لا توجد أعمال أعضاء مطابقة حالياً.
          </p>
        ) : null}
      </div>
    </div>
  );
}
