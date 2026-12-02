import { createFileRoute, redirect } from "@tanstack/react-router";
import {
  ArrowUpCircle,
  BookOpen,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Users,
} from "lucide-react";
import PortalShell from "@/components/portal/PortalShell";

const NAV = [
  { to: "/admin", label: "Dashboard Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/students", label: "Students", icon: Users },
  { to: "/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/admin/results", label: "Results & Grading", icon: GraduationCap },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/upgrades", label: "Program Upgrades", icon: ArrowUpCircle },
  { to: "/admin/settings", label: "Academic Settings", icon: Settings },
];

export const Route = createFileRoute("/_authed/admin")({
  ssr: false,
  beforeLoad: ({ context }) => {
    if (context.user?.role !== "admin") throw redirect({ to: "/portal" });
  },
  component: AdminLayout,
});

function AdminLayout() {
  return <PortalShell nav={NAV} title="Admin Panel" subtitle="University Administration" />;
}