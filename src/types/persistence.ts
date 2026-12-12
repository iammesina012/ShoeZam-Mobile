export type PersistenceStatus = "loading" | "ready" | "error";

export type PersistenceError = "load" | "save";

export type PersistenceState = {
  status: PersistenceStatus;
  error: PersistenceError | null;
  retry: () => void;
};
