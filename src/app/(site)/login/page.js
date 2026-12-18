import SignInForm from "@/components/auth/SignInForm";
import { safeNext } from "@/lib/safeNext";

export const metadata = { title: "Log in – JSS" };

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;
  return <SignInForm next={safeNext(next)} />;
}
