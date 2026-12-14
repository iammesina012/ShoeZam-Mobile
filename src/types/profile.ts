import type { PersistenceState } from "./persistence";

export type UserProfile = {
  fullName: string;
  // the web address of the picture saved in Supabase (a phone file only until saved).
  photoUri: string | null;
};

export type ProfileContextType = {
  profile: UserProfile;
  // saves the name and picture to Supabase; throws if the save fails.
  updateProfile: (profile: UserProfile) => Promise<void>;
  persistence: PersistenceState;
};
