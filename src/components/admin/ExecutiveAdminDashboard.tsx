"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, CalendarDays, Check, FileText, FolderKanban, LogOut, MessageSquare, Users } from "lucide-react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseClient, type ActivityCompetitionRow, type MemberWorkRow } from "@/lib/supabase";
import { AdminMembersTab, type AdminSubmission } from "./AdminMembersTab";
import { AdminWorksTab } from "./AdminWorksTab";
import { AdminCompetitionsTab } from "./AdminCompetitionsTab";
import { AdminChatTab } from "./AdminChatTab";

export function ExecutiveAdminDashboard() {
  const supabase = getSupabaseClient() as SupabaseClient<any> | null;
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [submissions, setSubmissions] = useState<AdminSubmission[]>([]);
  const [works, setWorks] = useState<MemberWorkRow[]>([]);
  const [events, setEvents] = useState<ActivityCompetitionRow[]>([]);
  const [waitingConversationsCount, setWaitingConversationsCount] = useState(0);
  const [loadingData, setLoadingData] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const notify = (next: { type: "success" | "error"; text: string }) => setMessage(next);

  const checkAdmin = useCallback(async (nextSession: Session) => {
    if (!supabase) return;
    const { data } = await supabase.from("app_admins").select("user_id").eq("user_id", nextSession.user.id).maybeSingle();
    setIsAdmin(Boolean(data));
  }, [supabase]);

  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) void checkAdmin(data.session);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) void checkAdmin(nextSession);
      else setIsAdmin(false);
    });
    return () => listener.subscription.unsubscribe();
  }, [checkAdmin, supabase]);

  const loadData = useCallback(async () => {
    if (!supabase || !isAdmin) return;
    setLoadingData(true);
    const [memberResult, workResult, eventResult] = await Promise.all([
      supabase.from("submissions").select("*").order("created_at", { ascending: false }),
      supabase.from("member_works").select("*").order("created_at", { ascending: false }),
      supabase.from("activities_competitions").select("*").order("created_at", { ascending: false }),
    ]);
    if (!memberResult.error) setSubmissions((memberResult.data || []) as AdminSubmission[]);
    if (!workResult.error) setWorks((workResult.data || []) as MemberWorkRow[]);
    if (!eventResult.error) setEvents((eventResult.data || []) as ActivityCompetitionRow[]);
    setLoadingData(false);
  }, [isAdmin, supabase]);

  useEffect(() => { if (isAdmin) void loadData(); }, [isAdmin, loadData]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setSigningIn(true); setAuthError("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSigningIn(false);
    if (error) setAuthError("تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور وصلاحيات الحساب.");
  };

  const signOut = async () => { await supabase?.auth.signOut(); setSession(null); setIsAdmin(false); };

  const setSubmissionStatus = async (id: AdminSubmission["id"], status: string) => {
    if (!supabase) return;
    const { error } = await supabase.from("submissions").update({ status }).eq("id", id);
    if (error) notify({ type: "error", text: "تعذر تحديث حالة الطلب." });
    else { setSubmissions((rows) => rows.map((row) => row.id === id ? { ...row, status } : row)); notify({ type: "success", text: "تم تحديث حالة العضوية." }); }
  };

  const deleteSubmission = async (id: AdminSubmission["id"]) => {
    if (!supabase) return;
    const { error } = await supabase.from("submissions").delete().eq("id", id);
    if (!error) setSubmissions((rows) => rows.filter((row) => row.id !== id));
  };

  const updateWork = async (id: string, patch: Partial<Pick<MemberWorkRow, "status" | "is_featured" | "admin_note">>) => {
    if (!supabase) return;
    const { error } = await supabase.from("member_works").update(patch).eq("id", id);
    if (error) notify({ type: "error", text: "تعذر تحديث العمل." });
    else { setWorks((rows) => rows.map((row) => row.id === id ? { ...row, ...patch } : row)); notify({ type: "success", text: "تم تحديث حالة العمل." }); }
  };

  const deleteWork = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from("member_works").delete().eq("id", id);
    if (!error) setWorks((rows) => rows.filter((row) => row.id !== id));
  };

  const saveEvent = async (payload: Omit<ActivityCompetitionRow, "id" | "created_at" | "updated_at">, editId?: string) => {
    if (!supabase) return false;
    const query = editId
      ? supabase.from("activities_competitions").update(payload).eq("id", editId).select().single()
      : supabase.from("activities_competitions").insert(payload).select().single();
    const { data, error } = await query;
    if (error) { notify({ type: "error", text: "تعذر حفظ المنافسة أو النشاط." }); return false; }
    if (data) {
      const saved = data as ActivityCompetitionRow;
      setEvents((rows) => editId ? rows.map((row) => row.id === editId ? saved : row) : [saved, ...rows]);
      notify({ type: "success", text: "تم حفظ المنافسة أو النشاط." });
    }
    return true;
  };

  const togglePublish = async (id: string, isPublished: boolean) => {
    if (!supabase) return;
    const { error } = await supabase.from("activities_competitions").update({ is_published: isPublished }).eq("id", id);
    if (!error) setEvents((rows) => rows.map((row) => row.id === id ? { ...row, is_published: isPublished } : row));
  };

  const deleteEvent = async (id: string) => {
    if (!supabase) return;
    const { error } = await supabase.from("activities_competitions").delete().eq("id", id);
    if (!error) setEvents((rows) => rows.filter((row) => row.id !== id));
  };

  const inputClass = "h-11 w-full rounded-xl border border-[#D4AF37]/15 bg-[#071120]/55 px-3 text-sm text-[#F8FAFC] outline-none focus:border-[#D4AF37]/50";
  if (loading) return <main className="grid min-h-screen place-items-center bg-[#071120] text-slate-300">جارٍ التحقق من الجلسة...</main>;

  if (!session) return (
    <main className="grid min-h-screen place-items-center bg-[#071120] px-5 py-12 text-[#F8FAFC]">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md rounded-3xl border border-[#D4AF37]/20 bg-[#0D1B30]/80 p-6 shadow-2xl sm:p-8">
        <Image src="/images/club-logo.png" width={64} height={64} alt="شعار النادي" className="mx-auto rounded-full" />
        <h1 className="mt-5 text-center text-xl font-extrabold">دخول الإدارة</h1>
        <form onSubmit={signIn} className="mt-6 grid gap-4">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" className={inputClass} dir="ltr" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور" className={inputClass} />
          {authError ? <p className="rounded-xl border border-red-400/25 bg-red-400/10 px-4 py-3 text-sm text-red-200">{authError}</p> : null}
          <button disabled={signingIn} className="gold-btn h-12 rounded-xl">{signingIn ? "جارٍ التحقق..." : "تسجيل الدخول"}</button>
        </form>
        <a href="/" className="mt-6 block text-center text-sm text-slate-400 hover:text-[#F3D06B]">العودة للموقع الرئيسي</a>
      </motion.div>
    </main>
  );

  if (!isAdmin) return (
    <main className="grid min-h-screen place-items-center bg-[#071120] px-5 text-center text-[#F8FAFC]"><div className="max-w-md rounded-3xl border border-red-400/20 bg-[#0D1B30]/80 p-8"><h1 className="text-2xl font-extrabold">غير مصرح لك بالدخول</h1><p className="mt-3 text-sm leading-7 text-slate-300">الحساب غير مدرج ضمن مديري النادي المعتمدين.</p><button onClick={signOut} className="gold-btn mt-6 h-11 rounded-xl px-5">تسجيل الخروج</button></div></main>
  );

  const pendingMembers = submissions.filter((row) => row.status === "pending").length;
  const approvedMembers = submissions.filter((row) => row.status === "approved").length;
  const pendingWorks = works.filter((row) => row.status === "pending").length;
  const activeEvents = events.filter((row) => row.is_published && row.status !== "closed").length;
  const tabs = [
    { id: "overview", label: "نظرة عامة", icon: BarChart3 },
    { id: "members", label: "الأعضاء", icon: Users },
    { id: "works", label: "أعمال الأعضاء", icon: FolderKanban },
    { id: "events", label: "المنافسات والنشاطات", icon: CalendarDays },
    { id: "messages", label: `الرسائل (${waitingConversationsCount})`, icon: MessageSquare },
  ];

  return (
    <main className="min-h-screen bg-[#071120] px-4 py-5 text-[#F8FAFC] sm:px-6 lg:px-8">
      <header className="mx-auto flex max-w-[1440px] items-center justify-between rounded-2xl border border-[#D4AF37]/15 bg-[#0D1B30]/70 px-4 py-3"><div className="flex items-center gap-3"><Image src="/images/club-logo.png" width={40} height={40} alt="شعار النادي" className="rounded-full" /><div><p className="text-sm font-extrabold sm:text-base">مركز قيادة النادي</p><p className="mt-1 text-xs text-slate-400">لوحة الإدارة التنفيذية</p></div></div><button onClick={signOut} className="flex h-10 items-center gap-2 rounded-xl border border-[#D4AF37]/20 px-3 text-sm text-[#F3D06B]"><LogOut size={16} /><span className="hidden sm:inline">خروج</span></button></header>
      {message ? <div className={`mx-auto mt-4 max-w-[1440px] rounded-xl border px-4 py-3 text-sm ${message.type === "success" ? "border-[#10B981]/25 bg-[#10B981]/10 text-emerald-200" : "border-red-400/25 bg-red-400/10 text-red-200"}`}>{message.text}</div> : null}
      <nav className="mx-auto mt-5 max-w-[1440px] overflow-x-auto rounded-2xl border border-[#D4AF37]/15 bg-[#0D1B30]/55 p-2"><div className="flex min-w-max gap-1">{tabs.map((tab) => { const Icon = tab.icon; return <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold ${activeTab === tab.id ? "bg-gradient-to-br from-[#F3D06B] to-[#D4AF37] text-[#071120]" : "text-slate-300 hover:text-[#F3D06B]"}`}><Icon size={16} />{tab.label}</button>; })}</div></nav>
      <section className="mx-auto mt-5 max-w-[1440px] rounded-3xl border border-[#D4AF37]/15 bg-[#0D1B30]/55 p-4 sm:p-6">
        {activeTab === "overview" ? <div><div className="mb-5"><p className="text-xs font-bold text-[#10B981]">ملخص تنفيذي</p><h2 className="mt-1 text-2xl font-extrabold">نظرة عامة على النادي</h2></div><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{[["إجمالي المسجلين", submissions.length, Users],["الأعضاء المقبولون", approvedMembers, Check],["أعمال بانتظار المراجعة", pendingWorks, FolderKanban],["المنافسات والنشاطات النشطة", activeEvents, CalendarDays],["العناصر المخفية", events.filter((row) => !row.is_published).length, FileText]].map(([label, value, Icon]) => { const CardIcon = Icon as typeof Users; return <motion.div key={String(label)} whileHover={{ y: -3 }} className="rounded-2xl border border-[#D4AF37]/15 bg-[#071120]/45 p-5"><div className="flex items-center justify-between"><span className="text-xs text-slate-300">{String(label)}</span><span className="grid size-9 place-items-center rounded-xl border border-[#D4AF37]/20 text-[#F3D06B]"><CardIcon size={17} /></span></div><p className="gold-gradient-text mt-4 text-3xl font-extrabold">{String(value)}</p></motion.div>; })}</div><div className="mt-5 grid gap-3 lg:grid-cols-2"><button onClick={() => setActiveTab("works")} className="rounded-2xl border border-[#F3D06B]/20 bg-[#D4AF37]/10 p-5 text-right"><p className="font-bold text-[#F3D06B]">تنبيه مراجعة الأعمال</p><p className="mt-2 text-sm text-slate-300">يوجد {pendingWorks} عملاً ينتظر الاعتماد أو الرفض.</p></button><button onClick={() => setActiveTab("members")} className="rounded-2xl border border-[#10B981]/20 bg-[#10B981]/10 p-5 text-right"><p className="font-bold text-emerald-200">تنبيه طلبات العضوية</p><p className="mt-2 text-sm text-slate-300">يوجد {pendingMembers} طلب عضوية ينتظر القرار.</p></button></div></div> : null}
        {activeTab === "members" ? <AdminMembersTab submissions={submissions} loading={loadingData} inputClass={inputClass} onSetStatus={setSubmissionStatus} onDelete={deleteSubmission} onNotify={notify} /> : null}
        {activeTab === "works" ? <AdminWorksTab works={works} inputClass={inputClass} onUpdateWork={updateWork} onDeleteWork={deleteWork} /> : null}
        {activeTab === "events" ? <AdminCompetitionsTab items={events} works={works} inputClass={inputClass} onSave={saveEvent} onTogglePublish={togglePublish} onDelete={deleteEvent} /> : null}
        <div className={activeTab === "messages" ? "" : "hidden"}>
          <AdminChatTab onWaitingCountChange={setWaitingConversationsCount} />
        </div>
      </section>
    </main>
  );
}
