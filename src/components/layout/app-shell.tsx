"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  BarChart3,
  BookOpen,
  CheckSquare,
  ClipboardCheck,
  ClipboardList,
  Eye,
  FileText,
  FlaskConical,
  Home,
  LayoutDashboard,
  LogOut,
  MessageSquareHeart,
  Network,
  PenLine,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  getSessionUserClientAction,
  logoutAction,
} from "@/lib/auth/actions";
import {
  EXPERT_TYPE_LABELS,
  getDefaultHomeForRole,
  ROLE_LABELS,
  type UserRole,
} from "@/lib/auth/constants";
import type { SessionUser } from "@/lib/auth/session";

// Penyimpanan sesi memori di klien agar halaman statis (/materi, /petunjuk, /tujuan, /peta-konsep)
// tetap mempertahankan peran aktif (Validator / Admin / Siswa) tanpa jatuh ke fallback "Siswa".
let cachedClientUser: SessionUser | null | undefined = undefined;
let inflightSessionFetch: Promise<void> | null = null;
const sessionListeners = new Set<() => void>();

function subscribeClientSession(listener: () => void) {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
}

function getClientSessionSnapshot(): SessionUser | null | undefined {
  return cachedClientUser;
}

function getServerSessionSnapshot(): SessionUser | null | undefined {
  return undefined;
}

function updateCachedClientUser(next: SessionUser | null | undefined) {
  if (
    cachedClientUser?.id === next?.id &&
    cachedClientUser?.role === next?.role &&
    cachedClientUser?.code === next?.code &&
    (cachedClientUser === undefined) === (next === undefined)
  ) {
    return;
  }
  cachedClientUser = next;
  sessionListeners.forEach((fn) => fn());
}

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
  | "admin"
  | "admin-kelas"
  | "admin-tes"
  | "admin-analisis";

interface AppShellProps {
  user?: SessionUser | null;
  activeSection?: AppNavKey;
  hideModuleNav?: boolean;
  children: React.ReactNode;
}

interface NavItem {
  key: AppNavKey;
  href: string;
  label: string;
  icon: LucideIcon;
  dynamic?: boolean;
}

const SISWA_NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Pengantar",
    items: [
      { key: "beranda", href: "/", label: "Beranda Belajar", icon: Home },
      { key: "petunjuk", href: "/petunjuk", label: "Petunjuk", icon: BookOpen },
      { key: "tujuan", href: "/tujuan", label: "Tujuan & CP", icon: Target },
      {
        key: "peta-konsep",
        href: "/peta-konsep",
        label: "Peta Konsep",
        icon: Network,
      },
    ],
  },
  {
    title: "Kegiatan Belajar",
    items: [
      {
        key: "materi",
        href: "/materi/konsep-dasar",
        label: "Materi Kimia",
        icon: FlaskConical,
      },
      {
        key: "lkpd",
        href: "/lkpd/2",
        label: "LKPD Kelompok",
        icon: ClipboardList,
        dynamic: true,
      },
      {
        key: "latihan",
        href: "/latihan/konsep-dasar",
        label: "Latihan Soal",
        icon: PenLine,
        dynamic: true,
      },
    ],
  },
  {
    title: "Evaluasi & Refleksi",
    items: [
      { key: "kuis", href: "/kuis", label: "Kuis Interaktif", icon: Zap, dynamic: true },
      {
        key: "evaluasi",
        href: "/evaluasi",
        label: "Evaluasi Akhir",
        icon: Award,
        dynamic: true,
      },
      {
        key: "rangkuman",
        href: "/rangkuman",
        label: "Rangkuman",
        icon: FileText,
        dynamic: true,
      },
      {
        key: "refleksi",
        href: "/refleksi",
        label: "Refleksi Diri",
        icon: MessageSquareHeart,
        dynamic: true,
      },
    ],
  },
  {
    title: "Instrumen Penelitian",
    items: [
      {
        key: "tes",
        href: "/tes/pretest",
        label: "Pretest / Posttest",
        icon: CheckSquare,
        dynamic: true,
      },
      {
        key: "angket",
        href: "/angket",
        label: "Angket Respons",
        icon: Sparkles,
        dynamic: true,
      },
    ],
  },
];

