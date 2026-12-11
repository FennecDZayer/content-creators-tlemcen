"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseClient, type SubmissionRow } from "@/lib/supabase";

type ViewMode = "login" | "forum";
type PortalState = "loading" | "signed_out" | "sending" | "sent" | "approved" | "pending" | "rejected" | "not_found" | "error";
type MemberApplication = {
  full_name: string | null;
};

export function MemberPortal({ mode }: { mode: ViewMode }) {
  const router = useRouter();
  const supabase = getSupabaseClient();
  const [email, setEmail] = useState("");
  const [portalState, setPortalState] = useState<PortalState>(supabase ? "loading" : "error");
  const [application, setApplication] = useState<MemberApplication | null>(null);

  const checkApproval = useCallback(async (session: Session) => {
    const memberEmail = session.user.email;
    if (!supabase || !memberEmail) {
      setPortalState("error");
      return;
    }

    setPortalState("loading");
    const { data, error } = await supabase
      .from("submissions")
      .select("full_name,status,request_type")
      .eq("member_email", memberEmail.toLowerCase())
      .in("request_type", ["join_club", "national_network"])
      .order("created_at", { ascending: false });

    if (error) {
      setPortalState("error");
      return;
    }

    const applications = data as Pick<SubmissionRow, "full_name" | "status" | "request_type">[];
    const approvedApplication = applications.find((submission) => submission.status === "approved");
    if (approvedApplication) {
      setApplication({ full_name: approvedApplication.full_name });
      setPortalState("approved");
      if (mode === "login") router.replace("/forum");
      return;
    }

    const latestApplication = applications[0];
    if (!latestApplication) {
      setApplication(null);
      setPortalState("not_found");
    } else {
      setApplication({ full_name: latestApplication.full_name });
      setPortalState(latestApplication.status === "rejected" ? "rejected" : "pending");
    }
  }, [mode, router, supabase]);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        setPortalState("error");
      } else if (data.session) {
        void checkApproval(data.session);
      } else {
        setPortalState("signed_out");
      }
    });
  }, [checkApproval, supabase]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) {
      setPortalState("error");
      return;
    }

    setPortalState("sending");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${window.location.origin}/forum` },
    });

    setPortalState(error ? "error" : "sent");
  };

  const signOut = async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) {
      setPortalState("error");
      return;
    }
    setApplication(null);
    setPortalState("signed_out");
  };

  const heading = mode === "forum" ? "مساحة الأعضاء" : "دخول الأعضاء";
  const messages: Partial<Record<PortalState, string>> = {
    sent: "تم إرسال رابط الدخول إلى بريدك الإلكتروني. افتح الرابط من نفس الجهاز لإكمال الدخول.",
    pending: "طلب العضوية الخاص بك قيد المراجعة. ستتمكن من دخول مساحة الأعضاء بعد قبول الطلب.",
    rejected: "نعتذر، تم رفض طلب العضوية. لا يمكن دخول مساحة الأعضاء بهذا الطلب.",
    not_found: "لا يوجد طلب تسجيل مرتبط بهذا البريد الإلكتروني. سجّل من الصفحة الرئيسية أولاً باستخدام البريد نفسه.",
    error: "تعذر التحقق من العضوية الآن. يرجى المحاولة لاحقاً أو التواصل مع إدارة النادي.",
  };

  return (
    <main className="grid min-h-screen place-items-center bg-[#071120] px-5 py-12 text-[#F8FAFC]">
      <section className="w-full max-w-lg rounded-3xl border border-[#D4AF37]/20 bg-[#0D1B30]/75 p-6 shadow-2xl sm:p-9">
        <Link href="/" className="text-sm font-bold text-[#F3D06B] hover:underline">
          العودة إلى الموقع الرئيسي
        </Link>
        <div className="mt-6 flex items-center gap-4">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-full">
            <Image
              src="/images/club-logo.png"
              width={56}
              height={56}
              alt="شعار نادي صنّاع المحتوى - تلمسان"
              className="aspect-square size-full rounded-full object-cover"
            />
          </div>
          <h1 className="text-2xl font-extrabold">{heading}</h1>
        </div>
        <p className="mt-3 leading-7 text-slate-300">
          الدخول متاح للمسجلين الذين تمت الموافقة على طلب عضويتهم فقط.
        </p>

        {portalState === "loading" ? (
          <p role="status" className="mt-6 rounded-xl bg-white/5 px-4 py-3 text-sm text-slate-300">
            جارٍ التحقق من حالة العضوية...
          </p>
        ) : null}

        {portalState === "approved" ? (
          <div className="mt-6 rounded-2xl border border-[#10B981]/30 bg-[#10B981]/10 p-5">
            <p className="font-bold text-emerald-200">تم قبول عضويتك والتحقق منها.</p>
            {application?.full_name ? <p className="mt-2 text-sm text-slate-200">مرحباً {application.full_name}</p> : null}
            {mode === "forum" ? (
              <p className="mt-3 text-sm leading-7 text-slate-300">
                يمكنك الآن الوصول إلى مساحة الأعضاء. ستتوفر أدوات المنتدى هنا عند إطلاقها.
              </p>
            ) : null}
            <button type="button" onClick={signOut} className="mt-5 rounded-xl border border-white/15 px-4 py-2 text-sm font-bold hover:bg-white/5">
              تسجيل الخروج
            </button>
          </div>
        ) : null}

        {portalState === "signed_out" || portalState === "sending" ? (
          <form onSubmit={signIn} className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold">
              البريد الإلكتروني المستخدم في طلب العضوية
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-12 w-full rounded-xl border border-[#D4AF37]/20 bg-[#071120]/65 px-4 outline-none focus:border-[#D4AF37]/60"
                placeholder="name@example.com"
              />
            </label>
            <button type="submit" disabled={portalState === "sending"} className="gold-btn h-12 rounded-xl disabled:opacity-60">
              {portalState === "sending" ? "جارٍ إرسال رابط الدخول..." : "إرسال رابط الدخول"}
            </button>
          </form>
        ) : null}

        {messages[portalState] ? (
          <p
            role={portalState === "error" ? "alert" : "status"}
            className={`mt-6 rounded-xl border px-4 py-3 text-sm leading-7 ${
              portalState === "error"
                ? "border-red-400/25 bg-red-400/10 text-red-200"
                : "border-[#D4AF37]/20 bg-[#D4AF37]/10 text-[#F3D06B]"
            }`}
          >
            {messages[portalState]}
          </p>
        ) : null}

        {portalState === "pending" || portalState === "rejected" || portalState === "not_found" || portalState === "error" ? (
          <button
            type="button"
            onClick={() => {
              setApplication(null);
              setPortalState("signed_out");
            }}
            className="mt-4 text-sm font-semibold text-slate-300 underline decoration-slate-500 underline-offset-4 hover:text-[#F3D06B]"
          >
            تجربة بريد إلكتروني آخر
          </button>
        ) : null}
      </section>
    </main>
  );
}
