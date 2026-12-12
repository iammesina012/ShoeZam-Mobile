import { useAuth } from "@/context/AuthContext";

// Adds the signed-in user's id to a storage key, so each account on this
// device keeps its own bag, wishlist, addresses, orders, and so on.
export function useUserStorageKey(baseKey: string) {
  const { session } = useAuth();

  return `${baseKey}:${session?.user.id ?? "guest"}`;
}
