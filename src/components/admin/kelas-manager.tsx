"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
  purgeStudentResearchDataAction,
} from "@/lib/admin/actions";
import { MIN_PIN_LENGTH } from "@/lib/auth/constants";

interface ClassRow {
  id: string;
  code: string;
  name: string;
  school_year: string;
}

interface StudentRow {
  id: string;
  code: string;
  classCode: string;
}

interface KelasManagerProps {
  classes: ClassRow[];
  students: StudentRow[];
}

export function KelasManager({ classes, students }: KelasManagerProps) {
  const [className, setClassName] = useState("");
  const [classCode, setClassCode] = useState("");
  const [schoolYear, setSchoolYear] = useState("2026/2027");

  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id ?? "");
  const [studentCode, setStudentCode] = useState("");
  const [studentPin, setStudentPin] = useState("");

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
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form Tambah Kelas */}
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-foreground">
              Tambah Kelas
            </h2>
            <p className="text-xs text-muted-foreground">
              Buat kelas penelitian atau kelas uji coba (tryout).
            </p>
          </div>
          <form onSubmit={handleCreateClass} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="cls-name">Nama Kelas</Label>
              <Input
                id="cls-name"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="Contoh: XI IPA 2"
                required
                className="h-11 rounded-xl"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="cls-code">Kode Kelas</Label>
                <Input
                  id="cls-code"
                  value={classCode}
                  onChange={(e) => setClassCode(e.target.value)}
                  placeholder="XI-IPA-2"
                  required
                  className="h-11 rounded-xl uppercase"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="cls-year">Tahun Ajaran</Label>
                <Input
                  id="cls-year"
                  value={schoolYear}
                  onChange={(e) => setSchoolYear(e.target.value)}
                  className="h-11 rounded-xl"
                />
              </div>
            </div>
            <Button type="submit" disabled={isPending} className="h-11 rounded-xl px-4">
              Tambah Kelas
            </Button>
          </form>
        </section>

        {/* Form Tambah Akun Siswa */}
        <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-foreground">
              Buat Akun Siswa
            </h2>
            <p className="text-xs text-muted-foreground">
              Tanpa data pribadi: hanya kode kelas, kode siswa, dan PIN minimal{" "}
              {MIN_PIN_LENGTH} karakter.
            </p>
          </div>
          <form onSubmit={handleCreateStudent} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="stu-class">Kelas</Label>
              <select
                id="stu-class"
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="h-11 rounded-xl w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name} ({c.school_year})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="stu-code">Kode Siswa</Label>
                <Input
                  id="stu-code"
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value)}
                  placeholder="SISWA-03"
                  required
                  className="h-11 rounded-xl uppercase"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="stu-pin">PIN Siswa</Label>
                <Input
                  id="stu-pin"
                  value={studentPin}
                  onChange={(e) => setStudentPin(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  minLength={MIN_PIN_LENGTH}
                  required
                  className="h-11 rounded-xl"
                />
              </div>
            </div>
            <Button
              type="submit"
              disabled={isPending || classes.length === 0}
              className="h-11 rounded-xl px-4"
            >
              Buat Akun Siswa
            </Button>
          </form>
        </section>
      </div>

      {/* Daftar Akun Siswa */}
      <section className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-semibold text-foreground">
          Akun Siswa Terdaftar ({students.length})
        </h2>
        <div className="overflow-hidden rounded-xl border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">No</TableHead>
                <TableHead>Kode Kelas</TableHead>
                <TableHead>Kode Siswa</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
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
                    <TableCell className="font-mono font-medium">
                      {s.code}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Hapus Data Pascapenelitian */}
      <section className="space-y-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-5 sm:p-6">
        <h2 className="text-base font-semibold text-destructive">
          Hapus Data Siswa Pascapenelitian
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
            className="h-11 rounded-xl shrink-0 px-4"
          >
            Hapus Data Siswa
          </Button>
        </div>
      </section>
    </div>
  );
}
