import Link from "next/link";

import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <main>
      <h1>Forgot Password</h1>
      <p>Enter your email address to request a password reset link.</p>

      <ForgotPasswordForm />

      <p>
        <Link href="/login">Back to login</Link>
      </p>
    </main>
  );
}
