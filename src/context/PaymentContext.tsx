import { useAuth } from "@/context/AuthContext";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useUserStorageKey } from "@/hooks/useUserStorageKey";
import { getSupabaseClient } from "@/lib/supabase";
import { CASH_ON_DELIVERY } from "@/data/paymentMethods";
import type {
  PaymentProvider as MethodProvider,
  SavedPaymentCategory,
} from "@/data/paymentProviders";
import type {
  CheckoutPaymentOption,
  NewSavedPaymentMethod,
  PaymentContextType,
  PersistenceState,
  SavedPaymentMethod,
} from "@/types";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const PaymentContext = createContext<PaymentContextType | undefined>(undefined);
const STORAGE_KEY = "shoezam:payment-method:v1";

// A row of the Supabase "payment_methods" table. It only holds a masked
// identifier, never a full card or account number.
type PaymentMethodRow = {
  id: string;
  provider: MethodProvider;
  category: SavedPaymentCategory;
  account_name: string;
  masked_identifier: string;
};

const PAYMENT_METHOD_COLUMNS =
  "id, provider, category, account_name, masked_identifier";

function toSavedMethod(row: PaymentMethodRow): SavedPaymentMethod {
  return {
    id: row.id,
    provider: row.provider,
    category: row.category,
    accountName: row.account_name,
    maskedIdentifier: row.masked_identifier,
  };
}

function toRow(method: NewSavedPaymentMethod) {
  return {
    provider: method.provider,
    category: method.category,
    account_name: method.accountName,
    masked_identifier: method.maskedIdentifier,
  };
}

type SavedMethodsLoad = { userId: string | null; status: "ready" | "error" };

function restorePaymentMethod(storedValue: unknown): string {
  return typeof storedValue === "string" ? storedValue : CASH_ON_DELIVERY.id;
}

function toCheckoutOption(method: SavedPaymentMethod): CheckoutPaymentOption {
  return {
    id: method.id,
    label: method.provider,
    description: `${method.accountName} · ${method.maskedIdentifier}`,
    icon:
      method.category === "card" ? "card-outline" : "phone-portrait-outline",
  };
}

export function PaymentProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const storageKey = useUserStorageKey(STORAGE_KEY);
  // Which method is selected at checkout is a choice for this device only.
  // The saved methods live in Supabase.
  const {
    value: selectedPaymentMethodId,
    setValue: setSelectedPaymentMethodId,
    persistence: selectedMethodPersistence,
  } = usePersistentState<string>(
    storageKey,
    CASH_ON_DELIVERY.id,
    restorePaymentMethod,
  );
  const [savedPaymentMethods, setSavedPaymentMethods] = useState<
    SavedPaymentMethod[]
  >([]);
  const [savedMethodsLoad, setSavedMethodsLoad] = useState<SavedMethodsLoad>({
    userId: null,
    status: "ready",
  });
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!userId) return;

    let isActive = true;

    async function loadSavedMethods() {
      const { data, error } = await getSupabaseClient()
        .from("payment_methods")
        .select(PAYMENT_METHOD_COLUMNS)
        .order("created_at", { ascending: false });

      if (!isActive) return;

      if (error) {
        console.error("Unable to load the payment methods from Supabase:", error);
        setSavedMethodsLoad({ userId, status: "error" });
        return;
      }

      setSavedPaymentMethods((data as PaymentMethodRow[]).map(toSavedMethod));
      setSavedMethodsLoad({ userId, status: "ready" });
    }

    void loadSavedMethods();

    return () => {
      isActive = false;
    };
  }, [userId, loadAttempt]);

  // Loading until the saved methods of the signed-in user have been fetched.
  const savedMethodsStatus = !userId
    ? "ready"
    : savedMethodsLoad.userId === userId
      ? savedMethodsLoad.status
      : "loading";

  const persistence: PersistenceState = {
    error:
      selectedMethodPersistence.error ??
      (savedMethodsStatus === "error" ? "load" : null),
    status:
      selectedMethodPersistence.status === "error" ||
      savedMethodsStatus === "error"
        ? "error"
        : selectedMethodPersistence.status === "loading" ||
            savedMethodsStatus === "loading"
          ? "loading"
          : "ready",
    retry() {
      selectedMethodPersistence.retry();
      setSavedMethodsLoad({ userId: null, status: "ready" });
      setLoadAttempt((attempt) => attempt + 1);
    },
  };

  const checkoutOptions = [
    CASH_ON_DELIVERY,
    ...savedPaymentMethods.map(toCheckoutOption),
  ];
  // A removed method falls back to Cash on Delivery.
  const selectedPaymentOption =
    checkoutOptions.find((option) => option.id === selectedPaymentMethodId) ??
    CASH_ON_DELIVERY;

  function selectPaymentMethod(paymentMethodId: string) {
    setSelectedPaymentMethodId(paymentMethodId);
  }

  // Adding, updating and removing wait for Supabase and throw if it fails,
  // so the screen can show an error instead of carrying on.
  async function addSavedPaymentMethod(method: NewSavedPaymentMethod) {
    const { data, error } = await getSupabaseClient()
      .from("payment_methods")
      .insert(toRow(method))
      .select(PAYMENT_METHOD_COLUMNS)
      .single();

    if (error) throw error;

    setSavedPaymentMethods((currentMethods) => [
      toSavedMethod(data as PaymentMethodRow),
      ...currentMethods,
    ]);
  }

  async function removeSavedPaymentMethod(methodId: string) {
    const { error } = await getSupabaseClient()
      .from("payment_methods")
      .delete()
      .eq("id", methodId);

    if (error) throw error;

    setSavedPaymentMethods((currentMethods) =>
      currentMethods.filter((method) => method.id !== methodId),
    );
  }

  async function updateSavedPaymentMethod(
    methodId: string,
    updatedMethod: NewSavedPaymentMethod,
  ) {
    const { error } = await getSupabaseClient()
      .from("payment_methods")
      .update(toRow(updatedMethod))
      .eq("id", methodId);

    if (error) throw error;

    setSavedPaymentMethods((currentMethods) =>
      currentMethods.map((method) =>
        method.id === methodId ? { ...updatedMethod, id: methodId } : method,
      ),
    );
  }

  return (
    <PaymentContext.Provider
      value={{
        checkoutOptions,
        selectedPaymentOption,
        selectPaymentMethod,
        savedPaymentMethods,
        addSavedPaymentMethod,
        updateSavedPaymentMethod,
        removeSavedPaymentMethod,
        persistence,
      }}
    >
      {children}
    </PaymentContext.Provider>
  );
}

export function usePayment() {
  const context = useContext(PaymentContext);

  if (!context) {
    throw new Error("usePayment must be used within PaymentProvider");
  }

  return context;
}
