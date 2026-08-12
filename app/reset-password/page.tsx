import Link from "next/link";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

type ResetPasswordPageProps = {
  searchParams: Promise<{
    token?: string | string[];
  }>;
};

export default async function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  const { token } = await searchParams;
  const resetToken = typeof token === "string" ? token : "";

  return (
    <main>
      <h1>Reset Password</h1>
      <p>Choose a new password for your account.</p>

      <ResetPasswordForm token={resetToken} />

      <p>
        <Link href="/login">Back to login</Link>
      </p>
    </main>
  );
}
