"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { cn } from "@/lib/utils";

type MagneticButtonProps = {
  children: ReactNode;
  href: string;
  variant?: "primary" | "glass";
  className?: string;
};

export function MagneticButton({
  children,
  href,
  variant = "primary",
  className,
}: MagneticButtonProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 180, damping: 18, mass: 0.5 });
  const springY = useSpring(y, { stiffness: 180, damping: 18, mass: 0.5 });

  const handleMouseMove = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - (rect.left + rect.width / 2)) * 0.14);
    y.set((event.clientY - (rect.top + rect.height / 2)) * 0.14);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.a
      href={href}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      whileTap={{ scale: 0.96 }}
      className={cn(
        "inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071120] sm:text-base",
        variant === "primary"
          ? "gold-btn"
          : "border border-[#D4AF37]/35 bg-[#071120]/55 text-[#F8FAFC] shadow-[0_8px_24px_rgba(2,8,23,0.28)] backdrop-blur-xl hover:border-[#F3D06B]/70 hover:bg-[#0D1B30]/85",
        className,
      )}
    >
      {children}
    </motion.a>
  );
}

 type GlowCardProps = {
  children: ReactNode;
  className?: string;
};

export function GlowCard({ children, className }: GlowCardProps) {
  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      whileHover={{ y: -5 }}
      transition={{ type: "spring", stiffness: 240, damping: 22 }}
      className={cn(
        "group relative overflow-hidden rounded-3xl border border-[#D4AF37]/20 bg-[#0D1B30]/72 shadow-[0_14px_40px_rgba(2,8,23,0.32)] backdrop-blur-xl transition-all duration-300",
        "before:pointer-events-none before:absolute before:inset-0 before:opacity-0 before:transition-opacity before:duration-300 before:content-['']",
        "before:[background:radial-gradient(260px_circle_at_var(--spot-x,_50%)_var(--spot-y,_50%),rgba(212,175,55,.16),rgba(16,185,129,.08)_42%,transparent_72%)]",
        "hover:border-[#F3D06B]/45 hover:shadow-[0_20px_55px_rgba(2,8,23,.44),0_0_28px_rgba(212,175,55,.12)]",
        "hover:before:opacity-100",
        className,
      )}
    >
      {children}
    </motion.div>
  );
}

 type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function ScrollReveal({ children, className, delay = 0 }: ScrollRevealProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      variants={{
        hidden: {},
        visible: {
          transition: { staggerChildren: 0.12, delayChildren: delay },
        },
      }}
      className={className}
    >
      {Array.isArray(children)
        ? children.map((child, index) => (
            <motion.div
              key={index}
              variants={{
                hidden: { opacity: 0, y: 28 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              {child}
            </motion.div>
          ))
        : (
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 28 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                },
              }}
            >
              {children}
            </motion.div>
          )}
    </motion.div>
  );
}

 type AnimatedCounterProps = {
  value: number;
  suffix?: string;
  label?: string;
  duration?: number;
  className?: string;
};

export function AnimatedCounter({
  value,
  suffix = "",
  label,
  duration = 1.8,
  className,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const motionValue = useMotionValue(0);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(motionValue, value, { duration, ease: "easeOut" });
    const unsubscribe = motionValue.on("change", (latest) => {
      setDisplayValue(Math.round(latest));
    });
    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [inView, motionValue, value, duration]);

  return (
    <div ref={ref} className={cn("text-center", className)}>
      <div className="gold-gradient-text text-3xl font-extrabold tabular-nums sm:text-4xl">
        {displayValue}
        {suffix}
      </div>
      {label ? <div className="mt-2 text-xs text-slate-300 sm:text-sm">{label}</div> : null}
    </div>
  );
}
