"use client";

import { ChangeEvent, FormEvent, useCallback, useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, ImagePlus, LoaderCircle, Plus, Sparkles, Trash2, Trophy } from "lucide-react";
import {
  getSupabaseClient,
  type ActivityCompetitionRow,
  type MemberWorkRow,
} from "@/lib/supabase";
import { WORK_CATEGORIES, WORK_STATUS_LABELS } from "@/lib/constants";
import type { SupabaseClient } from "@supabase/supabase-js";

type MemberWorksManagerProps = {
  userId: string;
  memberEmail: string;
  creatorName: string;
  creatorWilaya: string | null;
  initialCompetitionId?: string | null;
};

export function MemberWorksManager({
  userId,
  memberEmail,
  creatorName,
  creatorWilaya,
  initialCompetitionId,
}: MemberWorksManagerProps) {
  const supabase = getSupabaseClient() as SupabaseClient<any> | null;
  const [works, setWorks] = useState<MemberWorkRow[]>([]);
  const [competitions, setCompetitions] = useState<ActivityCompetitionRow[]>([]);
  const [selectedCompetitionId, setSelectedCompetitionId] = useState(initialCompetitionId || "");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const loadMemberData = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const [worksRes, compRes] = await Promise.all([
      supabase
        .from("member_works")
        .select("*")
        .eq("member_email", memberEmail.trim().toLowerCase())
        .order("created_at", { ascending: false }),
      supabase
        .from("activities_competitions")
        .select("*")
        .eq("kind", "competition")
        .eq("is_published", true)
        .in("status", ["open", "ongoing"])
        .order("created_at", { ascending: false }),
    ]);

    if (!worksRes.error && worksRes.data) {
      setWorks(worksRes.data as MemberWorkRow[]);
    }
    if (!compRes.error && compRes.data) {
      setCompetitions(compRes.data as ActivityCompetitionRow[]);
    }
    setLoading(false);
  }, [memberEmail, supabase]);

  useEffect(() => {
    void loadMemberData();
  }, [loadMemberData]);

  useEffect(() => {
    if (initialCompetitionId) setSelectedCompetitionId(initialCompetitionId);
  }, [initialCompetitionId]);

  const handleThumbnailUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !supabase) return;

    if (!file.type.startsWith("image/")) {
      setFeedback({ type: "error", message: "يرجى اختيار ملف صورة صالح (PNG أو JPG أو WEBP)." });
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setFeedback({ type: "error", message: "حجم الصورة يجب ألا يتجاوز 4 ميغابايت." });
      return;
    }

    setUploadingThumb(true);
    setFeedback(null);
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `${userId}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("member-works")
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      setUploadingThumb(false);
      setFeedback({
        type: "error",
        message: "تعذر رفع الصورة إلى التخزين السحابي حالياً. يمكنك لصق رابط صورة معاينة خارجي في الحقل أدناه.",
      });
      return;
    }

    const { data: publicData } = supabase.storage.from("member-works").getPublicUrl(filePath);
    setThumbnailUrl(publicData.publicUrl);
    setUploadingThumb(false);
    setFeedback({ type: "success", message: "تم رفع صورة المعاينة بنجاح." });
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;

    setFeedback(null);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    const title = String(form.get("title") || "").trim().slice(0, 140);
    const category = String(form.get("category") || "").trim().slice(0, 80);
    const description = String(form.get("description") || "").trim().slice(0, 1000);
    const mediaUrl = String(form.get("media_url") || "").trim().slice(0, 500);
    const thumb = thumbnailUrl.trim().slice(0, 500) || null;
    const competition = competitions.find((item) => item.id === selectedCompetitionId) || null;

    if (!title || !category || !description || !mediaUrl) {
      setFeedback({ type: "error", message: "يرجى إكمال جميع الحقول المطلوبة لرفع العمل." });
      return;
    }

    if (!/^https?:\/\//i.test(mediaUrl)) {
      setFeedback({ type: "error", message: "يجب أن يبدأ رابط العمل بـ http:// أو https://." });
      return;
    }

    if (thumb && !/^https?:\/\//i.test(thumb)) {
      setFeedback({ type: "error", message: "يجب أن يبدأ رابط صورة المعاينة بـ http:// أو https://." });
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase
      .from("member_works")
      .insert({
        member_user_id: userId,
        member_email: memberEmail.trim().toLowerCase(),
        creator_name: creatorName,
        creator_wilaya: creatorWilaya,
        title,
        category,
        description,
        media_url: mediaUrl,
        thumbnail_url: thumb,
        competition_id: competition ? competition.id : null,
        competition_title: competition ? competition.title : null,
        status: "pending",
        is_featured: false,
      } as any)
      .select()
      .single();

    setSubmitting(false);

    if (error) {
      setFeedback({
        type: "error",
        message: "تعذر إرسال العمل حالياً. تأكد من تطبيق ترحيل قاعدة البيانات أو حاول مجدداً.",
      });
      return;
    }

    if (data) {
      setWorks((prev) => [data as MemberWorkRow, ...prev]);
    }
    formElement.reset();
    setThumbnailUrl("");
    setSelectedCompetitionId("");
    setFeedback({
      type: "success",
      message: "تم رفع عملك بنجاح وهو الآن قيد المراجعة من طرف الإدارة قبل نشره في الصفحة الرئيسية.",
    });
  };

  const deletePendingWork = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from("member_works").delete().eq("id", id);
    if (!error) {
      setWorks((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const inputClass =
    "h-11 w-full rounded-xl border border-[#D4AF37]/20 bg-[#071120]/65 px-4 text-sm text-[#F8FAFC] outline-none transition placeholder:text-slate-500 focus:border-[#D4AF37]/60 focus:ring-2 focus:ring-[#D4AF37]/15";

  return (
    <div className="mt-8 space-y-8 border-t border-[#D4AF37]/15 pt-7">
      <div>
        <div className="flex items-center gap-2 text-[#F3D06B]">
          <Plus size={18} />
          <h2 className="text-xl font-extrabold text-[#F8FAFC]">رفع أعمالك / مشاريعك</h2>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
          شارك إبداعاتك مع إدارة النادي ليتم اعتمادها ونشرها في معرض أعمال الأعضاء بالصفحة الرئيسية أو ربطها بالمنافسات الجارية.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1">
              عنوان العمل <span className="text-[#F3D06B]">*</span>
            </span>
            <input
              name="title"
              required
              maxLength={140}
              onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى إدخال عنوان العمل.")}
              onInput={(event) => event.currentTarget.setCustomValidity("")}
              className={inputClass}
              placeholder="مثال: فيلم وثائقي قصير عن تلمسان"
            />
          </label>

          <label className="grid gap-1.5 text-sm font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1">
              المجال <span className="text-[#F3D06B]">*</span>
            </span>
            <select
              name="category"
              required
              defaultValue=""
              onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى اختيار المجال.")}
              onChange={(event) => event.currentTarget.setCustomValidity("")}
              className={inputClass}
            >
              <option value="" disabled>اختر مجال العمل</option>
              {WORK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5 text-sm font-semibold text-slate-200 md:col-span-2">
            <span className="inline-flex items-center gap-1">
              رابط العمل (يوتيوب / إنستغرام / تيك توك / درايف) <span className="text-[#F3D06B]">*</span>
            </span>
            <input
              name="media_url"
              type="url"
              dir="ltr"
              required
              onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى إدخال رابط صحيح يبدأ بـ http:// أو https://.")}
              onInput={(event) => event.currentTarget.setCustomValidity("")}
              className={`${inputClass} text-left`}
              placeholder="https://youtube.com/..."
            />
          </label>

          <div className="grid gap-1.5 text-sm font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              صورة المعاينة <span className="text-xs font-normal text-slate-400">(اختياري)</span>
            </span>
            <div className="flex gap-2">
              <input
                type="url"
                dir="ltr"
                value={thumbnailUrl}
                onChange={(event) => setThumbnailUrl(event.target.value)}
                className={`${inputClass} text-left`}
                placeholder="https://..."
              />
              <label
                title="رفع صورة معاينة"
                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#D4AF37]/30 bg-[#071120]/65 px-3 text-xs font-bold text-[#F3D06B] transition hover:bg-[#D4AF37]/10"
              >
                {uploadingThumb ? <LoaderCircle size={15} className="animate-spin" /> : <ImagePlus size={15} />}
                <span className="hidden sm:inline">رفع</span>
                <input type="file" accept="image/*" onChange={handleThumbnailUpload} className="hidden" />
              </label>
            </div>
          </div>

          <label className="grid gap-1.5 text-sm font-semibold text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              المشاركة في منافسة جارية <span className="text-xs font-normal text-slate-400">(اختياري)</span>
            </span>
            <select
              value={selectedCompetitionId}
              onChange={(event) => setSelectedCompetitionId(event.target.value)}
              className={inputClass}
            >
              <option value="">عمل عام (غير مرتبط بمنافسة)</option>
              {competitions.map((comp) => (
                <option key={comp.id} value={comp.id}>{comp.title}</option>
              ))}
            </select>
          </label>

          <label className="grid gap-1.5 text-sm font-semibold text-slate-200 md:col-span-2">
            <span className="inline-flex items-center gap-1">
              وصف مختصر <span className="text-[#F3D06B]">*</span>
            </span>
            <textarea
              name="description"
              rows={3}
              required
              maxLength={1000}
              onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى كتابة وصف مختصر للعمل.")}
              onInput={(event) => event.currentTarget.setCustomValidity("")}
              className="resize-y rounded-xl border border-[#D4AF37]/20 bg-[#071120]/65 px-4 py-3 text-sm leading-relaxed text-[#F8FAFC] outline-none transition placeholder:text-slate-500 focus:border-[#D4AF37]/60 focus:ring-2 focus:ring-[#D4AF37]/15"
              placeholder="عرّف بالعمل وفكرته والأدوات المستخدمة..."
            />
          </label>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitting || uploadingThumb}
              className="gold-btn h-11 w-full gap-2 rounded-xl text-sm disabled:opacity-60"
            >
              {submitting ? <LoaderCircle size={16} className="animate-spin" /> : <Plus size={16} />}
              {submitting ? "جارٍ إرسال العمل..." : "إرسال العمل للمراجعة"}
            </button>
          </div>
        </form>

        {feedback ? (
          <p
            role={feedback.type === "error" ? "alert" : "status"}
            className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
              feedback.type === "success"
                ? "border-[#10B981]/30 bg-[#10B981]/10 text-emerald-200"
                : "border-red-400/30 bg-red-400/10 text-red-200"
            }`}
          >
            {feedback.type === "success" ? <CheckCircle2 size={16} className="shrink-0" /> : null}
            <span>{feedback.message}</span>
          </p>
        ) : null}
      </div>

      <div>
        <h3 className="text-lg font-extrabold text-[#F8FAFC]">أعمالي المرفوعة ({works.length})</h3>
        {loading ? (
          <p className="mt-3 text-sm text-slate-400">جارٍ تحميل أعمالك...</p>
        ) : works.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-[#D4AF37]/20 bg-[#071120]/40 p-5 text-center text-sm text-slate-400">
            لم تقم برفع أي عمل بعد. أضف أول عمل لك عبر النموذج أعلاه!
          </p>
        ) : (
          <div className="mt-4 grid gap-3">
            {works.map((work) => {
              const statusStyle =
                work.status === "approved"
                  ? "border-[#10B981]/35 bg-[#10B981]/15 text-emerald-200"
                  : work.status === "rejected"
                    ? "border-red-400/35 bg-red-400/15 text-red-200"
                    : "border-[#F3D06B]/35 bg-[#D4AF37]/15 text-[#F3D06B]";

              return (
                <div
                  key={work.id}
                  className="rounded-2xl border border-[#D4AF37]/15 bg-[#071120]/55 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-[#F8FAFC]">{work.title}</p>
                        {work.is_featured && work.status === "approved" ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#F3D06B]/40 bg-[#D4AF37]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#F3D06B]">
                            <Sparkles size={11} />
                            عمل مميز
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-slate-400">{work.category}</p>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold ${statusStyle}`}>
                      {WORK_STATUS_LABELS[work.status]}
                    </span>
                  </div>

                  {work.competition_title ? (
                    <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-[#D4AF37]/20 bg-[#0D1B30]/70 px-2.5 py-1 text-xs text-[#F3D06B]">
                      <Trophy size={12} />
                      منافسة: {work.competition_title}
                    </p>
                  ) : null}

                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{work.description}</p>

                  {work.admin_note ? (
                    <p className="mt-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">
                      ملاحظة الإدارة: {work.admin_note}
                    </p>
                  ) : null}

                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <a
                      href={work.media_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3D06B] hover:underline"
                    >
                      <ExternalLink size={13} />
                      فتح رابط العمل
                    </a>
                    {work.status === "pending" ? (
                      <button
                        type="button"
                        onClick={() => deletePendingWork(work.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-red-300 hover:text-red-200"
                      >
                        <Trash2 size={13} />
                        حذف الطلب
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
