"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus, Trash2, UserPlus } from "lucide-react";
import { toast } from "sonner";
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
      toast.success("Kelas berhasil ditambahkan.");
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
      toast.success("Akun siswa berhasil dibuat.");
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
        `Berhasil menghapus ${res.deletedUsers ?? 0} akun siswa beserta seluruh data terkait.`
      );
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Form Tambah Kelas */}
        <Card className="border border-border/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Tambah Kelas Baru
            </CardTitle>
            <CardDescription>
              Misalnya XI IPA 1 untuk kelas penelitian atau kelas lain untuk uji
              coba (tryout).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateClass} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="cls-name">Nama Kelas</Label>
                <Input
                  id="cls-name"
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  placeholder="Contoh: XI IPA 2"
                  required
                  className="h-10"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="cls-code">Kode Kelas</Label>
                  <Input
                    id="cls-code"
                    value={classCode}
                    onChange={(e) => setClassCode(e.target.value)}
                    placeholder="Contoh: XI-IPA-2"
                    required
                    className="h-10 uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="cls-year">Tahun Ajaran</Label>
                  <Input
                    id="cls-year"
                    value={schoolYear}
                    onChange={(e) => setSchoolYear(e.target.value)}
                    className="h-10"
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={isPending}
                className="h-10 w-full gap-1.5"
              >
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Plus className="size-4" />
                )}
                <span>Tambah Kelas</span>
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Form Tambah Akun Siswa */}
        <Card className="border border-border/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Buat Akun Siswa (Tanpa Data Pribadi)
            </CardTitle>
            <CardDescription>
              Hanya menyimpan kode kelas, kode siswa, dan PIN minimal{" "}
              {MIN_PIN_LENGTH} karakter.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateStudent} className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="stu-class">Pilih Kelas</Label>
                <select
                  id="stu-class"
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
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
                    placeholder="Contoh: SISWA-03"
                    required
                    className="h-10 uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="stu-pin">PIN Siswa (min {MIN_PIN_LENGTH})</Label>
                  <Input
                    id="stu-pin"
                    value={studentPin}
                    onChange={(e) => setStudentPin(e.target.value)}
                    placeholder="Contoh: 202603"
                    minLength={MIN_PIN_LENGTH}
                    required
                    className="h-10"
                  />
                </div>
              </div>
              <Button
                type="submit"
                disabled={isPending || classes.length === 0}
                className="h-10 w-full gap-1.5"
              >
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <UserPlus className="size-4" />
                )}
                <span>Buat Akun Siswa</span>
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Daftar Akun Siswa */}
      <Card className="border border-border/80">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Daftar Akun Siswa Terdaftar ({students.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No</TableHead>
                <TableHead>Kode Kelas</TableHead>
                <TableHead>Kode Siswa</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="text-center text-muted-foreground"
                  >
                    Belum ada akun siswa terdaftar.
                  </TableCell>
                </TableRow>
              ) : (
                students.map((s, idx) => (
                  <TableRow key={s.id}>
                    <TableCell>{idx + 1}</TableCell>
                    <TableCell className="font-mono">{s.classCode}</TableCell>
                    <TableCell className="font-mono font-semibold">
                      {s.code}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Tombol Hapus Data Pascapenelitian (Bagian 10 Spec) */}
      <Card className="border border-destructive/30 bg-destructive/5">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-destructive">
            Hapus Seluruh Data Siswa Pascapenelitian
          </CardTitle>
          <CardDescription>
            Sesuai prinsip privasi data siswa di bawah umur, ekspor CSV terlebih
            dahulu lalu ketik{" "}
            <code className="font-mono font-semibold text-foreground">
              HAPUS DATA PENELITIAN
            </code>{" "}
            untuk menghapus permanen seluruh akun siswa dan jawabannya.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={purgeText}
            onChange={(e) => setPurgeText(e.target.value)}
            placeholder="Ketik: HAPUS DATA PENELITIAN"
            className="h-10 bg-background"
          />
          <Button
            type="button"
            variant="destructive"
            disabled={isPending}
            onClick={handlePurge}
            className="h-10 shrink-0 gap-1.5"
          >
            <Trash2 className="size-4" />
            <span>Hapus Data Siswa</span>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
