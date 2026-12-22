import Link from "next/link";
import { logoutAction } from "@/lib/auth/actions";
import { EXPERT_TYPE_LABELS, ROLE_LABELS } from "@/lib/auth/constants";
import type { SessionUser } from "@/lib/auth/session";

export type AppNavKey =
  | "beranda"
  | "petunjuk"
  | "tujuan"
  | "peta-konsep"
  | "materi"
  | "lkpd"
  | "latihan"
  | "kuis"
  | "evaluasi"
  | "rangkuman"
  | "refleksi"
  | "tes"
  | "angket"
  | "validasi"
  | "admin";

interface AppShellProps {
  user: SessionUser;
  activeSection?: AppNavKey;
  hideModuleNav?: boolean;
  children: React.ReactNode;
}

const STUDENT_NAV: {
  key: AppNavKey;
  href: string;
  label: string;
}[] = [
  { key: "beranda", href: "/", label: "Beranda" },
  { key: "petunjuk", href: "/petunjuk", label: "Petunjuk" },
  { key: "tujuan", href: "/tujuan", label: "Tujuan" },
  { key: "peta-konsep", href: "/peta-konsep", label: "Peta Konsep" },
  { key: "materi", href: "/materi/konsep-dasar", label: "Materi" },
  { key: "lkpd", href: "/lkpd/2", label: "LKPD" },
  { key: "latihan", href: "/latihan/konsep-dasar", label: "Latihan" },
  { key: "kuis", href: "/kuis", label: "Kuis" },
  { key: "evaluasi", href: "/evaluasi", label: "Evaluasi" },
  { key: "rangkuman", href: "/rangkuman", label: "Rangkuman" },
  { key: "refleksi", href: "/refleksi", label: "Refleksi" },
  { key: "tes", href: "/tes/pretest", label: "Tes" },
  { key: "angket", href: "/angket", label: "Angket" },
];

export function AppShell({
  user,
  activeSection = "beranda",
  hideModuleNav = false,
  children,
}: AppShellProps) {
  const roleLabel =
    user.role === "validator" && user.expertType
      ? `${ROLE_LABELS.validator} · ${EXPERT_TYPE_LABELS[user.expertType]}`
      : ROLE_LABELS[user.role];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base"
          >
            Kesetimbangan Kimia
          </Link>

          <div className="flex shrink-0 items-center gap-3 text-xs sm:text-sm">
            <span className="text-muted-foreground">
              <strong className="font-medium text-foreground">
                {user.code}
              </strong>
              {user.classCode ? ` · ${user.classCode}` : ""}
              <span className="hidden sm:inline"> ({roleLabel})</span>
            </span>

            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-md border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>

        {!hideModuleNav && (
          <div className="border-t border-border/60">
            <nav
              aria-label="Navigasi utama e-modul"
              className="mx-auto flex w-full max-w-4xl items-center gap-4 overflow-x-auto px-4 sm:px-6 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {STUDENT_NAV.map((item) => {
                const active = activeSection === item.key;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`-mb-px shrink-0 border-b-2 py-2.5 text-xs transition-colors sm:text-sm ${
                      active
                        ? "border-foreground font-semibold text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {(user.role === "validator" || user.role === "admin") && (
                <Link
                  href="/validasi"
                  className={`-mb-px shrink-0 border-b-2 py-2.5 text-xs transition-colors sm:text-sm ${
                    activeSection === "validasi"
                      ? "border-foreground font-semibold text-foreground"
                      : "border-transparent text-primary hover:underline"
                  }`}
                >
                  Validasi
                </Link>
              )}

              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className={`-mb-px shrink-0 border-b-2 py-2.5 text-xs transition-colors sm:text-sm ${
                    activeSection === "admin"
                      ? "border-foreground font-semibold text-foreground"
                      : "border-transparent text-primary hover:underline"
                  }`}
                >
                  Admin
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 sm:py-10">
        {children}
      </main>

      <footer className="border-t border-border py-5">
        <div className="mx-auto flex w-full max-w-4xl flex-col gap-1 px-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>E-Modul Kesetimbangan Kimia · Pendidikan Kimia Unimed</p>
          <p>SMA Negeri 2 Percut Sei Tuan · TA 2026/2027</p>
        </div>
      </footer>
    </div>
  );
}
