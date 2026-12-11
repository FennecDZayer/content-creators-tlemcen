"use client";

import Image from "next/image";
import { HeartHandshake, Mountain, Users } from "lucide-react";
import { GlowCard, ScrollReveal } from "@/components/ui/MotionPrimitives";

export function AssociationSection() {
  return (
    <section id="association" className="relative isolate scroll-mt-24 overflow-hidden px-5 py-24 sm:px-8 sm:py-32">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-[0.06] [mask-image:radial-gradient(circle_at_center,black_30%,transparent_72%)]" aria-hidden="true">
        <Image
          src="/images/association-watermark.png"
          alt="خلفية مائية للشعار الرسمي لجمعية نشاطات الهواء الطلق وتبادلات الشباب"
          fill
          sizes="100vw"
          className="rounded-full object-contain object-center"
          onError={(event) => {
            event.currentTarget.src = "/images/club-logo.png";
          }}
        />
      </div>

      <div className="mx-auto max-w-7xl">
        <ScrollReveal className="grid items-center gap-8 lg:grid-cols-[1fr_0.75fr]">
          <div>
            <p className="mb-4 text-sm font-bold tracking-[0.22em] text-[#10B981]">عن الجمعية</p>
            <h2 className="text-3xl font-extrabold leading-tight text-[#F8FAFC] sm:text-5xl">
              جمعية نشاطات الهواء الطلق
              <span className="gold-gradient-text"> وتبادلات الشباب</span>
            </h2>
            <p className="mt-6 max-w-3xl leading-8 text-slate-300">
              إطار جمعوي مؤسسي يدعم مبادرات الشباب، ويؤطر الأنشطة الثقافية والبيئية والإبداعية، ويفتح أمام المبدعين مسارات للتكوين والتعاون والتبادل المسؤول.
            </p>
          </div>

          <GlowCard className="p-5">
            <div className="relative z-10 flex items-center gap-5">
              <div className="relative aspect-square size-28 shrink-0 overflow-hidden rounded-full ring-1 ring-[#D4AF37]/25 shadow-[0_8px_28px_rgba(212,175,55,0.14)]">
                <Image src="/images/club-logo.png" alt="الشعار الرسمي لنادي صُنّاع المحتوى بتلمسان" fill sizes="112px" className="aspect-square rounded-full object-contain" />
              </div>
              <div>
                <p className="font-extrabold text-[#F8FAFC]">دار الشباب العقيد لطفي – قباسة</p>
                <p className="mt-2 text-sm leading-7 text-slate-300">مساحة التأطير والدعم والتشغيل لنادي صُنّاع المحتوى بولاية تلمسان.</p>
              </div>
            </div>
          </GlowCard>
        </ScrollReveal>

        <ScrollReveal className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            { title: "الدعم المؤسسي", text: "تأطير المبادرات وربطها بالبرامج والفضاءات الشبابية.", icon: HeartHandshake },
            { title: "نشاطات مستدامة", text: "تشجيع الاستكشاف والثقافة والعمل البيئي والتبادل الإيجابي.", icon: Mountain },
            { title: "تمكين الشباب", text: "تحويل الأفكار إلى مشاريع فعلية قابلة للتعلم والتوسع والأثر.", icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <GlowCard key={item.title} className="p-6">
                <div className="relative z-10">
                  <span className="grid size-11 place-items-center rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 text-[#F3D06B]"><Icon size={20} /></span>
                  <h3 className="mt-5 text-xl font-extrabold text-[#F8FAFC]">{item.title}</h3>
                  <p className="mt-3 leading-7 text-slate-300">{item.text}</p>
                </div>
              </GlowCard>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
