import type { PersistenceState } from "./persistence";

export type UserProfile = {
  fullName: string;
  photoUri: string | null;
};

export type ProfileContextType = {
  profile: UserProfile;
  // saves the name to Supabase; throws if the save fails.
  updateProfile: (profile: UserProfile) => Promise<void>;
  persistence: PersistenceState;
};
