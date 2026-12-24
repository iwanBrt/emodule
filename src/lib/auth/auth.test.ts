import { describe, expect, it } from "vitest";
import {
  buildAdminEmail,
  buildSiswaEmail,
  buildValidatorEmail,
  getDefaultHomeForRole,
  MIN_PIN_LENGTH,
} from "./constants";
import { evaluateRouteAccess, isSafeNextPath } from "./route-guard";
import {
  adminLoginSchema,
  siswaLoginSchema,
  validatorLoginSchema,
} from "./schemas";

describe("Auth synthetic email & helpers", () => {
  it("membangun email sintetis siswa yang deterministik dan ternormalisasi", () => {
    expect(buildSiswaEmail("XI-IPA-1", "SISWA-01")).toBe(
      "xi-ipa-1.siswa-01@siswa.emodul.local"
    );
    expect(buildSiswaEmail("  xi ipa 1 ", " siswa_02 ")).toBe(
      "xi-ipa-1.siswa_02@siswa.emodul.local"
    );
  });

  it("membangun email validator dan admin dari kode maupun email asli", () => {
    expect(buildValidatorEmail("VAL-MATERI-01")).toBe(
      "val-materi-01@validator.emodul.local"
    );
    expect(buildValidatorEmail("dosen@unimed.ac.id")).toBe("dosen@unimed.ac.id");
    expect(buildAdminEmail("ADMIN01")).toBe("admin01@admin.emodul.local");
    expect(buildAdminEmail("peneliti@unimed.ac.id")).toBe(
      "peneliti@unimed.ac.id"
    );
  });

  it("mengembalikan beranda default sesuai peran", () => {
    expect(getDefaultHomeForRole("siswa")).toBe("/");
    expect(getDefaultHomeForRole("validator")).toBe("/validasi");
    expect(getDefaultHomeForRole("admin")).toBe("/admin");
  });
});

describe("Validasi skema login (Zod)", () => {
  it("menolak PIN siswa yang lebih pendek dari panjang minimum Supabase Auth", () => {
    const shortPin = "12345";
    expect(shortPin.length).toBeLessThan(MIN_PIN_LENGTH);

    const result = siswaLoginSchema.safeParse({
      classCode: "XI-IPA-1",
      studentCode: "SISWA-01",
      pin: shortPin,
    });
    expect(result.success).toBe(false);
  });

  it("menerima kredensial siswa, validator, dan admin yang valid", () => {
    expect(
      siswaLoginSchema.safeParse({
        classCode: "XI-IPA-1",
        studentCode: "SISWA-01",
        pin: "112233",
      }).success
    ).toBe(true);

    expect(
      validatorLoginSchema.safeParse({
        identifier: "VAL-MATERI-01",
        password: "ValMat#2026",
      }).success
    ).toBe(true);

    expect(
      adminLoginSchema.safeParse({
        identifier: "ADMIN01",
        password: "Admin#2026",
      }).success
    ).toBe(true);
  });
});

describe("Proteksi route per peran (evaluateRouteAccess)", () => {
  it("mengarahkan pengguna belum login ke /masuk beserta parameter next", () => {
    expect(evaluateRouteAccess("/", null)).toEqual({
      allow: false,
      redirectTo: "/masuk",
    });
    expect(evaluateRouteAccess("/admin/siswa", null)).toEqual({
      allow: false,
      redirectTo: "/masuk?next=%2Fadmin%2Fsiswa",
    });
    expect(evaluateRouteAccess("/masuk", null)).toEqual({ allow: true });
  });

  it("memblokir siswa dari /admin dan /validasi, tetapi mengizinkan halaman modul", () => {
    expect(evaluateRouteAccess("/admin", "siswa")).toEqual({
      allow: false,
      redirectTo: "/akses-ditolak",
    });
    expect(evaluateRouteAccess("/validasi", "siswa")).toEqual({
      allow: false,
      redirectTo: "/akses-ditolak",
    });
    expect(evaluateRouteAccess("/", "siswa")).toEqual({ allow: true });
    expect(evaluateRouteAccess("/materi/kc", "siswa")).toEqual({ allow: true });
  });

  it("mengizinkan validator membuka /validasi dan semua halaman modul, tetapi menolak /admin", () => {
    expect(evaluateRouteAccess("/validasi", "validator")).toEqual({
      allow: true,
    });
    expect(evaluateRouteAccess("/materi/kp", "validator")).toEqual({
      allow: true,
    });
    expect(evaluateRouteAccess("/admin", "validator")).toEqual({
      allow: false,
      redirectTo: "/akses-ditolak",
    });
  });

  it("mengizinkan admin membuka /admin, /validasi, dan halaman modul", () => {
    expect(evaluateRouteAccess("/admin", "admin")).toEqual({ allow: true });
    expect(evaluateRouteAccess("/validasi", "admin")).toEqual({ allow: true });
    expect(evaluateRouteAccess("/", "admin")).toEqual({ allow: true });
  });

  it("mengarahkan pengguna yang sudah login menjauh dari /masuk", () => {
    expect(evaluateRouteAccess("/masuk", "siswa")).toEqual({
      allow: false,
      redirectTo: "/",
    });
    expect(evaluateRouteAccess("/masuk", "validator")).toEqual({
      allow: false,
      redirectTo: "/validasi",
    });
    expect(evaluateRouteAccess("/masuk", "admin")).toEqual({
      allow: false,
      redirectTo: "/admin",
    });
  });

  it("memvalidasi keamanan redirect nextPath", () => {
    expect(isSafeNextPath("/materi/kc")).toBe(true);
    expect(isSafeNextPath("//evil.example")).toBe(false);
    expect(isSafeNextPath("/\\evil.example")).toBe(false);
    expect(isSafeNextPath("/materi\n/kc")).toBe(false);
    expect(isSafeNextPath("https://evil.example")).toBe(false);
  });
});