const VALIDATOR_NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Ruang Kerja Validator",
    items: [
      {
        key: "validasi",
        href: "/validasi",
        label: "Dashboard & Penilaian",
        icon: ShieldCheck,
      },
    ],
  },
  {
    title: "Inspeksi Produk E-Modul",
    items: [
      {
        key: "beranda",
        href: "/",
        label: "Tinjau Sampul & Alur",
        icon: Eye,
      },
      {
        key: "tujuan",
        href: "/tujuan",
        label: "Tinjau CP & Tujuan",
        icon: Target,
      },
      {
        key: "peta-konsep",
        href: "/peta-konsep",
        label: "Tinjau Peta Konsep",
        icon: Network,
      },
      {
        key: "materi",
        href: "/materi/konsep-dasar",
        label: "Tinjau Materi & CHEM",
        icon: FlaskConical,
      },
      {
        key: "lkpd",
        href: "/lkpd/2",
        label: "Tinjau LKPD PBL",
        icon: ClipboardList,
      },
      {
        key: "kuis",
        href: "/kuis",
        label: "Tinjau Kuis & Audio",
        icon: Zap,
      },
      {
        key: "rangkuman",
        href: "/rangkuman",
        label: "Tinjau Rangkuman",
        icon: FileText,
      },
    ],
  },
];

const ADMIN_NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Manajemen Penelitian",
    items: [
      {
        key: "admin",
        href: "/admin",
        label: "Dashboard Ringkasan",
        icon: LayoutDashboard,
      },
      {
        key: "admin-kelas",
        href: "/admin/kelas",
        label: "Kelas & Akun Siswa",
        icon: Users,
      },
      {
        key: "admin-tes",
        href: "/admin/tes",
        label: "Kontrol Tes Penelitian",
        icon: ClipboardCheck,
      },
      {
        key: "admin-analisis",
        href: "/admin/analisis",
        label: "Analisis Statistik & CSV",
        icon: BarChart3,
      },
    ],
  },
  {
    title: "Pratinjau Sistem",
    items: [
      {
        key: "validasi",
        href: "/validasi",
        label: "Instrumen Validasi Ahli",
        icon: ShieldCheck,
      },
      {
        key: "beranda",
        href: "/",
        label: "Pratinjau Beranda Siswa",
        icon: Eye,
      },
      {
        key: "materi",
        href: "/materi/konsep-dasar",
        label: "Pratinjau Materi & CHEM",
        icon: FlaskConical,
      },
      {
        key: "lkpd",
        href: "/lkpd/2",
        label: "Pratinjau LKPD",
        icon: ClipboardList,
      },
    ],
  },
];

function getNavGroupsForRole(role: UserRole) {
  if (role === "admin") return ADMIN_NAV_GROUPS;
  if (role === "validator") return VALIDATOR_NAV_GROUPS;
  return SISWA_NAV_GROUPS;
}

const SECTION_TITLES: Record<AppNavKey, string> = {
  beranda: "Beranda E-Modul",
  petunjuk: "Petunjuk Penggunaan",
  tujuan: "Capaian & Tujuan Pembelajaran",
  "peta-konsep": "Peta Konsep",
  materi: "Materi Pembelajaran",
  lkpd: "Lembar Kerja Peserta Didik",
  latihan: "Latihan Submateri",
  kuis: "Kuis Interaktif",
  evaluasi: "Evaluasi Akhir",
  rangkuman: "Rangkuman Materi",
  refleksi: "Refleksi Belajar",
  tes: "Tes Penelitian",
  angket: "Angket Respons Siswa",
  validasi: "Dashboard Validasi Ahli",
  admin: "Dashboard Peneliti & Guru",
  "admin-kelas": "Kelola Kelas & Akun Siswa",
  "admin-tes": "Kontrol Tes Penelitian",
  "admin-analisis": "Analisis Statistik & Ekspor CSV",
};

const ROLE_WORKSPACE_BADGE: Record<UserRole, { title: string; sub: string }> = {
  siswa: {
    title: "Kesetimbangan Kimia",
    sub: "Ruang Belajar Siswa",
  },
  validator: {
    title: "Portal Validator Ahli",
    sub: "Evaluasi Kelayakan Modul",
  },
  admin: {
    title: "Panel Peneliti & Guru",
    sub: "Manajemen & Statistik R&D",
  },
};

