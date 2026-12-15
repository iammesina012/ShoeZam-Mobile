import { AdminOrdersProvider } from "@/context/AdminOrdersContext";
import { useProfile } from "@/context/ProfileContext";
import { Redirect, Stack } from "expo-router";

// Every screen inside the admin folder passes through this check. It is only a
// convenience for the screen: the database itself refuses admin actions from anyone
// who is not an admin (see supabase/admin_role.sql).
export default function AdminLayout() {
  const { isAdmin, persistence } = useProfile();

  // the role comes with the profile, so wait for it. The loading and error screens
  // are shown by PersistenceGate, and a refresh on the web must not kick an admin out.
  if (persistence.status !== "ready") return null;

  if (!isAdmin) return <Redirect href="/tabs" />;

  return (
    <AdminOrdersProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </AdminOrdersProvider>
  );
}
