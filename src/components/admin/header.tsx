"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell, LogOut, User, ChevronDown, Loader2 } from "lucide-react";
import {
  useNotifications,
  useMarkAllNotificationsRead,
  getNotificationTypeLabel,
  getNotificationTypeColor,
} from "@/hooks/api/use-notifications";
import { formatDistanceToNow } from "@/lib/utils";

export function Header() {
  const router = useRouter();
  const { data: session } = useSession();
  const { data: notificationsData, isLoading } = useNotifications();
  const markAllRead = useMarkAllNotificationsRead();

  const user = session?.user;
  const firstName = user?.firstName || "";
  const lastName = user?.lastName || "";
  const role = user?.role || "";

  const notifications = notificationsData?.notifications || [];
  const unreadCount = notificationsData?.unreadCount || 0;

  const handleLogout = async () => {
    await signOut({ redirect: false });
    toast.success("ออกจากระบบสำเร็จ");
    router.push("/login");
  };

  const handleMarkAllRead = () => {
    markAllRead.mutate();
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background px-4 lg:px-6">
      {/* Left side - Mobile menu trigger placeholder */}
      <div className="flex items-center lg:hidden">
        {/* Mobile menu button is in Sidebar component */}
      </div>

      {/* Page title - could be dynamic */}
      <div className="hidden lg:block">
        <h1 className="text-lg font-semibold">ระบบจัดการหอพัก</h1>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-2 w-2 rounded-full bg-red-500" />
              )}
              <span className="sr-only">การแจ้งเตือน</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>การแจ้งเตือน {unreadCount > 0 && `(${unreadCount} ใหม่)`}</span>
              {unreadCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto py-1 px-2 text-xs"
                  onClick={handleMarkAllRead}
                  disabled={markAllRead.isPending}
                >
                  {markAllRead.isPending ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    "อ่านทั้งหมด"
                  )}
                </Button>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {isLoading ? (
              <div className="py-8 text-center">
                <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground text-sm">
                ไม่มีการแจ้งเตือน
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto">
                {notifications.map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className="flex flex-col items-start py-3 cursor-pointer"
                    asChild
                  >
                    <Link href={notification.link || "#"}>
                      <div className="flex items-start gap-2 w-full">
                        <span
                          className={`w-2 h-2 rounded-full flex-shrink-0 mt-1.5 ${
                            notification.isRead ? "bg-gray-300" : getNotificationTypeColor(notification.type)
                          }`}
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-sm truncate">
                              {notification.title}
                            </span>
                            <span className="text-xs text-muted-foreground flex-shrink-0">
                              {formatDistanceToNow(new Date(notification.createdAt))}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {notification.message}
                          </p>
                          <span className="text-xs text-blue-600 mt-1 inline-block">
                            {getNotificationTypeLabel(notification.type)}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </div>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="justify-center text-center cursor-pointer">
              <Link href="/admin/announcements">ดูทั้งหมด</Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 pl-2 pr-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                  {firstName.charAt(0)}{lastName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="hidden flex-col items-start text-left md:flex">
                <span className="text-sm font-medium">{firstName} {lastName}</span>
                <span className="text-xs text-muted-foreground">
                  {role === "ADMIN" ? "ผู้ดูแลระบบ" : role === "STAFF" ? "พนักงาน" : "ผู้เช่า"}
                </span>
              </div>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>{firstName} {lastName}</span>
                <span className="text-xs text-muted-foreground">{user?.email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/admin/settings/profile" className="flex items-center gap-2 cursor-pointer">
                <User className="h-4 w-4" />
                โปรไฟล์
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={handleLogout}
              className="flex items-center gap-2 text-red-600 focus:text-red-600 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              ออกจากระบบ
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
