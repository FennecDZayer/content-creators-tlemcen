"use client";

import { useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const quickLinks = [
	{ label: "الرئيسية", href: "/#hero" },
	{ label: "من نحن", href: "/#about" },
	{ label: "أعمال الأعضاء", href: "/#member-works" },
	{ label: "المنافسات والنشاطات", href: "/#competitions" },
	{ label: "الشبكة الوطنية", href: "/#network" },
	{ label: "الأخبار والورشات", href: "/#news" },
	{ label: "التسجيل والتعاون", href: "/#portal" },
	{ label: "دخول الأعضاء", href: "/login" },
	{ label: "سياسة الخصوصية", href: "/privacy" },
];

export function Footer() {
	const router = useRouter();
	const copyrightClicks = useRef<number[]>([]);

	const handleCopyrightClick = () => {
		const now = Date.now();
		copyrightClicks.current = [
			...copyrightClicks.current.filter((time) => now - time <= 3000),
			now,
		];

		if (copyrightClicks.current.length >= 5) {
			copyrightClicks.current = [];
			router.push("/gate-tlc-2026");
		}
	};

	return (
		<footer className="border-t border-[#D4AF37]/15 bg-[#071120]/95 px-5 py-14 sm:px-8">
			<div className="mx-auto grid max-w-7xl items-start gap-10 md:grid-cols-[1.4fr_1fr]">
				<div className="space-y-4">
					<div className="flex items-center gap-4">
						<div className="relative size-13 shrink-0 overflow-hidden rounded-full ring-1 ring-[#D4AF37]/25 shadow-[0_6px_20px_rgba(212,175,55,0.14)] sm:size-14">
							<Image
								src="/images/club-logo.png"
								width={56}
								height={56}
								alt="شعار نادي صنّاع المحتوى - تلمسان"
								className="aspect-square size-full rounded-full object-contain"
							/>
						</div>
						<div className="min-w-0">
							<p className="text-lg font-extrabold text-[#F8FAFC] sm:text-xl">
								نادي صنّاع المحتوى - تلمسان
							</p>
							<p className="mt-1 text-xs text-[#F3D06B]/80">
								دار الشباب العقيد لطفي - قباسة
							</p>
						</div>
					</div>
					<p className="max-w-md text-sm leading-relaxed text-slate-400">
						فضاء إبداع رقمي يجمع المبدعين في تلمسان وعبر ولايات الوطن.
					</p>
				</div>

				<div>
					<p className="mb-4 text-sm font-bold text-[#F3D06B]">روابط سريعة</p>
					<nav
						aria-label="روابط التذييل"
						className="grid grid-cols-2 gap-x-4 gap-y-3"
					>
						{quickLinks.map((link) => (
							<a
								key={link.href}
								href={link.href}
								className="rounded-lg py-0.5 text-sm text-slate-300 transition-all duration-300 hover:text-[#F3D06B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]/60"
							>
								{link.label}
							</a>
						))}
					</nav>
				</div>
			</div>

			<div className="mx-auto mt-10 flex max-w-7xl items-center justify-between border-t border-[#D4AF37]/10 pt-6 text-xs text-slate-500">
				<button
					type="button"
					onClick={handleCopyrightClick}
					className="cursor-default text-right"
					aria-label="نادي صنّاع المحتوى - تلمسان"
				>
					نادي صنّاع المحتوى - تلمسان
				</button>
			</div>
		</footer>
	);
}