export function AppShell({
  user,
  activeSection = "beranda",
  hideModuleNav = false,
  children,
}: AppShellProps) {
  const clientCachedUser = useSyncExternalStore(
    subscribeClientSession,
    getClientSessionSnapshot,
    getServerSessionSnapshot
  );

  useEffect(() => {
    if (user !== undefined) {
      updateCachedClientUser(user);
      return;
    }
    if (cachedClientUser === undefined && !inflightSessionFetch) {
      inflightSessionFetch = getSessionUserClientAction()
        .then((fetched) => {
          updateCachedClientUser(fetched);
        })
        .catch(() => {
          updateCachedClientUser(null);
        })
        .finally(() => {
          inflightSessionFetch = null;
        });
    }
  }, [user]);

  const resolvedUser = user !== undefined ? user : clientCachedUser;
  const isResolvingSession = resolvedUser === undefined;

  const activeRole: UserRole = resolvedUser?.role ?? "siswa";
  const roleLabel = isResolvingSession
    ? "Memuat sesi..."
    : resolvedUser?.role === "validator" && resolvedUser.expertType
      ? `${ROLE_LABELS.validator} · ${EXPERT_TYPE_LABELS[resolvedUser.expertType]}`
      : ROLE_LABELS[activeRole];

  const userCode = isResolvingSession
    ? "..."
    : (resolvedUser?.code ?? "E-MODUL");
  const initial =
    resolvedUser && !isResolvingSession
      ? resolvedUser.code.slice(0, 2).toUpperCase()
      : "KK";
  const homeHref = getDefaultHomeForRole(activeRole);
  const navGroups = getNavGroupsForRole(activeRole);
  const flatItems = navGroups.flatMap((g) => g.items);
  const brandMeta = ROLE_WORKSPACE_BADGE[activeRole];

  const isValidatorInspectingModule =
    !isResolvingSession &&
    activeRole === "validator" &&
    activeSection !== "validasi";
  const isAdminPreviewingNonAdmin =
    !isResolvingSession &&
    activeRole === "admin" &&
    !activeSection.startsWith("admin");

  if (hideModuleNav) {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/30">
                <FlaskConical className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold tracking-tight text-foreground">
                  Kesetimbangan Kimia
                </p>
                <p className="text-[11px] text-muted-foreground">
                  Mode Ujian Mandiri Aktif
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 rounded-full border border-border bg-card py-1 pl-1.5 pr-3.5 shadow-xs">
              <span className="flex size-7 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-primary">
                {initial}
              </span>
              <span className="text-xs">
                <strong className="font-semibold text-foreground">
                  {userCode}
                </strong>
                {resolvedUser?.classCode ? ` · ${resolvedUser.classCode}` : ""}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full">
      {/* Sidebar Desktop sesuai Peran */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border/80 bg-card/90 backdrop-blur-xl lg:flex xl:w-72">
        {/* Identitas Workspace Peran */}
        <div className="border-b border-border/70 p-4">
          <Link
            href={homeHref}
            className="group flex items-center gap-3 rounded-2xl bg-gradient-to-br from-primary/12 via-accent/60 to-transparent p-3 ring-1 ring-primary/15 transition-all hover:ring-primary/35"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/30 transition-transform group-hover:scale-105">
              {activeRole === "admin" ? (
                <LayoutDashboard className="size-5" />
              ) : activeRole === "validator" ? (
                <ShieldCheck className="size-5" />
              ) : (
                <FlaskConical className="size-5" />
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold tracking-tight text-foreground">
                {brandMeta.title}
              </p>
              <p className="mt-0.5 truncate text-[11px] font-semibold text-primary">
                {brandMeta.sub}
              </p>
            </div>
          </Link>
        </div>

        {/* Grup Navigasi Khusus Peran */}
        <nav
          aria-label="Navigasi utama e-modul"
          className="flex-1 space-y-5 overflow-y-auto px-3 py-4 [scrollbar-width:thin]"
        >
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-muted-foreground/80">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active = activeSection === item.key;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      prefetch={item.dynamic || activeRole !== "siswa" ? false : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all ${
                        active
                          ? "bg-primary font-semibold text-primary-foreground shadow-sm shadow-primary/25"
                          : "font-medium text-muted-foreground hover:bg-accent/70 hover:text-foreground"
                      }`}
                    >
                      <Icon
                        className={`size-4 shrink-0 ${
                          active ? "text-primary-foreground" : "text-primary/80"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Profil Akun di Bawah Sidebar */}
        <div className="border-t border-border/70 p-3.5">
          <div className="flex items-center justify-between gap-2 rounded-2xl border border-border/80 bg-background/70 p-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-xs font-bold text-primary">
                {initial}
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-bold text-foreground">
                  {userCode}
                  {resolvedUser?.classCode ? ` · ${resolvedUser.classCode}` : ""}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {roleLabel}
                </p>
              </div>
            </div>

            <form
              action={logoutAction}
              onSubmit={() => updateCachedClientUser(undefined)}
            >
              <button
                type="submit"
                title="Keluar"
                aria-label="Keluar"
                className="flex size-8 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="size-3.5" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Kolom Utama */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <Link
              href={homeHref}
              className="flex min-w-0 items-center gap-2.5 lg:hidden"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/30">
                <FlaskConical className="size-5" />
              </span>
              <span className="truncate text-sm font-bold tracking-tight text-foreground">
                {brandMeta.title}
              </span>
            </Link>

            <div className="hidden items-center gap-3 lg:flex">
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">
                {SECTION_TITLES[activeSection]}
              </span>
              <span className="text-xs text-muted-foreground">
                Peran aktif:{" "}
                <strong className="text-foreground">{roleLabel}</strong>
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <div className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1.5 pr-3 shadow-2xs">
                <span className="flex size-6 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-primary">
                  {initial}
                </span>
                <span className="text-xs font-semibold text-foreground">
                  {userCode}
                  {resolvedUser?.classCode ? (
                    <span className="font-normal text-muted-foreground">
                      {" "}
                      · {resolvedUser.classCode}
                    </span>
                  ) : null}
                </span>
              </div>

              <form
                action={logoutAction}
                onSubmit={() => updateCachedClientUser(undefined)}
              >
                <button
                  type="submit"
                  aria-label="Keluar"
                  className="flex h-8 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                >
                  <LogOut className="size-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </form>
            </div>
          </div>

          {/* Navigasi Seluler Sesuai Peran */}
          <nav
            aria-label="Navigasi seluler e-modul"
            className="flex items-center gap-1.5 overflow-x-auto overflow-y-hidden border-t border-border/50 px-4 py-2 lg:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {flatItems.map((item) => {
              const active = activeSection === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  prefetch={item.dynamic || activeRole !== "siswa" ? false : undefined}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? "bg-primary font-semibold text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Banner Mode Inspeksi / Pratinjau saat Validator atau Admin meninjau halaman lain */}
        {isValidatorInspectingModule && (
          <div className="border-b border-primary/20 bg-accent/60 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 font-medium text-foreground">
                <Eye className="size-4 text-primary" />
                <span>
                  <strong>Mode Inspeksi Validator ({roleLabel})</strong> — Anda
                  sedang meninjau tampilan produk e-modul.
                </span>
              </span>
              <Link
                href="/validasi"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 font-semibold text-primary-foreground shadow-2xs transition-opacity hover:opacity-90"
              >
                <ArrowLeft className="size-3.5" />
                Kembali ke Lembar Validasi
              </Link>
            </div>
          </div>
        )}

        {isAdminPreviewingNonAdmin && (
          <div className="border-b border-primary/20 bg-accent/60 px-4 py-2.5 sm:px-6 lg:px-8">
            <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-2 font-medium text-foreground">
                <Eye className="size-4 text-primary" />
                <span>
                  <strong>Mode Pratinjau Peneliti / Admin</strong> — Anda sedang
                  melihat tampilan sebagaimana dilihat Siswa atau Validator.
                </span>
              </span>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 font-semibold text-primary-foreground shadow-2xs transition-opacity hover:opacity-90"
              >
                <ArrowLeft className="size-3.5" />
                Kembali ke Dashboard Admin
              </Link>
            </div>
          </div>
        )}

        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        <footer className="border-t border-border/70 bg-card/40 py-4">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-1 px-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>E-Modul Kesetimbangan Kimia · Pendidikan Kimia Unimed</p>
            <p>SMA Negeri 2 Percut Sei Tuan · TA 2026/2027</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
