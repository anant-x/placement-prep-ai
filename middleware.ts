import { NextResponse, type NextRequest } from "next/server";

const STUDENT_SESSION_COOKIE = "prepsetu_student_session";
const ADMIN_SESSION_COOKIE = "prepsetu_admin_session";
const INSTITUTION_SESSION_COOKIE = "prepsetu_institution_session";

function toBase64Url(bytes: Uint8Array) {
  let binary = "";

  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });

  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32)) {
    throw new Error("AUTH_SECRET must be at least 32 characters in production.");
  }

  return secret || "prepsetu-local-development-secret";
}

async function signPayload(payload: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getAuthSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payload)
  );

  return toBase64Url(new Uint8Array(signature));
}

type SignedCookiePayload = {
  role?: string;
  institutionId?: string;
  userId?: string;
  email?: string;
  expiresAt?: string;
};

async function decodeSignedCookie(
  value?: string,
  expected: "student" | "admin" | "institution" = "student"
): Promise<SignedCookiePayload | null> {
  if (!value) {
    return null;
  }

  const [payload, signature] = value.split(".");

  if (!payload || !signature) {
    return null;
  }

  if (signature !== (await signPayload(payload))) {
    return null;
  }

  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const decoded = JSON.parse(atob(padded)) as SignedCookiePayload;
    const unexpired = Boolean(decoded.expiresAt && Date.parse(decoded.expiresAt) > Date.now());
    if (!unexpired) return null;
    if (expected === "admin" && decoded.role !== "admin") return null;
    if (expected === "institution" && (decoded.role !== "institution" || !decoded.institutionId)) return null;
    if (expected === "student" && (!decoded.userId || !decoded.email)) return null;
    return decoded;
  } catch {
    return null;
  }
}

async function isSignedCookie(value?: string, expected: "student" | "admin" = "student") {
  return Boolean(await decodeSignedCookie(value, expected));
}

function noStoreRedirect(url: URL) {
  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "private, no-store, max-age=0");
  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api/interview") || pathname.startsWith("/api/student/")) {
    const hasStudentSession = await isSignedCookie(
      request.cookies.get(STUDENT_SESSION_COOKIE)?.value
    );

    if (!hasStudentSession) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    return NextResponse.next();
  }

  if (
    pathname === "/interview" ||
    pathname.startsWith("/interview/") ||
    pathname === "/student-dashboard" ||
    pathname === "/account"
  ) {
    const hasStudentSession = await isSignedCookie(
      request.cookies.get(STUDENT_SESSION_COOKIE)?.value
    );

    if (!hasStudentSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/sign-in";
      url.searchParams.set("next", pathname);
      return noStoreRedirect(url);
    }

    return NextResponse.next();
  }

  const institutionPage = pathname.match(
    /^\/institution\/([^/]+)\/(?:dashboard|students(?:\/|$))/
  );
  if (institutionPage) {
    const payload = await decodeSignedCookie(
      request.cookies.get(INSTITUTION_SESSION_COOKIE)?.value,
      "institution"
    );
    if (!payload || payload.institutionId !== institutionPage[1]) {
      const url = request.nextUrl.clone();
      url.pathname = `/institution/${institutionPage[1]}/access`;
      url.searchParams.set("next", pathname);
      return noStoreRedirect(url);
    }
    return NextResponse.next();
  }

  if (
    (pathname === "/admin" || pathname.startsWith("/admin/")) &&
    pathname !== "/admin/login"
  ) {
    const hasAdminSession = await isSignedCookie(
      request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
      "admin"
    );

    if (!hasAdminSession) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      return noStoreRedirect(url);
    }

    return NextResponse.next();
  }

  if (pathname.startsWith("/api/admin") && pathname !== "/api/admin/login") {
    const hasAdminSession = await isSignedCookie(
      request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
      "admin"
    );

    if (!hasAdminSession) {
      return NextResponse.json({ error: "Admin login required" }, { status: 401 });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/interview",
    "/interview/:path*",
    "/api/interview",
    "/student-dashboard",
    "/api/student/:path*",
    "/account",
    "/api/account/:path*",
    "/institution/:path*",
    "/admin",
    "/admin/:path*",
    "/api/admin/:path*"
  ]
};
