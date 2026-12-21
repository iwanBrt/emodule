import { z } from "zod";
import { MIN_PIN_LENGTH } from "./constants";

const codeField = (label: string) =>
  z
    .string()
    .trim()
    .min(2, `${label} minimal 2 karakter.`)
    .max(40, `${label} maksimal 40 karakter.`)
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      `${label} hanya boleh berisi huruf, angka, tanda hubung (-), atau garis bawah (_).`
    );

export const siswaLoginSchema = z.object({
  classCode: codeField("Kode kelas"),
  studentCode: codeField("Kode siswa"),
  pin: z
    .string()
    .trim()
    .min(
      MIN_PIN_LENGTH,
      `PIN siswa minimal ${MIN_PIN_LENGTH} karakter sesuai ketentuan keamanan akun.`
    )
    .max(64, "PIN terlalu panjang."),
});

export const validatorLoginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(2, "Kode atau email validator wajib diisi.")
    .max(120, "Kode validator terlalu panjang."),
  password: z
    .string()
    .min(MIN_PIN_LENGTH, `Kata sandi minimal ${MIN_PIN_LENGTH} karakter.`)
    .max(128, "Kata sandi terlalu panjang."),
});

export const adminLoginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(2, "Kode atau email admin wajib diisi.")
    .max(120, "Kode admin terlalu panjang."),
  password: z
    .string()
    .min(MIN_PIN_LENGTH, `Kata sandi minimal ${MIN_PIN_LENGTH} karakter.`)
    .max(128, "Kata sandi terlalu panjang."),
});

export type SiswaLoginInput = z.infer<typeof siswaLoginSchema>;
export type ValidatorLoginInput = z.infer<typeof validatorLoginSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
