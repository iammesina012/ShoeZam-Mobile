import type { PersistenceState } from "./persistence";

export type ShippingAddress = {
  id: string;
  fullName: string;
  phoneNumber: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  province: string;
  barangay: string;
  postalCode: string;
};

export type ShippingAddressInput = Omit<ShippingAddress, "id">;

export type AddressContextType = {
  addresses: ShippingAddress[];
  selectedAddressId: string | null;
  selectedAddress: ShippingAddress | null;
  // add and update save to Supabase and throw if the save fails.
  addAddress: (address: ShippingAddressInput) => Promise<void>;
  updateAddress: (
    addressId: string,
    address: ShippingAddressInput,
  ) => Promise<void>;
  // throws if the delete fails.
  deleteAddress: (addressId: string) => Promise<void>;
  selectAddress: (addressId: string) => void;
  persistence: PersistenceState;
};
