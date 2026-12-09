"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import {
  AnimatedCounter,
  MagneticButton,
  ScrollReveal,
} from "@/components/ui/MotionPrimitives";

 type HeroStats = {
  members: number;
  wilayas: number;
  projects: number;
  workshops: number;
};

const fallbackStats: HeroStats = {
  members: 45,
  wilayas: 18,
  projects: 32,
  workshops: 14,
};

export function HeroSection() {
  const [stats, setStats] = useState<HeroStats>(fallbackStats);

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) return;

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    supabase
      .from("site_stats")
      .select("*")
      .limit(1)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data) return;

        setStats({
          members: Number(data.members ?? data.members_count ?? fallbackStats.members),
          wilayas: Number(data.wilayas ?? data.wilayas_connected ?? fallbackStats.wilayas),
          projects: Number(data.projects ?? data.projects_count ?? fallbackStats.projects),
          workshops: Number(data.workshops ?? data.workshops_count ?? fallbackStats.workshops),
        });
      });
  }, []);

  const statItems = [
    { value: stats.members, label: "منخرط ومبدع" },
    { value: stats.wilayas, label: "ولاية متصلة" },
    { value: stats.projects, label: "مشروعاً وإنتاجاً" },
    { value: stats.workshops, label: "ورشة تكوينية" },
  ];

  return (
    <section
      id="hero"
      className="relative isolate flex min-h-[100svh] scroll-mt-24 items-center overflow-hidden px-5 pb-16 pt-32 sm:px-8"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <motion.div
          animate={{ x: [0, 28, -12, 0], y: [0, -18, 20, 0], scale: [1, 1.08, 0.96, 1] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-32 top-10 size-[26rem] rounded-full bg-[#D4AF37]/10 blur-3xl sm:size-[38rem]"
        />
        <motion.div
          animate={{ x: [0, -34, 16, 0], y: [0, 24, -12, 0], scale: [1, 0.94, 1.06, 1] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -bottom-48 -left-28 size-[28rem] rounded-full bg-[#10B981]/10 blur-3xl sm:size-[36rem]"
        />
        <div className="absolute left-1/2 top-1/3 size-[22rem] -translate-x-1/2 rounded-full bg-[#0D1B30]/80 blur-[90px]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(243,208,107,.7)_1px,transparent_1px),linear-gradient(90deg,rgba(243,208,107,.7)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(circle_at_center,black,transparent_72%)]" />
      </div>

      <div className="mx-auto w-full max-w-7xl">
        <ScrollReveal className="mx-auto flex max-w-5xl flex-col items-center text-center">
          <div className="mb-5 grid size-20 place-items-center overflow-hidden rounded-2xl border border-[#D4AF37]/30 bg-[#0D1B30]/70 shadow-[0_12px_40px_rgba(212,175,55,.12)]">
            <img
              src="/images/club-logo.png"
              alt="شعار نادي صُنّاع المحتوى - تلمسان"
              className="h-full w-full object-contain p-2"
              onError={(event) => {
                event.currentTarget.style.display = "none";
                event.currentTarget.parentElement?.classList.add("gold-gradient-text");
                if (event.currentTarget.parentElement) event.currentTarget.parentElement.textContent = "صُنّاع";
              }}
            />
          </div>

          <div className="flex max-w-3xl items-center gap-3 rounded-full border border-[#D4AF37]/25 bg-[#0D1B30]/55 px-3 py-2.5 text-xs font-semibold leading-6 text-[#F3D06B]/90 backdrop-blur-xl sm:px-4 sm:text-sm">
            <Sparkles size={16} className="shrink-0 text-[#10B981]" />
            <span>جمعية نشاطات الهواء الطلق وتبادلات الشباب • دار الشباب العقيد لطفي - تلمسان</span>
          </div>

          <h1 className="mt-7 text-balance text-4xl font-extrabold leading-[1.18] tracking-tight text-[#F8FAFC] sm:text-6xl lg:text-7xl">
            نبدع بمسؤولية،
            <br className="hidden sm:block" />
            <span className="gold-gradient-text"> نؤثر بإيجابية، نصنع التغيير</span>
          </h1>

          <p className="mt-6 max-w-3xl text-base leading-8 text-slate-300 sm:text-lg sm:leading-9">
            مساحة إبداعية محلية تنطلق من تلمسان، وتجمع المبدعين في تشبيك وطني يربط الطاقة والشركات والأفكار عبر جميع ولايات الجزائر الـ58.
          </p>

          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <MagneticButton href="#portal" variant="primary">
              انضم للنادي أو الشبكة الوطنية
              <ArrowLeft size={18} />
            </MagneticButton>
            <MagneticButton href="#portfolio" variant="glass">
              استكشف إبداعاتنا
            </MagneticButton>
          </div>
        </ScrollReveal>

        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 overflow-hidden rounded-3xl border border-[#D4AF37]/20 bg-[#0D1B30]/65 backdrop-blur-xl sm:grid-cols-4">
          {statItems.map((item, index) => (
            <div
              key={item.label}
              className={`px-3 py-5 sm:px-5 sm:py-6 ${index % 2 === 0 ? "border-l border-[#D4AF37]/10" : ""} ${index < 2 ? "border-b border-[#D4AF37]/10 sm:border-b-0" : ""} ${index > 0 ? "sm:border-l sm:border-[#D4AF37]/10" : ""}`}
            >
              <AnimatedCounter value={item.value} label={item.label} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
