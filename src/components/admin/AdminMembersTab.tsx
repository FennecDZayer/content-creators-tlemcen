"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Check, Copy, Download, Eye, ExternalLink, Mail, Phone, Search, Trash2, X } from "lucide-react";
import { ALGERIA_WILAYAS } from "@/lib/constants";

export type AdminSubmission = {
  id: string | number;
  full_name?: string;
  member_email?: string;
  wilaya?: string;
  specialty?: string;
  contact_info?: string;
  phone?: string;
  portfolio_url?: string;
  notes?: string;
  request_type?: string;
  status?: string;
  created_at?: string;
};

const requestTypeLabels: Record<string, string> = {
  join_club: "الانضمام للنادي",
  national_network: "الشبكة الوطنية",
  production_service: "خدمة إنتاج أو تعاون",
  initiative: "مبادرة مشتركة",
};

const membershipStatusLabels: Record<string, string> = {
  pending: "قيد المراجعة",
  approved: "مقبول",
  rejected: "مرفوض",
};

const serviceStatusLabels: Record<string, string> = {
  pending: "جديد",
  approved: "تم التواصل",
  rejected: "مغلق",
};

const isServiceRequest = (requestType?: string) =>
  requestType === "production_service" || requestType === "initiative";

const getStatusLabel = (status: string, requestType?: string) =>
  (isServiceRequest(requestType) ? serviceStatusLabels : membershipStatusLabels)[status] || status;

const statusBadgeStyle: Record<string, string> = {
  pending: "border-[#F3D06B]/35 bg-[#D4AF37]/15 text-[#F3D06B]",
  approved: "border-[#10B981]/35 bg-[#10B981]/15 text-emerald-200",
  rejected: "border-red-400/35 bg-red-400/15 text-red-200",
};

type AdminMembersTabProps = {
  submissions: AdminSubmission[];
  loading: boolean;
  inputClass: string;
  onSetStatus: (id: AdminSubmission["id"], status: string) => Promise<void>;
  onDelete: (id: AdminSubmission["id"]) => Promise<void>;
  onNotify: (msg: { type: "success" | "error"; text: string }) => void;
};

