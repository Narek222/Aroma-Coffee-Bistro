import type { Metadata } from "next";
import { AdminLock } from "@/components/admin/admin-lock";

export const metadata: Metadata = {
  title: "Ադմին վահանակ — Aroma Coffee & Bistro",
  description: "Aroma Coffee & Bistro-ի դեմո ադմին վահանակ։",
};

export default function AdminPage() {
  return <AdminLock />;
}
