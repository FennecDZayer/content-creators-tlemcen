"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, ExternalLink, LogOut, MessageSquare, Sparkles } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { getSupabaseClient, type SubmissionRow } from "@/lib/supabase";
import { MemberWorksManager } from "@/components/member/MemberWorksManager";

type ViewMode = "login" | "forum";
type PortalState = "loading" | "signed_out" | "sending" | "sent" | "approved" | "pending" | "rejected" | "not_found" | "error";
type MemberApplication = {
  full_name: string | null;
  wilaya: string | null;
  specialty: string | null;
  portfolio_url: string | null;
  request_type: SubmissionRow["request_type"];
};

const requestTypeLabels: Record<string, string> = {
  join_club: "عضو في النادي",
  national_network: "عضو في الشبكة الوطنية",
};

export function MemberPortal({ mode }: { mode: ViewMode }) {
  const router = useRouter();
  const supabase = getSupabaseClient();
  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [memberEmail, setMemberEmail] = useState<string | null>(null);
  const [competitionParam, setCompetitionParam] = useState<string | null>(null);
  const [portalState, setPortalState] = useState<PortalState>(supabase ? "loading" : "error");
  const [application, setApplication] = useState<MemberApplication | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setCompetitionParam(params.get("competition"));
  }, []);

  const checkApproval = useCallback(async (session: Session) => {
    const emailAddress = session.user.email;
    if (!supabase || !emailAddress) {
      setPortalState("error");
      return;
    }

    setUserId(session.user.id);
    setMemberEmail(emailAddress.trim().toLowerCase());
    setPortalState("loading");
    const { data, error } = await supabase
      .from("submissions")
      .select("full_name,status,request_type,wilaya,specialty,portfolio_url")
      .eq("member_email", emailAddress.trim().toLowerCase())
      .in("request_type", ["join_club", "national_network"])
      .order("created_at", { ascending: false });

    if (error) {
      setPortalState("error");
      return;
    }

    const applications = data as Pick<
      SubmissionRow,
      "full_name" | "status" | "request_type" | "wilaya" | "specialty" | "portfolio_url"
    >[];
    const approvedApplication = applications.find((submission) => submission.status === "approved");
    if (approvedApplication) {
      setApplication({
        full_name: approvedApplication.full_name,
        wilaya: approvedApplication.wilaya,
        specialty: approvedApplication.specialty,
        portfolio_url: approvedApplication.portfolio_url,
        request_type: approvedApplication.request_type,
      });
      setPortalState("approved");
      if (mode === "login") router.replace("/forum");
      return;
    }

    const latestApplication = applications[0];
    if (!latestApplication) {
      setApplication(null);
      setPortalState("not_found");
    } else {
      setApplication({
        full_name: latestApplication.full_name,
        wilaya: latestApplication.wilaya,
        specialty: latestApplication.specialty,
        portfolio_url: latestApplication.portfolio_url,
        request_type: latestApplication.request_type,
      });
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

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession) {
        void checkApproval(nextSession);
      } else {
        setApplication(null);
        setPortalState("signed_out");
      }
    });

    return () => authListener.subscription.unsubscribe();
  }, [checkApproval, supabase]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) {
      setPortalState("error");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;

    setPortalState("sending");
    const { error } = await supabase.auth.signInWithOtp({
      email: normalizedEmail,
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
      <section className={`w-full rounded-3xl border border-[#D4AF37]/20 bg-[#0D1B30]/80 p-6 shadow-[0_24px_60px_rgba(2,8,23,0.45)] backdrop-blur-xl sm:p-9 ${portalState === "approved" && mode === "forum" ? "max-w-3xl" : "max-w-lg"}`}>
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#F3D06B] transition-all duration-300 hover:gap-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60">
          <ArrowRight size={15} />
          العودة إلى الموقع الرئيسي
        </Link>
        <div className="mt-6 flex items-center gap-4">
          <div className="relative size-14 shrink-0 overflow-hidden rounded-full ring-1 ring-[#D4AF37]/30 shadow-[0_6px_22px_rgba(212,175,55,0.16)]">
            <Image
              src="/images/club-logo.png"
              width={56}
              height={56}
              priority
              alt="شعار نادي صنّاع المحتوى - تلمسان"
              className="aspect-square size-full rounded-full object-contain"
            />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">{heading}</h1>
            <p className="mt-0.5 text-xs text-[#F3D06B]/80">نادي صنّاع المحتوى - تلمسان</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
          الدخول متاح للأعضاء المسجلين بعد الموافقة على طلب العضوية.
        </p>

        {portalState === "loading" ? (
          <p role="status" className="mt-6 rounded-xl bg-white/5 px-4 py-3 text-sm text-slate-300">
            جارٍ التحقق من حالة العضوية...
          </p>
        ) : null}

        {portalState === "approved" ? (
          <div className="mt-6 rounded-2xl border border-[#10B981]/30 bg-[#10B981]/10 p-5">
            <div className="flex items-center gap-2 text-emerald-200">
              <Sparkles size={18} />
              <p className="font-bold">تم قبول عضويتك والتحقق منها.</p>
            </div>
            {application?.full_name ? (
              <p className="mt-2 text-base font-bold text-[#F8FAFC]">مرحباً {application.full_name}</p>
            ) : null}
            {(application?.request_type || application?.wilaya || application?.specialty) ? (
              <div className="mt-3 flex flex-wrap gap-2 text-xs">
                {application?.request_type && requestTypeLabels[application.request_type] ? (
                  <span className="rounded-full border border-[#10B981]/30 bg-[#071120]/50 px-3 py-1 font-semibold text-emerald-200">
                    {requestTypeLabels[application.request_type]}
                  </span>
                ) : null}
                {application?.wilaya ? (
                  <span className="rounded-full border border-[#D4AF37]/25 bg-[#071120]/50 px-3 py-1 text-slate-200">
                    {application.wilaya}
                  </span>
                ) : null}
                {application?.specialty ? (
                  <span className="rounded-full border border-[#D4AF37]/25 bg-[#071120]/50 px-3 py-1 text-slate-200">
                    {application.specialty}
                  </span>
                ) : null}
              </div>
            ) : null}
            {mode === "forum" ? (
              <p className="mt-3 text-sm leading-7 text-slate-300">
                يمكنك الآن الوصول إلى مساحة الأعضاء والتواصل المباشر مع إدارة النادي ومتابعة المبادرات والمشاريع.
              </p>
            ) : (
              <p className="mt-3 text-sm leading-7 text-slate-300">
                جارٍ نقلك إلى مساحة الأعضاء...
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              {mode === "login" ? (
                <Link href="/forum" className="gold-btn gap-2 rounded-xl px-4 py-2.5 text-sm">
                  الدخول إلى مساحة الأعضاء
                </Link>
              ) : null}
              <Link
                href="/#portal"
                className="gold-btn gap-2 rounded-xl px-4 py-2.5 text-sm"
              >
                <MessageSquare size={16} />
                تواصل مباشر مع إدارة النادي
              </Link>
              {application?.portfolio_url ? (
                <a
                  href={application.portfolio_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/30 px-4 py-2.5 text-sm font-bold text-[#F3D06B] transition hover:bg-[#D4AF37]/10"
                >
                  رابط أعمالي
                  <ExternalLink size={15} />
                </a>
              ) : null}
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-bold transition hover:bg-white/5"
              >
                <LogOut size={15} />
                تسجيل الخروج
              </button>
            </div>
            {mode === "forum" && userId && memberEmail ? (
              <MemberWorksManager
                userId={userId}
                memberEmail={memberEmail}
                creatorName={application?.full_name || "عضو النادي"}
                creatorWilaya={application?.wilaya || null}
                initialCompetitionId={competitionParam}
              />
            ) : null}
          </div>
        ) : null}

        {portalState === "signed_out" || portalState === "sending" ? (
          <form onSubmit={signIn} className="mt-6 grid gap-4">
            <label className="grid gap-2 text-sm font-semibold">
              البريد الإلكتروني المستخدم في طلب العضوية
              <input
                type="email"
                required
                onInvalid={(event) => event.currentTarget.setCustomValidity("يرجى إدخال بريد إلكتروني صحيح.")}
                onInput={(event) => event.currentTarget.setCustomValidity("")}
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
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setApplication(null);
                setPortalState("signed_out");
              }}
              className="text-sm font-semibold text-slate-300 underline decoration-slate-500 underline-offset-4 hover:text-[#F3D06B]"
            >
              تجربة بريد إلكتروني آخر
            </button>
            <Link
              href="/#portal"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#F3D06B] hover:underline"
            >
              <MessageSquare size={15} />
              الانتقال لبوابة التسجيل والتواصل
            </Link>
          </div>
        ) : null}
      </section>
    </main>
  );
}
