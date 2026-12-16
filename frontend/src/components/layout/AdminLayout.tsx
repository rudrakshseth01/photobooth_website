import * as Dialog from "@radix-ui/react-dialog";
import {
  Calendar,
  CalendarCheck,
  Camera,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { adminApi } from "@/services/adminApi";
import type { AdminUser } from "@/types/api";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/enquiries", label: "All Enquiries", icon: Inbox },
  { to: "/admin/enquiries/hardware", label: "Hardware Leads", icon: Package },
  { to: "/admin/enquiries/events", label: "Event Enquiries", icon: CalendarCheck },
  { to: "/admin/events-calendar", label: "Events Calendar", icon: Calendar },
  { to: "/admin/availability", label: "Availability", icon: Calendar },
  { to: "/admin/products", label: "Hardware Products", icon: Camera },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminLayout({
  user,
  title,
  children,
}: {
  user: AdminUser;
  title: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await adminApi.logout();
    } finally {
      navigate("/admin/login", { replace: true });
    }
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#18130D] text-[#EBE7E0]">
      <div className="flex items-center gap-3 border-b border-[#2E2820] px-5 py-4">
        <img
          src="/logo.png"
          alt="Frame The Fit logo"
          className="h-8 w-auto rounded-lg border border-[#C99D4E]/45 bg-black/90 object-contain px-1.5 py-0.5"
        />
        <div>
          <span className="block font-display text-lg text-white">Frame The Fit</span>
          <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-[#A9A49B]">
            Commercial Ops
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/admin/enquiries"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  "flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-[#272018] text-[#C99D4E] font-medium"
                    : "text-[#EBE7E0]/80 hover:bg-[#272018]/60 hover:text-white"
                )
              }
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#2E2820] p-4 space-y-3">
        <div className="text-xs">
          <p className="font-medium text-white">{user.full_name}</p>
          <p className="text-[#A9A49B] truncate">{user.email}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="flex-1 rounded-lg border border-[#2E2820] px-3 py-2 text-center text-xs text-[#EBE7E0]/80 hover:bg-[#272018]"
          >
            Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2E2820] px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/10"
          >
            <LogOut className="size-3.5" aria-hidden="true" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex">
      <aside className="hidden w-64 shrink-0 md:block border-r border-[#2E2820]">
        {navContent}
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-background/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  aria-label="Open admin menu"
                  className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-card md:hidden"
                >
                  <Menu className="size-5" />
                </button>
              </Dialog.Trigger>
              <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60" />
                <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-72 shadow-2xl">
                  <div className="absolute right-3 top-3 z-10">
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close admin menu"
                        className="inline-flex size-9 items-center justify-center rounded-lg bg-white/10 text-white"
                      >
                        <X className="size-4" />
                      </button>
                    </Dialog.Close>
                  </div>
                  {navContent}
                </Dialog.Content>
              </Dialog.Portal>
            </Dialog.Root>
            <h1 className="font-display text-2xl sm:text-3xl text-foreground">{title}</h1>
          </div>
          <span className="hidden sm:inline-flex font-mono text-xs text-muted-foreground">
            IST · Asia/Kolkata
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 space-y-6">{children}</main>
      </div>
    </div>
  );
}
