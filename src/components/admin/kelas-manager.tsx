"use client";

import { useState, useTransition } from "react";
import {
  GraduationCap,
  Pencil,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  createClassAction,
  createStudentAccountAction,
  createValidatorAccountAction,
  deleteStudentAccountAction,
  deleteValidatorAccountAction,
  purgeStudentResearchDataAction,
  updateStudentAccountAction,
  updateValidatorAccountAction,
} from "@/lib/admin/actions";
import {
  EXPERT_TYPE_LABELS,
  MIN_PIN_LENGTH,
  type ExpertType,
} from "@/lib/auth/constants";

interface ClassRow {
  id: string;
  code: string;
  name: string;
  school_year: string;
}

interface StudentRow {
  id: string;
  code: string;
  classId: string;
  classCode: string;
}

interface ValidatorRow {
  id: string;
  code: string;
  expertType: ExpertType;
}

interface KelasManagerProps {
  classes: ClassRow[];
  students: StudentRow[];
  validators: ValidatorRow[];
}

export function KelasManager({
  classes,
  students,
  validators,
}: KelasManagerProps) {
  // Kelas baru
  const [className, setClassName] = useState("");
  const [classCode, setClassCode] = useState("");
  const [schoolYear, setSchoolYear] = useState("2026/2027");

  // Siswa baru
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id ?? "");
  const [studentCode, setStudentCode] = useState("");
  const [studentPin, setStudentPin] = useState("");

  // Validator baru
  const [validatorCode, setValidatorCode] = useState("");
  const [validatorExpert, setValidatorExpert] = useState<ExpertType>("materi");
  const [validatorPassword, setValidatorPassword] = useState("");

  // State Edit Siswa
  const [editingStudent, setEditingStudent] = useState<StudentRow | null>(null);
  const [editStuCode, setEditStuCode] = useState("");
  const [editStuClassId, setEditStuClassId] = useState("");
  const [editStuPin, setEditStuPin] = useState("");

  // State Edit Validator
  const [editingValidator, setEditingValidator] =
    useState<ValidatorRow | null>(null);
  const [editValCode, setEditValCode] = useState("");
  const [editValExpert, setEditValExpert] = useState<ExpertType>("materi");
  const [editValPassword, setEditValPassword] = useState("");

  // Purge semua data siswa
  const [purgeText, setPurgeText] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleCreateClass = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createClassAction({
        name: className,
        code: classCode,
        schoolYear,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menambah kelas.");
        return;
      }
      setClassName("");
      setClassCode("");
      toast.success("Kelas ditambahkan.");
    });
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const cls = classes.find((c) => c.id === selectedClassId);
    if (!cls) {
      toast.error("Pilih kelas terlebih dahulu.");
      return;
    }

    startTransition(async () => {
      const res = await createStudentAccountAction({
        classId: cls.id,
        classCode: cls.code,
        studentCode,
        pin: studentPin,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal membuat akun siswa.");
        return;
      }
      setStudentCode("");
      setStudentPin("");
      toast.success("Akun siswa dibuat.");
    });
  };

  const openEditStudent = (s: StudentRow) => {
    setEditingStudent(s);
    setEditStuCode(s.code);
    setEditStuClassId(s.classId || classes[0]?.id || "");
    setEditStuPin("");
  };

  const handleUpdateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    const cls = classes.find((c) => c.id === editStuClassId);
    if (!cls) {
      toast.error("Pilih kelas yang valid.");
      return;
    }

    startTransition(async () => {
      const res = await updateStudentAccountAction({
        id: editingStudent.id,
        classId: cls.id,
        classCode: cls.code,
        studentCode: editStuCode,
        newPin: editStuPin,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal memperbarui akun siswa.");
        return;
      }
      setEditingStudent(null);
      toast.success("Akun siswa diperbarui.");
    });
  };

  const handleDeleteStudent = (s: StudentRow) => {
    if (
      !window.confirm(
        `Hapus permanen akun siswa ${s.code} (${s.classCode}) beserta seluruh progres dan jawabannya?`
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await deleteStudentAccountAction(s.id);
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menghapus akun siswa.");
        return;
      }
      toast.success(`Akun siswa ${s.code} dihapus.`);
    });
  };

  const handleCreateValidator = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await createValidatorAccountAction({
        code: validatorCode,
        expertType: validatorExpert,
        password: validatorPassword,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal membuat akun validator.");
        return;
      }
      setValidatorCode("");
      setValidatorPassword("");
      toast.success("Akun validator dibuat.");
    });
  };

  const openEditValidator = (v: ValidatorRow) => {
    setEditingValidator(v);
    setEditValCode(v.code);
    setEditValExpert(v.expertType);
    setEditValPassword("");
  };

  const handleUpdateValidator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingValidator) return;

    startTransition(async () => {
      const res = await updateValidatorAccountAction({
        id: editingValidator.id,
        code: editValCode,
        expertType: editValExpert,
        newPassword: editValPassword,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal memperbarui akun validator.");
        return;
      }
      setEditingValidator(null);
      toast.success("Akun validator diperbarui.");
    });
  };

  const handleDeleteValidator = (v: ValidatorRow) => {
    if (
      !window.confirm(
        `Hapus permanen akun validator ${v.code} (${EXPERT_TYPE_LABELS[v.expertType]}) beserta skor validasinya?`
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await deleteValidatorAccountAction(v.id);
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menghapus akun validator.");
        return;
      }
      toast.success(`Akun validator ${v.code} dihapus.`);
    });
  };

  const handlePurge = () => {
    startTransition(async () => {
      const res = await purgeStudentResearchDataAction(purgeText);
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menghapus data.");
        return;
      }
      setPurgeText("");
      toast.success(
        `Menghapus ${res.deletedUsers ?? 0} akun siswa beserta seluruh data terkait.`
      );
    });
  };

  return (
    <div className="space-y-6">
      {/* Baris 1: 3 Form Pembuatan (Kelas, Siswa, Validator) */}
      <div className="grid gap-5 lg:grid-cols-3">
        {/* Form Tambah Kelas */}
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
              <Users className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-foreground">Tambah Kelas</h2>
              <p className="text-xs text-muted-foreground">
                Kelas penelitian atau uji coba.
              </p>
            </div>
          </div>
          <form onSubmit={handleCreateClass} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="cls-name">Nama Kelas</Label>
              <Input
                id="cls-name"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="XI IPA 2"
                required
                className="h-10 rounded-xl"
              />
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="cls-code">Kode Kelas</Label>
                <Input
                  id="cls-code"
                  value={classCode}
                  onChange={(e) => setClassCode(e.target.value)}
                  placeholder="XI-IPA-2"
                  required
                  className="h-10 rounded-xl uppercase"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="cls-year">Tahun Ajaran</Label>
                <Input
                  id="cls-year"
                  value={schoolYear}
                  onChange={(e) => setSchoolYear(e.target.value)}
                  className="h-10 rounded-xl"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={isPending}
              className="h-10 w-full rounded-xl"
            >
              Tambah Kelas
            </Button>
          </form>
        </section>

        {/* Form Buat Akun Siswa */}
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-primary">
              <GraduationCap className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Buat Akun Siswa
              </h2>
              <p className="text-xs text-muted-foreground">
                Anonim: kode kelas, kode siswa &amp; PIN.
              </p>
            </div>
          </div>
          <form onSubmit={handleCreateStudent} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="stu-class">Kelas</Label>
              <select
                id="stu-class"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="stu-code">Kode Siswa</Label>
                <Input
                  id="stu-code"
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  placeholder="SISWA-03"
                  required
                  className="h-10 rounded-xl uppercase"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="stu-pin">PIN</Label>
                <Input
                  id="stu-pin"
                  value={studentPin}
                  onChange={(e) => setStudentPin(e.target.value)}
                  placeholder={`Min ${MIN_PIN_LENGTH} kar.`}
                  minLength={MIN_PIN_LENGTH}
                  required
                  className="h-10 rounded-xl"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={isPending || classes.length === 0}
              className="h-10 w-full gap-1.5 rounded-xl"
            >
              <UserPlus className="size-4" />
              Buat Akun Siswa
            </Button>
          </form>
        </section>

        {/* Form Buat Akun Validator */}
        <section className="space-y-4 rounded-2xl border border-primary/25 bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <ShieldCheck className="size-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-foreground">
                Buat Akun Validator
              </h2>
              <p className="text-xs text-muted-foreground">
                Ahli Materi (27 butir) atau Media (26 butir).
              </p>
            </div>
          </div>
          <form onSubmit={handleCreateValidator} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="val-expert">Bidang Keahlian</Label>
              <select
                id="val-expert"
                value={validatorExpert}
                onChange={(e) =>
                  setValidatorExpert(e.target.value as ExpertType)
                }
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="materi">Ahli Materi</option>
                <option value="media">Ahli Media</option>
              </select>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="val-code">Kode Validator</Label>
                <Input
                  id="val-code"
                  value={validatorCode}
                  onChange={(e) => setValidatorCode(e.target.value)}
                  placeholder="VAL-MATERI-02"
                  required
                  className="h-10 rounded-xl uppercase"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="val-password">Kata Sandi</Label>
                <Input
                  id="val-password"
                  value={validatorPassword}
                  onChange={(e) => setValidatorPassword(e.target.value)}
                  placeholder={`Min ${MIN_PIN_LENGTH} kar.`}
                  minLength={MIN_PIN_LENGTH}
                  required
                  className="h-10 rounded-xl"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={isPending}
              className="h-10 w-full gap-1.5 rounded-xl"
            >
              <UserPlus className="size-4" />
              Buat Akun Validator
            </Button>
          </form>
        </section>
      </div>

      {/* Baris 2: Tabel Validator */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <ShieldCheck className="size-4 text-primary" />
            Akun Validator Terdaftar ({validators.length})
          </h2>
        </div>
        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">No</TableHead>
                <TableHead>Kode Validator</TableHead>
                <TableHead>Bidang Keahlian</TableHead>
                <TableHead className="w-36 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {validators.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-6 text-center text-muted-foreground"
                  >
                    Belum ada akun validator terdaftar.
                  </TableCell>
                </TableRow>
              ) : (
                validators.map((v, idx) => (
                  <TableRow key={v.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {idx + 1}
                    </TableCell>
                    <TableCell className="font-mono font-semibold">
                      {v.code}
                    </TableCell>
                    <TableCell>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          v.expertType === "materi"
                            ? "bg-accent text-primary"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {EXPERT_TYPE_LABELS[v.expertType]}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => openEditValidator(v)}
                          className="h-8 gap-1 rounded-lg px-2.5 text-xs"
                        >
                          <Pencil className="size-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleDeleteValidator(v)}
                          className="h-8 gap-1 rounded-lg border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                          Hapus
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Baris 3: Tabel Siswa */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
            <GraduationCap className="size-4 text-primary" />
            Akun Siswa Terdaftar ({students.length})
          </h2>
        </div>
        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">No</TableHead>
                <TableHead>Kode Kelas</TableHead>
                <TableHead>Kode Siswa</TableHead>
                <TableHead className="w-36 text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-6 text-center text-muted-foreground"
                  >
                    Belum ada akun siswa terdaftar.
                  </TableCell>
                </TableRow>
              ) : (
                students.map((s, idx) => (
                  <TableRow key={s.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {idx + 1}
                    </TableCell>
                    <TableCell className="font-mono">{s.classCode}</TableCell>
                    <TableCell className="font-mono font-semibold">
                      {s.code}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => openEditStudent(s)}
                          className="h-8 gap-1 rounded-lg px-2.5 text-xs"
                        >
                          <Pencil className="size-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleDeleteStudent(s)}
                          className="h-8 gap-1 rounded-lg border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                          Hapus
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Hapus Semua Data Siswa Pascapenelitian */}
      <section className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 sm:p-6">
        <h2 className="text-base font-semibold text-destructive">
          Hapus Semua Data Siswa Pascapenelitian
        </h2>
        <p className="max-w-2xl text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Ekspor seluruh CSV terlebih dahulu. Ketik{" "}
          <code className="font-mono font-semibold text-foreground">
            HAPUS DATA PENELITIAN
          </code>{" "}
          untuk menghapus permanen seluruh akun siswa dan jawabannya.
        </p>
        <div className="flex max-w-lg flex-col gap-2.5 sm:flex-row">
          <Input
            value={purgeText}
            onChange={(e) => setPurgeText(e.target.value)}
            placeholder="Ketik: HAPUS DATA PENELITIAN"
            className="h-11 rounded-xl"
          />
          <Button
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={handlePurge}
            className="h-11 shrink-0 rounded-xl px-4"
          >
            Hapus Semua Siswa
          </Button>
        </div>
      </section>

      {/* Dialog Edit Siswa */}
      <Dialog
        open={Boolean(editingStudent)}
        onOpenChange={(v) => !v && setEditingStudent(null)}
      >
        <DialogContent className="rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              Edit Akun Siswa
            </DialogTitle>
            <DialogDescription className="text-sm">
              Ubah kelas, kode siswa, atau reset PIN (kosongkan PIN bila tidak
              ingin diubah).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateStudent} className="space-y-3 pt-1">
            <div className="space-y-1">
              <Label htmlFor="edit-stu-class">Kelas</Label>
              <select
                id="edit-stu-class"
                value={editStuClassId}
                onChange={(e) => setEditStuClassId(e.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-stu-code">Kode Siswa</Label>
              <Input
                id="edit-stu-code"
                value={editStuCode}
                onChange={(e) => setEditStuCode(e.target.value)}
                required
                className="h-10 rounded-xl uppercase"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-stu-pin">PIN Baru (Opsional)</Label>
              <Input
                id="edit-stu-pin"
                value={editStuPin}
                onChange={(e) => setEditStuPin(e.target.value)}
                placeholder={`Kosongkan jika tetap (min ${MIN_PIN_LENGTH} kar.)`}
                minLength={editStuPin.length > 0 ? MIN_PIN_LENGTH : undefined}
                className="h-10 rounded-xl"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingStudent(null)}
                className="rounded-xl"
              >
                Batal
              </Button>
              <Button type="submit" disabled={isPending} className="rounded-xl">
                {isPending ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Edit Validator */}
      <Dialog
        open={Boolean(editingValidator)}
        onOpenChange={(v) => !v && setEditingValidator(null)}
      >
        <DialogContent className="rounded-3xl sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              Edit Akun Validator
            </DialogTitle>
            <DialogDescription className="text-sm">
              Ubah bidang keahlian, kode validator, atau reset kata sandi
              (kosongkan bila tidak ingin diubah).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateValidator} className="space-y-3 pt-1">
            <div className="space-y-1">
              <Label htmlFor="edit-val-expert">Bidang Keahlian</Label>
              <select
                id="edit-val-expert"
                value={editValExpert}
                onChange={(e) =>
                  setEditValExpert(e.target.value as ExpertType)
                }
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                <option value="materi">Ahli Materi</option>
                <option value="media">Ahli Media</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-val-code">Kode Validator</Label>
              <Input
                id="edit-val-code"
                value={editValCode}
                onChange={(e) => setEditValCode(e.target.value)}
                required
                className="h-10 rounded-xl uppercase"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-val-password">
                Kata Sandi Baru (Opsional)
              </Label>
              <Input
                id="edit-val-password"
                value={editValPassword}
                onChange={(e) => setEditValPassword(e.target.value)}
                placeholder={`Kosongkan jika tetap (min ${MIN_PIN_LENGTH} kar.)`}
                minLength={
                  editValPassword.length > 0 ? MIN_PIN_LENGTH : undefined
                }
                className="h-10 rounded-xl"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingValidator(null)}
                className="rounded-xl"
              >
                Batal
              </Button>
              <Button type="submit" disabled={isPending} className="rounded-xl">
                {isPending ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
