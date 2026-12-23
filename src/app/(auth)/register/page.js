import SignUpForm from "@/components/auth/SignUpForm";
import { safeNext } from "@/lib/safeNext";

export const metadata = { title: "Create account – JSS" };

export default async function RegisterPage({ searchParams }) {
  const { next } = await searchParams;
  return <SignUpForm next={safeNext(next)} />;
}
