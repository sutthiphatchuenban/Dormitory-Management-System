"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useCallback } from "react";

export function useAuth() {
  const { data: session, status, update } = useSession();
  const router = useRouter();

  const isLoading = status === "loading";
  const isAuthenticated = status === "authenticated";
  const user = session?.user;

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          return { success: false, error: result.error };
        }

        // Get the session to check role and redirect
        await update();
        return { success: true };
      } catch (error) {
        return { success: false, error: "เกิดข้อผิดพลาดในการเข้าสู่ระบบ" };
      }
    },
    [update]
  );

  const logout = useCallback(async () => {
    await signOut({ redirect: false });
    router.push("/login");
    router.refresh();
  }, [router]);

  const getDashboardRoute = useCallback(() => {
    if (!user?.role) return "/login";
    
    switch (user.role) {
      case "ADMIN":
      case "STAFF":
        return "/admin/dashboard";
      case "TENANT":
        return "/tenant/dashboard";
      default:
        return "/login";
    }
  }, [user?.role]);

  const redirectToDashboard = useCallback(() => {
    const route = getDashboardRoute();
    router.push(route);
    router.refresh();
  }, [getDashboardRoute, router]);

  return {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    getDashboardRoute,
    redirectToDashboard,
    role: user?.role,
    firstName: user?.firstName,
    lastName: user?.lastName,
  };
}

export function useRequireAuth(allowedRoles?: Array<"ADMIN" | "STAFF" | "TENANT">) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  if (!isLoading && !isAuthenticated) {
    router.push("/login");
    return { user: null, isLoading, isAuthorized: false };
  }

  if (!isLoading && isAuthenticated && allowedRoles && user?.role) {
    const isAuthorized = allowedRoles.includes(user.role);
    if (!isAuthorized) {
      router.push("/unauthorized");
      return { user, isLoading, isAuthorized: false };
    }
    return { user, isLoading, isAuthorized: true };
  }

  return { user, isLoading, isAuthorized: isAuthenticated };
}
