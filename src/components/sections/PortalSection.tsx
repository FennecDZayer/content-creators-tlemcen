"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, LoaderCircle, Send, TriangleAlert } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { GlowCard, ScrollReveal } from "@/components/ui/MotionPrimitives";

type RequestType = "join_club" | "national_network" | "production_service" | "initiative";

const requestTypes: Array<{ value: RequestType; label: string }> = [
  { value: "join_club", label: "الانضمام للنادي" },
  { value: "national_network", label: "التسجيل في الشبكة الوطنية" },
  { value: "production_service", label: "طلب خدمة إنتاج أو تعاون إعلامي" },
  { value: "initiative", label: "اقتراح مبادرة مشتركة" },
];

const wilayas = [
  "01 - أدرار", "02 - الشلف", "03 - الأغواط", "04 - أم البواقي", "05 - باتنة", "06 - بجاية", "07 - بسكرة", "08 - بشار", "09 - البليدة", "10 - البويرة",
  "11 - تامنغست", "12 - تبسة", "13 - تلمسان", "14 - تيارت", "15 - تيزي وزو", "16 - الجزائر", "17 - الجلفة", "18 - جيجل", "19 - سطيف", "20 - سعيدة",
  "21 - سكيكدة", "22 - سيدي بلعباس", "23 - عنابة", "24 - قالمة", "25 - قسنطينة", "26 - المدية", "27 - مستغانم", "28 - المسيلة", "29 - معسكر", "30 - ورقلة",
  "31 - وهران", "32 - البيض", "33 - إليزي", "34 - برج بوعريريج", "35 - بومرداس", "36 - الطارف", "37 - تندوف", "38 - تيسمسيلت", "39 - الوادي", "40 - خنشلة",
  "41 - سوق أهراس", "42 - تيبازة", "43 - ميلة", "44 - عين الدفلى", "45 - النعامة", "46 - عين تموشنت", "47 - غرداية", "48 - غليزان", "49 - تيميمون",
  "50 - برج باجي مختار", "51 - أولاد جلال", "52 - بني عباس", "53 - إن صالح", "54 - إن قزام", "55 - تقرت", "56 - جانت", "57 - المغير", "58 - المنيعة",
  "59 - آفلو", "60 - بريكة", "61 - القنطرة", "62 - بير العاتر", "63 - العريشة", "64 - قصر الشلالة", "65 - عين وسارة", "66 - مسعد", "67 - قصر البخاري", "68 - بوسعادة", "69 - الأبيض سيدي الشيخ",
];

const specialties = [
  "تصوير ومونتاج",
  "صناعة فيديو",
  "بودكاست",
  "تصميم",
  "كتابة محتوى",
  "إدارة منصات",
  "مجال آخر",
];

