import AccountView from "@/components/account/AccountView";

export const metadata = { title: "My account – JSS" };

export default async function AccountPage({ searchParams }) {
  const { tab = "profile" } = await searchParams;
  return <AccountView key={String(tab)} initialTab={String(tab)} />;
}
