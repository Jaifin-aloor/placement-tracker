import { redirect } from "next/navigation";

import { CompanyManager } from "@/components/companies/company-manager";
import { auth } from "@/auth";

export default async function CompaniesPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return (
    <main className="flex flex-1 justify-center p-6">
      <section className="w-full max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-semibold">Companies</h1>
          <p className="text-muted-foreground">
            Keep track of the companies in your placement search.
          </p>
        </div>

        <CompanyManager />
      </section>
    </main>
  );
}
