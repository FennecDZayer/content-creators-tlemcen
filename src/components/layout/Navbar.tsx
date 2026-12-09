"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const links = [
	{ label: "الرئيسية", href: "#hero" },
	{ label: "من نحن", href: "#about" },
	{ label: "معرض الأعمال", href: "#portfolio" },
	{ label: "الشبكة الوطنية", href: "#network" },
	{ label: "الأخبار والورشات", href: "#news" },
	{ label: "عن الجمعية", href: "#association" },
];

export function Navbar() {
	const [open, setOpen] = useState(false);

	return (
		<header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
			<nav
				aria-label="التنقل الرئيسي"
				className="mx-auto flex max-w-7xl items-center justify-between rounded-2xl border border-[#D4AF37]/15 bg-[#071120]/75 px-4 py-3 shadow-[0_12px_40px_rgba(2,8,23,.28)] backdrop-blur-xl sm:px-5"
			>
				<a
					href="#hero"
					className="flex min-w-0 items-center gap-3"
					aria-label="الانتقال إلى الرئيسية"
				>
					<span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#D4AF37]/35 bg-[#071120]/80 p-1 shadow-[0_8px_28px_rgba(212,175,55,.10)] sm:size-12">
						<img
							src="/images/club-logo.png"
							alt="شعار نادي صنّاع المحتوى - تلمسان"
							className="h-full w-full object-contain"
							onError={(event) => {
								event.currentTarget.style.display = "none";
							}}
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
							className="rounded-xl px-3 py-2 text-sm font-medium text-slate-300 transition-colors duration-200 hover:bg-white/5 hover:text-[#F3D06B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60"
						>
							{link.label}
						</a>
					))}
				</div>

				<div className="hidden items-center gap-2 lg:flex">
					<a
						href="#portal"
						className="gold-btn rounded-xl px-4 py-2.5 text-sm"
					>
						انضم أو تعاون معنا
					</a>
				</div>

				<button
					type="button"
					onClick={() => setOpen((value) => !value)}
					aria-expanded={open}
					aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
					className="grid size-10 place-items-center rounded-xl border border-[#D4AF37]/20 text-[#F8FAFC] lg:hidden"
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
								href="#portal"
								onClick={() => setOpen(false)}
								className="gold-btn mt-2 rounded-xl px-4 py-3 text-sm"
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
