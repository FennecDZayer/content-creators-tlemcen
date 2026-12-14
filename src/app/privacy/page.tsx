import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Database, LockKeyhole, ShieldCheck, UserCog } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "سياسة الخصوصية | نادي صنّاع المحتوى - تلمسان",
  description: "سياسة الخصوصية وحماية البيانات الشخصية لنادي صنّاع المحتوى - تلمسان.",
};

const sections = [
  {
    icon: Database,
    title: "البيانات التي نجمعها",
    content:
      "نجمع البيانات التي يقدمها العضو طوعاً عند التسجيل أو إرسال طلب تعاون، وتشمل الاسم الكامل، رقم الهاتف، البريد الإلكتروني، الولاية، التخصص، وسيلة التواصل، وروابط الأعمال أو الحسابات، إلى جانب معلومات ونبذة الطلب أو المبادرة.\n\nرقم الهاتف: نجمعه لتتواصل معك إدارة النادي بخصوص طلبك.\nحساب العضو: يُنشأ ببريدك وكلمة مرور تحفظها خدمة المصادقة بشكل مشفّر، ولا يطّلع عليها النادي.\nالرسائل: المحادثات التي تجريها مع الإدارة داخل مساحة الأعضاء، ولا يراها غير الإدارة، ويمكن طلب حذفها.",
  },
  {
    icon: ShieldCheck,
    title: "الغرض من استخدام البيانات",
    content:
      "تُستخدم البيانات لتنظيم العضوية ومراجعة الطلبات والتواصل مع المبدعين، وعرض الأعمال المعتمدة، وإدارة المنافسات والأنشطة والورشات والتعاونات والفعاليات الخاصة بالنادي. ويُستخدم رقم الهاتف للتواصل معك بخصوص طلبك.",
  },
  {
    icon: LockKeyhole,
    title: "حماية البيانات وعدم مشاركتها",
    content:
      "نتخذ إجراءات تنظيمية وتقنية مناسبة لحماية المعلومات من الوصول أو الاستخدام غير المصرح به، ولا نبيع بيانات الأعضاء أو نستخدمها لأغراض إعلانية أو نشاركها مع أطراف خارجية إلا إذا تطلب ذلك تنفيذ خدمة يوافق عليها العضو أو الالتزام بقاعدة قانونية.",
  },
  {
    icon: UserCog,
    title: "حقوق العضو",
    content:
      "يحق للعضو طلب الاطلاع على بياناته وتصحيحها أو تحديثها أو طلب حذفها، وذلك عبر التواصل مع إدارة نادي صنّاع المحتوى - تلمسان من خلال وسائل التواصل الرسمية المعروضة في الموقع.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main dir="rtl" className="min-h-screen flex-1 px-5 pb-16 pt-32 sm:px-8 sm:pt-36">
        <article className="mx-auto max-w-4xl">
          <Link
            href="/#portal"
            className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/20 bg-[#0D1B30]/70 px-4 py-2.5 text-sm font-bold text-[#F3D06B] transition hover:border-[#D4AF37]/40 hover:bg-[#D4AF37]/10"
          >
            <ArrowLeft size={17} />
            العودة إلى نموذج التسجيل
          </Link>

          <header className="mt-8 rounded-3xl border border-[#D4AF37]/20 bg-[#0D1B30]/78 p-6 shadow-[0_24px_70px_rgba(2,8,23,0.35)] sm:p-10">
            <p className="text-sm font-bold tracking-[0.16em] text-[#10B981]">الشفافية وحماية البيانات</p>
            <h1 className="mt-3 text-3xl font-extrabold text-[#F8FAFC] sm:text-5xl">سياسة الخصوصية</h1>
            <p className="mt-5 max-w-3xl text-sm leading-8 text-slate-300 sm:text-base">
              توضح هذه السياسة كيفية جمع واستخدام وحماية البيانات الشخصية التي يقدمها أعضاء ومتابعو نادي صُنّاع المحتوى - تلمسان عند التسجيل والتواصل والمشاركة في أنشطة النادي.
            </p>
          </header>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {sections.map(({ icon: Icon, title, content }) => (
              <section
                key={title}
                className="rounded-3xl border border-[#D4AF37]/15 bg-[#0D1B30]/72 p-6 shadow-[0_18px_50px_rgba(2,8,23,0.22)]"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 text-[#F3D06B]">
                    <Icon size={21} />
                  </span>
                  <h2 className="text-lg font-extrabold text-[#F8FAFC]">{title}</h2>
                </div>
                <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-300">{content}</p>
              </section>
            ))}
          </div>

          <section className="mt-6 rounded-3xl border border-[#10B981]/20 bg-[#10B981]/8 p-6 sm:p-8">
            <h2 className="text-lg font-extrabold text-[#F8FAFC]">الموافقة والتواصل</h2>
            <p className="mt-3 text-sm leading-8 text-slate-300">
              بإكمال نموذج التسجيل والموافقة على هذه السياسة، يقر العضو بأنه اطّلع على كيفية معالجة بياناته. يمكن إلغاء الموافقة أو طلب حذف البيانات مستقبلاً بالتواصل مع إدارة النادي دون التأثير التلقائي على المعاملات التي أُنجزت سابقاً.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
