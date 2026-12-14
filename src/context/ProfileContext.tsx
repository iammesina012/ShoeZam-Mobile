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
const AVATAR_BUCKET = "avatars";
const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];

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
  // a copy of the profile is kept on the device; the name and the picture address
  // are stored in the Supabase "profiles" table and win on load.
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
        .select("full_name, avatar_url")
        .eq("id", userId)
        .maybeSingle();

      if (!isActive) return;

      if (error) {
        console.error("Unable to load the profile from Supabase:", error);
        setNameLoad({ userId, status: "error" });
        return;
      }

      if (data) {
        setProfile((current) => ({
          fullName: data.full_name || current.fullName,
          // the picture saved in Supabase wins, so it shows on every device.
          photoUri: data.avatar_url ?? null,
        }));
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

  // Uploads a picture chosen on this device and returns its public address.
  async function uploadAvatar(currentUserId: string, localUri: string) {
    const client = getSupabaseClient();
    const response = await fetch(localUri);
    const pictureData = await response.arrayBuffer();
    const type = response.headers.get("content-type") ?? "";
    // always the same file name, so a new picture replaces the old one.
    const path = `${currentUserId}/avatar.jpg`;

    const { error } = await client.storage.from(AVATAR_BUCKET).upload(path, pictureData, {
      contentType: AVATAR_TYPES.includes(type) ? type : "image/jpeg",
      upsert: true,
    });

    if (error) throw error;

    const { data } = client.storage.from(AVATAR_BUCKET).getPublicUrl(path);

    // the number at the end makes every device load the new picture, not a saved old one.
    return `${data.publicUrl}?v=${Date.now()}`;
  }

  async function updateProfile(updatedProfile: UserProfile) {
    let savedProfile = updatedProfile;

    if (userId) {
      const hasNewPhoto =
        updatedProfile.photoUri !== null &&
        updatedProfile.photoUri !== profile.photoUri;

      if (hasNewPhoto && updatedProfile.photoUri) {
        savedProfile = {
          ...updatedProfile,
          photoUri: await uploadAvatar(userId, updatedProfile.photoUri),
        };
      }

      const { error } = await getSupabaseClient()
        .from("profiles")
        .upsert({
          id: userId,
          full_name: savedProfile.fullName,
          ...(hasNewPhoto ? { avatar_url: savedProfile.photoUri } : {}),
        });

      // the device copy only changes once Supabase has saved everything.
      if (error) throw error;
    }

    setProfile(savedProfile);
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
