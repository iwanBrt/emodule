import { getDefaultHomeForRole, type UserRole } from "./constants";

export type RouteAccessDecision =
  | { allow: true }
  | { allow: false; redirectTo: string };

const PUBLIC_PATHS = ["/masuk", "/akses-ditolak"];

function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isSafeNextPath(nextPath: string | null | undefined): boolean {
  if (!nextPath) return false;
  if (/[\u0000-\u001f\u007f\\]/.test(nextPath)) return false;
  return nextPath.startsWith("/") && !nextPath.startsWith("//");
}

export function evaluateRouteAccess(
  pathname: string,
  role: UserRole | null
): RouteAccessDecision {
  if (pathname === "/masuk") {
    if (role) {
      return { allow: false, redirectTo: getDefaultHomeForRole(role) };
    }
    return { allow: true };
  }

  if (PUBLIC_PATHS.some((publicPath) => matchesPrefix(pathname, publicPath))) {
    return { allow: true };
  }

  if (!role) {
    const nextParam =
      pathname && pathname !== "/"
        ? `?next=${encodeURIComponent(pathname)}`
        : "";
    return { allow: false, redirectTo: `/masuk${nextParam}` };
  }

  if (matchesPrefix(pathname, "/admin")) {
    if (role !== "admin") {
      return { allow: false, redirectTo: "/akses-ditolak" };
    }
    return { allow: true };
  }

  if (matchesPrefix(pathname, "/validasi")) {
    if (role !== "validator" && role !== "admin") {
      return { allow: false, redirectTo: "/akses-ditolak" };
    }
    return { allow: true };
  }

  // Halaman e-modul lain dapat diakses siswa, serta validator & admin untuk uji coba
  return { allow: true };
}
