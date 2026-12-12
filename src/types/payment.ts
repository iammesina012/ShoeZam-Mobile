import type { PaymentMethodId } from "@/data/paymentMethods";
import type { PaymentProvider, SavedPaymentCategory } from "@/data/paymentProviders";
import type { PersistenceState } from "./persistence";

export type PaymentContextType = {
  selectedPaymentMethodId: PaymentMethodId;
  selectPaymentMethod: (paymentMethodId: PaymentMethodId) => void;
  savedPaymentMethods: SavedPaymentMethod[];
  addSavedPaymentMethod: (method: NewSavedPaymentMethod) => void;
  updateSavedPaymentMethod: (
    methodId: string,
    method: NewSavedPaymentMethod,
  ) => void;
  removeSavedPaymentMethod: (methodId: string) => void;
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
