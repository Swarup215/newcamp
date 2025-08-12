"use client";

import { useContext, useEffect } from "react";
import { useRouter } from "next/navigation";
import AppHeader from "@/components/shared/app-header";
import AppSidebar from "@/components/shared/app-sidebar";
import { PostProvider } from "@/contexts/PostContext";
import { ComplimentProvider } from "@/contexts/ComplimentContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { AuthContext } from "@/contexts/AuthContext";
import { Skeleton } from "@/components/ui/skeleton";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isAuthenticated, loading } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace("/login");
      } else if (user && !user.hasCompletedOnboarding) {
        router.replace("/welcome");
      }
    }
  }, [isAuthenticated, user, loading, router]);

  if (loading || !isAuthenticated || (user && !user.hasCompletedOnboarding)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-12 w-12 text-primary animate-pulse"
          >
            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.217" />
            <path d="M12 12v9" />
            <path d="m8 17 4 4 4-4" />
          </svg>
          <p className="text-muted-foreground">
            Loading your CampConnect experience...
          </p>
        </div>
      </div>
    );
  }

  return (
    <NotificationProvider>
      <ComplimentProvider>
        <PostProvider>
          <SidebarProvider>
            <AppSidebar />
            <div className="flex h-full w-full flex-col bg-background">
              <AppHeader />
              <SidebarInset>
                <main className="min-h-[calc(100vh-4rem)] flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
                  {children}
                </main>
              </SidebarInset>
            </div>
          </SidebarProvider>
        </PostProvider>
      </ComplimentProvider>
    </NotificationProvider>
  );
}
