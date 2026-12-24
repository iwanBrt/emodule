import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import { isValidUserRole, type UserRole } from "@/lib/auth/constants";
import { evaluateRouteAccess } from "@/lib/auth/route-guard";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const env = getSupabasePublicEnv();

  if (!env) {
    const decision = evaluateRouteAccess(pathname, null);
    if (!decision.allow) {
      return NextResponse.redirect(new URL(decision.redirectTo, request.url));
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(env.url, env.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  // Verifikasi JWT lokal & segarkan cookie sesi tanpa round-trip Postgres.
  // Pengecekan hak akses ketat (RBAC) dilakukan di halaman/server action terkait.
  let role: UserRole | null = null;
  try {
    const { data, error } = await supabase.auth.getClaims();
    if (error) {
      // Bersihkan cookie sesi kedaluwarsa/yatim (mis. refresh_token_not_found)
      request.cookies.getAll().forEach((c) => {
        if (c.name.startsWith("sb-")) {
          response.cookies.delete(c.name);
        }
      });
    } else {
      const claims = data?.claims as
        | { sub?: string; app_metadata?: { role?: unknown } }
        | undefined;

      if (claims?.sub) {
        const claimRole = claims.app_metadata?.role;
        role = isValidUserRole(claimRole) ? claimRole : "siswa";
      }
    }
  } catch {
    request.cookies.getAll().forEach((c) => {
      if (c.name.startsWith("sb-")) {
        response.cookies.delete(c.name);
      }
    });
  }

  const decision = evaluateRouteAccess(pathname, role);
  if (!decision.allow) {
    const redirectResponse = NextResponse.redirect(
      new URL(decision.redirectTo, request.url)
    );
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff|woff2)$).*)",
  ],
};
