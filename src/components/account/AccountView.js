"use client";
import AuroraBackdrop from "../ui/AuroraBackdrop";
import CountUp from "../reactbits/CountUp";
import GradientText from "../reactbits/GradientText";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LuLogOut } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import { Button, Card, Container, Loader, Tabs } from "../ui";
import ProfileTab from "./ProfileTab";
import SecurityTab from "./SecurityTab";
import MyOrders, { useMyOrders } from "./MyOrders";

/* "My account": needs a logged-in user, otherwise sends the visitor to the login page. */
export default function AccountView({ initialTab = "profile" }) {
  const { user, role, ready, logout } = useAuth();
  const mine = useMyOrders(user?.id);
  const router = useRouter();
  const [tab, setTab] = useState(["profile", "orders", "security"].includes(initialTab) ? initialTab : "profile");

  useEffect(() => {
    if (!ready) return;
    if (role === "admin") router.replace("/admin"); // admins have no customer account: their place is the admin panel
    else if (!user) router.replace("/login?next=/account");
  }, [ready, user, role, router]);
  if (!ready || !user) return <Container><Loader block label="Loading…" className="min-h-[40vh]" /></Container>;

  const count = mine.orders.length;
  const since = new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const tabs = [{ key: "profile", label: "Profile" }, { key: "orders", label: `My orders${count ? ` (${count})` : ""}` }, { key: "security", label: "Password & security" }];

  return (
    <Container className="py-8">
      <section className="relative isolate mb-5 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-dark via-brand to-[#14949f] p-5 text-white shadow-lg sm:p-6">
        <AuroraBackdrop opacity={0.6} height={0.9} />
        <div className="flex flex-wrap items-center gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white/20 text-3xl font-extrabold ring-4 ring-gold/70 backdrop-blur">{user.name[0].toUpperCase()}</span>
          <div className="min-w-0 flex-1">
            <p className="text-sm text-white/75">Welcome back</p>
            <h1 className="truncate text-2xl font-extrabold sm:text-3xl"><GradientText colors={["#ffffff", "#ffe58a", "#ffffff"]} animationSpeed={7}>{user.name}</GradientText></h1>
            <p className="truncate text-sm text-white/80">{user.email} · Member since {since}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/15 px-4 py-2 text-center backdrop-blur"><b className="block text-xl"><CountUp to={count} duration={1} /></b><span className="text-xs text-white/80">Orders</span></div>
            <Button variant="outlineLight" icon={LuLogOut} onClick={logout}>Log out</Button>
          </div>
        </div>
      </section>

      <Tabs label="Account sections" items={tabs} value={tab} onChange={setTab} className="mb-5" />

      <Card padding="lg">
        {tab === "profile" && <ProfileTab />}
        {tab === "orders" && <MyOrders orders={mine.orders} loading={mine.loading} error={mine.error} />}
        {tab === "security" && <SecurityTab />}
      </Card>
    </Container>
  );
}
