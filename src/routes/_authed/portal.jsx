import { createFileRoute, redirect } from "@tanstack/react-router";
import {
  ArrowUpCircle,
  BookOpen,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
} from "lucide-react";
import PortalShell from "@/components/portal/PortalShell";
import { getMyStudent } from "@/lib/portal-fns";

const NAV = [
  { to: "/portal", label: "Home", icon: LayoutDashboard, exact: true },
  { to: "/portal/courses", label: "Courses", icon: BookOpen },
  { to: "/portal/results", label: "Results", icon: GraduationCap },
  { to: "/portal/upgrade", label: "Program Upgrade", icon: ArrowUpCircle },
  { to: "/portal/payments", label: "Payments & Receipts", icon: CreditCard },
];

export const Route = createFileRoute("/_authed/portal")({
  ssr: false,
  loader: async () => {
    const student = await getMyStudent();
    if (!student) throw redirect({ to: "/onboarding" });
    return student;
  },
  component: StudentLayout,
});

function StudentLayout() {
  return <PortalShell nav={NAV} title="Student Portal" subtitle="Student Portal" />;
}