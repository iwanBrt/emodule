"use client";

import { useActionState, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Loader2,
  ShieldCheck,
  User,
  UserCheck,
  Users,
  type LucideIcon,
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

const ROLES: { value: Role; label: string; icon: LucideIcon }[] = [
  { value: "siswa", label: "Siswa", icon: GraduationCap },
  { value: "validator", label: "Validator", icon: UserCheck },
  { value: "admin", label: "Admin", icon: ShieldCheck },
];

const inputClass =
  "h-11 w-full rounded-xl border border-input bg-background/60 pl-10 pr-3 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/60 focus:border-primary focus:bg-background focus:ring-4 focus:ring-primary/15";

function Field({
  id,
  label,
  icon: Icon,
  children,
}: {
  id: string;
  label: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
      >
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        {children}
      </div>
    </div>
  );
}

function TextField({
  id,
  name,
  label,
  icon,
  placeholder,
  uppercase,
}: {
  id: string;
  name: string;
  label: string;
  icon: LucideIcon;
  placeholder: string;
  uppercase?: boolean;
}) {
  return (
    <Field id={id} label={label} icon={icon}>
      <input
        id={id}
        name={name}
        type="text"
        autoComplete={name === "classCode" ? "off" : "username"}
        placeholder={placeholder}
        required
        className={`${inputClass} ${uppercase ? "uppercase" : ""}`}
      />
    </Field>
  );
}

function SecretField({
  id,
  name,
  label,
  placeholder,
  numeric,
}: {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  numeric?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <Field id={id} label={label} icon={KeyRound}>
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
        aria-label={visible ? "Sembunyikan sandi" : "Tampilkan sandi"}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </Field>
  );
}

function SubmitButton({ pending }: { pending: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="group mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/30 active:translate-y-0 disabled:translate-y-0 disabled:opacity-60 disabled:shadow-none"
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" /> Memeriksa...
        </>
      ) : (
        <>
          Masuk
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

  const nextInput = nextPath ? (
    <input type="hidden" name="next" value={nextPath} />
  ) : null;

  const activeError =
    role === "siswa"
      ? siswaState.error
      : role === "validator"
        ? validatorState.error
        : adminState.error;

  const isPending =
    role === "siswa"
      ? siswaPending
      : role === "validator"
        ? validatorPending
        : adminPending;

  return (
    <div className="w-full space-y-6">
      {!supabaseConfigured && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-sm text-amber-900"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>
            Koneksi Supabase belum aktif. Isi file{" "}
            <code className="font-mono text-xs">.env</code> terlebih dahulu.
          </p>
        </div>
      )}

      {/* Pemilih peran bergaya segmented control */}
      <div
        role="tablist"
        aria-label="Pilih peran akun"
        className="grid grid-cols-3 gap-1 rounded-2xl bg-muted p-1"
      >
        {ROLES.map((r) => {
          const active = r.value === role;
          const Icon = r.icon;
          return (
            <button
              key={r.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setRole(r.value)}
              className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm transition-all ${
                active
                  ? "bg-background font-semibold text-primary shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="size-4" />
              {r.label}
            </button>
          );
        })}
      </div>

      {activeError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <p>{activeError}</p>
        </div>
      )}

      {role === "siswa" && (
        <form action={siswaAction} className="space-y-4">
          {nextInput}
          <div className="grid grid-cols-2 gap-3">
            <TextField
              id="siswa-class-code"
              name="classCode"
              label="Kode Kelas"
              icon={Users}
              placeholder="XI-IPA-1"
              uppercase
            />
            <TextField
              id="siswa-student-code"
              name="studentCode"
              label="Kode Siswa"
              icon={User}
              placeholder="SISWA-01"
              uppercase
            />
          </div>
          <SecretField
            id="siswa-pin"
            name="pin"
            label="PIN"
            numeric
            placeholder={`Minimal ${MIN_PIN_LENGTH} karakter`}
          />
          <SubmitButton pending={isPending} />
        </form>
      )}

      {role === "validator" && (
        <form action={validatorAction} className="space-y-4">
          {nextInput}
          <TextField
            id="validator-identifier"
            name="identifier"
            label="Kode atau Email Validator"
            icon={User}
            placeholder="VAL-MATERI-01"
          />
          <SecretField
            id="validator-password"
            name="password"
            label="Kata Sandi"
            placeholder="Masukkan kata sandi"
          />
          <SubmitButton pending={isPending} />
        </form>
      )}

      {role === "admin" && (
        <form action={adminAction} className="space-y-4">
          {nextInput}
          <TextField
            id="admin-identifier"
            name="identifier"
            label="Kode atau Email Admin"
            icon={User}
            placeholder="ADMIN01"
          />
          <SecretField
            id="admin-password"
            name="password"
            label="Kata Sandi"
            placeholder="Masukkan kata sandi"
          />
          <SubmitButton pending={isPending} />
        </form>
      )}
    </div>
  );
}
