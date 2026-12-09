import { Compass } from "lucide-react";

export default function AdminDecoyPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#071120] px-5 text-[#F8FAFC]">
      <div className="text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-3xl border border-[#D4AF37]/20 bg-[#0D1B30]/70 text-[#F3D06B] backdrop-blur-xl">
          <Compass size={30} />
        </div>
        <h1 className="mt-6 text-3xl font-extrabold">404 | الصفحة غير موجودة</h1>
        <p className="mt-3 text-sm text-slate-400">تعذر العثور على الصفحة المطلوبة.</p>
        <a href="/" className="gold-btn mt-7 min-h-12 rounded-xl px-6">
          العودة إلى الصفحة الرئيسية
        </a>
      </div>
    </main>
  );
}
