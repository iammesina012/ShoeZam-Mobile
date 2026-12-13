import { useAuth } from "@/context/AuthContext";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  PersistenceState,
  ProfileContextType,
  UserProfile,
} from "@/types";
import { usePersistentState } from "@/hooks/usePersistentState";
import { useUserStorageKey } from "@/hooks/useUserStorageKey";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const INITIAL_PROFILE: UserProfile = {
  fullName: "",
  photoUri: null,
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);
const STORAGE_KEY = "shoezam:profile:v1";

function restoreProfile(savedValue: unknown): UserProfile {
  if (
    typeof savedValue !== "object" ||
    savedValue === null ||
    Array.isArray(savedValue)
  ) {
    throw new Error("Saved profile data has an invalid format.");
  }

  const savedProfile = savedValue as Record<string, unknown>;
  const legacyFullName = [savedProfile.firstName, savedProfile.lastName]
    .filter((name): name is string => typeof name === "string")
    .join(" ");

  return {
    fullName:
      typeof savedProfile.fullName === "string"
        ? savedProfile.fullName
        : legacyFullName,
    photoUri: typeof savedProfile.photoUri === "string" ? savedProfile.photoUri : null,
  };
}

type NameLoad = { userId: string | null; status: "ready" | "error" };

export function ProfileProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const storageKey = useUserStorageKey(STORAGE_KEY);
  // the whole profile is still kept on the device (the photo only lives here);
  // the name is also stored in the Supabase "profiles" table and wins on load.
  const {
    value: profile,
    setValue: setProfile,
    persistence: devicePersistence,
  } = usePersistentState(storageKey, INITIAL_PROFILE, restoreProfile);
  const [nameLoad, setNameLoad] = useState<NameLoad>({
    userId: null,
    status: "ready",
  });
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    // wait for the device copy, so it can't overwrite the name from Supabase.
    if (!userId || devicePersistence.status !== "ready") return;

    let isActive = true;

    async function loadName() {
      const { data, error } = await getSupabaseClient()
        .from("profiles")
        .select("full_name")
        .eq("id", userId)
        .maybeSingle();

      if (!isActive) return;

      if (error) {
        console.error("Unable to load the profile from Supabase:", error);
        setNameLoad({ userId, status: "error" });
        return;
      }

      if (data?.full_name) {
        setProfile((current) => ({ ...current, fullName: data.full_name }));
      }
      setNameLoad({ userId, status: "ready" });
    }

    void loadName();

    return () => {
      isActive = false;
    };
  }, [userId, devicePersistence.status, loadAttempt, setProfile]);

  // loading until the name for the signed-in user has been fetched.
  const nameStatus = !userId
    ? "ready"
    : nameLoad.userId === userId
      ? nameLoad.status
      : "loading";

  const persistence: PersistenceState = {
    status:
      devicePersistence.status === "error" || nameStatus === "error"
        ? "error"
        : devicePersistence.status === "loading" || nameStatus === "loading"
          ? "loading"
          : "ready",
    error: devicePersistence.error ?? (nameStatus === "error" ? "load" : null),
    retry: () => {
      devicePersistence.retry();
      setNameLoad({ userId: null, status: "ready" });
      setLoadAttempt((attempt) => attempt + 1);
    },
  };

  async function updateProfile(updatedProfile: UserProfile) {
    if (userId) {
      const { error } = await getSupabaseClient()
        .from("profiles")
        .upsert({ id: userId, full_name: updatedProfile.fullName });

      // the device copy only changes once Supabase has saved the name.
      if (error) throw error;
    }

    setProfile(updatedProfile);
  }

  return (
    <ProfileContext.Provider value={{ profile, updateProfile, persistence }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error("useProfile must be used within ProfileProvider");
  }

  return context;
}
