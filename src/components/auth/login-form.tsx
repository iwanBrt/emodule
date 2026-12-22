"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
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

const ROLES: { value: Role; label: string }[] = [
  { value: "siswa", label: "Siswa" },
  { value: "validator", label: "Validator" },
  { value: "admin", label: "Admin" },
];

const inputClass =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground/60 focus:border-foreground";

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
        className={`${inputClass} pr-10`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Sembunyikan sandi" : "Tampilkan sandi"}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
      >
        {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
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
        <p
          role="status"
          className="border-l-2 border-amber-500 pl-3 text-sm text-amber-900"
        >
          Koneksi Supabase belum aktif. Isi file{" "}
          <code className="font-mono text-xs">.env</code> terlebih dahulu.
        </p>
      )}

      {/* Tab peran minimalis dengan garis bawah */}
      <div
        role="tablist"
        aria-label="Pilih peran akun"
        className="flex border-b border-border"
      >
        {ROLES.map((r) => {
          const active = r.value === role;
          return (
            <button
              key={r.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setRole(r.value)}
              className={`-mb-px flex-1 border-b-2 py-2.5 text-sm transition-colors ${
                active
                  ? "border-foreground font-semibold text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {r.label}
            </button>
          );
        })}
      </div>

      {activeError && (
        <p
          role="alert"
          className="border-l-2 border-destructive pl-3 text-sm text-destructive"
        >
          {activeError}
        </p>
      )}

      {role === "siswa" && (
        <form action={siswaAction} className="space-y-4">
          {nextInput}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="siswa-class-code"
                className="block text-sm font-medium text-foreground"
              >
                Kode Kelas
              </label>
              <input
                id="siswa-class-code"
                name="classCode"
                type="text"
                autoComplete="off"
                placeholder="XI-IPA-1"
                required
                className={`${inputClass} uppercase`}
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="siswa-student-code"
                className="block text-sm font-medium text-foreground"
              >
                Kode Siswa
              </label>
              <input
                id="siswa-student-code"
                name="studentCode"
                type="text"
                autoComplete="username"
                placeholder="SISWA-01"
                required
                className={`${inputClass} uppercase`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="siswa-pin"
              className="block text-sm font-medium text-foreground"
            >
              PIN
            </label>
            <SecretInput
              id="siswa-pin"
              name="pin"
              numeric
              placeholder={`Minimal ${MIN_PIN_LENGTH} karakter`}
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 h-10 w-full rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? "Memeriksa..." : "Masuk"}
          </button>
        </form>
      )}

      {role === "validator" && (
        <form action={validatorAction} className="space-y-4">
          {nextInput}
          <div className="space-y-1.5">
            <label
              htmlFor="validator-identifier"
              className="block text-sm font-medium text-foreground"
            >
              Kode atau Email Validator
            </label>
            <input
              id="validator-identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              placeholder="VAL-MATERI-01"
              required
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="validator-password"
              className="block text-sm font-medium text-foreground"
            >
              Kata Sandi
            </label>
            <SecretInput
              id="validator-password"
              name="password"
              placeholder="Masukkan kata sandi"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 h-10 w-full rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? "Memeriksa..." : "Masuk"}
          </button>
        </form>
      )}

      {role === "admin" && (
        <form action={adminAction} className="space-y-4">
          {nextInput}
          <div className="space-y-1.5">
            <label
              htmlFor="admin-identifier"
              className="block text-sm font-medium text-foreground"
            >
              Kode atau Email Admin
            </label>
            <input
              id="admin-identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              placeholder="ADMIN01"
              required
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-sm font-medium text-foreground"
            >
              Kata Sandi
            </label>
            <SecretInput
              id="admin-password"
              name="password"
              placeholder="Masukkan kata sandi"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 h-10 w-full rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isPending ? "Memeriksa..." : "Masuk"}
          </button>
        </form>
      )}
    </div>
  );
}
