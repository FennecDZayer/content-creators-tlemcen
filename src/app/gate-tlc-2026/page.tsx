"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  CalendarDays,
  Check,
  Download,
  FileText,
  FolderKanban,
  LogOut,
  Mail,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabase";
import { AdminMembersTab, type AdminSubmission } from "@/components/admin/AdminMembersTab";
import { AdminWorksTab } from "@/components/admin/AdminWorksTab";
import { AdminCompetitionsTab } from "@/components/admin/AdminCompetitionsTab";
import { ExecutiveAdminDashboard } from "@/components/admin/ExecutiveAdminDashboard";
import type { ActivityCompetitionRow, MemberWorkRow } from "@/lib/supabase";

 type Submission = {
  id: string | number;
  full_name?: string;
  member_email?: string;
  wilaya?: string;
  specialty?: string;
  contact_info?: string;
  portfolio_url?: string;
  notes?: string;
  request_type?: string;
  status?: string;
  created_at?: string;
};

 type Project = {
  id: string | number;
  title: string;
  category?: string;
  creator_name?: string;
  media_url?: string;
  thumbnail_url?: string;
  description?: string;
  created_at?: string;
};

 type NewsWorkshop = {
  id: string | number;
  title: string;
  type?: "news" | "workshop";
  event_date?: string;
  summary?: string;
  image_url?: string;
  created_at?: string;
};

 type Stats = {
  id?: number;
  members_count?: number;
  wilayas_count?: number;
  projects_count?: number;
  workshops_count?: number;
};

const tabs = [
  { id: "submissions", label: "إدارة الطلبات والتشبيك", icon: Users },
  { id: "projects", label: "إدارة معرض الأعمال", icon: FolderKanban },
  { id: "news", label: "الأخبار والورشات", icon: CalendarDays },
  { id: "stats", label: "إحصائيات الموقع", icon: BarChart3 },
];

const requestTypeLabels: Record<string, string> = {
  join_club: "الانضمام للنادي",
  national_network: "الشبكة الوطنية",
  production_service: "خدمة إنتاج أو تعاون",
  initiative: "مبادرة مشتركة",
};

const statusLabels: Record<string, string> = {
  pending: "قيد المراجعة",
  approved: "مقبول",
  rejected: "مرفوض",
};

export default function AdminPage() {
  return <ExecutiveAdminDashboard />;
}

