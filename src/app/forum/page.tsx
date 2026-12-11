import type { Metadata } from "next";
import { MemberPortal } from "@/components/MemberPortal";

export const metadata: Metadata = {
  title: "مساحة الأعضاء | نادي صنّاع المحتوى - تلمسان",
  robots: { index: false, follow: false },
};

export default function ForumPage() {
  return <MemberPortal mode="forum" />;
}
