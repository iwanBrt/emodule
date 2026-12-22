"use client";

import { useActionState, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ClipboardCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import {
  loginAdminAction,
  loginSiswaAction,
  loginValidatorAction,
  type AuthActionState,
} from "@/lib/auth/actions";
import { MIN_PIN_LENGTH } from "@/lib/auth/constants";

type Role = "siswa" | "validator" | "admin";

interface LoginFormProps {
  nextPath?: string | null;
  supabaseConfigured: boolean;
}

const initialState: AuthActionState = { error: null };

const ROLES: {
  value: Role;
  label: string;
  hint: string;
  icon: typeof GraduationCap;
}[] = [
  {
    value: "siswa",
    label: "Siswa",
    hint: "Gunakan kode kelas, kode siswa, dan PIN dari guru.",
    icon: GraduationCap,
  },
  {
    value: "validator",
    label: "Validator",
    hint: "Masuk untuk mengisi lembar validasi ahli materi atau media.",
    icon: ClipboardCheck,
  },
  {
    value: "admin",
    label: "Admin",
    hint: "Akses peneliti/guru untuk kelola kelas, tes, dan analisis.",
    icon: ShieldCheck,
  },
];

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3.5 text-base text-foreground shadow-xs outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary focus:ring-3 focus:ring-primary/15";

function Field({
  id,
  label,
  children,
  hint,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-foreground">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function SecretInput({
  id,
  name,
  placeholder,
  numeric,
}: {
  id: string;
  name: string;
  placeholder: string;
  numeric?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        inputMode={numeric ? "numeric" : undefined}
        autoComplete="current-password"
        minLength={MIN_PIN_LENGTH}
        placeholder={placeholder}
        required
        className={`${inputClass} pr-11`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Sembunyikan" : "Tampilkan"}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

function ErrorAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-lg border border-destructive/25 bg-destructive/5 px-3.5 py-3 text-sm text-destructive"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" />
      <span className="leading-relaxed">{message}</span>
    </div>
  );
}

function SubmitButton({ pending, label }: { pending: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-base font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/30 disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          <span>Memeriksa akun...</span>
        </>
      ) : (
        <>
          <span>{label}</span>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </>
      )}
    </button>
  );
}

export function LoginForm({ nextPath, supabaseConfigured }: LoginFormProps) {
  const [role, setRole] = useState<Role>("siswa");
  const [siswaState, siswaAction, siswaPending] = useActionState(
    loginSiswaAction,
    initialState
  );
  const [validatorState, validatorAction, validatorPending] = useActionState(
    loginValidatorAction,
    initialState
  );
  const [adminState, adminAction, adminPending] = useActionState(
    loginAdminAction,
    initialState
  );

  const activeRole = ROLES.find((r) => r.value === role)!;
  const nextInput = nextPath ? (
    <input type="hidden" name="next" value={nextPath} />
  ) : null;

  return (
    <div className="w-full">
      <div className="mb-6 space-y-1.5">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Selamat datang
        </h2>
        <p className="text-sm text-muted-foreground">
          Masuk untuk melanjutkan ke e-modul.
        </p>
      </div>

      {!supabaseConfigured && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-3 text-sm text-amber-950"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700" />
          <p className="leading-relaxed">
            Koneksi Supabase belum dikonfigurasi. Lengkapi file{" "}
            <code className="font-mono text-xs">.env</code> terlebih dahulu.
          </p>
        </div>
      )}

      {/* Pemilih peran (segmented control) */}
      <div
        role="tablist"
        aria-label="Pilih peran"
        className="grid grid-cols-3 gap-1 rounded-xl border border-border bg-muted/60 p-1"
      >
        {ROLES.map((r) => {
          const Icon = r.icon;
          const active = r.value === role;
          return (
            <button
              key={r.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setRole(r.value)}
              className={`flex h-10 items-center justify-center gap-1.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? "bg-background text-foreground shadow-sm ring-1 ring-border"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className={`size-4 ${active ? "text-primary" : ""}`} />
              <span>{r.label}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-2.5 mb-5 text-xs leading-relaxed text-muted-foreground">
        {activeRole.hint}
      </p>

      {role === "siswa" && (
        <form action={siswaAction} className="space-y-4">
          {nextInput}
          <ErrorAlert message={siswaState.error} />
          <div className="grid grid-cols-2 gap-3">
            <Field id="siswa-class-code" label="Kode Kelas">
              <input
                id="siswa-class-code"
                name="classCode"
                type="text"
                autoComplete="off"
                placeholder="XI-IPA-1"
                required
                className={`${inputClass} uppercase`}
              />
            </Field>
            <Field id="siswa-student-code" label="Kode Siswa">
              <input
                id="siswa-student-code"
                name="studentCode"
                type="text"
                autoComplete="username"
                placeholder="SISWA-01"
                required
                className={`${inputClass} uppercase`}
              />
            </Field>
          </div>
          <Field id="siswa-pin" label="PIN">
            <SecretInput
              id="siswa-pin"
              name="pin"
              numeric
              placeholder={`Minimal ${MIN_PIN_LENGTH} karakter`}
            />
          </Field>
          <div className="pt-1">
            <SubmitButton pending={siswaPending} label="Masuk" />
          </div>
        </form>
      )}

      {role === "validator" && (
        <form action={validatorAction} className="space-y-4">
          {nextInput}
          <ErrorAlert message={validatorState.error} />
          <Field id="validator-identifier" label="Kode atau Email">
            <input
              id="validator-identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              placeholder="VAL-MATERI-01"
              required
              className={inputClass}
            />
          </Field>
          <Field id="validator-password" label="Kata Sandi">
            <SecretInput
              id="validator-password"
              name="password"
              placeholder="Masukkan kata sandi"
            />
          </Field>
          <div className="pt-1">
            <SubmitButton pending={validatorPending} label="Masuk" />
          </div>
        </form>
      )}

      {role === "admin" && (
        <form action={adminAction} className="space-y-4">
          {nextInput}
          <ErrorAlert message={adminState.error} />
          <Field id="admin-identifier" label="Kode atau Email">
            <input
              id="admin-identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              placeholder="ADMIN01"
              required
              className={inputClass}
            />
          </Field>
          <Field id="admin-password" label="Kata Sandi">
            <SecretInput
              id="admin-password"
              name="password"
              placeholder="Masukkan kata sandi"
            />
          </Field>
          <div className="pt-1">
            <SubmitButton pending={adminPending} label="Masuk" />
          </div>
        </form>
      )}

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Lupa PIN atau kata sandi? Hubungi guru atau peneliti.
      </p>
    </div>
  );
}
