import Link from "next/link";
import {
  ClipboardCheck,
  FlaskConical,
  Home,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/lib/auth/actions";
import { EXPERT_TYPE_LABELS, ROLE_LABELS } from "@/lib/auth/constants";
import type { SessionUser } from "@/lib/auth/session";

interface AppShellProps {
  user: SessionUser;
  activeSection?: "beranda" | "admin" | "validasi";
  children: React.ReactNode;
}

export function AppShell({
  user,
  activeSection = "beranda",
  children,
}: AppShellProps) {
  const roleLabel =
    user.role === "validator" && user.expertType
      ? `${ROLE_LABELS.validator} (${EXPERT_TYPE_LABELS[user.expertType]})`
      : ROLE_LABELS[user.role];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 text-foreground transition-opacity hover:opacity-90"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <FlaskConical className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight sm:text-base">
                E-Modul Kesetimbangan Kimia
              </p>
              <p className="truncate text-xs text-muted-foreground">
                Kelas XI SMA • Tanya CHEM
              </p>
            </div>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight text-foreground">
                {user.code}
                {user.classCode ? ` • ${user.classCode}` : ""}
              </p>
              <p className="text-xs text-muted-foreground">{roleLabel}</p>
            </div>

            <form action={logoutAction}>
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="h-9 gap-1.5 px-3 text-sm"
              >
                <LogOut className="size-4" />
                <span>Keluar</span>
              </Button>
            </form>
          </div>
        </div>

        {/* Bar navigasi peran + identitas di layar HP (360px+) */}
        <div className="border-t border-border/70 bg-muted/40">
          <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
            <p className="text-xs font-medium text-muted-foreground sm:hidden">
              {user.code}
              {user.classCode ? ` • ${user.classCode}` : ""} ({roleLabel})
            </p>

            <nav
              aria-label="Navigasi utama"
              className="flex flex-wrap items-center gap-1.5"
            >
              <Link
                href="/"
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  activeSection === "beranda"
                    ? "bg-primary text-primary-foreground"
                    : "text-foreground/80 hover:bg-muted"
                }`}
              >
                <Home className="size-3.5" />
                <span>Beranda Modul</span>
              </Link>

              {(user.role === "validator" || user.role === "admin") && (
                <Link
                  href="/validasi"
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    activeSection === "validasi"
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground/80 hover:bg-muted"
                  }`}
                >
                  <ClipboardCheck className="size-3.5" />
                  <span>Validasi</span>
                </Link>
              )}

              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                    activeSection === "admin"
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground/80 hover:bg-muted"
                  }`}
                >
                  <ShieldCheck className="size-3.5" />
                  <span>Panel Admin</span>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>

      <footer className="border-t border-border bg-card/60 py-4">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>E-Modul Kesetimbangan Kimia • Pendidikan Kimia, Universitas Negeri Medan</p>
          <p>Tahun Ajaran 2026/2027</p>
        </div>
      </footer>
    </div>
  );
}
