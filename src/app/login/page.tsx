import type { Metadata } from "next";
import { MemberPortal } from "@/components/MemberPortal";

export const metadata: Metadata = {
  title: "دخول الأعضاء | نادي صنّاع المحتوى - تلمسان",
  robots: { index: false, follow: false },
};

export default function MemberLoginPage() {
  return <MemberPortal mode="login" />;
}
