import GuestOnly from "@/components/auth/GuestOnly";

/* Login / register / forgot password: a clean page with no store header or footer. Logged-in people are sent to their own panel. */
export default function AuthLayout({ children }) {
  return <main className="grid min-h-dvh place-items-center bg-page px-4 py-8"><GuestOnly>{children}</GuestOnly></main>;
}
