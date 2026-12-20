import type { PaymentProvider, SavedPaymentCategory } from "@/data/paymentProviders";
import type { PersistenceState } from "./persistence";

export type PaymentContextType = {
  // Cash on Delivery first, then the saved methods.
  checkoutOptions: CheckoutPaymentOption[];
  selectedPaymentOption: CheckoutPaymentOption;
  selectPaymentMethod: (paymentMethodId: string) => void;
  savedPaymentMethods: SavedPaymentMethod[];
  // These save to Supabase and throw if the save fails.
  addSavedPaymentMethod: (method: NewSavedPaymentMethod) => Promise<void>;
  updateSavedPaymentMethod: (
    methodId: string,
    method: NewSavedPaymentMethod,
  ) => Promise<void>;
  removeSavedPaymentMethod: (methodId: string) => Promise<void>;
  persistence: PersistenceState;
};

export type CheckoutPaymentOption = {
  id: string;
  // Also the text saved on the order. It never includes an account number.
  label: string;
  description: string;
  icon: "cash-outline" | "card-outline" | "phone-portrait-outline";
};

export type SavedPaymentMethod = {
  id: string;
  provider: PaymentProvider;
  category: SavedPaymentCategory;
  accountName: string;
  maskedIdentifier: string;
};

export type NewSavedPaymentMethod = Omit<SavedPaymentMethod, "id">;
