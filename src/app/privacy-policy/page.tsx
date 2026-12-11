import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#071120] px-5 py-12 text-[#F8FAFC] sm:px-8">
      <article className="mx-auto max-w-3xl rounded-3xl border border-[#D4AF37]/20 bg-[#0D1B30]/80 p-6 shadow-2xl sm:p-10">
        <Link
          href="/#portal"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#F3D06B] hover:underline"
        >
          <ArrowRight size={16} />
          العودة إلى نموذج التسجيل
        </Link>

        <h1 className="mt-6 text-3xl font-extrabold">سياسة الخصوصية</h1>
        <div className="mt-6 space-y-5 leading-8 text-slate-300">
          <p>
            نجمع بيانات التسجيل التي يقدمها المستخدم طوعًا، مثل الاسم والبريد الإلكتروني والولاية والتخصص ووسيلة التواصل ومعلومات الطلب أو الأعمال.
          </p>
          <p>
            تُستخدم هذه البيانات حصراً للتواصل بخصوص الطلب، مراجعة العضوية، تنظيم الأنشطة، والإدارة الداخلية لنادي صنّاع المحتوى بتلمسان.
          </p>
          <p>
            لا نبيع بيانات الأعضاء أو نشاركها لأغراض إعلانية. تُحفظ البيانات لدى مزود البنية السحابية لدينا وفق الضوابط المعمول بها، ويُتاح الوصول إليها للمخولين من إدارة النادي.
          </p>
          <p>
            للمراجعة أو تصحيح أو حذف بياناتك، تواصل مع إدارة النادي عبر معلومات التواصل الرسمية المعروضة في الموقع.
          </p>
        </div>
      </article>
    </main>
  );
}
