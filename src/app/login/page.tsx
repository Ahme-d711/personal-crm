import { ensureDefaultUser } from "@/lib/auth/bootstrap";
import { LoginForm } from "@/features/auth/components/login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  await ensureDefaultUser();
  return <LoginForm />;
}
