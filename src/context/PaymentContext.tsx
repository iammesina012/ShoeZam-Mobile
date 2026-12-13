import { useAuth } from "@/context/AuthContext";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useUserStorageKey } from "@/hooks/useUserStorageKey";
import { getSupabaseClient } from "@/lib/supabase";
import { PAYMENT_METHODS, type PaymentMethodId } from "@/data/paymentMethods";
import type {
  PaymentProvider as MethodProvider,
  SavedPaymentCategory,
} from "@/data/paymentProviders";
import type {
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
const DEFAULT_PAYMENT_METHOD_ID: PaymentMethodId = "cash-on-delivery";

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

function restorePaymentMethod(storedValue: unknown): PaymentMethodId {
  const savedMethod = PAYMENT_METHODS.find(
    (method) => method.id === storedValue && method.available,
  );

  return savedMethod?.id ?? DEFAULT_PAYMENT_METHOD_ID;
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
  } = usePersistentState<PaymentMethodId>(
    storageKey,
    DEFAULT_PAYMENT_METHOD_ID,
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

  function selectPaymentMethod(paymentMethodId: PaymentMethodId) {
    const method = PAYMENT_METHODS.find(
      (option) => option.id === paymentMethodId,
    );

    // ignore methods that can't be used yet instead of crashing.
    if (!method?.available) return;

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
        selectedPaymentMethodId,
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
