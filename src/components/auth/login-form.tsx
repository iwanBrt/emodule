"use client";

import { useActionState, useState } from "react";
import {
  AlertCircle,
  ClipboardCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  loginAdminAction,
  loginSiswaAction,
  loginValidatorAction,
  type AuthActionState,
} from "@/lib/auth/actions";
import { MIN_PIN_LENGTH } from "@/lib/auth/constants";

interface LoginFormProps {
  nextPath?: string | null;
  supabaseConfigured: boolean;
}

const initialState: AuthActionState = { error: null };

export function LoginForm({ nextPath, supabaseConfigured }: LoginFormProps) {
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

  const [showSiswaPin, setShowSiswaPin] = useState(false);
  const [showValidatorPassword, setShowValidatorPassword] = useState(false);
  const [showAdminPassword, setShowAdminPassword] = useState(false);

  return (
    <Card className="w-full rounded-2xl border border-border/70 bg-card p-1 shadow-md shadow-primary/5">
      <CardHeader className="space-y-1.5 px-5 pt-5 pb-3">
        <CardTitle className="text-xl font-bold tracking-tight text-foreground">
          Masuk ke E-Modul
        </CardTitle>
        <CardDescription className="text-sm leading-relaxed text-muted-foreground">
          Pilih peran Anda, lalu masukkan kode akun yang telah diberikan.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 px-5 pb-5">
        {!supabaseConfigured && (
          <div
            role="status"
            className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-700" />
            <p className="leading-relaxed">
              Koneksi Supabase belum dikonfigurasi. Lengkapi{" "}
              <code className="rounded bg-amber-100 px-1 py-0.5 font-mono text-xs">
                .env.local
              </code>{" "}
              agar proses masuk dapat memverifikasi akun.
            </p>
          </div>
        )}

        <Tabs defaultValue="siswa" className="w-full gap-0">
          <TabsList className="grid w-full grid-cols-3 items-center gap-1 rounded-xl bg-muted/80 p-1 group-data-horizontal/tabs:h-11">
            <TabsTrigger
              value="siswa"
              className="h-full rounded-lg px-2 py-0 text-sm font-medium data-active:bg-background data-active:font-semibold data-active:text-foreground data-active:shadow-xs"
            >
              <GraduationCap className="size-4 shrink-0" />
              <span>Siswa</span>
            </TabsTrigger>
            <TabsTrigger
              value="validator"
              className="h-full rounded-lg px-2 py-0 text-sm font-medium data-active:bg-background data-active:font-semibold data-active:text-foreground data-active:shadow-xs"
            >
              <ClipboardCheck className="size-4 shrink-0" />
              <span>Validator</span>
            </TabsTrigger>
            <TabsTrigger
              value="admin"
              className="h-full rounded-lg px-2 py-0 text-sm font-medium data-active:bg-background data-active:font-semibold data-active:text-foreground data-active:shadow-xs"
            >
              <ShieldCheck className="size-4 shrink-0" />
              <span>Admin</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB SISWA */}
          <TabsContent value="siswa" className="pt-4">
            <form action={siswaAction} className="space-y-4">
              {nextPath ? (
                <input type="hidden" name="next" value={nextPath} />
              ) : null}

              {siswaState.error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{siswaState.error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="siswa-class-code" className="text-sm font-medium">
                  Kode Kelas
                </Label>
                <Input
                  id="siswa-class-code"
                  name="classCode"
                  type="text"
                  autoComplete="organization"
                  placeholder="Contoh: XI-IPA-1"
                  required
                  className="h-11 text-base uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="siswa-student-code"
                  className="text-sm font-medium"
                >
                  Kode Siswa
                </Label>
                <Input
                  id="siswa-student-code"
                  name="studentCode"
                  type="text"
                  autoComplete="username"
                  placeholder="Contoh: SISWA-01"
                  required
                  className="h-11 text-base uppercase"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="siswa-pin" className="text-sm font-medium">
                  PIN Siswa
                </Label>
                <div className="relative">
                  <Input
                    id="siswa-pin"
                    name="pin"
                    type={showSiswaPin ? "text" : "password"}
                    inputMode="numeric"
                    autoComplete="current-password"
                    minLength={MIN_PIN_LENGTH}
                    placeholder={`Minimal ${MIN_PIN_LENGTH} karakter`}
                    required
                    className="h-11 pr-11 text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSiswaPin((prev) => !prev)}
                    aria-label={
                      showSiswaPin ? "Sembunyikan PIN" : "Tampilkan PIN"
                    }
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
                  >
                    {showSiswaPin ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Gunakan kode dan PIN dari kartu akun yang dibagikan guru.
                </p>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={siswaPending}
                className="h-11 w-full text-base font-medium"
              >
                {siswaPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Memeriksa akun...</span>
                  </>
                ) : (
                  <span>Masuk sebagai Siswa</span>
                )}
              </Button>
            </form>
          </TabsContent>

          {/* TAB VALIDATOR */}
          <TabsContent value="validator" className="pt-4">
            <form action={validatorAction} className="space-y-4">
              {nextPath ? (
                <input type="hidden" name="next" value={nextPath} />
              ) : null}

              {validatorState.error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{validatorState.error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label
                  htmlFor="validator-identifier"
                  className="text-sm font-medium"
                >
                  Kode atau Email Validator
                </Label>
                <Input
                  id="validator-identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="Contoh: VAL-MATERI-01"
                  required
                  className="h-11 text-base"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="validator-password"
                  className="text-sm font-medium"
                >
                  Kata Sandi
                </Label>
                <div className="relative">
                  <Input
                    id="validator-password"
                    name="password"
                    type={showValidatorPassword ? "text" : "password"}
                    autoComplete="current-password"
                    minLength={MIN_PIN_LENGTH}
                    placeholder="Masukkan kata sandi validator"
                    required
                    className="h-11 pr-11 text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowValidatorPassword((prev) => !prev)}
                    aria-label={
                      showValidatorPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
                  >
                    {showValidatorPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={validatorPending}
                className="h-11 w-full text-base font-medium"
              >
                {validatorPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Memeriksa akun...</span>
                  </>
                ) : (
                  <span>Masuk sebagai Validator</span>
                )}
              </Button>
            </form>
          </TabsContent>

          {/* TAB ADMIN */}
          <TabsContent value="admin" className="pt-4">
            <form action={adminAction} className="space-y-4">
              {nextPath ? (
                <input type="hidden" name="next" value={nextPath} />
              ) : null}

              {adminState.error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{adminState.error}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <Label
                  htmlFor="admin-identifier"
                  className="text-sm font-medium"
                >
                  Kode atau Email Admin
                </Label>
                <Input
                  id="admin-identifier"
                  name="identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="Contoh: ADMIN01"
                  required
                  className="h-11 text-base"
                />
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="admin-password"
                  className="text-sm font-medium"
                >
                  Kata Sandi
                </Label>
                <div className="relative">
                  <Input
                    id="admin-password"
                    name="password"
                    type={showAdminPassword ? "text" : "password"}
                    autoComplete="current-password"
                    minLength={MIN_PIN_LENGTH}
                    placeholder="Masukkan kata sandi admin"
                    required
                    className="h-11 pr-11 text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowAdminPassword((prev) => !prev)}
                    aria-label={
                      showAdminPassword
                        ? "Sembunyikan kata sandi"
                        : "Tampilkan kata sandi"
                    }
                    className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
                  >
                    {showAdminPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={adminPending}
                className="h-11 w-full text-base font-medium"
              >
                {adminPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Memeriksa akun...</span>
                  </>
                ) : (
                  <span>Masuk sebagai Peneliti / Guru</span>
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
