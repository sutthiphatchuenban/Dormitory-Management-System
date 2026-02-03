import { Metadata } from "next";

export const defaultMetadata: Metadata = {
  title: {
    default: "หอพักสุขสบาย - ระบบจัดการหอพัก",
    template: "%s | หอพักสุขสบาย",
  },
  description: "ระบบจัดการหอพักครบวงจร สำหรับผู้ดูแลและผู้เช่า",
  keywords: ["หอพัก", "ระบบจัดการหอพัก", "dormitory", "management system"],
  authors: [{ name: "หอพักสุขสบาย" }],
  creator: "หอพักสุขสบาย",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"),
  openGraph: {
    type: "website",
    locale: "th_TH",
    siteName: "หอพักสุขสบาย",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const adminMetadata: Metadata = {
  title: "แดชบอร์ดผู้ดูแลระบบ",
  description: "จัดการหอพัก ผู้เช่า บิล และการแจ้งซ่อม",
};

export const tenantMetadata: Metadata = {
  title: "พอร์ทัลผู้เช่า",
  description: "ดูบิล แจ้งซ่อม และประกาศจากหอพัก",
};
