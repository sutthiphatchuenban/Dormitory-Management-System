"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Building2,
  Users,
  CreditCard,
  Wrench,
  UserCog,
  Megaphone,
  BarChart3,
  Settings,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  subItems?: { href: string; label: string }[];
}

const navItems: NavItem[] = [
  { href: "/admin/dashboard", label: "แดชบอร์ด", icon: Building2 },
  { href: "/admin/rooms", label: "ห้องพัก", icon: Building2 },
  { href: "/admin/tenants", label: "ผู้เช่า", icon: Users },
  {
    href: "/admin/billing",
    label: "บิล/ใบแจ้งหนี้",
    icon: CreditCard,
    subItems: [
      { href: "/admin/billing/invoices", label: "ใบแจ้งหนี้" },
      { href: "/admin/billing/generate", label: "สร้างบิล" },
    ],
  },
  { href: "/admin/maintenance", label: "แจ้งซ่อม", icon: Wrench },
  { href: "/admin/staff", label: "พนักงาน", icon: UserCog },
  { href: "/admin/announcements", label: "ประกาศ", icon: Megaphone },
  { href: "/admin/reports", label: "รายงาน", icon: BarChart3 },
  { href: "/admin/settings/dormitory", label: "ตั้งค่า", icon: Settings },
];

function NavLink({
  href,
  label,
  icon: Icon,
  isActive,
  onClick,
}: {
  href: string;
  label: string;
  icon: React.ElementType;
  isActive: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 transition-colors",
        isActive
          ? "bg-primary text-primary-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      )}
    >
      <Icon className="h-5 w-5" />
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
}

function SidebarContent({ onItemClick }: { onItemClick?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Building2 className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold">หอพักสุขสบาย</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-4 py-4">
        {navItems.map((item) => (
          <div key={item.href}>
            <NavLink
              href={item.href}
              label={item.label}
              icon={item.icon}
              isActive={pathname === item.href || pathname.startsWith(`${item.href}/`)}
              onClick={onItemClick}
            />
            {item.subItems && (
              <div className="ml-6 mt-1 space-y-1">
                {item.subItems.map((subItem) => (
                  <Link
                    key={subItem.href}
                    href={subItem.href}
                    onClick={onItemClick}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors",
                      pathname === subItem.href
                        ? "text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <ChevronRight className="h-3 w-3" />
                    {subItem.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
    </div>
  );
}

export function Sidebar() {
  const { sidebarOpen, toggleSidebar, setSidebarOpen } = useUIStore();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-screen w-64 transform border-r bg-background transition-transform duration-300 ease-in-out lg:translate-x-0",
          !sidebarOpen && "-translate-x-full"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sheet */}
      <Sheet>
        <SheetTrigger asChild className="lg:hidden">
          <Button variant="ghost" size="icon" className="mr-2">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Open menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <SidebarContent onItemClick={() => setSidebarOpen(false)} />
        </SheetContent>
      </Sheet>

      {/* Toggle button for desktop */}
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleSidebar}
        className="fixed bottom-4 left-4 z-50 hidden h-8 w-8 rounded-full border bg-background shadow-sm lg:flex"
      >
        {sidebarOpen ? (
          <X className="h-4 w-4" />
        ) : (
          <Menu className="h-4 w-4" />
        )}
      </Button>
    </>
  );
}
