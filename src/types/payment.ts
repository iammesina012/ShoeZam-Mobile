import type { PaymentMethodId } from "@/data/paymentMethods";
import type { PaymentProvider, SavedPaymentCategory } from "@/data/paymentProviders";
import type { PersistenceState } from "./persistence";

export type PaymentContextType = {
  selectedPaymentMethodId: PaymentMethodId;
  selectPaymentMethod: (paymentMethodId: PaymentMethodId) => void;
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

export type SavedPaymentMethod = {
  id: string;
  provider: PaymentProvider;
  category: SavedPaymentCategory;
  accountName: string;
  maskedIdentifier: string;
};

export type NewSavedPaymentMethod = Omit<SavedPaymentMethod, "id">;
