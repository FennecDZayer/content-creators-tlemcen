"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { LogIn, Menu, X } from "lucide-react";
import Image from "next/image";

const links = [
	{ label: "الرئيسية", href: "/#hero" },
	{ label: "من نحن", href: "/#about" },
	{ label: "معرض الأعمال", href: "/#portfolio" },
	{ label: "الشبكة الوطنية", href: "/#network" },
	{ label: "الأخبار والورشات", href: "/#news" },
	{ label: "عن الجمعية", href: "/#association" },
];

export function Navbar() {
	const [open, setOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 24);
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	return (
		<header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
			<nav
				aria-label="التنقل الرئيسي"
				className={`mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-4 py-3 backdrop-blur-xl transition-all duration-300 sm:px-5 ${
					scrolled
						? "border-[#D4AF37]/28 bg-[#071120]/90 shadow-[0_18px_50px_rgba(2,8,23,0.48)]"
						: "border-[#D4AF37]/15 bg-[#071120]/72 shadow-[0_12px_40px_rgba(2,8,23,0.28)]"
				}`}
			>
				<a
					href="/#hero"
					className="group flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60"
					aria-label="الانتقال إلى الرئيسية"
				>
					<span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full ring-1 ring-[#D4AF37]/25 shadow-[0_4px_18px_rgba(212,175,55,0.16)] transition-transform duration-300 group-hover:scale-105 sm:size-12">
						<Image
							src="/images/club-logo.png"
							width={48}
							height={48}
							priority
							alt="شعار نادي صنّاع المحتوى - تلمسان"
							className="aspect-square size-full rounded-full object-contain"
						/>
					</span>
					<span className="min-w-0">
						<span className="block truncate text-sm font-extrabold text-[#F8FAFC] sm:text-base">
							نادي صنّاع المحتوى - تلمسان
						</span>
						<span className="mt-0.5 block truncate text-[10px] text-[#F3D06B]/75 sm:text-xs">
							دار الشباب العقيد لطفي - قباسة
						</span>
					</span>
				</a>

				<div className="hidden items-center gap-1 lg:flex">
					{links.map((link) => (
						<a
							key={link.href}
							href={link.href}
							className="rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition-all duration-300 hover:bg-white/5 hover:text-[#F3D06B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60"
						>
							{link.label}
						</a>
					))}
				</div>

				<div className="hidden items-center gap-2.5 lg:flex">
					<a
						href="/login"
						className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/35 px-4 py-2.5 text-sm font-bold text-[#F3D06B] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F3D06B]/60 hover:bg-[#D4AF37]/10 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60"
					>
						<LogIn size={16} />
						دخول الأعضاء
					</a>
					<a
						href="/#portal"
						className="gold-btn rounded-xl px-4 py-2.5 text-sm transition-all duration-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/70"
					>
						انضم أو تعاون معنا
					</a>
				</div>

				<button
					type="button"
					onClick={() => setOpen((value) => !value)}
					aria-expanded={open}
					aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
					className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#D4AF37]/20 text-[#F8FAFC] transition-all duration-300 hover:border-[#D4AF37]/45 hover:bg-white/5 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60 lg:hidden"
				>
					{open ? <X size={20} /> : <Menu size={20} />}
				</button>
			</nav>

			<AnimatePresence>
				{open ? (
					<motion.div
						initial={{ opacity: 0, y: -12, scale: 0.98 }}
						animate={{ opacity: 1, y: 0, scale: 1 }}
						exit={{ opacity: 0, y: -8, scale: 0.98 }}
						transition={{ duration: 0.22 }}
						className="mx-auto mt-2 max-w-7xl rounded-2xl border border-[#D4AF37]/20 bg-[#071120]/95 p-3 shadow-2xl backdrop-blur-2xl lg:hidden"
					>
						<div className="grid gap-1">
							{links.map((link) => (
								<a
									key={link.href}
									href={link.href}
									onClick={() => setOpen(false)}
									className="rounded-xl px-4 py-3 text-right text-sm font-semibold text-slate-200 transition-colors duration-200 hover:bg-[#D4AF37]/10 hover:text-[#F3D06B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60"
								>
									{link.label}
								</a>
							))}
							<a
								href="/login"
								onClick={() => setOpen(false)}
								className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/35 px-4 py-3 text-center text-sm font-bold text-[#F3D06B] transition hover:bg-[#D4AF37]/10"
							>
								<LogIn size={16} />
								دخول الأعضاء
							</a>
							<a
								href="/#portal"
								onClick={() => setOpen(false)}
								className="gold-btn rounded-xl px-4 py-3 text-sm"
							>
								انضم أو تعاون معنا
							</a>
						</div>
					</motion.div>
				) : null}
			</AnimatePresence>
		</header>
	);
}
