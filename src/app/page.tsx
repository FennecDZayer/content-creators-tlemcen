"use client";

import { MotionConfig } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AboutSection } from "@/components/sections/AboutSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { NetworkSection } from "@/components/sections/NetworkSection";
import { NewsWorkshopsSection } from "@/components/sections/NewsWorkshopsSection";
import { PortalSection } from "@/components/sections/PortalSection";
import { AssociationSection } from "@/components/sections/AssociationSection";
import { MemberWorksSection } from "@/components/sections/MemberWorksSection";
import { CompetitionsActivitiesSection } from "@/components/sections/CompetitionsActivitiesSection";

export default function Home() {
  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#main-content"
        className="fixed right-4 top-[-100px] z-[100] rounded-xl bg-[#F3D06B] px-4 py-3 font-bold text-[#071120] transition-[top] focus:top-4"
      >
        الانتقال إلى المحتوى
      </a>
      <Navbar />
      <main id="main-content" className="flex min-h-screen flex-col">
        <HeroSection />
        <AboutSection />
        <AssociationSection />
        <PortfolioSection />
        <MemberWorksSection />
        <CompetitionsActivitiesSection />
        <NetworkSection />
        <NewsWorkshopsSection />
        <PortalSection />
      </main>
      <Footer />
    </MotionConfig>
  );
}
