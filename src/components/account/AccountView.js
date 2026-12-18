"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LuLogOut } from "react-icons/lu";
import { useAuth } from "@/lib/AuthContext";
import { useShop } from "@/lib/ShopContext";
import { Button, Card, Container, Tabs } from "../ui";
import ProfileTab from "./ProfileTab";
import SecurityTab from "./SecurityTab";
import MyOrders, { ordersOf } from "./MyOrders";

/* "My account": needs a logged-in user, otherwise sends the visitor to the login page. */
export default function AccountView({ initialTab = "profile" }) {
  const { user, ready, logout } = useAuth();
  const { orders } = useShop();
  const router = useRouter();
  const [tab, setTab] = useState(["profile", "orders", "security"].includes(initialTab) ? initialTab : "profile");

  useEffect(() => { if (ready && !user) router.replace("/login?next=/account"); }, [ready, user, router]);
  if (!ready || !user) return <Container className="py-20 text-center text-mute">Loading…</Container>;

  const count = ordersOf(orders, user).length;
  const since = new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const tabs = [{ key: "profile", label: "Profile" }, { key: "orders", label: `My orders${count ? ` (${count})` : ""}` }, { key: "security", label: "Password & security" }];

  return (
    <Container className="py-8">
      <Card className="mb-5 flex flex-wrap items-center gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-brand text-2xl font-bold text-white">{user.name[0].toUpperCase()}</span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold text-heading">{user.name}</h1>
          <p className="truncate text-sm text-mute">{user.email} · Member since {since}</p>
        </div>
        <Button variant="outline" icon={LuLogOut} onClick={logout}>Log out</Button>
      </Card>

      <Tabs label="Account sections" items={tabs} value={tab} onChange={setTab} className="mb-5" />

      <Card padding="lg">
        {tab === "profile" && <ProfileTab />}
        {tab === "orders" && <MyOrders />}
        {tab === "security" && <SecurityTab />}
      </Card>
    </Container>
  );
}
