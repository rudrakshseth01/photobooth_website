import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { LoadingState } from "@/components/ui/StateViews";
import { adminApi } from "@/services/adminApi";
import type { AdminUser } from "@/types/api";

export function AdminGuard({
  title,
  children,
}: {
  title: string;
  children: (user: AdminUser) => ReactNode;
}) {
  const { data: user, isLoading, isError } = useQuery({
    queryKey: ["admin-me"],
    queryFn: adminApi.me,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingState label="Verifying admin session..." />
      </div>
    );
  }

  if (isError || !user) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <AdminLayout user={user} title={title}>
      {children(user)}
    </AdminLayout>
  );
}
