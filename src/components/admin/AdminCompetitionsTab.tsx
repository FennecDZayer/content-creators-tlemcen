"use client";

import { FormEvent, useState } from "react";
import { Award, Eye, EyeOff, Pencil, Plus, Trash2, Trophy } from "lucide-react";
import type { ActivityCompetitionRow, MemberWorkRow } from "@/lib/supabase";
import { COMPETITION_KIND_LABELS, COMPETITION_STATUS_LABELS } from "@/lib/constants";

type AdminCompetitionsTabProps = {
  items: ActivityCompetitionRow[];
  works: MemberWorkRow[];
  inputClass: string;
  onSave: (
    payload: Omit<ActivityCompetitionRow, "id" | "created_at" | "updated_at">,
    editId?: string,
  ) => Promise<boolean>;
  onTogglePublish: (id: string, nextPublished: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export function AdminCompetitionsTab({
  items,
  works,
  inputClass,
  onSave,
  onTogglePublish,
  onDelete,
}: AdminCompetitionsTabProps) {
  const [editing, setEditing] = useState<ActivityCompetitionRow | null>(null);
  const [formKey, setFormKey] = useState(0);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    const payload: Omit<ActivityCompetitionRow, "id" | "created_at" | "updated_at"> = {
      title: String(form.get("title") || "").trim(),
      kind: (String(form.get("kind") || "competition") as "competition" | "activity"),
      theme: String(form.get("theme") || "").trim() || null,
      description: String(form.get("description") || "").trim() || null,
      rules: String(form.get("rules") || "").trim() || null,
      prizes: String(form.get("prizes") || "").trim() || null,
      status: (String(form.get("status") || "open") as ActivityCompetitionRow["status"]),
      start_date: String(form.get("start_date") || "").trim() || null,
      end_date: String(form.get("end_date") || "").trim() || null,
      location_or_link: String(form.get("location_or_link") || "").trim() || null,
      cover_image_url: String(form.get("cover_image_url") || "").trim() || null,
      is_published: form.get("is_published") === "on",
      winner_name: String(form.get("winner_name") || "").trim() || null,
      winner_work_title: String(form.get("winner_work_title") || "").trim() || null,
    };

    const ok = await onSave(payload, editing?.id);
    if (ok) {
      setEditing(null);
      setFormKey((k) => k + 1);
    }
  };

  const startEdit = (item: ActivityCompetitionRow) => {
    setEditing(item);
    setFormKey((k) => k + 1);
  };

  const cancelEdit = () => {
    setEditing(null);
    setFormKey((k) => k + 1);
  };

  return (
    <div className="space-y-6">
      <form
        key={formKey}
        onSubmit={handleSubmit}
        className="grid gap-3 rounded-2xl border border-[#D4AF37]/15 bg-[#071120]/45 p-4 md:grid-cols-2 lg:grid-cols-3"
      >
        <div className="flex items-center justify-between md:col-span-2 lg:col-span-3">
          <p className="font-bold text-[#F3D06B]">
            {editing ? `تعديل: ${editing.title}` : "إضافة منافسة أو نشاط جديد"}
          </p>
          {editing ? (
            <button type="button" onClick={cancelEdit} className="text-xs text-slate-300 underline">
              إلغاء التعديل
            </button>
          ) : null}
        </div>

        <input
          name="title"
          required
          defaultValue={editing?.title || ""}
          placeholder="العنوان *"
          className={inputClass}
        />
        <select name="kind" defaultValue={editing?.kind || "competition"} className={inputClass}>
          <option value="competition">منافسة عبر الإنترنت</option>
          <option value="activity">نشاط أو إعلان</option>
        </select>
        <select name="status" defaultValue={editing?.status || "open"} className={inputClass}>
          <option value="open">مفتوح للتسجيل</option>
          <option value="ongoing">جارٍ الآن</option>
          <option value="soon">قريباً</option>
          <option value="closed">مختتم</option>
        </select>

        <input
          name="theme"
          defaultValue={editing?.theme || ""}
          placeholder="المحور / الموضوع (اختياري)"
          className={inputClass}
        />
        <input
          name="start_date"
          type="date"
          defaultValue={editing?.start_date || ""}
          title="تاريخ البداية"
          className={inputClass}
        />
        <input
          name="end_date"
          type="date"
          defaultValue={editing?.end_date || ""}
          title="تاريخ النهاية"
          className={inputClass}
        />

        <input
          name="location_or_link"
          defaultValue={editing?.location_or_link || ""}
          placeholder="المكان أو رابط الحدث (اختياري)"
          className={inputClass}
        />
        <input
          name="cover_image_url"
          type="url"
          dir="ltr"
          defaultValue={editing?.cover_image_url || ""}
          placeholder="https://... (صورة الغلاف اختياري)"
          className={`${inputClass} text-left`}
        />
        <label className="flex h-11 items-center gap-2 rounded-xl border border-[#D4AF37]/15 bg-[#071120]/55 px-3 text-xs text-slate-200">
          <input
            name="is_published"
            type="checkbox"
            defaultChecked={editing ? editing.is_published : true}
            className="size-4 accent-[#D4AF37]"
          />
          منشور على الصفحة الرئيسية
        </label>

        <textarea
          name="description"
          defaultValue={editing?.description || ""}
          placeholder="وصف النشاط أو المنافسة..."
          rows={2}
          className="rounded-xl border border-[#D4AF37]/15 bg-[#071120]/55 px-3 py-2 text-sm outline-none focus:border-[#D4AF37]/50 md:col-span-2 lg:col-span-3"
        />
        <textarea
          name="rules"
          defaultValue={editing?.rules || ""}
          placeholder="الشروط والقواعد (اختياري)"
          rows={2}
          className="rounded-xl border border-[#D4AF37]/15 bg-[#071120]/55 px-3 py-2 text-sm outline-none focus:border-[#D4AF37]/50 md:col-span-1 lg:col-span-2"
        />
        <textarea
          name="prizes"
          defaultValue={editing?.prizes || ""}
          placeholder="الجوائز والمزايا (اختياري)"
          rows={2}
          className="rounded-xl border border-[#D4AF37]/15 bg-[#071120]/55 px-3 py-2 text-sm outline-none focus:border-[#D4AF37]/50"
        />

        <input
          name="winner_name"
          defaultValue={editing?.winner_name || ""}
          placeholder="اسم الفائز (للإعلان بعد الاختتام)"
          className={inputClass}
        />
        <input
          name="winner_work_title"
          defaultValue={editing?.winner_work_title || ""}
          placeholder="عنوان العمل الفائز (اختياري)"
          className={inputClass}
        />
        <button type="submit" className="gold-btn h-11 gap-2 rounded-xl text-sm">
          <Plus size={16} />
          {editing ? "حفظ التعديلات" : "إضافة ونشر"}
        </button>
      </form>

      <div className="grid gap-3 md:grid-cols-2">
        {items.map((item) => {
          const submissionCount = works.filter((w) => w.competition_id === item.id).length;
          return (
            <div key={item.id} className="rounded-2xl border border-[#D4AF37]/15 bg-[#071120]/50 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-[#10B981]">
                    {COMPETITION_KIND_LABELS[item.kind]} • {COMPETITION_STATUS_LABELS[item.status]}
                  </span>
                  <h4 className="mt-1 font-bold text-[#F8FAFC]">{item.title}</h4>
                </div>
                <span className="rounded-full border border-[#D4AF37]/25 px-2.5 py-0.5 text-[11px] text-[#F3D06B]">
                  {item.is_published ? "منشور" : "مخفي"}
                </span>
              </div>

              {item.kind === "competition" ? (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-sky-300">
                  <Trophy size={13} />
                  المشاركات المرفوعة: {submissionCount}
                </p>
              ) : null}

              {item.winner_name ? (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#F3D06B]/30 bg-[#D4AF37]/10 px-2.5 py-1 text-xs text-[#F3D06B]">
                  <Award size={12} />
                  الفائز: {item.winner_name}
                </p>
              ) : null}

              <p className="mt-2 text-xs leading-relaxed text-slate-400">{item.description}</p>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/25 px-3 py-1.5 text-xs font-bold text-[#F3D06B] hover:bg-[#D4AF37]/10"
                >
                  <Pencil size={12} />
                  تعديل
                </button>
                <button
                  type="button"
                  onClick={() => void onTogglePublish(item.id, !item.is_published)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/5"
                >
                  {item.is_published ? <EyeOff size={12} /> : <Eye size={12} />}
                  {item.is_published ? "إخفاء" : "نشر"}
                </button>
                <button
                  type="button"
                  onClick={() => void onDelete(item.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-400/25 px-3 py-1.5 text-xs text-red-300 hover:bg-red-400/10"
                >
                  <Trash2 size={12} />
                  حذف
                </button>
              </div>
            </div>
          );
        })}
        {items.length === 0 ? (
          <p className="col-span-full py-10 text-center text-slate-400">
            لا توجد منافسات أو نشاطات بعد. أضف أول منافسة أو نشاط من النموذج أعلاه.
          </p>
        ) : null}
      </div>
    </div>
  );
}
