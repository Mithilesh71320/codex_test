import { redirect } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm";
import { getCurrentUser, sanitizeNextPath } from "@/lib/auth";

export default async function LoginPage({ searchParams }) {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  const resolvedSearchParams = await searchParams;
  const nextPath = sanitizeNextPath(resolvedSearchParams?.next);

  return (
    <main className="app-shell app-block">
      <div className="app-container flex w-full items-center justify-center">
        <AuthForm nextPath={nextPath} />
      </div>
    </main>
  );
}
