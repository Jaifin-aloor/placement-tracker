export { auth as middleware } from "@/auth";

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/companies/:path*",
    "/applications/:path*",
    "/interviews/:path*",
    "/resumes/:path*",
    "/analytics/:path*",
    "/settings/:path*",
  ],
};