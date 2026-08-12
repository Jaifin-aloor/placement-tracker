import { redirect } from "next/navigation";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { auth } from "@/auth";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <section className="w-full max-w-lg space-y-4 rounded-lg border p-6">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back{session.user.name ? `, ${session.user.name}` : ""}.
          </p>
        </div>

        <SignOutButton />
      </section>
    </main>
  );
}
