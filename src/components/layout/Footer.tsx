"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";

const quickLinks = [
	{ label: "الرئيسية", href: "#hero" },
	{ label: "من نحن", href: "#about" },
	{ label: "معرض الأعمال", href: "#portfolio" },
	{ label: "الشبكة الوطنية", href: "#network" },
	{ label: "الأخبار والورشات", href: "#news" },
	{ label: "التسجيل والتعاون", href: "#portal" },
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
		<footer className="border-t border-[#D4AF37]/15 bg-[#071120]/95 px-5 py-12 sm:px-8">
			<div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1.4fr_1fr]">
				<div>
					<p className="text-xl font-extrabold text-[#F8FAFC]">
						نادي صنّاع المحتوى - تلمسان
					</p>
					<p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
						جمعية نشاطات الهواء الطلق وتبادلات الشباب • دار الشباب العقيد لطفي
						- قباسة
					</p>
					<p className="gold-gradient-text mt-5 text-lg font-extrabold">
						نبدع بمسؤولية، نؤثر بإيجابية، نصنع التغيير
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
								className="text-sm text-slate-300 transition hover:text-[#F3D06B]"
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
