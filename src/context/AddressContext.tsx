import { useAuth } from "@/context/AuthContext";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useUserStorageKey } from "@/hooks/useUserStorageKey";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  AddressContextType,
  PersistenceState,
  ShippingAddress,
  ShippingAddressInput,
} from "@/types";
import { restoreSelectedAddressId } from "@/utils/restore";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const AddressContext = createContext<AddressContextType | undefined>(undefined);
const STORAGE_KEY = "shoezam:selected-address:v1";

// A row of the Supabase "addresses" table.
type AddressRow = {
  id: string;
  full_name: string;
  phone_number: string;
  address_line1: string;
  address_line2: string;
  city: string;
  province: string;
  barangay: string;
  postal_code: string;
};

const ADDRESS_COLUMNS =
  "id, full_name, phone_number, address_line1, address_line2, city, province, barangay, postal_code";

function toAddress(row: AddressRow): ShippingAddress {
  return {
    id: row.id,
    fullName: row.full_name,
    phoneNumber: row.phone_number,
    addressLine1: row.address_line1,
    addressLine2: row.address_line2,
    city: row.city,
    province: row.province,
    barangay: row.barangay,
    postalCode: row.postal_code,
  };
}

function toRow(address: ShippingAddressInput) {
  return {
    full_name: address.fullName,
    phone_number: address.phoneNumber,
    address_line1: address.addressLine1,
    address_line2: address.addressLine2,
    city: address.city,
    province: address.province,
    barangay: address.barangay,
    postal_code: address.postalCode,
  };
}

type AddressLoad = {
  userId: string | null;
  status: "ready" | "error";
};

export function AddressProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const storageKey = useUserStorageKey(STORAGE_KEY);
  // The addresses live in Supabase. Which one is selected for checkout is a
  // choice for this device only, so it stays on the device.
  const {
    value: selectedAddressId,
    setValue: setSelectedAddressId,
    persistence: devicePersistence,
  } = usePersistentState<string | null>(
    storageKey,
    null,
    restoreSelectedAddressId,
  );
  const [addresses, setAddresses] = useState<ShippingAddress[]>([]);
  const [addressLoad, setAddressLoad] = useState<AddressLoad>({
    userId: null,
    status: "ready",
  });
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let isActive = true;

    async function loadAddresses() {
      const { data, error } = await getSupabaseClient()
        .from("addresses")
        .select(ADDRESS_COLUMNS)
        .order("created_at", { ascending: true });

      if (!isActive) return;

      if (error) {
        console.error("Unable to load the addresses from Supabase:", error);
        setAddressLoad({ userId, status: "error" });
        return;
      }

      setAddresses((data as AddressRow[]).map(toAddress));
      setAddressLoad({ userId, status: "ready" });
    }

    void loadAddresses();

    return () => {
      isActive = false;
    };
  }, [userId, loadAttempt]);

  // Loading until the addresses of the signed-in user have been fetched.
  const addressStatus = !userId
    ? "ready"
    : addressLoad.userId === userId
      ? addressLoad.status
      : "loading";

  const persistence: PersistenceState = {
    status:
      devicePersistence.status === "error" || addressStatus === "error"
        ? "error"
        : devicePersistence.status === "loading" || addressStatus === "loading"
          ? "loading"
          : "ready",
    error:
      devicePersistence.error ?? (addressStatus === "error" ? "load" : null),
    retry: () => {
      devicePersistence.retry();
      setAddressLoad({ userId: null, status: "ready" });
      setLoadAttempt((attempt) => attempt + 1);
    },
  };

  const selectedAddress =
    addresses.find((address) => address.id === selectedAddressId) ?? null;

  // Adding and updating wait for Supabase and throw if the save fails, so the
  // screen can show an error instead of closing.
  async function addAddress(addressInput: ShippingAddressInput) {
    const { data, error } = await getSupabaseClient()
      .from("addresses")
      .insert(toRow(addressInput))
      .select(ADDRESS_COLUMNS)
      .single();

    if (error) throw error;

    const address = toAddress(data as AddressRow);
    setAddresses((currentAddresses) => [...currentAddresses, address]);
    setSelectedAddressId(address.id);
  }

  async function updateAddress(
    addressId: string,
    addressInput: ShippingAddressInput,
  ) {
    const { error } = await getSupabaseClient()
      .from("addresses")
      .update(toRow(addressInput))
      .eq("id", addressId);

    if (error) throw error;

    setAddresses((currentAddresses) =>
      currentAddresses.map((address) =>
        address.id === addressId ? { ...address, ...addressInput } : address,
      ),
    );
  }

  // old orders keep their own copy of the address, so they don't change.
  async function deleteAddress(addressId: string) {
    const { error } = await getSupabaseClient()
      .from("addresses")
      .delete()
      .eq("id", addressId);

    if (error) throw error;

    setAddresses((currentAddresses) =>
      currentAddresses.filter((address) => address.id !== addressId),
    );
    if (addressId === selectedAddressId) setSelectedAddressId(null);
  }

  function selectAddress(addressId: string) {
    setSelectedAddressId(addressId);
  }

  return (
    <AddressContext.Provider
      value={{
        addresses,
        selectedAddressId,
        selectedAddress,
        addAddress,
        updateAddress,
        deleteAddress,
        selectAddress,
        persistence,
      }}
    >
      {children}
    </AddressContext.Provider>
  );
}

export function useAddress() {
  const context = useContext(AddressContext);

  if (!context) {
    throw new Error("useAddress must be used within AddressProvider");
  }

  return context;
}
