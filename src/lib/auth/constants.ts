export type UserRole = "siswa" | "admin" | "validator";
export type ExpertType = "materi" | "media";

export const MIN_PIN_LENGTH = 6;

export const ROLE_LABELS: Record<UserRole, string> = {
  siswa: "Siswa",
  validator: "Validator",
  admin: "Peneliti / Guru",
};

export const EXPERT_TYPE_LABELS: Record<ExpertType, string> = {
  materi: "Ahli Materi",
  media: "Ahli Media",
};

export function normalizeCodeSegment(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildSiswaEmail(classCode: string, studentCode: string): string {
  const normalizedClass = normalizeCodeSegment(classCode);
  const normalizedStudent = normalizeCodeSegment(studentCode);
  return `${normalizedClass}.${normalizedStudent}@siswa.emodul.local`;
}

export function buildValidatorEmail(identifier: string): string {
  const trimmed = identifier.trim().toLowerCase();
  if (trimmed.includes("@")) {
    return trimmed;
  }
  return `${normalizeCodeSegment(trimmed)}@validator.emodul.local`;
}

export function buildAdminEmail(identifier: string): string {
  const trimmed = identifier.trim().toLowerCase();
  if (trimmed.includes("@")) {
    return trimmed;
  }
  return `${normalizeCodeSegment(trimmed)}@admin.emodul.local`;
}

export function getDefaultHomeForRole(role: UserRole): string {
  switch (role) {
    case "admin":
      return "/admin";
    case "validator":
      return "/validasi";
    case "siswa":
    default:
      return "/";
  }
}

export function isValidUserRole(value: unknown): value is UserRole {
  return value === "siswa" || value === "admin" || value === "validator";
}