function LegacyAdminPage() {
  const supabase = useMemo<SupabaseClient | null>(() => getSupabaseClient(), []);

  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [authMode, setAuthMode] = useState<"password" | "magic">("password");
  const [lockUntil, setLockUntil] = useState(0);
  const [lockRemaining, setLockRemaining] = useState(0);

  const [activeTab, setActiveTab] = useState("submissions");
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [news, setNews] = useState<NewsWorkshop[]>([]);
  const [stats, setStats] = useState<Stats>({
    id: 1,
    members_count: 0,
    wilayas_count: 0,
    projects_count: 0,
    workshops_count: 0,
  });
  const [requestFilter, setRequestFilter] = useState("الكل");
  const [statusFilter, setStatusFilter] = useState("الكل");
  const [loadingData, setLoadingData] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthLoading(false);
    });

    return () => data.subscription.unsubscribe();
  }, [supabase]);

  const loadDashboard = useCallback(async () => {
    if (!supabase) return;
    setLoadingData(true);

    const [submissionResult, projectResult, newsResult, statsResult] = await Promise.all([
      supabase.from("submissions").select("*").order("created_at", { ascending: false }),
      supabase.from("projects").select("*").order("created_at", { ascending: false }),
      supabase.from("news_workshops").select("*").order("created_at", { ascending: false }),
      supabase.from("site_stats").select("*").eq("id", 1).maybeSingle(),
    ]);

    if (submissionResult.data) setSubmissions(submissionResult.data as Submission[]);
    if (projectResult.data) setProjects(projectResult.data as Project[]);
    if (newsResult.data) setNews(newsResult.data as NewsWorkshop[]);
    if (statsResult.data) setStats(statsResult.data as Stats);
    setLoadingData(false);
  }, [supabase]);

  useEffect(() => {
    if (session) void loadDashboard();
  }, [session, loadDashboard]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (lockUntil > Date.now()) {
      setAuthError("تم قفل تسجيل الدخول مؤقتاً. يرجى الانتظار حتى انتهاء العد التنازلي.");
      return;
    }

    if (!supabase) {
      setAuthError("إعدادات Supabase غير متوفرة. يرجى ضبط متغيرات البيئة.");
      return;
    }

    setSigningIn(true);

    if (authMode === "magic") {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/gate-tlc-2026` },
      });
      setSigningIn(false);

      if (error) {
        const failedAttempts = Number(window.localStorage.getItem("admin_login_failed_attempts") || "0") + 1;
        window.localStorage.setItem("admin_login_failed_attempts", String(failedAttempts));
        if (failedAttempts >= 5) {
          const until = Date.now() + 5 * 60 * 1000;
          window.localStorage.setItem("admin_login_lock_until", String(until));
          window.localStorage.removeItem("admin_login_failed_attempts");
          setLockUntil(until);
          setLockRemaining(300);
          setAuthError("تم قفل تسجيل الدخول لمدة 5 دقائق بعد عدة محاولات فاشلة.");
        } else {
          setAuthError(`تعذر إرسال رابط الدخول. المحاولات المتبقية: ${5 - failedAttempts}.`);
        }
      } else {
        window.localStorage.removeItem("admin_login_failed_attempts");
        setAuthSuccess("تم إرسال رابط الدخول السحري إلى بريدك الإلكتروني. افتح الرابط لإكمال تسجيل الدخول.");
      }
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSigningIn(false);

    if (error) {
      const failedAttempts = Number(window.localStorage.getItem("admin_login_failed_attempts") || "0") + 1;
      window.localStorage.setItem("admin_login_failed_attempts", String(failedAttempts));

      if (failedAttempts >= 5) {
        const until = Date.now() + 5 * 60 * 1000;
        window.localStorage.setItem("admin_login_lock_until", String(until));
        window.localStorage.removeItem("admin_login_failed_attempts");
        setLockUntil(until);
        setLockRemaining(300);
        setAuthError("تم قفل تسجيل الدخول لمدة 5 دقائق بعد عدة محاولات فاشلة.");
      } else {
        setAuthError(`فشل تسجيل الدخول. المحاولات المتبقية: ${5 - failedAttempts}.`);
      }
      return;
    }

    window.localStorage.removeItem("admin_login_failed_attempts");
    window.localStorage.removeItem("admin_login_lock_until");
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const setSubmissionStatus = async (id: Submission["id"], status: string) => {
    if (!supabase) return;
    const { error } = await supabase.from("submissions").update({ status }).eq("id", id);
    if (error) {
      setMessage({ type: "error", text: "تعذر تحديث حالة الطلب." });
      return;
    }
    setSubmissions((items) => items.map((item) => item.id === id ? { ...item, status } : item));
    setMessage({ type: "success", text: "تم تحديث حالة الطلب بنجاح." });
  };

  const deleteSubmission = async (id: Submission["id"]) => {
    if (!supabase) return;
    const { error } = await supabase.from("submissions").delete().eq("id", id);
    if (!error) setSubmissions((items) => items.filter((item) => item.id !== id));
  };

  const filteredSubmissions = useMemo(() => submissions.filter((item) => {
    const matchesRequest = requestFilter === "الكل" || item.request_type === requestFilter;
    const matchesStatus = statusFilter === "الكل" || item.status === statusFilter;
    return matchesRequest && matchesStatus;
  }), [submissions, requestFilter, statusFilter]);

  const exportCsv = () => {
    const headers = ["الاسم", "البريد الإلكتروني", "الولاية", "التخصص", "التواصل", "الأعمال", "النوع", "الحالة", "النص", "التاريخ"];
    const rows = filteredSubmissions.map((item) => [
      item.full_name || "",
      item.member_email || "",
      item.wilaya || "",
      item.specialty || "",
      item.contact_info || "",
      item.portfolio_url || "",
      requestTypeLabels[item.request_type || ""] || item.request_type || "",
      statusLabels[item.status || ""] || item.status || "",
      item.notes || "",
      item.created_at ? new Date(item.created_at).toLocaleDateString("ar-DZ") : "",
    ]);

    const escape = (value: string) => `"${String(value).replace(/"/g, '""')}"`;
    const csv = [headers, ...rows].map((row) => row.map(escape).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const addProject = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get("title") || ""),
      category: String(form.get("category") || ""),
      creator_name: String(form.get("creator_name") || ""),
      media_url: String(form.get("media_url") || "") || null,
      thumbnail_url: String(form.get("thumbnail_url") || "") || null,
      description: String(form.get("description") || "") || null,
    };
    const { data, error } = await supabase.from("projects").insert(payload).select().single();
    if (error) {
      setMessage({ type: "error", text: "تعذر إضافة المشروع." });
      return;
    }
    setProjects((items) => [data as Project, ...items]);
    event.currentTarget.reset();
    setMessage({ type: "success", text: "تمت إضافة المشروع إلى المعرض." });
  };

  const deleteProject = async (id: Project["id"]) => {
    if (!supabase) return;
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (!error) setProjects((items) => items.filter((item) => item.id !== id));
  };

  const addNews = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    const form = new FormData(event.currentTarget);
    const payload = {
      title: String(form.get("title") || ""),
      type: String(form.get("type") || "news") as "news" | "workshop",
      event_date: String(form.get("event_date") || "") || null,
      summary: String(form.get("summary") || "") || null,
      image_url: String(form.get("image_url") || "") || null,
    };
    const { data, error } = await supabase.from("news_workshops").insert(payload).select().single();
    if (error) {
      setMessage({ type: "error", text: "تعذر إضافة الخبر أو الورشة." });
      return;
    }
    setNews((items) => [data as NewsWorkshop, ...items]);
    event.currentTarget.reset();
    setMessage({ type: "success", text: "تمت إضافة الخبر أو الورشة بنجاح." });
  };

  const deleteNews = async (id: NewsWorkshop["id"]) => {
    if (!supabase) return;
    const { error } = await supabase.from("news_workshops").delete().eq("id", id);
    if (!error) setNews((items) => items.filter((item) => item.id !== id));
  };

  const updateStats = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    const form = new FormData(event.currentTarget);
    const payload = {
      id: 1,
      members_count: Number(form.get("members_count") || 0),
      wilayas_count: Number(form.get("wilayas_count") || 0),
      projects_count: Number(form.get("projects_count") || 0),
      workshops_count: Number(form.get("workshops_count") || 0),
    };
    const { data, error } = await supabase.from("site_stats").upsert(payload).select().single();
    if (error) {
      setMessage({ type: "error", text: "تعذر تحديث الإحصائيات." });
      return;
    }
    setStats(data as Stats);
    setMessage({ type: "success", text: "تم تحديث إحصائيات الموقع بنجاح." });
  };

  const pendingCount = submissions.filter((item) => item.status === "pending").length;
  const networkCount = submissions.filter((item) => item.request_type === "national_network" && item.status === "approved").length;

  useEffect(() => {
    const storedUntil = Number(window.localStorage.getItem("admin_login_lock_until") || "0");
    setLockUntil(storedUntil);

    const timer = window.setInterval(() => {
      const until = Number(window.localStorage.getItem("admin_login_lock_until") || "0");
      const remaining = until > Date.now() ? Math.ceil((until - Date.now()) / 1000) : 0;
      setLockUntil(until);
      setLockRemaining(remaining);
      if (remaining === 0 && until) {
        window.localStorage.removeItem("admin_login_lock_until");
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  if (authLoading) {
    return <main className="grid min-h-screen place-items-center bg-[#071120] text-[#F8FAFC]">جارٍ التحقق من الجلسة...</main>;
  }

  if (!session) {
    return (
      <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#071120] px-5 py-12 text-[#F8FAFC]">
        <div className="absolute -left-24 top-10 size-80 rounded-full bg-[#D4AF37]/10 blur-3xl" />
        <div className="absolute -bottom-24 right-0 size-96 rounded-full bg-[#10B981]/10 blur-3xl" />
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-md rounded-3xl border border-[#D4AF37]/20 bg-[#0D1B30]/75 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto size-16 overflow-hidden rounded-full">
              <Image
                src="/images/club-logo.png"
                width={64}
                height={64}
                alt="شعار نادي صنّاع المحتوى - تلمسان"
                className="aspect-square size-full rounded-full object-contain"
              />
            </div>
            <h1 className="mt-5 text-xl font-extrabold">لوحة تحكم إدارة نادي صنّاع المحتوى - تلمسان</h1>
          </div>

          <form onSubmit={signIn} className="grid gap-4">
            <div className="grid grid-cols-2 rounded-xl border border-[#D4AF37]/15 bg-[#071120]/50 p-1">
              <button
                type="button"
                onClick={() => { setAuthMode("password"); setAuthError(""); setAuthSuccess(""); }}
                className={`rounded-lg px-3 py-2.5 text-sm font-bold transition ${authMode === "password" ? "bg-gradient-to-br from-[#F3D06B] to-[#D4AF37] text-[#071120]" : "text-slate-300"}`}
              >
                كلمة المرور
              </button>
              <button
                type="button"
                onClick={() => { setAuthMode("magic"); setAuthError(""); setAuthSuccess(""); }}
                className={`rounded-lg px-3 py-2.5 text-sm font-bold transition ${authMode === "magic" ? "bg-gradient-to-br from-[#F3D06B] to-[#D4AF37] text-[#071120]" : "text-slate-300"}`}
              >
                رابط سحري
              </button>
            </div>

            <label className="grid gap-2 text-sm font-semibold">
              البريد الإلكتروني
              <div className="relative">
                <Mail className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F3D06B]/65" size={17} />
                <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-12 w-full rounded-xl border border-[#D4AF37]/15 bg-[#071120]/60 pr-10 pl-4 outline-none focus:border-[#D4AF37]/50" />
              </div>
            </label>

            {authMode === "password" ? (
              <label className="grid gap-2 text-sm font-semibold">
                كلمة المرور
                <input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 w-full rounded-xl border border-[#D4AF37]/15 bg-[#071120]/60 px-4 outline-none focus:border-[#D4AF37]/50" />
              </label>
            ) : null}

            {lockRemaining > 0 ? (
              <p role="status" className="rounded-xl border border-[#D4AF37]/20 bg-[#D4AF37]/10 px-4 py-3 text-center text-sm text-[#F3D06B]">
                تم قفل تسجيل الدخول مؤقتاً. المتبقي: {lockRemaining} ثانية
              </p>
            ) : null}
            {authError ? <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{authError}</p> : null}
            {authSuccess ? <p role="status" className="rounded-xl border border-[#10B981]/25 bg-[#10B981]/10 px-4 py-3 text-sm text-emerald-200">{authSuccess}</p> : null}

            <button type="submit" disabled={signingIn || lockRemaining > 0} className="gold-btn h-12 rounded-xl disabled:cursor-not-allowed disabled:opacity-60">
              {signingIn
                ? "جارٍ المعالجة..."
                : lockRemaining > 0
                  ? "تسجيل الدخول مقفل مؤقتاً"
                  : authMode === "magic"
                    ? "إرسال رابط الدخول السحري"
                    : "تسجيل الدخول"}
            </button>
          </form>

          <a href="/" className="mt-6 block text-center text-sm text-slate-400 transition hover:text-[#F3D06B]">العودة للموقع الرئيسي</a>
        </motion.div>
      </main>
    );
  }

  const inputClass = "h-11 w-full rounded-xl border border-[#D4AF37]/15 bg-[#071120]/55 px-3 text-sm text-[#F8FAFC] outline-none focus:border-[#D4AF37]/50";

  return (
    <main className="min-h-screen bg-[#071120] px-4 py-5 text-[#F8FAFC] sm:px-6 lg:px-8">
      <header className="mx-auto flex max-w-[1440px] items-center justify-between rounded-2xl border border-[#D4AF37]/15 bg-[#0D1B30]/70 px-4 py-3 backdrop-blur-xl sm:px-5">
        <div className="flex items-center gap-3">
          <div className="relative size-10 shrink-0 overflow-hidden rounded-full">
            <Image
              src="/images/club-logo.png"
              width={40}
              height={40}
              alt="شعار نادي صنّاع المحتوى - تلمسان"
              className="aspect-square size-full rounded-full object-contain"
            />
          </div>
          <div>
            <p className="text-sm font-extrabold sm:text-base">لوحة إدارة النادي</p>
            <p className="mt-1 text-xs text-slate-400">تلمسان - دار الشباب العقيد لطفي</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden max-w-52 truncate text-sm text-slate-300 sm:block" dir="ltr">{session.user.email}</span>
          <button type="button" onClick={signOut} className="flex h-10 items-center gap-2 rounded-xl border border-[#D4AF37]/20 px-3 text-sm text-[#F3D06B] transition hover:bg-[#D4AF37]/10">
            <LogOut size={16} />
            <span className="hidden sm:inline">تسجيل الخروج</span>
          </button>
        </div>
      </header>

      {message ? (
        <div className={`mx-auto mt-4 max-w-[1440px] rounded-xl border px-4 py-3 text-sm ${message.type === "success" ? "border-[#10B981]/25 bg-[#10B981]/10 text-emerald-200" : "border-red-400/25 bg-red-400/10 text-red-200"}`}>
          {message.text}
        </div>
      ) : null}

      <section className="mx-auto mt-5 grid max-w-[1440px] gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "إجمالي الطلبات", value: submissions.length, icon: FileText },
          { label: "الطلبات قيد المراجعة", value: pendingCount, icon: CalendarDays },
          { label: "أعضاء الشبكة الوطنية المقبولون", value: networkCount, icon: Users },
          { label: "عدد المشاريع", value: projects.length, icon: FolderKanban },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.label} whileHover={{ y: -3 }} className="rounded-2xl border border-[#D4AF37]/15 bg-[#0D1B30]/70 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-300">{card.label}</span>
                <span className="grid size-9 place-items-center rounded-xl border border-[#D4AF37]/20 text-[#F3D06B]"><Icon size={17} /></span>
              </div>
              <p className="gold-gradient-text mt-4 text-3xl font-extrabold tabular-nums">{card.value}</p>
            </motion.div>
          );
        })}
      </section>

      <div className="mx-auto mt-5 max-w-[1440px] overflow-x-auto rounded-2xl border border-[#D4AF37]/15 bg-[#0D1B30]/55 p-2">
        <div className="flex min-w-max gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`relative flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${activeTab === tab.id ? "bg-gradient-to-br from-[#F3D06B] to-[#D4AF37] text-[#071120]" : "text-slate-300 hover:text-[#F3D06B]"}`}>
                <Icon size={16} />{tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <section className="mx-auto mt-5 max-w-[1440px] rounded-3xl border border-[#D4AF37]/15 bg-[#0D1B30]/55 p-4 backdrop-blur-xl sm:p-6">
        {activeTab === "submissions" ? (
          <div>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div className="grid flex-1 gap-3 sm:grid-cols-2">
                <label className="grid gap-2 text-xs text-slate-300">نوع الطلب
                  <select value={requestFilter} onChange={(event) => setRequestFilter(event.target.value)} className={inputClass}>
                    <option>الكل</option><option value="join_club">join_club</option><option value="national_network">national_network</option><option value="production_service">production_service</option><option value="initiative">initiative</option>
                  </select>
                </label>
                <label className="grid gap-2 text-xs text-slate-300">الحالة
                  <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={inputClass}>
                    <option>الكل</option><option value="pending">pending</option><option value="approved">approved</option><option value="rejected">rejected</option>
                  </select>
                </label>
              </div>
              <button type="button" onClick={exportCsv} className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 px-4 text-sm font-bold text-[#F3D06B]">
                <Download size={16} />تصدير CSV
              </button>
            </div>

            {loadingData ? <p className="py-10 text-center text-slate-400">جارٍ تحميل الطلبات...</p> : (
              <div className="mt-5 grid gap-3">
                {filteredSubmissions.map((item) => (
                  <div key={item.id} className="grid gap-4 rounded-2xl border border-[#D4AF37]/10 bg-[#071120]/45 p-4 xl:grid-cols-[1.2fr_.8fr_1fr_auto] xl:items-center">
                    <div>
                      <p className="font-bold">{item.full_name || "بدون اسم"}</p>
                      <p className="mt-1 break-all text-xs text-[#F3D06B]">البريد الإلكتروني: {item.member_email || "غير محدد"}</p>
                      <p className="mt-1 text-xs text-slate-400">{item.wilaya} • {item.specialty}</p>
                    </div>
                    <div className="text-sm text-slate-300"><span className="text-xs text-slate-500">الطلب:</span><br />{requestTypeLabels[item.request_type || ""] || item.request_type}</div>
                    <div className="text-sm text-slate-300"><span className="text-xs text-slate-500">الحالة:</span><br />{statusLabels[item.status || ""] || item.status || "pending"}</div>
                    <div className="flex flex-wrap gap-2">
                      <button type="button" title="قبول" onClick={() => setSubmissionStatus(item.id, "approved")} className="grid size-9 place-items-center rounded-lg border border-[#10B981]/25 text-[#10B981]" aria-label="قبول"><Check size={16} /></button>
                      <button type="button" title="قيد المراجعة" onClick={() => setSubmissionStatus(item.id, "pending")} className="grid size-9 place-items-center rounded-lg border border-[#F3D06B]/25 text-[#F3D06B]" aria-label="قيد المراجعة"><CalendarDays size={16} /></button>
                      <button type="button" title="رفض" onClick={() => setSubmissionStatus(item.id, "rejected")} className="grid size-9 place-items-center rounded-lg border border-red-400/25 text-red-300" aria-label="رفض"><X size={16} /></button>
                      <button type="button" title="حذف" onClick={() => deleteSubmission(item.id)} className="grid size-9 place-items-center rounded-lg border border-slate-500/25 text-slate-300" aria-label="حذف"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
                {filteredSubmissions.length === 0 ? <p className="py-12 text-center text-slate-400">لا توجد طلبات مطابقة.</p> : null}
              </div>
            )}
          </div>
        ) : null}

        {activeTab === "projects" ? (
          <div>
            <form onSubmit={addProject} className="grid gap-3 rounded-2xl border border-[#D4AF37]/10 p-4 md:grid-cols-2 lg:grid-cols-3">
              <input name="title" required placeholder="عنوان المشروع" className={inputClass} />
              <input name="category" required placeholder="الفئة" className={inputClass} />
              <input name="creator_name" required placeholder="اسم المنجز" className={inputClass} />
              <input name="media_url" type="url" placeholder="رابط الوسائط" className={inputClass} />
              <input name="thumbnail_url" type="url" placeholder="رابط الصورة المصغرة" className={inputClass} />
              <textarea name="description" placeholder="وصف المشروع" className="min-h-11 rounded-xl border border-[#D4AF37]/15 bg-[#071120]/55 px-3 py-2 text-sm outline-none md:col-span-2 lg:col-span-2" />
              <button type="submit" className="gold-btn h-11 gap-2 rounded-xl"><Plus size={16} />إضافة مشروع</button>
            </form>
            <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((item) => (
                <div key={item.id} className="rounded-2xl border border-[#D4AF37]/10 bg-[#071120]/40 p-4">
                  <p className="font-bold">{item.title}</p><p className="mt-1 text-xs text-[#F3D06B]/75">{item.category}</p>
                  <p className="mt-3 text-sm leading-7 text-slate-400">{item.description}</p>
                  <button type="button" onClick={() => deleteProject(item.id)} className="mt-4 flex h-9 items-center gap-2 rounded-lg border border-red-400/20 px-3 text-xs text-red-300"><Trash2 size={14} />حذف</button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === "news" ? (
          <div>
            <form onSubmit={addNews} className="grid gap-3 rounded-2xl border border-[#D4AF37]/10 p-4 md:grid-cols-2">
              <input name="title" required placeholder="العنوان" className={inputClass} />
              <select name="type" required className={inputClass}><option value="news">أخبار وفعاليات (news)</option><option value="workshop">ورشة تكوينية (workshop)</option></select>
              <input name="event_date" type="date" className={inputClass} />
              <input name="image_url" type="url" placeholder="رابط الصورة" className={inputClass} />
              <textarea name="summary" placeholder="ملخص الخبر أو الورشة" className="min-h-24 rounded-xl border border-[#D4AF37]/15 bg-[#071120]/55 px-3 py-3 text-sm outline-none md:col-span-2" />
              <button type="submit" className="gold-btn h-11 gap-2 rounded-xl md:col-span-2"><Plus size={16} />إضافة خبر أو ورشة</button>
            </form>
            <div className="mt-5 grid gap-3 md:grid-cols-2">
              {news.map((item) => (
                <div key={item.id} className="rounded-2xl border border-[#D4AF37]/10 bg-[#071120]/40 p-4">
                  <p className="text-xs text-[#10B981]">{item.type === "workshop" ? "ورشة تكوينية" : "خبر أو فعالية"}</p>
                  <p className="mt-2 font-bold">{item.title}</p>
                  <p className="mt-2 text-sm leading-7 text-slate-400">{item.summary}</p>
                  <button type="button" onClick={() => deleteNews(item.id)} className="mt-4 flex h-9 items-center gap-2 rounded-lg border border-red-400/20 px-3 text-xs text-red-300"><Trash2 size={14} />حذف</button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === "stats" ? (
          <form onSubmit={updateStats} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["members_count", "عدد المنخرطين والمبدعين", stats.members_count],
              ["wilayas_count", "عدد الولايات المتصلة", stats.wilayas_count],
              ["projects_count", "عدد المشاريع والإنتاجات", stats.projects_count],
              ["workshops_count", "عدد الورشات التكوينية", stats.workshops_count],
            ].map(([name, label, value]) => (
              <label key={String(name)} className="grid gap-2 text-sm text-slate-300">{String(label)}
                <input name={String(name)} type="number" min="0" required defaultValue={Number(value)} className={inputClass} />
              </label>
            ))}
            <button type="submit" className="gold-btn h-11 gap-2 rounded-xl sm:col-span-2 lg:col-span-4"><Check size={16} />تحديث الإحصائيات</button>
          </form>
        ) : null}
      </section>
    </main>
  );
}
