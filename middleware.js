import { NextResponse } from "next/server";
import {
  isAuthPath,
  isProtectedPath,
  sanitizeNextPath,
  updateSession,
} from "@/lib/auth";

function copyCookies(source, target) {
  source.cookies.getAll().forEach((cookie) => {
    target.cookies.set(cookie);
  });
}

export async function middleware(request) {
  const { pathname, search } = request.nextUrl;
  const { response, user } = await updateSession(request);

  if (isProtectedPath(pathname) && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", `${pathname}${search}`);

    const redirectResponse = NextResponse.redirect(loginUrl);
    copyCookies(response, redirectResponse);
    return redirectResponse;
  }

  if (isAuthPath(pathname) && user) {
    const nextParam = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = nextParam;
    dashboardUrl.search = "";

    const redirectResponse = NextResponse.redirect(dashboardUrl);
    copyCookies(response, redirectResponse);
    return redirectResponse;
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
