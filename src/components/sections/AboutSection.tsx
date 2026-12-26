"use client";

import Image from "next/image";
import useEmblaCarousel from "embla-carousel-react";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { useEffect, useState } from "react";
import { Building2, ChevronLeft, ChevronRight, Network, Target, WandSparkles } from "lucide-react";
import { GlowCard, ScrollReveal } from "@/components/ui/MotionPrimitives";

const fields = [
	"السياحة والاستكشاف",
	"الثقافة والتراث",
	"الإعلام والاتصال",
	"الإنتاج الرقمي",
	"الفنون والأداء",
	"الصحة والعلوم",
];

const axes = ["التكوين", "الإنتاج", "التغطية الإعلامية"];

const projects = ["تلمسان بعدستنا", "الشباب يتحدث", "محتوى يغيّر", "إبداع بلا حدود", "ملتقى صُنّاع المحتوى"];

const targets = [
	"أكثر من 20 عملاً رقمياً",
	"8–12 ورشة تكوينية",
	"5 إنتاجات جماعية",
	"أكثر من 6 تغطيات إعلامية",
	"4–6 حملات توعوية",
	"تقرير سنوي",
];

const kawtherServices = [
	"صناعة الفيديوهات الإشهارية للمؤسسات والمنتجات",
	"تصميم وصناعة الدفاتر والمفكّرات المخصّصة",
	"تصميم وصناعة البطاقات (الأعمال، الشكر، والهدايا)",
	"تصميم وطباعة الملصقات بجميع أشكالها",
	"تصميم وصناعة المجلات الاحترافية",
];

const kawtherWorks = [
	{ src: "/images/kawther/work-10.jpg", alt: "عمل إبداعي من أعمال كوثر أسماء بديار" },
	{ src: "/images/kawther/work-11.jpg", alt: "عمل إبداعي من أعمال كوثر أسماء بديار" },
	{ src: "/images/kawther/work-2.JPG", alt: "عمل إبداعي من أعمال كوثر أسماء بديار" },
	{ src: "/images/kawther/work-4.JPG", alt: "عمل إبداعي من أعمال كوثر أسماء بديار" },
	{ src: "/images/kawther/work-5.jpg", alt: "عمل إبداعي من أعمال كوثر أسماء بديار" },
	{ src: "/images/kawther/work-7.jpg", alt: "عمل إبداعي من أعمال كوثر أسماء بديار" },
	{ src: "/images/kawther/work-8.jpg", alt: "عمل إبداعي من أعمال كوثر أسماء بديار" },
	{ src: "/images/kawther/work-9.jpg", alt: "عمل إبداعي من أعمال كوثر أسماء بديار" },
];

const gallery = [
	{ src: "/images/showcase-creative.jpg", alt: "لقطة من التخطيط والإنتاج الإبداعي لفريق نادي صُنّاع المحتوى", position: "object-center" },
	{ src: "/images/showcase-heritage.jpg", alt: "عرض إبداع شبابي مستوحى من تراث تلمسان", position: "object-center" },
	{ src: "/images/showcase-team.jpg", alt: "أعضاء نادي صُنّاع المحتوى خلال عمل جماعي إبداعي", position: "object-center" },
];