export function PortalSection() {
  const [requestType, setRequestType] = useState<RequestType>("join_club");
  const [submitting, setSubmitting] = useState(false);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const isMemberRegistration = requestType === "join_club" || requestType === "national_network";

  const clearPasswordFields = () => {
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    const formElement = event.currentTarget;
    const form = new FormData(formElement);

    if (!consentAccepted) {
      setFeedback({
        type: "error",
        message: "يرجى قراءة سياسة الخصوصية والموافقة عليها قبل إرسال الطلب.",
      });
      return;
    }

    const honeypot = String(form.get("website_confirm") || "").trim();
    if (honeypot) {
      setFeedback({
        type: "success",
        message: "تم استلام طلبك بنجاح. سيتواصل معك فريق نادي صنّاع المحتوى قريباً.",
      });
      formElement.reset();
      setConsentAccepted(false);
      clearPasswordFields();
      return;
    }

    const cooldownKey = "portal_submission_cooldown";
    const lastSubmission = Number(window.localStorage.getItem(cooldownKey) || "0");
    const remainingSeconds = Math.ceil((lastSubmission + 60_000 - Date.now()) / 1000);
    if (remainingSeconds > 0) {
      setFeedback({
        type: "error",
        message: `يرجى الانتظار ${remainingSeconds} ثانية قبل إرسال طلب آخر.`,
      });
      return;
    }

    const payload = {
      full_name: String(form.get("full_name") || "").trim().slice(0, 120),
      member_email: String(form.get("member_email") || "").trim().toLowerCase().slice(0, 254),
      wilaya: String(form.get("wilaya") || "").trim().slice(0, 100),
      specialty: String(form.get("specialty") || "").trim().slice(0, 120),
      contact_info: String(form.get("contact_info") || "").trim().slice(0, 200),
      phone: String(form.get("phone") || "").trim().slice(0, 30),
      portfolio_url: String(form.get("portfolio_url") || "").trim().slice(0, 500) || null,
      notes: String(form.get("notes") || "").trim().slice(0, 2000),
      request_type: requestType,
      status: "pending" as const,
    };

    if (!payload.full_name || !payload.member_email || !payload.wilaya || !payload.specialty || !payload.contact_info || !payload.phone || !payload.notes) {
      setFeedback({ type: "error", message: "يرجى إدخال رقم الهاتف والبريد الإلكتروني والنبذة، وإكمال جميع الحقول المطلوبة." });
      return;
    }

    const phoneDigits = payload.phone.replace(/\D/g, "");
    if (!/^\+?[0-9 -]+$/.test(payload.phone) || phoneDigits.length < 9 || phoneDigits.length > 15) {
      setFeedback({ type: "error", message: "يرجى إدخال رقم هاتف صحيح يتكون من 9 إلى 15 رقماً، ويقبل الأرقام والمسافات والشرطات ورمز + في البداية فقط." });
      return;
    }

    if (payload.portfolio_url && !/^https?:\/\//i.test(payload.portfolio_url)) {
      setFeedback({ type: "error", message: "يجب أن يبدأ رابط الأعمال بـ http:// أو https://." });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.member_email)) {
      setFeedback({ type: "error", message: "يرجى إدخال بريد إلكتروني صحيح لاستخدامه في دخول الأعضاء." });
      clearPasswordFields();
      return;
    }

    if (isMemberRegistration) {
      if (password.length < 8) {
        setFeedback({ type: "error", message: "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل." });
        clearPasswordFields();
        return;
      }
      if (password !== confirmPassword) {
        setFeedback({ type: "error", message: "كلمتا المرور غير متطابقتين." });
        clearPasswordFields();
        return;
      }
    }

    setSubmitting(true);
    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!supabaseUrl || !supabaseAnonKey) {
        setFeedback({
          type: "error",
          message: "تعذر إرسال الطلب حالياً لأن إعدادات Supabase غير متوفرة. يرجى المحاولة لاحقاً.",
        });
        return;
      }

      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      if (!supabase) {
        setFeedback({
          type: "error",
          message: "تعذر إرسال الطلب حالياً. يرجى المحاولة لاحقاً.",
        });
        return;
      }
      const { error } = await supabase.from("submissions").insert(payload);

      if (error) throw error;

      if (isMemberRegistration) {
        const { error: signUpError } = await supabase.auth.signUp({
          email: payload.member_email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/forum` },
        });

        setFeedback({
          type: "success",
          message: signUpError
            ? "تم استلام طلبك، لكن تعذر إنشاء الحساب الآن. يمكنك لاحقاً استعمال «نسيت كلمة المرور» من صفحة دخول الأعضاء."
            : "تم استلام طلبك. أرسلنا رسالة تأكيد إلى بريدك، افتح الرابط لتأكيد حسابك. سيتواصل معك فريق النادي بعد مراجعة الطلب. إن كان لديك حساب سابق، استعمل «نسيت كلمة المرور» من صفحة دخول الأعضاء.",
        });
      } else {
        setFeedback({
          type: "success",
          message: "تم استلام طلبك بنجاح. سيتواصل معك فريق نادي صنّاع المحتوى قريباً.",
        });
      }
      formElement.reset();
      setConsentAccepted(false);
      window.localStorage.setItem(cooldownKey, Date.now().toString());
    } catch (error) {
      console.error("Submission error:", error);

      const supabaseMessage =
        typeof error === "object" && error !== null && "message" in error
          ? String((error as { message?: unknown }).message || "")
          : error instanceof Error
            ? error.message
            : "";

      setFeedback({
        type: "error",
        message:
          process.env.NODE_ENV === "development" && supabaseMessage
            ? `تعذر إرسال الطلب الآن. يرجى مراجعة البيانات والمحاولة مرة أخرى (${supabaseMessage})`
            : "تعذر إرسال الطلب الآن. يرجى مراجعة البيانات والمحاولة مرة أخرى.",
      });
    } finally {
      clearPasswordFields();
      setSubmitting(false);
    }
  };

  const inputClass = "h-12 w-full rounded-xl border border-[#D4AF37]/15 bg-[#071120]/55 px-4 text-sm text-[#F8FAFC] outline-none transition placeholder:text-slate-500 focus:border-[#D4AF37]/55 focus:ring-2 focus:ring-[#D4AF37]/10";

  return (
    <section id="portal" className="relative scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-7xl">
        <ScrollReveal>
          <p className="mb-3 text-sm font-bold tracking-[0.2em] text-[#10B981]">نبدأ معاً</p>
          <h2 className="text-3xl font-extrabold text-[#F8FAFC] sm:text-5xl">بوابة التسجيل والتعاون والمبادرات</h2>
        </ScrollReveal>

        <ScrollReveal className="mt-9">
          <GlowCard className="p-4 sm:p-6 lg:p-8">
            <div className="relative z-10">
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="نوع الطلب">
                {requestTypes.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    role="tab"
                    aria-selected={requestType === type.value}
                    onClick={() => {
                      setRequestType(type.value);
                      setFeedback(null);
                    }}
                    className={`relative min-h-11 flex-1 basis-55 rounded-xl border px-3 py-3 text-xs font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60 sm:text-sm ${
                      requestType === type.value
                        ? "border-transparent"
                        : "border-[#D4AF37]/10 bg-[#071120]/35 hover:border-[#D4AF37]/25 hover:bg-white/5"
                    }`}
                  >
                    {requestType === type.value ? (
                      <motion.span
                        layoutId="portal-request-pill"
                        className="absolute inset-0 rounded-xl bg-linear-to-br from-[#F3D06B] to-[#D4AF37]"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    ) : null}
                    <span className={`relative z-10 ${requestType === type.value ? "text-[#071120]" : "text-slate-300"}`}>
                      {type.label}
                    </span>
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleSubmit}
                onInvalid={() => setFeedback(null)}
                onInput={() => setFeedback(null)}
                onChange={() => setFeedback(null)}
                className="mt-7 grid gap-5 md:grid-cols-2"
              >
                <label className="grid gap-2 text-sm font-semibold text-slate-200">
                  <span className="inline-flex items-center gap-1">
                    الاسم الكامل <span className="text-[#F3D06B]">*</span>
                  </span>
                  <input
                    name="full_name"
                    required
                    onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى إدخال الاسم الكامل.")}
                    onInput={(event) => event.currentTarget.setCustomValidity("")}
                    className={inputClass}
                    placeholder="اكتب اسمك الكامل"
                  />
                </label>

                <label className="grid gap-2 text-sm font-semibold text-slate-200">
                  <span className="inline-flex items-center gap-1">
                    البريد الإلكتروني لدخول الأعضاء <span className="text-[#F3D06B]">*</span>
                  </span>
                  <input
                    name="member_email"
                    type="email"
                    dir="ltr"
                    required
                    maxLength={254}
                    onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى إدخال بريد إلكتروني صحيح لدخول الأعضاء.")}
                    onInput={(event) => event.currentTarget.setCustomValidity("")}
                    className={`${inputClass} text-left`}
                    placeholder="name@example.com"
                  />
                </label>

                <label className="grid gap-2 text-sm font-semibold text-slate-200">
                  <span className="inline-flex items-center gap-1">
                    الولاية <span className="text-[#F3D06B]">*</span>
                  </span>
                  <select
                    name="wilaya"
                    required
                    defaultValue=""
                    onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى اختيار الولاية.")}
                    onChange={(event) => event.currentTarget.setCustomValidity("")}
                    className={inputClass}
                  >
                    <option value="" disabled>اختر ولايتك</option>
                    {wilayas.map((wilaya) => <option key={wilaya}>{wilaya}</option>)}
                  </select>
                </label>

                <label className="grid gap-2 text-sm font-semibold text-slate-200">
                  <span className="inline-flex items-center gap-1">
                    التخصص / المجال <span className="text-[#F3D06B]">*</span>
                  </span>
                  <select
                    name="specialty"
                    required
                    defaultValue=""
                    onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى اختيار التخصص أو المجال.")}
                    onChange={(event) => event.currentTarget.setCustomValidity("")}
                    className={inputClass}
                  >
                    <option value="" disabled>اختر تخصصك</option>
                    {specialties.map((specialty) => <option key={specialty}>{specialty}</option>)}
                  </select>
                </label>

                <label className="grid gap-2 text-sm font-semibold text-slate-200">
                  <span className="inline-flex items-center gap-1">
                    وسيلة التواصل <span className="text-[#F3D06B]">*</span>
                  </span>
                  <input
                    name="contact_info"
                    required
                    onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى إدخال وسيلة التواصل.")}
                    onInput={(event) => event.currentTarget.setCustomValidity("")}
                    className={inputClass}
                    placeholder="البريد أو الهاتف أو حساب التواصل"
                    maxLength={200}
                  />
                </label>

                <label className="grid gap-2 text-sm font-semibold text-slate-200">
                  <span className="inline-flex items-center gap-1">
                    رقم الهاتف <span className="text-[#F3D06B]">*</span>
                  </span>
                  <input
                    name="phone"
                    type="tel"
                    dir="ltr"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    maxLength={30}
                    onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى إدخال رقم هاتف صحيح يتكون من 9 إلى 15 رقماً، ويقبل الأرقام والمسافات والشرطات ورمز + في البداية فقط.")}
                    onInput={(event) => event.currentTarget.setCustomValidity("")}
                    className={`${inputClass} text-left`}
                    placeholder="+213 555 123 456"
                  />
                </label>

                <label className="grid gap-2 text-sm font-semibold text-slate-200 md:col-span-2">
                  <span className="inline-flex items-center gap-1">
                    نبذة مختصرة أو تفاصيل الطلب / المبادرة <span className="text-[#F3D06B]">*</span>
                  </span>
                  <textarea
                    name="notes"
                    rows={5}
                    required
                    onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى كتابة نبذة مختصرة أو تفاصيل الطلب.")}
                    onInput={(event) => event.currentTarget.setCustomValidity("")}
                    className="resize-y rounded-xl border border-[#D4AF37]/15 bg-[#071120]/55 px-4 py-3 text-sm leading-relaxed text-[#F8FAFC] outline-none transition placeholder:text-slate-500 focus:border-[#D4AF37]/55 focus:ring-2 focus:ring-[#D4AF37]/10"
                    placeholder="شاركنا فكرة مختصرة ومعلومات مفيدة..."
                  />
                </label>

                {isMemberRegistration ? (
                  <>
                    <label className="grid gap-2 text-sm font-semibold text-slate-200">
                      <span className="inline-flex items-center gap-1">
                        كلمة المرور <span className="text-[#F3D06B]">*</span>
                      </span>
                      <input
                        name="password"
                        type="password"
                        dir="rtl"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.currentTarget.value)}
                        onInvalid={(event) => event.currentTarget.setCustomValidity("يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.")}
                        onInput={(event) => event.currentTarget.setCustomValidity("")}
                        className={inputClass}
                        placeholder="••••••••"
                      />
                    </label>

                    <label className="grid gap-2 text-sm font-semibold text-slate-200">
                      <span className="inline-flex items-center gap-1">
                        تأكيد كلمة المرور <span className="text-[#F3D06B]">*</span>
                      </span>
                      <input
                        name="confirm_password"
                        type="password"
                        dir="rtl"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.currentTarget.value)}
                        onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى تأكيد كلمة المرور ومطابقتها.")}
                        onInput={(event) => event.currentTarget.setCustomValidity("")}
                        className={inputClass}
                        placeholder="••••••••"
                      />
                    </label>
                  </>
                ) : null}

                <div className="md:col-span-2">
                  <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#D4AF37]/15 bg-[#071120]/35 p-4 text-sm leading-7 text-slate-200 transition hover:border-[#D4AF37]/30">
                    <input
                      name="privacy_consent"
                      type="checkbox"
                      required
                      checked={consentAccepted}
                      onChange={(event) => {
                        setConsentAccepted(event.currentTarget.checked);
                        event.currentTarget.setCustomValidity("");
                        setFeedback(null);
                      }}
                      onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى الموافقة على سياسة الخصوصية قبل إرسال الطلب.")}
                      className="mt-1 size-4 shrink-0 accent-[#D4AF37]"
                    />
                    <span>
                      أوافق على{" "}
                      <Link
                        href="/privacy"
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-[#F3D06B] underline decoration-[#D4AF37]/50 underline-offset-4 hover:text-[#F8E59A]"
                      >
                        سياسة الخصوصية
                      </Link>{" "}
                      وأسمح للنادي بمعالجة بياناتي للتواصل وتنظيم العضوية.
                    </span>
                  </label>
                </div>

                <div className="md:col-span-2">
                  <motion.button
                    type="submit"
                    disabled={submitting}
                    onClick={() => setFeedback(null)}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.98 }}
                    className="gold-btn min-h-12 w-full cursor-pointer gap-2 border-0 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting ? <LoaderCircle className="animate-spin" size={18} /> : <Send size={18} />}
                    {submitting ? "جارٍ الإرسال..." : "إرسال الطلب"}
                  </motion.button>
                </div>
              </form>

              <AnimatePresence mode="wait">
                {feedback ? (
                  <motion.div
                    key={feedback.type}
                    initial={{ opacity: 0, y: 14, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    role="status"
                    className={`mt-5 flex items-start gap-3 rounded-2xl border p-4 ${feedback.type === "success" ? "border-[#10B981]/30 bg-[#10B981]/10 text-emerald-100" : "border-red-400/30 bg-red-400/10 text-red-100"}`}
                  >
                    {feedback.type === "success" ? <CheckCircle2 className="mt-0.5 shrink-0 text-[#10B981]" size={22} /> : <TriangleAlert className="mt-0.5 shrink-0 text-red-400" size={22} />}
                    <p className="leading-7">{feedback.message}</p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </GlowCard>
        </ScrollReveal>
      </div>
    </section>
  );
}