export function AdminMembersTab({
  submissions,
  loading,
  inputClass,
  onSetStatus,
  onDelete,
  onNotify,
}: AdminMembersTabProps) {
  const [search, setSearch] = useState("");
  const [requestFilter, setRequestFilter] = useState("الكل");
  const [statusFilter, setStatusFilter] = useState("الكل");
  const [wilayaFilter, setWilayaFilter] = useState("الكل");
  const [selected, setSelected] = useState<AdminSubmission | null>(null);

  const getStatusFilterLabel = (status: string) => {
    if (isServiceRequest(requestFilter)) return serviceStatusLabels[status];
    if (requestFilter === "الكل") {
      return `${membershipStatusLabels[status]} / ${serviceStatusLabels[status]}`;
    }
    return membershipStatusLabels[status];
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((item) => {
      const matchesQuery =
        !q ||
        (item.full_name || "").toLowerCase().includes(q) ||
        (item.member_email || "").toLowerCase().includes(q) ||
        (item.specialty || "").toLowerCase().includes(q);
      const matchesRequest = requestFilter === "الكل" || item.request_type === requestFilter;
      const matchesStatus = statusFilter === "الكل" || item.status === statusFilter;
      const matchesWilaya =
        wilayaFilter === "الكل" || (item.wilaya || "").includes(wilayaFilter.split(" - ")[0]);
      return matchesQuery && matchesRequest && matchesStatus && matchesWilaya;
    });
  }, [submissions, search, requestFilter, statusFilter, wilayaFilter]);

  const exportCsv = () => {
    const headers = ["الاسم", "البريد الإلكتروني", "رقم الهاتف", "الولاية", "التخصص", "التواصل", "الأعمال", "النوع", "الحالة", "النص", "التاريخ"];
    const rows = filtered.map((item) => [
      item.full_name || "",
      item.member_email || "",
      item.phone || "",
      item.wilaya || "",
      item.specialty || "",
      item.contact_info || "",
      item.portfolio_url || "",
      requestTypeLabels[item.request_type || ""] || item.request_type || "",
      getStatusLabel(item.status || "", item.request_type),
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

  const copyContact = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      onNotify({ type: "success", text: "تم نسخ وسيلة التواصل." });
    } catch {
      onNotify({ type: "error", text: "تعذر النسخ تلقائياً." });
    }
  };

  return (
    <div>
      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto] lg:items-end">
        <label className="grid gap-1.5 text-xs text-slate-300">
          بحث بالاسم أو البريد أو التخصص
          <div className="relative">
            <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F3D06B]/65" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ابحث..."
              className={`${inputClass} pr-9`}
            />
          </div>
        </label>

        <label className="grid gap-1.5 text-xs text-slate-300">
          نوع الطلب
          <select value={requestFilter} onChange={(event) => setRequestFilter(event.target.value)} className={inputClass}>
            <option value="الكل">الكل</option>
            <option value="join_club">الانضمام للنادي</option>
            <option value="national_network">الشبكة الوطنية</option>
            <option value="production_service">خدمة إنتاج أو تعاون</option>
            <option value="initiative">مبادرة مشتركة</option>
          </select>
        </label>

        <label className="grid gap-1.5 text-xs text-slate-300">
          الحالة
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className={inputClass}>
            <option value="الكل">الكل</option>
            <option value="pending">{getStatusFilterLabel("pending")}</option>
            <option value="approved">{getStatusFilterLabel("approved")}</option>
            <option value="rejected">{getStatusFilterLabel("rejected")}</option>
          </select>
        </label>

        <label className="grid gap-1.5 text-xs text-slate-300">
          الولاية
          <select value={wilayaFilter} onChange={(event) => setWilayaFilter(event.target.value)} className={inputClass}>
            <option value="الكل">كل الولايات</option>
            {ALGERIA_WILAYAS.map((w) => (
              <option key={w} value={w}>{w}</option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={exportCsv}
          className="flex h-11 items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/30 px-4 text-sm font-bold text-[#F3D06B] transition hover:bg-[#D4AF37]/10"
        >
          <Download size={16} />
          تصدير CSV
        </button>
      </div>

      {loading ? (
        <p className="py-10 text-center text-slate-400">جارٍ تحميل الطلبات...</p>
      ) : (
        <div className="mt-5 grid gap-3">
          {filtered.map((item) => {
            const st = item.status || "pending";
            return (
              <div
                key={item.id}
                className="grid gap-4 rounded-2xl border border-[#D4AF37]/15 bg-[#071120]/50 p-4 xl:grid-cols-[1.3fr_.8fr_.8fr_auto] xl:items-center"
              >
                <div>
                  <p className="font-bold text-[#F8FAFC]">{item.full_name || "بدون اسم"}</p>
                  {isServiceRequest(item.request_type) ? (
                    item.phone ? (
                      <a
                        href={`tel:${item.phone}`}
                        title="اتصال هاتفي"
                        className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-[#10B981]/25 bg-[#10B981]/10 px-2.5 py-1 text-sm font-bold text-emerald-200"
                        dir="ltr"
                      >
                        <Phone size={14} />
                        {item.phone}
                      </a>
                    ) : (
                      <p className="mt-1 text-sm font-semibold text-slate-400">رقم الهاتف: غير متوفر</p>
                    )
                  ) : null}
                  <p className="mt-1 break-all text-xs text-[#F3D06B]">{item.member_email || "بدون بريد إلكتروني"}</p>
                  <p className="mt-1 text-xs text-slate-400">{item.wilaya || "—"} • {item.specialty || "—"}</p>
                </div>

                <div className="text-sm text-slate-300">
                  <span className="text-xs text-slate-500">نوع الطلب:</span>
                  <br />
                  {requestTypeLabels[item.request_type || ""] || item.request_type || "—"}
                </div>

                <div>
                  <span className={`inline-block rounded-full border px-3 py-1 text-xs font-bold ${statusBadgeStyle[st] || statusBadgeStyle.pending}`}>
                    {getStatusLabel(st, item.request_type)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    title="عرض التفاصيل"
                    onClick={() => setSelected(item)}
                    className="grid size-9 place-items-center rounded-lg border border-sky-400/25 text-sky-300 transition hover:bg-sky-400/10"
                    aria-label="عرض التفاصيل"
                  >
                    <Eye size={16} />
                  </button>
                  {item.member_email ? (
                    <a
                      href={`mailto:${item.member_email}`}
                      title="مراسلة عبر البريد"
                      className="grid size-9 place-items-center rounded-lg border border-[#D4AF37]/25 text-[#F3D06B] transition hover:bg-[#D4AF37]/10"
                      aria-label="مراسلة عبر البريد"
                    >
                      <Mail size={16} />
                    </a>
                  ) : null}
                  <button
                    type="button"
                    title={isServiceRequest(item.request_type) ? "تم التواصل" : "قبول"}
                    onClick={() => void onSetStatus(item.id, "approved")}
                    className="grid size-9 place-items-center rounded-lg border border-[#10B981]/25 text-[#10B981] transition hover:bg-[#10B981]/10"
                    aria-label={isServiceRequest(item.request_type) ? "تم التواصل" : "قبول"}
                  >
                    <Check size={16} />
                  </button>
                  <button
                    type="button"
                    title={isServiceRequest(item.request_type) ? "جديد" : "قيد المراجعة"}
                    onClick={() => void onSetStatus(item.id, "pending")}
                    className="grid size-9 place-items-center rounded-lg border border-[#F3D06B]/25 text-[#F3D06B] transition hover:bg-[#D4AF37]/10"
                    aria-label={isServiceRequest(item.request_type) ? "جديد" : "قيد المراجعة"}
                  >
                    <CalendarDays size={16} />
                  </button>
                  <button
                    type="button"
                    title={isServiceRequest(item.request_type) ? "إغلاق الطلب" : "رفض"}
                    onClick={() => void onSetStatus(item.id, "rejected")}
                    className="grid size-9 place-items-center rounded-lg border border-red-400/25 text-red-300 transition hover:bg-red-400/10"
                    aria-label={isServiceRequest(item.request_type) ? "إغلاق الطلب" : "رفض"}
                  >
                    <X size={16} />
                  </button>
                  <button
                    type="button"
                    title="حذف"
                    onClick={() => void onDelete(item.id)}
                    className="grid size-9 place-items-center rounded-lg border border-slate-500/25 text-slate-300 transition hover:bg-slate-500/10"
                    aria-label="حذف"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 ? (
            <p className="py-12 text-center text-slate-400">لا توجد طلبات مطابقة للبحث أو التصفية.</p>
          ) : null}
        </div>
      )}

      {selected ? (
        <div
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelected(null);
          }}
          className="fixed inset-0 z-[70] grid place-items-center bg-[#020617]/80 p-4 backdrop-blur-md"
        >
          <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#D4AF37]/25 bg-[#0D1B30] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="إغلاق"
              className="absolute left-4 top-4 grid size-9 place-items-center rounded-full border border-white/10 bg-[#071120] text-white"
            >
              <X size={16} />
            </button>
            <h3 className="text-xl font-extrabold text-[#F8FAFC]">{selected.full_name || "بدون اسم"}</h3>
            <p className="mt-1 text-xs text-[#F3D06B]">
              {requestTypeLabels[selected.request_type || ""] || selected.request_type} • {selected.wilaya || "—"} • {selected.specialty || "—"}
            </p>

            <div className="mt-5 space-y-3 rounded-2xl border border-[#D4AF37]/15 bg-[#071120]/55 p-4 text-sm">
              <p><span className="text-slate-400">البريد الإلكتروني:</span> {selected.member_email || "غير متوفر"}</p>
              <p dir="ltr"><span className="text-slate-400">رقم الهاتف:</span> {selected.phone || "غير متوفر"}</p>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p><span className="text-slate-400">وسيلة التواصل:</span> {selected.contact_info || "غير متوفر"}</p>
                {selected.contact_info ? (
                  <button
                    type="button"
                    onClick={() => void copyContact(selected.contact_info!)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D4AF37]/25 px-2.5 py-1 text-xs text-[#F3D06B] hover:bg-[#D4AF37]/10"
                  >
                    <Copy size={12} />
                    نسخ
                  </button>
                ) : null}
              </div>
              {selected.portfolio_url ? (
                <p>
                  <span className="text-slate-400">رابط الأعمال:</span>{" "}
                  <a href={selected.portfolio_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#F3D06B] hover:underline">
                    {selected.portfolio_url}
                    <ExternalLink size={12} />
                  </a>
                </p>
              ) : null}
              <div>
                <p className="text-slate-400">النبذة / الملاحظات:</p>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-slate-200">{selected.notes || "لا توجد ملاحظات."}</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  await onSetStatus(selected.id, "approved");
                  setSelected(null);
                }}
                className="gold-btn flex-1 gap-1.5 rounded-xl px-4 py-2.5 text-xs"
              >
                <Check size={14} />
                {isServiceRequest(selected.request_type) ? "تم التواصل" : "قبول العضو"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onSetStatus(selected.id, "rejected");
                  setSelected(null);
                }}
                className="flex-1 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-2.5 text-xs font-bold text-red-200 hover:bg-red-400/20"
              >
                {isServiceRequest(selected.request_type) ? "إغلاق الطلب" : "رفض الطلب"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
