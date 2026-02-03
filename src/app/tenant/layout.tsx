import { Metadata } from "next";
import { TenantLayout } from "@/components/tenant/tenant-layout";

export const metadata: Metadata = {
  title: "Tenant Portal - หอพักสุขสบาย",
  description: "พอร์ทัลสำหรับผู้เช่า",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <TenantLayout>{children}</TenantLayout>;
}