export function AboutSection() {
	const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, direction: "rtl" });
	const [lightboxIndex, setLightboxIndex] = useState(-1);
	const [kawtherLightboxIndex, setKawtherLightboxIndex] = useState(-1);
	const [leaderAvailable, setLeaderAvailable] = useState(true);
	const [kawtherAvatarAvailable, setKawtherAvatarAvailable] = useState(true);
	const [showKawtherWorks, setShowKawtherWorks] = useState(false);

	useEffect(() => {
		emblaApi?.reInit();
	}, [emblaApi]);

	return (
		<section id="about" className="relative scroll-mt-24 px-5 py-24 sm:px-8 sm:py-32">
			<div className="mx-auto max-w-7xl">
				<ScrollReveal className="grid items-center gap-8 lg:grid-cols-[0.75fr_1.25fr]">
					<GlowCard className="mx-auto w-full max-w-md p-4">
						<div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#071120]">
							{leaderAvailable ? (
								<Image
									src="/images/leader-intissar.jpg"
									alt="صورة سارة بن سعيد انتِصار، قائدة نادي صُنّاع المحتوى بولاية تلمسان"
									fill
									sizes="(max-width: 1024px) 90vw, 420px"
									unoptimized
									className="object-cover object-center"
									onError={() => setLeaderAvailable(false)}
								/>
							) : (
								<div className="grid h-full place-items-center bg-gradient-to-br from-[#D4AF37]/25 to-[#10B981]/15">
									<div className="grid size-36 place-items-center rounded-full border border-[#D4AF37]/30 bg-[#071120]/70 text-5xl font-black text-[#F3D06B]">س</div>
								</div>
							)}
							<div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071120] via-[#071120]/95 to-transparent p-5 pt-24">
								<p className="text-lg font-extrabold text-[#F8FAFC]">سارة بن سعيد (انتِصار)</p>
								<p className="mt-1 text-sm font-bold text-[#F3D06B]">قائدة ومسؤولة نادي صُنّاع المحتوى - ولاية تلمسان</p>
								<p className="mt-2 text-xs leading-6 text-slate-300">بإشراف دار الشباب العقيد لطفي - قباسة، وتحت مظلة جمعية نشاطات الهواء الطلق وتبادلات الشباب</p>
							</div>
						</div>
						<p className="relative z-10 px-2 pb-2 pt-4 text-sm leading-7 text-slate-300">
							صانعة محتوى ومقدمة برامج، حائزة على المرتبة الأولى ولائياً في مسابقة التميز الصحفي (محتوى البودكاست)، وصاحبة مشروع «هدرها كيما راهي». تقود النادي بشغف لبناء جيل شبابي مبدع، مسؤول، ومؤثر رقمياً.
						</p>
					</GlowCard>

					<div>
						<p className="mb-4 text-sm font-bold tracking-[0.22em] text-[#10B981]">من نحن</p>
						<h2 className="text-3xl font-extrabold leading-tight text-[#F8FAFC] sm:text-5xl">
							فضاء شبابي جماعي للمبدعين
							<span className="gold-gradient-text"> من 15 إلى 25 عضواً</span>
						</h2>
						<p className="mt-6 leading-8 text-slate-300">
							نادي صُنّاع المحتوى – ولاية تلمسان مساحة إبداعية تنتمي إلى دار الشباب العقيد لطفي – قباسة، وتعمل تحت الدعم المؤسسي لجمعية نشاطات الهواء الطلق وتبادلات الشباب.
						</p>
						<p className="mt-4 leading-8 text-slate-300">
							رؤيتنا بناء شبكة محتوى مسؤول وفعّال؛ مهمتنا تأطير الشباب وتكوينهم وإنتاج سرد بصري وسمعي يخدم مجتمعنا؛ أهدافنا التشبيك والتوثيق والتوعية وصناعة أثر إيجابي عبر ولايات الجزائر.
						</p>
						<div className="mt-6 rounded-2xl border border-[#D4AF37]/20 bg-[#D4AF37]/8 px-5 py-4 text-lg font-extrabold text-[#F3D06B]">
							نبدع بمسؤولية، نؤثر بإيجابية، نصنع التغيير
						</div>
					</div>
				</ScrollReveal>

				<GlowCard className="mx-auto mt-8 w-full max-w-7xl overflow-visible p-4">
					<div dir="rtl" className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-12">
						<div className="relative z-10 self-start rounded-2xl border border-[#D4AF37]/20 bg-[#071120]/45 p-5 sm:p-6 lg:col-span-4">
							<div className="relative size-24 overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-[#071120] sm:size-32">
								{kawtherAvatarAvailable ? (
									<Image
										src="/images/kawther/avatar.jpg"
										alt="صورة كوثر أسماء بديار"
										fill
										sizes="(max-width: 640px) 96px, 128px"
										className="object-cover"
										onError={() => setKawtherAvatarAvailable(false)}
									/>
								) : (
									<div className="grid h-full place-items-center bg-gradient-to-br from-[#D4AF37]/25 to-[#10B981]/15 text-3xl font-black text-[#F3D06B]">
										ك
									</div>
								)}
							</div>
							<p className="mt-4 text-lg font-extrabold text-[#F8FAFC] sm:text-xl">كوثر أسماء بديار</p>
							<p className="mt-1 text-sm font-bold leading-6 text-[#F3D06B]">مديرة الموقع ومنسّقة التواصل</p>
							<span className="mt-4 inline-flex rounded-full border border-[#10B981]/25 bg-[#10B981]/10 px-3 py-1.5 text-xs font-bold text-emerald-200">
								إشراف وتنسيق
							</span>
						</div>
						<div className="relative z-10 lg:col-span-8">
							<h3 className="text-xl font-extrabold text-[#F8FAFC] sm:text-2xl">الأعمال والخدمات الإبداعية</h3>
							<ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
								{kawtherServices.map((service, index) => (
									<li
										key={service}
										className={`flex items-start gap-3 rounded-xl border border-[#D4AF37]/15 bg-[#071120]/45 p-3 sm:p-4 ${index === kawtherServices.length - 1 ? "sm:col-span-2" : ""}`}
									>
										<span className="grid size-7 shrink-0 place-items-center rounded-lg border border-[#D4AF37]/20 bg-[#D4AF37]/10 text-xs font-bold text-[#F3D06B]">
											{`0${index + 1}`}
										</span>
										<span className="text-sm leading-6 text-slate-200">{service}</span>
									</li>
								))}
							</ul>
							<button
								type="button"
								aria-expanded={showKawtherWorks}
								aria-controls="kawther-works-gallery"
								onClick={() => setShowKawtherWorks((isOpen) => !isOpen)}
								className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-4 py-2 text-sm font-bold text-[#F3D06B] transition-colors hover:border-[#F3D06B]/70 hover:bg-[#D4AF37]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]"
							>
								{showKawtherWorks ? "إخفاء الأعمال" : "عرض الأعمال (8)"}
							</button>
							<div
								id="kawther-works-gallery"
								aria-hidden={!showKawtherWorks}
								inert={!showKawtherWorks}
								className={`overflow-hidden transition-[max-height,opacity] duration-500 ease-in-out ${showKawtherWorks ? "mt-6 max-h-[1200px] opacity-100" : "max-h-0 opacity-0"}`}
							>
								<h4 className="text-lg font-bold text-[#F8FAFC]">نماذج من الأعمال</h4>
								<div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
									{kawtherWorks.map((work, index) => (
										<button
											key={work.src}
											type="button"
											onClick={() => setKawtherLightboxIndex(index)}
											aria-label={`عرض ${work.alt}`}
											className="group relative aspect-square overflow-hidden rounded-xl border border-[#D4AF37]/20 bg-[#071120]/55 transition-colors duration-300 hover:border-[#F3D06B]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3D06B]"
										>
											<Image
												src={work.src}
												alt={work.alt}
												fill
												sizes="(max-width: 640px) 42vw, (max-width: 1024px) 20vw, 14vw"
												className="object-cover transition-transform duration-300 group-hover:scale-105"
											/>
										</button>
									))}
								</div>
							</div>
						</div>
					</div>
				</GlowCard>

				<ScrollReveal className="mt-10 grid gap-5 md:grid-cols-3">
					{[
						{ title: "الرؤية", text: "شبكة مبدعين وطنية مسؤولة ومؤثرة.", icon: Target },
						{ title: "المهمة", text: "تكوين وتأطير وإنتاج محتوى هادف يخدم الشباب والمجتمع.", icon: WandSparkles },
						{ title: "الأهداف", text: "التوثيق والتشبيك والتغطية والتوعية وإحداث الأثر.", icon: Building2 },
					].map((pillar) => {
						const Icon = pillar.icon;
						return (
							<GlowCard key={pillar.title} className="p-6">
								<div className="relative z-10">
									<span className="grid size-11 place-items-center rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/10 text-[#F3D06B]">
										<Icon size={20} />
									</span>
									<h3 className="mt-5 text-xl font-extrabold text-[#F8FAFC]">{pillar.title}</h3>
									<p className="mt-3 leading-7 text-slate-300">{pillar.text}</p>
								</div>
							</GlowCard>
						);
					})}
				</ScrollReveal>

				<div className="mt-14 grid gap-5 lg:grid-cols-[1fr_1fr_1fr]">
					<GlowCard className="p-6">
						<p className="text-sm font-bold text-[#10B981]">مجالات الحضور</p>
						<div className="mt-5 flex flex-wrap gap-2">
							{fields.map((field) => (
								<span key={field} className="rounded-full border border-[#D4AF37]/20 bg-[#071120]/50 px-3 py-2 text-xs font-semibold text-slate-200">
									{field}
								</span>
							))}
						</div>
					</GlowCard>
					<GlowCard className="p-6">
						<p className="text-sm font-bold text-[#10B981]">محاور العمل</p>
						<div className="mt-5 grid gap-3">
							{axes.map((axis, index) => (
								<div key={axis} className="flex items-center gap-3 rounded-xl bg-[#071120]/45 px-4 py-3">
									<span className="text-[#F3D06B]">0{index + 1}</span>
									<span className="font-bold">{axis}</span>
								</div>
							))}
						</div>
					</GlowCard>
					<GlowCard className="p-6">
						<p className="text-sm font-bold text-[#10B981]">مشاريعنا الراية</p>
						<ul className="mt-5 space-y-3 text-sm text-slate-200">
							{projects.map((project) => (
								<li key={project} className="flex gap-2">
									<span className="text-[#F3D06B]">◆</span>
									{project}
								</li>
							))}
						</ul>
					</GlowCard>
				</div>

				<GlowCard className="mt-5 p-6">
					<p className="text-sm font-bold text-[#10B981]">أهدافنا السنوية</p>
					<div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
						{targets.map((target) => (
							<div key={target} className="rounded-xl border border-[#D4AF37]/15 bg-[#071120]/40 px-4 py-3 text-sm font-semibold text-slate-200">
								{target}
							</div>
						))}
					</div>
				</GlowCard>

				<div className="mt-10">
					<div className="mb-5 flex items-end justify-between">
						<div>
							<p className="text-sm font-bold text-[#10B981]">معرض النادي</p>
							<h3 className="mt-2 text-2xl font-extrabold text-[#F8FAFC]">لحظات الإبداع والعمل الجماعي</h3>
						</div>
						<div className="flex gap-2">
							<button
								type="button"
								onClick={() => emblaApi?.scrollPrev()}
								aria-label="السابق"
								className="grid size-11 place-items-center rounded-xl border border-[#D4AF37]/20 text-[#F3D06B]"
							>
								<ChevronRight size={19} />
							</button>
							<button
								type="button"
								onClick={() => emblaApi?.scrollNext()}
								aria-label="التالي"
								className="grid size-11 place-items-center rounded-xl border border-[#D4AF37]/20 text-[#F3D06B]"
							>
								<ChevronLeft size={19} />
							</button>
						</div>
					</div>
					<div ref={emblaRef} className="overflow-hidden">
						<div className="flex">
							{gallery.map((item, index) => (
								<button
									key={item.src}
									type="button"
									onClick={() => setLightboxIndex(index)}
									className="min-w-0 flex-[0_0_82%] pl-4 sm:flex-[0_0_46%] lg:flex-[0_0_32%]"
								>
									<div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#D4AF37]/20">
										<Image
											src={item.src}
											alt={item.alt}
											fill
											sizes="(max-width: 640px) 82vw, (max-width: 1024px) 46vw, 32vw"
											className={`object-cover ${item.position} transition duration-500 hover:scale-105`}
										/>
									</div>
								</button>
							))}
						</div>
					</div>
				</div>

				<Lightbox
					open={lightboxIndex >= 0}
					close={() => setLightboxIndex(-1)}
					index={lightboxIndex}
					slides={gallery.map((item) => ({ src: item.src, alt: item.alt }))}
				/>
				<Lightbox
					open={kawtherLightboxIndex >= 0}
					close={() => setKawtherLightboxIndex(-1)}
					index={kawtherLightboxIndex}
					slides={kawtherWorks}
				/>
			</div>
		</section>
	);
}
