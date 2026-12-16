import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ErrorState, LoadingState } from "@/components/ui/StateViews";
import { AdminGuard } from "@/features/admin/components/AdminGuard";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";
import { adminApi } from "@/services/adminApi";

function SettingsContent() {
  const queryClient = useQueryClient();
  const [holdDefaultHours, setHoldDefaultHours] = useState("48");
  const [savedMsg, setSavedMsg] = useState("");

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin-settings"],
    queryFn: adminApi.getSettings,
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      adminApi.updateSetting("commercial_defaults", {
        default_hold_hours: Number(holdDefaultHours) || 48,
      }),
    onSuccess: () => {
      setSavedMsg("Settings saved.");
      queryClient.invalidateQueries({ queryKey: ["admin-settings"] });
    },
  });

  if (isLoading) return <LoadingState label="Loading settings..." />;
  if (isError) {
    return (
      <ErrorState
        surface="light"
        message="Unable to load settings."
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div className="max-w-xl space-y-6">
      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <h2 className="font-display text-2xl">Commercial Operations Settings</h2>
        <p className="text-sm text-muted-foreground">
          Environment-backed SMTP, SaaS URLs, and database settings are isolated in backend
          and frontend environment configuration.
        </p>

        <div className="space-y-1.5">
          <label className="block font-mono text-xs uppercase tracking-wider text-muted-foreground">
            Default Temporary Hold Duration (Hours)
          </label>
          <Input
            surface="light"
            type="number"
            min={1}
            max={720}
            value={
              (data?.commercial_defaults?.default_hold_hours as string | undefined) ||
              holdDefaultHours
            }
            onChange={(e) => setHoldDefaultHours(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3">
          <Button size="sm" onClick={() => saveMutation.mutate()}>
            Save Setting
          </Button>
          {savedMsg ? <span className="text-xs text-emerald-700">{savedMsg}</span> : null}
        </div>
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  useDocumentMeta("Admin Settings", "Commercial operations configuration.");
  return <AdminGuard title="Settings">{() => <SettingsContent />}</AdminGuard>;
}
